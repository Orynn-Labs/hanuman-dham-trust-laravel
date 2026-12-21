<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use App\Models\AppointmentLetter;
use App\Models\Certificate;
use App\Models\Donation;
use App\Models\MembershipRenewal;
use App\Models\Notice;
use App\Models\NoticeRead;
use App\Models\SiteSetting;
use App\Services\ActionMailService;
use App\Services\DocumentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class MemberPortalController extends Controller
{
    public function dashboard(Request $request): Response
    {
        $user = $request->user();
        $profile = $user->memberProfile;

        $publishedNotices = Notice::whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->whereIn('audience', ['all_members', 'public'])
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>=', now());
            })
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at')
            ->take(5)
            ->get();

        $readIds = NoticeRead::where('user_id', $user->id)->pluck('notice_id')->all();

        $lettersCount = AppointmentLetter::where('user_id', $user->id)->count();
        $donationsQuery = Donation::where(function ($q) use ($user) {
            $q->where('user_id', $user->id)
                ->orWhere('donor_email', $user->email);
        });

        $windowDays = (int) (SiteSetting::getJson('membership_settings')['renewal_window_days'] ?? 60);
        $validUntil = $profile?->valid_until;
        $daysRemaining = $validUntil
            ? (int) now()->startOfDay()->diffInDays($validUntil->copy()->startOfDay(), false)
            : null;
        $isExpired = $daysRemaining !== null && $daysRemaining < 0;
        $isExpiringSoon = $daysRemaining !== null && ! $isExpired && $daysRemaining <= $windowDays;

        $latestRenewal = $profile
            ? MembershipRenewal::where('member_profile_id', $profile->id)->orderByDesc('id')->first()
            : null;

        return Inertia::render('Member/Dashboard', [
            'profile' => $profile,
            'renewalInfo' => [
                'window_days' => $windowDays,
                'days_remaining' => $daysRemaining,
                'is_expired' => $isExpired,
                'is_expiring_soon' => $isExpiringSoon,
                'needs_warning' => (bool) ($profile && $validUntil && ($isExpired || $isExpiringSoon)),
                'has_pending' => $latestRenewal?->status === 'pending',
                'latest_renewal' => $latestRenewal,
            ],
            'notices' => $publishedNotices->map(fn (Notice $n) => [
                'id' => $n->id,
                'title' => $n->title,
                'category' => $n->category,
                'is_pinned' => $n->is_pinned,
                'published_at' => optional($n->published_at)->format('d M Y'),
                'is_read' => in_array($n->id, $readIds, true),
            ]),
            'stats' => [
                'letters_count' => $lettersCount,
                'donations_count' => (clone $donationsQuery)->where('status', 'receipt_issued')->count(),
                'donations_total' => (int) (clone $donationsQuery)->where('status', 'receipt_issued')->sum('amount'),
            ],
        ]);
    }

    public function idCard(Request $request, DocumentService $documents): Response
    {
        $user = $request->user();
        $profile = $user->memberProfile;

        $qrDataUri = null;
        $verifyUrl = null;
        if ($profile) {
            $verifyUrl = route('verify.member', ['membershipNumber' => $profile->membership_number]);
            $qrDataUri = $documents->makeQrDataUri($verifyUrl);
        }

        return Inertia::render('Member/IdCard', [
            'profile' => $profile,
            'qrDataUri' => $qrDataUri,
            'verifyUrl' => $verifyUrl,
        ]);
    }

    public function downloadIdCardPdf(Request $request, DocumentService $documents): HttpResponse
    {
        $profile = $request->user()->memberProfile;
        abort_unless($profile && $profile->id_card_status === 'issued', 404, 'ID Card has not been issued yet.');

        $pdf = $documents->idCardPdf($profile);
        $filename = "ID-Card-{$profile->membership_number}.pdf";

        return $request->boolean('preview')
            ? $pdf->stream($filename)
            : $pdf->download($filename);
    }

    public function appointmentLetters(Request $request): Response
    {
        $letters = AppointmentLetter::where('user_id', $request->user()->id)
            ->orderByDesc('issued_at')
            ->get();

        return Inertia::render('Member/AppointmentLetters', [
            'letters' => $letters,
        ]);
    }

    public function downloadAppointmentLetterPdf(
        Request $request,
        AppointmentLetter $letter,
        DocumentService $documents,
    ): HttpResponse {
        abort_unless($letter->user_id === $request->user()->id, 403);

        $pdf = $documents->appointmentLetterPdf($letter);
        $filename = "Appointment-Letter-{$letter->letter_number}.pdf";

        return $request->boolean('preview')
            ? $pdf->stream($filename)
            : $pdf->download($filename);
    }

    public function notices(Request $request): Response
    {
        $user = $request->user();
        $readIds = NoticeRead::where('user_id', $user->id)->pluck('notice_id')->all();

        $notices = Notice::whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>=', now());
            })
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at')
            ->get()
            ->map(fn (Notice $n) => [
                'id' => $n->id,
                'title' => $n->title,
                'body' => $n->body,
                'category' => $n->category,
                'audience' => $n->audience,
                'is_pinned' => $n->is_pinned,
                'attachment_path' => $n->attachment_path,
                'published_at' => optional($n->published_at)->format('d M Y, h:i A'),
                'is_read' => in_array($n->id, $readIds, true),
            ]);

        return Inertia::render('Member/Notices', [
            'notices' => $notices,
        ]);
    }

    public function markNoticeRead(Request $request, Notice $notice): RedirectResponse
    {
        NoticeRead::firstOrCreate(
            [
                'notice_id' => $notice->id,
                'user_id' => $request->user()->id,
            ],
            ['read_at' => now()]
        );

        return back();
    }

    public function donations(Request $request): Response
    {
        $user = $request->user();

        $donations = Donation::where(function ($q) use ($user) {
            $q->where('user_id', $user->id)
                ->orWhere('donor_email', $user->email);
        })
            ->orderByDesc('donated_at')
            ->get();

        return Inertia::render('Member/Donations', [
            'donations' => $donations,
        ]);
    }

    public function downloadDonationReceiptPdf(
        Request $request,
        Donation $donation,
        DocumentService $documents,
    ): HttpResponse {
        $user = $request->user();
        $ownsDonation = $donation->user_id === $user->id || $donation->donor_email === $user->email;
        abort_unless($ownsDonation && $donation->status === 'receipt_issued', 403);

        $safeFilename = str_replace('/', '-', (string) $donation->receipt_number);
        $pdf = $documents->donationReceiptPdf($donation);
        $filename = "Receipt-{$safeFilename}.pdf";

        return $request->boolean('preview')
            ? $pdf->stream($filename)
            : $pdf->download($filename);
    }

    public function profile(Request $request): Response
    {
        return Inertia::render('Member/Profile', [
            'profile' => $request->user()->memberProfile,
        ]);
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:40'],
            'occupation' => ['nullable', 'string', 'max:120'],
            'blood_group' => ['nullable', 'string', 'max:10'],
            'address' => ['nullable', 'string', 'max:500'],
            'city' => ['nullable', 'string', 'max:80'],
            'state' => ['nullable', 'string', 'max:80'],
            'pincode' => ['nullable', 'string', 'max:20'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'current_password' => ['nullable', 'required_with:password', 'current_password'],
            'password' => ['nullable', 'string', 'confirmed', Password::defaults()],
        ]);

        $user->update([
            'name' => $validated['name'],
            'phone' => $validated['phone'] ?? $user->phone,
            ...(! empty($validated['password']) ? ['password' => Hash::make($validated['password'])] : []),
        ]);

        if ($user->memberProfile) {
            $profileUpdates = [
                'occupation' => $validated['occupation'] ?? $user->memberProfile->occupation,
                'blood_group' => $validated['blood_group'] ?? $user->memberProfile->blood_group,
                'address' => $validated['address'] ?? $user->memberProfile->address,
                'city' => $validated['city'] ?? $user->memberProfile->city,
                'state' => $validated['state'] ?? $user->memberProfile->state,
                'pincode' => $validated['pincode'] ?? $user->memberProfile->pincode,
            ];

            if ($request->hasFile('photo')) {
                $previousPhoto = (string) ($user->memberProfile->photo_path ?? '');
                $stored = $request->file('photo')->store('member-photos', 'public');
                $profileUpdates['photo_path'] = '/storage/'.$stored;

                if (str_starts_with($previousPhoto, '/storage/member-photos/')) {
                    $oldRel = ltrim(substr($previousPhoto, strlen('/storage/')), '/');
                    Storage::disk('public')->delete($oldRel);
                }
            }

            $user->memberProfile->update($profileUpdates);
        }

        return back()->with('success', 'Your member profile has been updated.');
    }

    public function requestRenewal(Request $request, ActionMailService $mailService): RedirectResponse
    {
        $user = $request->user();
        $profile = $user->memberProfile;
        abort_if(! $profile, 404);

        $existingPending = MembershipRenewal::where('member_profile_id', $profile->id)
            ->where('status', 'pending')
            ->exists();

        if ($existingPending) {
            return back()->with('error', 'You already have a pending membership renewal request.');
        }

        $validated = $request->validate([
            'requested_years' => ['required', 'integer', 'min:1', 'max:10'],
            'transaction_ref' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $renewal = MembershipRenewal::create([
            'member_profile_id' => $profile->id,
            'user_id' => $user->id,
            'requested_years' => (int) $validated['requested_years'],
            'transaction_ref' => $validated['transaction_ref'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'previous_valid_until' => $profile->valid_until,
            'status' => 'pending',
        ]);

        $mailService->sendMembershipRenewalSubmittedEmails($renewal);

        return back()->with('success', 'Your membership renewal request has been submitted for admin review.');
    }

    public function certificates(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Member/Certificates', [
            'certificates' => Certificate::where('user_id', $user->id)
                ->orderByDesc('issued_date')
                ->orderByDesc('id')
                ->get(),
        ]);
    }

    public function downloadCertificatePdf(
        Request $request,
        Certificate $certificate,
        DocumentService $documents,
    ): HttpResponse {
        abort_unless($certificate->user_id === $request->user()->id, 403);

        $pdf = $documents->certificatePdf($certificate);
        $filename = "Certificate-{$certificate->certificate_number}.pdf";

        return $request->boolean('preview')
            ? $pdf->stream($filename)
            : $pdf->download($filename);
    }
}
