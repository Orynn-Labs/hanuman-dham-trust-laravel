<?php

namespace App\Http\Controllers;

use App\Models\Donation;
use App\Models\DonationPledge;
use App\Services\ActionMailService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class DonationPledgeController extends Controller
{
    public function store(Request $request, ActionMailService $mailService): RedirectResponse
    {
        $validated = $request->validate([
            'amount' => ['required', 'integer', 'min:101', 'max:10000000'],
            'frequency' => ['required', 'in:One-Time,Monthly'],
            'cause' => ['required', 'string', 'max:180'],
            'donor_name' => ['nullable', 'string', 'max:120'],
            'donor_email' => ['nullable', 'email', 'max:160'],
            'donor_phone' => ['nullable', 'string', 'max:40'],
            'donor_address' => ['nullable', 'string', 'max:300'],
            'donor_city' => ['nullable', 'string', 'max:80'],
            'donor_pan' => ['nullable', 'string', 'max:20'],
            'transaction_ref' => ['nullable', 'string', 'max:120'],
            'show_in_donor_list' => ['nullable', 'boolean'],
            'hide_amount_publicly' => ['nullable', 'boolean'],
        ]);

        $pledge = DonationPledge::create([
            'amount' => $validated['amount'],
            'frequency' => $validated['frequency'],
            'cause' => $validated['cause'],
        ]);

        $donation = Donation::create([
            'donation_pledge_id' => $pledge->id,
            'user_id' => $request->user()?->id,
            'donor_name' => trim((string) ($validated['donor_name'] ?? '')) ?: ($request->user()?->name ?? 'Devotee Supporter'),
            'donor_email' => $validated['donor_email'] ?? $request->user()?->email,
            'donor_phone' => $validated['donor_phone'] ?? $request->user()?->phone,
            'donor_address' => $validated['donor_address'] ?? null,
            'donor_city' => $validated['donor_city'] ?? null,
            'donor_pan' => ! empty($validated['donor_pan']) ? strtoupper($validated['donor_pan']) : null,
            'amount' => $validated['amount'],
            'frequency' => $validated['frequency'],
            'cause' => $validated['cause'],
            'payment_mode' => 'online_upi',
            'transaction_ref' => $validated['transaction_ref'] ?? null,
            'status' => 'pledged',
            'show_in_donor_list' => (bool) ($validated['show_in_donor_list'] ?? true),
            'hide_amount_publicly' => (bool) ($validated['hide_amount_publicly'] ?? false),
            'donated_at' => now(),
        ]);

        $mailService->sendDonationPledgeEmails($donation);

        return back()->with('pledge', [
            'id' => $pledge->id,
            'donation_id' => $donation->id,
            'amount' => $pledge->amount,
            'frequency' => $pledge->frequency,
            'cause' => $pledge->cause,
        ]);
    }
}
