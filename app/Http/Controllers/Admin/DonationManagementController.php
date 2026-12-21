<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Donation;
use App\Models\Program;
use App\Services\ActionMailService;
use App\Services\AuditLogService;
use App\Services\DocumentService;
use App\Services\RazorpayService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class DonationManagementController extends Controller
{
    public function index(RazorpayService $razorpay): Response
    {
        $donations = Donation::with('issuer')->orderByDesc('id')->get();

        return Inertia::render('Admin/Donations', [
            'donations' => $donations,
            'summary' => [
                'total_verified' => (int) Donation::where('status', 'receipt_issued')->sum('amount'),
                'total_online' => (int) Donation::where('status', 'receipt_issued')
                    ->whereNotIn('payment_mode', ['cash', 'cheque'])
                    ->sum('amount'),
                'total_cash' => (int) Donation::where('status', 'receipt_issued')->where('payment_mode', 'cash')->sum('amount'),
                'total_cheque' => (int) Donation::where('status', 'receipt_issued')->where('payment_mode', 'cheque')->sum('amount'),
                'pending_count' => Donation::whereIn('status', ['pledged', 'payment_pending'])->count(),
                'receipt_count' => Donation::where('status', 'receipt_issued')->count(),
            ],
            'gateway' => [
                'configured' => $razorpay->isConfigured(),
                'mode' => $razorpay->mode(),
                'webhook_configured' => $razorpay->webhookSecret() !== null,
            ],
        ]);
    }

    public function storeCashDonation(Request $request, ActionMailService $mailService): RedirectResponse
    {
        $validated = $request->validate([
            'donor_name' => ['required', 'string', 'max:120'],
            'donor_email' => ['nullable', 'email', 'max:160'],
            'donor_phone' => ['nullable', 'string', 'max:40'],
            'donor_address' => ['nullable', 'string', 'max:300'],
            'donor_city' => ['nullable', 'string', 'max:80'],
            'donor_pan' => ['nullable', 'string', 'regex:/^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/'],
            'amount' => ['required', 'integer', 'min:1', 'max:10000000'],
            'cause' => ['required', 'string', 'max:180'],
            'payment_mode' => ['required', 'in:cash,cheque'],
            'cash_book_ref' => ['nullable', 'string', 'max:80'],
            'collected_by' => ['required', 'string', 'max:120'],
            'donated_at' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:500'],
            'show_in_donor_list' => ['nullable', 'boolean'],
            'hide_amount_publicly' => ['nullable', 'boolean'],
        ]);

        $receiptNumber = Donation::generateReceiptNumber($validated['payment_mode']);

        $donation = Donation::create([
            'receipt_number' => $receiptNumber,
            'donor_name' => $validated['donor_name'],
            'donor_email' => $validated['donor_email'] ?? null,
            'donor_phone' => $validated['donor_phone'] ?? null,
            'donor_address' => $validated['donor_address'] ?? null,
            'donor_city' => $validated['donor_city'] ?? 'Bareilly',
            'donor_pan' => ! empty($validated['donor_pan']) ? strtoupper($validated['donor_pan']) : null,
            'amount' => $validated['amount'],
            'frequency' => 'One-Time',
            'cause' => $validated['cause'],
            'payment_mode' => $validated['payment_mode'],
            'cash_book_ref' => $validated['cash_book_ref'] ?? null,
            'collected_by' => $validated['collected_by'],
            'notes' => $validated['notes'] ?? null,
            'status' => 'receipt_issued',
            'show_in_donor_list' => (bool) ($validated['show_in_donor_list'] ?? true),
            'hide_amount_publicly' => (bool) ($validated['hide_amount_publicly'] ?? false),
            'donated_at' => $validated['donated_at'] ?? now(),
            'receipt_issued_at' => now(),
            'issued_by' => $request->user()->id,
        ]);

        $mailService->sendDonationReceiptEmail($donation);
        Program::recordConfirmedDonationForCause($donation->cause);
        AuditLogService::record(
            action: 'donation.cash_receipt_issued',
            description: "Recorded {$donation->payment_mode} donation & issued receipt {$receiptNumber} (₹{$donation->amount})",
            subject: $donation,
            newValues: ['receipt_number' => $receiptNumber, 'amount' => $donation->amount, 'payment_mode' => $donation->payment_mode],
        );

        return back()->with('success', "Cash Donation Receipt {$receiptNumber} issued successfully.");
    }

    public function issueReceipt(
        Request $request,
        Donation $donation,
        ActionMailService $mailService,
    ): RedirectResponse {
        if ($donation->status === 'receipt_issued' && $donation->receipt_number) {
            return back()->with('error', 'Receipt already issued for this donation.');
        }

        $validated = $request->validate([
            'transaction_ref' => ['nullable', 'string', 'max:120'],
            'donor_pan' => ['nullable', 'string', 'regex:/^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/'],
        ]);

        $receiptNumber = Donation::generateReceiptNumber($donation->payment_mode);

        $donation->update([
            'receipt_number' => $receiptNumber,
            'transaction_ref' => ($validated['transaction_ref'] ?? null) ?: $donation->transaction_ref,
            'donor_pan' => ! empty($validated['donor_pan']) ? strtoupper($validated['donor_pan']) : $donation->donor_pan,
            'status' => 'receipt_issued',
            'receipt_issued_at' => now(),
            'issued_by' => $request->user()->id,
        ]);

        $mailService->sendDonationReceiptEmail($donation);
        Program::recordConfirmedDonationForCause($donation->cause);
        AuditLogService::record(
            action: 'donation.receipt_issued',
            description: "Verified & issued receipt {$receiptNumber} for donation #{$donation->id} (₹{$donation->amount})",
            subject: $donation,
            newValues: ['receipt_number' => $receiptNumber, 'amount' => $donation->amount],
        );

        return back()->with('success', "Official Donation Receipt {$receiptNumber} issued and emailed.");
    }

    public function cancelDonation(
        Request $request,
        Donation $donation,
        ActionMailService $mailService,
    ): RedirectResponse {
        $validated = $request->validate([
            'status' => ['required', 'in:cancelled,refunded'],
            'reason' => ['required', 'string', 'min:5', 'max:500'],
            'refund_id' => ['nullable', 'string', 'max:100'],
            'refund_amount' => ['nullable', 'integer', 'min:1', 'max:'.$donation->amount],
        ]);

        if (in_array($donation->status, ['cancelled', 'refunded'], true)) {
            return back()->with('error', 'This donation is already cancelled or refunded.');
        }

        $oldStatus = $donation->status;
        $donation->update([
            'status' => $validated['status'],
            'cancelled_at' => now(),
            'cancelled_by' => $request->user()->id,
            'cancellation_reason' => $validated['reason'],
            'refund_id' => $validated['refund_id'] ?? $donation->refund_id,
            'refund_amount' => $validated['status'] === 'refunded'
                ? ($validated['refund_amount'] ?? $donation->amount)
                : $donation->refund_amount,
            'show_in_donor_list' => false,
        ]);

        Program::recordConfirmedDonationForCause($donation->cause);
        $mailService->sendDonationCancelledEmail($donation);

        AuditLogService::record(
            action: "donation.{$validated['status']}",
            description: 'Donation '.($donation->receipt_number ?: "#{$donation->id}")." marked {$validated['status']}: {$validated['reason']}",
            subject: $donation,
            oldValues: ['status' => $oldStatus],
            newValues: ['status' => $validated['status'], 'reason' => $validated['reason'], 'refund_amount' => $donation->refund_amount],
        );

        return back()->with('success', 'Donation marked as '.ucfirst($validated['status']).' and logged in audit trail.');
    }

    public function toggleDonorListVisibility(Donation $donation): RedirectResponse
    {
        $donation->update([
            'show_in_donor_list' => ! $donation->show_in_donor_list,
        ]);

        return back()->with('success', 'Donor list visibility updated.');
    }

    public function downloadReceiptPdf(
        Request $request,
        Donation $donation,
        DocumentService $documents,
    ): HttpResponse {
        abort_unless($donation->status === 'receipt_issued' && $donation->receipt_number, 404);

        $safeFilename = str_replace('/', '-', (string) $donation->receipt_number);
        $pdf = $documents->donationReceiptPdf($donation);
        $filename = "Receipt-{$safeFilename}.pdf";

        return $request->boolean('preview')
            ? $pdf->stream($filename)
            : $pdf->download($filename);
    }
}
