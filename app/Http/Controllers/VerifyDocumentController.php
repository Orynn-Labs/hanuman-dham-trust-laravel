<?php

namespace App\Http\Controllers;

use App\Models\Donation;
use App\Models\MemberProfile;
use Inertia\Inertia;
use Inertia\Response;

class VerifyDocumentController extends Controller
{
    public function verifyMember(string $membershipNumber): Response
    {
        $profile = MemberProfile::with('user')
            ->where('membership_number', $membershipNumber)
            ->first();

        return Inertia::render('Verify/Member', [
            'membershipNumber' => $membershipNumber,
            'found' => (bool) $profile,
            'member' => $profile ? [
                'name' => $profile->user?->name,
                'membership_number' => $profile->membership_number,
                'membership_tier' => $profile->membership_tier,
                'designation' => $profile->designation,
                'city' => $profile->city,
                'status' => $profile->status,
                'id_card_status' => $profile->id_card_status,
                'valid_from' => optional($profile->valid_from)->format('d M Y'),
                'valid_until' => optional($profile->valid_until)->format('d M Y'),
            ] : null,
        ]);
    }

    public function verifyReceipt(string $receiptNumber): Response
    {
        $donation = Donation::where('receipt_number', $receiptNumber)
            ->where('status', 'receipt_issued')
            ->first();

        return Inertia::render('Verify/Receipt', [
            'receiptNumber' => $receiptNumber,
            'found' => (bool) $donation,
            'donation' => $donation ? [
                'receipt_number' => $donation->receipt_number,
                'donor_name' => $donation->donor_name,
                'amount' => $donation->amount,
                'cause' => $donation->cause,
                'payment_mode' => $donation->payment_mode,
                'donated_at' => optional($donation->donated_at)->format('d M Y'),
                'receipt_issued_at' => optional($donation->receipt_issued_at)->format('d M Y'),
            ] : null,
        ]);
    }
}
