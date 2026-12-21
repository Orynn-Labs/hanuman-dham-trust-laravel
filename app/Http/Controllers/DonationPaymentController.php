<?php

namespace App\Http\Controllers;

use App\Models\Donation;
use App\Models\DonationPledge;
use App\Models\Program;
use App\Models\SiteSetting;
use App\Models\WebhookEvent;
use App\Services\AuditLogService;
use App\Services\DocumentService;
use App\Services\RazorpayService;
use App\Support\TrustCatalog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\URL;
use RuntimeException;
use Throwable;

class DonationPaymentController extends Controller
{
    public function createOrder(Request $request, RazorpayService $razorpay): JsonResponse
    {
        if (! $razorpay->isConfigured()) {
            return response()->json([
                'message' => 'Online payment gateway is currently unavailable. Please use Direct UPI / Bank Transfer.',
            ], 503);
        }

        $validated = $request->validate([
            'amount' => ['required', 'integer', 'min:101', 'max:10000000'],
            'frequency' => ['required', 'in:One-Time,Monthly'],
            'cause' => ['required', 'string', 'max:180'],
            'donor_name' => ['required', 'string', 'min:2', 'max:120'],
            'donor_email' => ['required', 'email', 'max:160'],
            'donor_phone' => ['required', 'string', 'min:10', 'max:40'],
            'donor_address' => ['nullable', 'string', 'max:300'],
            'donor_city' => ['nullable', 'string', 'max:80'],
            'donor_pan' => ['nullable', 'string', 'regex:/^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/'],
            'show_in_donor_list' => ['nullable', 'boolean'],
            'hide_amount_publicly' => ['nullable', 'boolean'],
        ], [
            'donor_pan.regex' => 'Please enter a valid 10-character PAN (e.g. ABCDE1234F).',
        ]);

        $pledge = DonationPledge::create([
            'amount' => $validated['amount'],
            'frequency' => $validated['frequency'],
            'cause' => $validated['cause'],
        ]);

        $donation = Donation::create([
            'donation_pledge_id' => $pledge->id,
            'user_id' => $request->user()?->id,
            'donor_name' => trim($validated['donor_name']),
            'donor_email' => trim($validated['donor_email']),
            'donor_phone' => trim($validated['donor_phone']),
            'donor_address' => $validated['donor_address'] ?? null,
            'donor_city' => $validated['donor_city'] ?? null,
            'donor_pan' => ! empty($validated['donor_pan']) ? strtoupper(trim($validated['donor_pan'])) : null,
            'amount' => $validated['amount'],
            'frequency' => $validated['frequency'],
            'cause' => $validated['cause'],
            'payment_mode' => 'online_upi',
            'gateway' => 'razorpay',
            'gateway_status' => 'creating',
            'status' => 'payment_pending',
            'show_in_donor_list' => (bool) ($validated['show_in_donor_list'] ?? true),
            'hide_amount_publicly' => (bool) ($validated['hide_amount_publicly'] ?? false),
            'donated_at' => now(),
        ]);

        try {
            $order = $razorpay->createOrder($donation);
        } catch (RuntimeException $e) {
            $donation->update([
                'gateway_status' => 'order_failed',
                'status' => 'payment_failed',
                'gateway_meta' => ['error_description' => $e->getMessage()],
            ]);

            return response()->json([
                'message' => 'Could not initialize payment checkout. Please try again or use Direct UPI.',
            ], 502);
        }

        $donation->update([
            'gateway_order_id' => (string) $order['id'],
            'gateway_status' => (string) ($order['status'] ?? 'created'),
        ]);

        $identity = SiteSetting::getJson('trust_identity');

        return response()->json([
            'donation_id' => $donation->id,
            'order_id' => (string) $order['id'],
            'amount' => (int) ($order['amount'] ?? $donation->amount * 100),
            'currency' => (string) ($order['currency'] ?? $razorpay->currency()),
            'key_id' => $razorpay->keyId(),
            'name' => $identity['name'] ?? TrustCatalog::TRUST_NAME,
            'description' => mb_substr($donation->cause, 0, 200),
            'image' => url('/images/trust-logo.jpg'),
            'prefill' => [
                'name' => $donation->donor_name,
                'email' => $donation->donor_email,
                'contact' => $donation->donor_phone,
            ],
            'notes' => [
                'donation_id' => (string) $donation->id,
                'cause' => $donation->cause,
                'frequency' => $donation->frequency,
            ],
        ]);
    }

