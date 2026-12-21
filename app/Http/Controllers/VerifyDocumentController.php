<?php

namespace App\Http\Controllers;

use App\Models\Certificate;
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
        $normalized = strtoupper(trim($membershipNumber));
        $profile = MemberProfile::with('user')
            ->whereRaw('UPPER(membership_number) = ?', [$normalized])
            ->first();

        return Inertia::render('Verify/Member', [
            'membershipNumber' => $normalized,
            'found' => (bool) $profile,
            'member' => $profile ? $this->serializeMember($profile) : null,
        ]);
    }

    public function showReceiptVerification(Request $request): Response
    {
        $receiptNumber = strtoupper(trim($request->string('receipt_number')->toString()));
        $searched = $receiptNumber !== '';
        $donation = $searched
            ? Donation::whereRaw('UPPER(receipt_number) = ?', [$receiptNumber])
                ->whereIn('status', ['receipt_issued', 'cancelled', 'refunded'])
                ->first()
            : null;

        return Inertia::render('Verify/Receipt', [
            'receiptNumber' => $receiptNumber,
            'searched' => $searched,
            'found' => (bool) $donation,
            'donation' => $donation ? $this->serializeReceipt($donation) : null,
        ]);
    }

    public function verifyReceipt(string $receiptNumber): Response
    {
        $normalized = strtoupper(trim($receiptNumber));
        $donation = Donation::whereRaw('UPPER(receipt_number) = ?', [$normalized])
            ->whereIn('status', ['receipt_issued', 'cancelled', 'refunded'])
            ->first();

        return Inertia::render('Verify/Receipt', [
            'receiptNumber' => $normalized,
            'searched' => true,
            'found' => (bool) $donation,
            'donation' => $donation ? $this->serializeReceipt($donation) : null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeReceipt(Donation $donation): array
    {
        $maskName = $donation->is_anonymous || ! $donation->show_in_donor_list;

        return [
            'receipt_number' => $donation->receipt_number,
            'donor_name' => $maskName ? 'Anonymous Devotee' : $donation->donor_name,
            'amount' => $donation->hide_amount_publicly ? null : $donation->amount,
            'cause' => $donation->cause,
            'payment_mode' => $donation->payment_mode,
            'status' => $donation->status,
            'donated_at' => optional($donation->donated_at)->format('d M Y'),
            'receipt_issued_at' => optional($donation->receipt_issued_at)->format('d M Y'),
        ];
    }

    public function showCertificateVerification(Request $request): Response
    {
        $certificateNumber = strtoupper(trim($request->string('certificate_number')->toString()));
        $searched = $certificateNumber !== '';
        $certificate = $searched
            ? Certificate::whereRaw('UPPER(certificate_number) = ?', [$certificateNumber])->first()
            : null;

        return Inertia::render('Verify/CertificateSearch', [
            'searched' => $searched,
            'found' => (bool) $certificate,
            'certificateNumber' => $certificateNumber,
            'certificate' => $certificate ? $this->serializeCertificate($certificate) : null,
        ]);
    }

    public function checkCertificateVerification(Request $request): Response
    {
        $validated = $request->validate([
            'certificate_number' => ['required', 'string', 'max:40'],
        ]);

        $certificateNumber = strtoupper(trim($validated['certificate_number']));
        $certificate = Certificate::whereRaw('UPPER(certificate_number) = ?', [$certificateNumber])->first();

        return Inertia::render('Verify/CertificateSearch', [
            'searched' => true,
            'found' => (bool) $certificate,
            'certificateNumber' => $certificateNumber,
            'certificate' => $certificate ? $this->serializeCertificate($certificate) : null,
        ]);
    }

    public function verifyCertificate(string $certificateNumber): Response
    {
        $normalized = strtoupper(trim($certificateNumber));
        $certificate = Certificate::whereRaw('UPPER(certificate_number) = ?', [$normalized])->first();

        return Inertia::render('Verify/Certificate', [
            'certificateNumber' => $normalized,
            'found' => (bool) $certificate,
            'certificate' => $certificate ? $this->serializeCertificate($certificate) : null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeCertificate(Certificate $certificate): array
    {
        return [
            'certificate_number' => $certificate->certificate_number,
            'recipient_name' => $certificate->recipient_name,
            'title' => $certificate->title,
            'category' => $certificate->category,
            'citation' => $certificate->citation,
            'issued_date' => optional($certificate->issued_date)->format('d M Y'),
            'status' => $certificate->status,
        ];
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
            'is_expired' => $profile->valid_until ? $profile->valid_until->isPast() : false,
        ];
    }
}
