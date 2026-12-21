<?php

namespace App\Services;

use App\Models\Donation;
use App\Models\Program;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;

class RazorpayService
{
    private const API_BASE = 'https://api.razorpay.com/v1';

    public function __construct(private readonly ActionMailService $mailService) {}

    public function keyId(): ?string
    {
        $value = config('services.razorpay.key_id');

        return is_string($value) && trim($value) !== '' ? trim($value) : null;
    }

    public function keySecret(): ?string
    {
        $value = config('services.razorpay.key_secret');

        return is_string($value) && trim($value) !== '' ? trim($value) : null;
    }

    public function webhookSecret(): ?string
    {
        $value = config('services.razorpay.webhook_secret');

        return is_string($value) && trim($value) !== '' ? trim($value) : null;
    }

    public function currency(): string
    {
        $value = config('services.razorpay.currency', 'INR');

        return is_string($value) && trim($value) !== '' ? strtoupper(trim($value)) : 'INR';
    }

    public function isConfigured(): bool
    {
        return $this->keyId() !== null && $this->keySecret() !== null;
    }

    public function mode(): string
    {
        if (! $this->isConfigured()) {
            return 'unconfigured';
        }

        return str_starts_with((string) $this->keyId(), 'rzp_live_') ? 'live' : 'test';
    }

    /**
     * @return array<string, mixed>
     */
    public function createOrder(Donation $donation): array
    {
        if (! $this->isConfigured()) {
            throw new RuntimeException('Razorpay payment gateway is not configured.');
        }

        $payload = [
            'amount' => $donation->amount * 100,
            'currency' => $this->currency(),
            'receipt' => 'HDT-ORD-'.$donation->id,
            'notes' => [
                'donation_id' => (string) $donation->id,
                'cause' => mb_substr($donation->cause, 0, 120),
                'frequency' => $donation->frequency,
                'donor_name' => mb_substr($donation->donor_name, 0, 100),
            ],
        ];

        $response = Http::withBasicAuth((string) $this->keyId(), (string) $this->keySecret())
            ->acceptJson()
            ->timeout(15)
            ->post(self::API_BASE.'/orders', $payload);

        if (! $response->successful()) {
            Log::error('Razorpay order creation failed', [
                'donation_id' => $donation->id,
                'status' => $response->status(),
                'body' => $response->json(),
            ]);

            $errorDesc = data_get($response->json(), 'error.description', 'Unable to initiate payment order.');
            throw new RuntimeException((string) $errorDesc);
        }

        $data = $response->json();
        if (! is_array($data) || empty($data['id'])) {
            throw new RuntimeException('Invalid order response received from Razorpay.');
        }

        return $data;
    }

    /**
     * @return array<string, mixed>|null
     */
    public function fetchPayment(string $paymentId): ?array
    {
        if (! $this->isConfigured() || trim($paymentId) === '') {
            return null;
        }

        try {
            $response = Http::withBasicAuth((string) $this->keyId(), (string) $this->keySecret())
                ->acceptJson()
                ->timeout(12)
                ->get(self::API_BASE.'/payments/'.urlencode($paymentId));

            if (! $response->successful()) {
                Log::warning('Razorpay fetchPayment non-2xx', [
                    'payment_id' => $paymentId,
                    'status' => $response->status(),
                ]);

                return null;
            }

            $json = $response->json();

            return is_array($json) ? $json : null;
        } catch (Throwable $e) {
            Log::warning('Razorpay fetchPayment failed', [
                'payment_id' => $paymentId,
                'error' => $e->getMessage(),
            ]);

            return null;
        }
    }

    public function verifyPaymentSignature(string $orderId, string $paymentId, string $signature): bool
    {
        $secret = $this->keySecret();
        if ($secret === null || $orderId === '' || $paymentId === '' || $signature === '') {
            return false;
        }

        $expected = hash_hmac('sha256', "{$orderId}|{$paymentId}", $secret);

        return hash_equals($expected, $signature);
    }

    public function verifyWebhookSignature(string $rawPayload, string $signature): bool
    {
        $secret = $this->webhookSecret();
        if ($secret === null || $rawPayload === '' || $signature === '') {
            return false;
        }

        $expected = hash_hmac('sha256', $rawPayload, $secret);

        return hash_equals($expected, $signature);
    }