    public function verifyPayment(Request $request, RazorpayService $razorpay): JsonResponse
    {
        $validated = $request->validate([
            'donation_id' => ['required', 'integer', 'exists:donations,id'],
            'razorpay_order_id' => ['required', 'string', 'max:100'],
            'razorpay_payment_id' => ['required', 'string', 'max:100'],
            'razorpay_signature' => ['required', 'string', 'max:255'],
        ]);

        $donation = Donation::whereKey($validated['donation_id'])
            ->where('gateway', 'razorpay')
            ->where('gateway_order_id', $validated['razorpay_order_id'])
            ->first();

        if (! $donation) {
            return response()->json([
                'message' => 'Matching payment order was not found.',
            ], 404);
        }

        if (! $razorpay->verifyPaymentSignature(
            $validated['razorpay_order_id'],
            $validated['razorpay_payment_id'],
            $validated['razorpay_signature'],
        )) {
            Log::warning('Razorpay signature verification failed', [
                'donation_id' => $donation->id,
                'order_id' => $validated['razorpay_order_id'],
                'payment_id' => $validated['razorpay_payment_id'],
            ]);

            return response()->json([
                'message' => 'Payment signature verification failed. Please contact the Trust office if money was debited.',
            ], 422);
        }

        if ($donation->status === 'receipt_issued' && $donation->receipt_number) {
            return response()->json([
                'verified' => true,
                'donation_id' => $donation->id,
                'receipt_number' => $donation->receipt_number,
                'amount' => $donation->amount,
                'frequency' => $donation->frequency,
                'cause' => $donation->cause,
                'payment_mode' => $donation->payment_mode,
                'payment_id' => $donation->gateway_payment_id,
                'transaction_ref' => $donation->transaction_ref,
                'verify_url' => route('verify.receipt', ['receiptNumber' => $donation->receipt_number]),
            ]);
        }

        $paymentDetails = $razorpay->fetchPayment($validated['razorpay_payment_id']);

        if ($paymentDetails === null) {
            return response()->json([
                'message' => 'Could not confirm payment status with Razorpay right now. If money was debited, your receipt will be issued automatically once confirmed via webhook.',
            ], 502);
        }

        if (isset($paymentDetails['status']) && $paymentDetails['status'] === 'failed') {
            $razorpay->markDonationFailed($donation, [
                'payment_id' => $validated['razorpay_payment_id'],
                'code' => $paymentDetails['error_code'] ?? null,
                'reason' => $paymentDetails['error_reason'] ?? null,
                'description' => $paymentDetails['error_description'] ?? 'Payment failed at gateway.',
            ]);

            return response()->json([
                'message' => 'This payment failed at the gateway. No receipt was issued.',
            ], 422);
        }

        if (strtolower((string) ($paymentDetails['status'] ?? '')) !== 'captured') {
            return response()->json([
                'message' => 'Payment is authorized/pending capture. Your receipt will be generated automatically once Razorpay captures the payment.',
            ], 422);
        }

        try {
            $finalized = $razorpay->finalizeDonationPayment(
                donation: $donation,
                paymentId: $validated['razorpay_payment_id'],
                paymentData: $paymentDetails,
                signature: $validated['razorpay_signature'],
                source: 'checkout',
            );
        } catch (RuntimeException $e) {
            Log::error('Razorpay payment finalization error', [
                'donation_id' => $donation->id,
                'payment_id' => $validated['razorpay_payment_id'],
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'message' => $e->getMessage(),
            ], 422);
        }

        return response()->json([
            'verified' => true,
            'donation_id' => $finalized->id,
            'receipt_number' => $finalized->receipt_number,
            'amount' => $finalized->amount,
            'frequency' => $finalized->frequency,
            'cause' => $finalized->cause,
            'payment_mode' => $finalized->payment_mode,
            'payment_id' => $finalized->gateway_payment_id,
            'transaction_ref' => $finalized->transaction_ref,
            'verify_url' => route('verify.receipt', ['receiptNumber' => $finalized->receipt_number]),
            'receipt_pdf_url' => URL::temporarySignedRoute(
                'donate.receipt-pdf',
                now()->addDays(7),
                ['donation' => $finalized->id]
            ),
        ]);
    }

    public function downloadSignedReceiptPdf(Donation $donation, DocumentService $documents): Response
    {
        abort_unless($donation->status === 'receipt_issued' && $donation->receipt_number, 404);

        $safeFilename = str_replace('/', '-', (string) $donation->receipt_number);

        return $documents->donationReceiptPdf($donation)->download("Receipt-{$safeFilename}.pdf");
    }

    public function recordFailure(Request $request, RazorpayService $razorpay): JsonResponse
    {
        $validated = $request->validate([
            'donation_id' => ['required', 'integer', 'exists:donations,id'],
            'razorpay_order_id' => ['required', 'string', 'max:100'],
            'error_code' => ['nullable', 'string', 'max:80'],
            'error_reason' => ['nullable', 'string', 'max:120'],
            'error_description' => ['nullable', 'string', 'max:300'],
            'payment_id' => ['nullable', 'string', 'max:100'],
        ]);

        $donation = Donation::whereKey($validated['donation_id'])
            ->where('gateway', 'razorpay')
            ->where('gateway_order_id', $validated['razorpay_order_id'])
            ->first();

        if (! $donation) {
            return response()->json(['recorded' => false], 404);
        }

        $razorpay->markDonationFailed($donation, [
            'payment_id' => $validated['payment_id'] ?? null,
            'code' => $validated['error_code'] ?? null,
            'reason' => $validated['error_reason'] ?? null,
            'description' => $validated['error_description'] ?? 'Payment cancelled or failed.',
        ]);

        return response()->json(['recorded' => true]);
    }

