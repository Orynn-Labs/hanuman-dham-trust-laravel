<?php

namespace App\Http\Controllers;

use App\Models\Donation;
use App\Models\MemberProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class VerifyDocumentController extends Controller
{
    public function showMemberVerification(): Response
    {
        return Inertia::render('Verify/MemberSearch', [
            'searched' => false,
            'found' => false,
            'filters' => [
                'membership_number' => '',
                'date_of_birth' => '',
            ],
            'member' => null,
        ]);
    }

    public function checkMemberVerification(Request $request): Response
    {
        $validated = $request->validate([
            'membership_number' => ['required', 'string', 'max:60'],
            'date_of_birth' => ['required', 'date'],
        ]);

        $normalizedNumber = strtoupper(trim($validated['membership_number']));
        $dob = Carbon::parse($validated['date_of_birth'])->toDateString();

        $profile = MemberProfile::with('user')
            ->whereRaw('UPPER(membership_number) = ?', [$normalizedNumber])
            ->first();

        $matched = $profile
            && $profile->date_of_birth
            && $profile->date_of_birth->toDateString() === $dob;

        return Inertia::render('Verify/MemberSearch', [
            'searched' => true,
            'found' => $matched,
            'filters' => [
                'membership_number' => $normalizedNumber,
                'date_of_birth' => $dob,
            ],
            'member' => $matched ? $this->serializeMember($profile) : null,
        ]);
    }

    public function verifyMember(string $membershipNumber): Response
    {
        $profile = MemberProfile::with('user')
            ->where('membership_number', $membershipNumber)
            ->first();

        return Inertia::render('Verify/Member', [
            'membershipNumber' => $membershipNumber,
            'found' => (bool) $profile,
            'member' => $profile ? $this->serializeMember($profile) : null,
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

    /**
     * @return array<string, mixed>
     */
    private function serializeMember(MemberProfile $profile): array
    {
        return [
            'name' => $profile->user?->name,
            'membership_number' => $profile->membership_number,
            'membership_tier' => $profile->membership_tier,
            'designation' => $profile->designation,
            'city' => $profile->city,
            'state' => $profile->state,
            'photo_path' => $profile->photo_path,
            'status' => $profile->status,
            'id_card_status' => $profile->id_card_status,
            'valid_from' => optional($profile->valid_from)->format('d M Y'),
            'valid_until' => optional($profile->valid_until)->format('d M Y'),
        ];
    }
}