    /**
     * Idempotently finalize a verified Razorpay payment, issue a Section 354(4) receipt,
     * send receipt email, and update campaign progress totals.
     *
     * @param  array<string, mixed>  $paymentData
     */
    public function finalizeDonationPayment(
        Donation $donation,
        string $paymentId,
        array $paymentData = [],
        ?string $signature = null,
        string $source = 'checkout',
    ): Donation {
        $didFinalize = false;

        $finalized = DB::transaction(function () use (
            $donation,
            $paymentId,
            $paymentData,
            $signature,
            $source,
            &$didFinalize,
        ): Donation {
            /** @var Donation $locked */
            $locked = Donation::whereKey($donation->id)->lockForUpdate()->firstOrFail();

            if ($locked->status === 'receipt_issued' && $locked->receipt_number) {
                return $locked;
            }

            if (
                isset($paymentData['order_id'])
                && $locked->gateway_order_id
                && (string) $paymentData['order_id'] !== (string) $locked->gateway_order_id
            ) {
                throw new RuntimeException('Payment order ID does not match this donation record.');
            }

            if (isset($paymentData['status']) && ! in_array(strtolower((string) $paymentData['status']), ['captured'], true)) {
                throw new RuntimeException('Payment is not yet captured at the gateway.');
            }

            if (! isset($paymentData['amount']) || (int) $paymentData['amount'] !== $locked->amount * 100) {
                throw new RuntimeException('Payment amount could not be verified or does not match the donation record.');
            }

            if (
                isset($paymentData['currency'])
                && strtoupper((string) $paymentData['currency']) !== $this->currency()
            ) {
                throw new RuntimeException('Payment currency does not match expected currency.');
            }

            $method = strtolower((string) ($paymentData['method'] ?? 'upi'));
            $paymentMode = $this->mapPaymentMode($method);
            $rrn = data_get($paymentData, 'acquirer_data.rrn')
                ?? data_get($paymentData, 'acquirer_data.upi_transaction_id');
            $transactionRef = is_string($rrn) && trim($rrn) !== '' ? trim($rrn) : $paymentId;

            $meta = array_filter([
                'source' => $source,
                'vpa' => $paymentData['vpa'] ?? null,
                'bank' => $paymentData['bank'] ?? null,
                'wallet' => $paymentData['wallet'] ?? null,
                'rrn' => data_get($paymentData, 'acquirer_data.rrn'),
                'upi_transaction_id' => data_get($paymentData, 'acquirer_data.upi_transaction_id'),
                'card_network' => data_get($paymentData, 'card.network'),
                'card_last4' => data_get($paymentData, 'card.last4'),
                'fee' => $paymentData['fee'] ?? null,
                'tax' => $paymentData['tax'] ?? null,
            ], static fn ($v) => $v !== null && $v !== '');

            $receiptNumber = Donation::generateReceiptNumber($paymentMode);

            $locked->update([
                'receipt_number' => $receiptNumber,
                'payment_mode' => $paymentMode,
                'gateway' => 'razorpay',
                'gateway_payment_id' => $paymentId,
                'gateway_signature' => $signature ?: $locked->gateway_signature,
                'gateway_method' => $method,
                'gateway_status' => (string) ($paymentData['status'] ?? 'captured'),
                'gateway_meta' => array_merge($locked->gateway_meta ?? [], $meta),
                'transaction_ref' => $transactionRef,
                'status' => 'receipt_issued',
                'payment_verified_at' => now(),
                'receipt_issued_at' => now(),
            ]);

            $didFinalize = true;

            return $locked->fresh();
        });

        if ($didFinalize) {
            Program::recordConfirmedDonationForCause($finalized->cause);
            $this->mailService->sendDonationReceiptEmail($finalized);
            AuditLogService::record(
                action: 'donation.receipt_issued',
                description: "Online receipt {$finalized->receipt_number} issued via {$source} (₹{$finalized->amount})",
                subject: $finalized,
                newValues: [
                    'receipt_number' => $finalized->receipt_number,
                    'amount' => $finalized->amount,
                    'payment_mode' => $finalized->payment_mode,
                    'gateway_payment_id' => $finalized->gateway_payment_id,
                ],
            );
        }

        return $finalized;
    }

    /**
     * Record a failed or cancelled gateway attempt without overriding already-verified receipts.
     *
     * @param  array<string, mixed>  $errorData
     */
    public function markDonationFailed(Donation $donation, array $errorData = []): Donation
    {
        return DB::transaction(function () use ($donation, $errorData): Donation {
            /** @var Donation $locked */
            $locked = Donation::whereKey($donation->id)->lockForUpdate()->firstOrFail();

            if ($locked->status === 'receipt_issued') {
                return $locked;
            }

            $meta = array_filter([
                'error_code' => $errorData['code'] ?? null,
                'error_reason' => $errorData['reason'] ?? null,
                'error_description' => $errorData['description'] ?? null,
                'error_step' => $errorData['step'] ?? null,
            ], static fn ($v) => $v !== null && $v !== '');

            $locked->update([
                'status' => 'payment_failed',
                'gateway_status' => 'failed',
                'gateway_payment_id' => $locked->gateway_payment_id ?: ($errorData['payment_id'] ?? null),
                'gateway_meta' => array_merge($locked->gateway_meta ?? [], $meta),
            ]);

            return $locked->fresh();
        });
    }

    private function mapPaymentMode(string $method): string
    {
        return match ($method) {
            'upi' => 'online_upi',
            'card' => 'online_card',
            'netbanking' => 'online_netbanking',
            'wallet' => 'online_wallet',
            default => 'online_gateway',
        };
    }
}