    public function handleWebhook(Request $request, RazorpayService $razorpay): JsonResponse
    {
        $signature = (string) $request->header('X-Razorpay-Signature', '');
        $rawBody = $request->getContent();

        if (! $razorpay->verifyWebhookSignature($rawBody, $signature)) {
            Log::warning('Invalid Razorpay webhook signature received.');

            return response()->json(['message' => 'Invalid signature.'], 400);
        }

        $payload = json_decode($rawBody, true);
        if (! is_array($payload)) {
            return response()->json(['message' => 'Invalid JSON payload.'], 400);
        }

        $event = (string) ($payload['event'] ?? '');
        $eventId = $request->header('X-Razorpay-Event-Id') ?: null;
        $paymentEntity = data_get($payload, 'payload.payment.entity');
        $orderEntity = data_get($payload, 'payload.order.entity');
        $refundEntity = data_get($payload, 'payload.refund.entity');

        $orderId = (string) ($paymentEntity['order_id'] ?? $orderEntity['id'] ?? '');
        $paymentId = (string) ($paymentEntity['id'] ?? $refundEntity['payment_id'] ?? '');

        $webhookLog = null;
        try {
            $webhookLog = WebhookEvent::create([
                'provider' => 'razorpay',
                'event_id' => $eventId,
                'event_type' => $event,
                'order_id' => $orderId ?: null,
                'payment_id' => $paymentId ?: null,
                'payload' => $payload,
                'status' => 'received',
            ]);
        } catch (Throwable) {
            if ($eventId) {
                return response()->json(['status' => 'duplicate_ignored']);
            }
        }

        $donation = null;
        if ($orderId !== '') {
            $donation = Donation::where('gateway', 'razorpay')
                ->where('gateway_order_id', $orderId)
                ->first();
        } elseif ($paymentId !== '') {
            $donation = Donation::where('gateway', 'razorpay')
                ->where('gateway_payment_id', $paymentId)
                ->first();
        }

        if (! $donation) {
            $webhookLog?->update(['status' => 'unmatched', 'processed_at' => now()]);

            return response()->json(['status' => 'unmatched']);
        }

        if (in_array($event, ['payment.captured', 'order.paid'], true) && $paymentId !== '') {
            try {
                $razorpay->finalizeDonationPayment(
                    donation: $donation,
                    paymentId: $paymentId,
                    paymentData: is_array($paymentEntity) ? $paymentEntity : [],
                    source: 'webhook:'.$event,
                );
                $webhookLog?->update(['status' => 'processed', 'processed_at' => now()]);
            } catch (RuntimeException $e) {
                $webhookLog?->update(['status' => 'failed', 'error_message' => $e->getMessage(), 'processed_at' => now()]);
                Log::error('Razorpay webhook finalization error', [
                    'event' => $event,
                    'donation_id' => $donation->id,
                    'order_id' => $orderId,
                    'error' => $e->getMessage(),
                ]);

                return response()->json(['message' => $e->getMessage()], 422);
            }
        } elseif ($event === 'payment.failed') {
            $razorpay->markDonationFailed($donation, [
                'payment_id' => $paymentId ?: null,
                'code' => is_array($paymentEntity) ? ($paymentEntity['error_code'] ?? null) : null,
                'reason' => is_array($paymentEntity) ? ($paymentEntity['error_reason'] ?? null) : null,
                'description' => is_array($paymentEntity) ? ($paymentEntity['error_description'] ?? null) : null,
            ]);
            $webhookLog?->update(['status' => 'processed', 'processed_at' => now()]);
        } elseif (in_array($event, ['refund.processed', 'refund.created'], true) && is_array($refundEntity)) {
            $refundAmountInr = isset($refundEntity['amount']) ? (int) round(((int) $refundEntity['amount']) / 100) : $donation->amount;
            $donation->update([
                'status' => $event === 'refund.processed' ? 'refunded' : $donation->status,
                'refund_id' => (string) ($refundEntity['id'] ?? $donation->refund_id),
                'refund_amount' => $refundAmountInr,
                'cancelled_at' => $event === 'refund.processed' ? ($donation->cancelled_at ?? now()) : $donation->cancelled_at,
                'cancellation_reason' => $donation->cancellation_reason ?: 'Refunded via Razorpay',
            ]);
            if ($event === 'refund.processed') {
                Program::recordConfirmedDonationForCause($donation->cause);
                AuditLogService::record(
                    action: 'donation.refunded_webhook',
                    description: "Donation {$donation->receipt_number} marked refunded via Razorpay webhook (₹{$refundAmountInr})",
                    subject: $donation,
                );
            }
            $webhookLog?->update(['status' => 'processed', 'processed_at' => now()]);
        } else {
            $webhookLog?->update(['status' => 'ignored', 'processed_at' => now()]);
        }

        return response()->json(['status' => 'ok']);
    }
}
