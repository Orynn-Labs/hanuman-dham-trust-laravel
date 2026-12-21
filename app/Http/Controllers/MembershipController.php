<?php

namespace App\Http\Controllers;

use App\Models\MemberProfile;
use App\Models\MembershipApplication;
use App\Models\MembershipRenewal;
use App\Models\SiteSetting;
use App\Services\ActionMailService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class MembershipController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Membership/Apply');
    }

    public function store(Request $request, ActionMailService $mailService): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'father_or_spouse_name' => ['nullable', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160'],
            'phone' => ['required', 'string', 'max:40'],
            'date_of_birth' => ['nullable', 'date'],
            'gender' => ['nullable', 'in:Male,Female,Other'],
            'blood_group' => ['nullable', 'string', 'max:10'],
            'occupation' => ['nullable', 'string', 'max:120'],
            'address' => ['required', 'string', 'max:500'],
            'city' => ['required', 'string', 'max:80'],
            'state' => ['required', 'string', 'max:80'],
            'pincode' => ['required', 'string', 'max:20'],
            'membership_tier' => ['required', 'in:Seva Volunteer,Annual Member,Life Member'],
            'seva_interest' => ['nullable', 'string', 'max:160'],
            'id_proof_ref' => ['nullable', 'string', 'max:80'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'photo' => ['nullable', 'image', 'max:2048'],
        ]);

        $photoPath = null;
        if ($request->hasFile('photo')) {
            $stored = $request->file('photo')->store('membership-photos', 'public');
            $photoPath = '/storage/'.$stored;
        }

        unset($validated['photo']);

        $application = MembershipApplication::create([
            ...$validated,
            'photo_path' => $photoPath,
            'status' => 'pending',
        ]);

        $mailService->sendMembershipApplicationEmails($application);

        return back()->with(
            'success',
            "Your membership application (#{$application->id}) has been submitted. A confirmation email has been sent to {$application->email}."
        );
    }

    public function showRenewalForm(Request $request): Response
    {
        $membershipNumber = strtoupper(trim($request->string('membership_number')->toString()));
        $dobInput = $request->string('date_of_birth')->toString();

        $searched = $membershipNumber !== '' && $dobInput !== '';
        $profile = null;
        $latestRenewal = null;

        if ($searched) {
            try {
                $dob = Carbon::parse($dobInput)->toDateString();
                $candidate = MemberProfile::with('user')
                    ->whereRaw('UPPER(membership_number) = ?', [$membershipNumber])
                    ->first();

                if ($candidate && $candidate->date_of_birth && $candidate->date_of_birth->toDateString() === $dob) {
                    $profile = $candidate;
                    $latestRenewal = MembershipRenewal::where('member_profile_id', $profile->id)
                        ->orderByDesc('id')
                        ->first();
                }
            } catch (\Throwable) {
                $dob = $dobInput;
            }
        }

        $windowDays = (int) (SiteSetting::getJson('membership_settings')['renewal_window_days'] ?? 60);

        return Inertia::render('Membership/Renewal', [
            'searched' => $searched,
            'found' => (bool) $profile,
            'windowDays' => $windowDays,
            'filters' => [
                'membership_number' => $membershipNumber,
                'date_of_birth' => $dobInput,
            ],
            'member' => $profile ? [
                'name' => $profile->user?->name,
                'membership_number' => $profile->membership_number,
                'membership_tier' => $profile->membership_tier,
                'designation' => $profile->designation,
                'status' => $profile->status,
                'valid_from' => optional($profile->valid_from)->format('d M Y'),
                'valid_until' => optional($profile->valid_until)->format('d M Y'),
                'is_expired' => $profile->valid_until ? $profile->valid_until->lt(now()->startOfDay()) : false,
            ] : null,
            'latestRenewal' => $latestRenewal,
        ]);
    }

    public function handlePublicRenewal(Request $request, ActionMailService $mailService): RedirectResponse|Response
    {
        $validated = $request->validate([
            'membership_number' => ['required', 'string', 'max:60'],
            'date_of_birth' => ['required', 'date'],
            'action' => ['nullable', 'in:lookup,submit'],
            'requested_years' => ['nullable', 'integer', 'min:1', 'max:10'],
            'transaction_ref' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $membershipNumber = strtoupper(trim($validated['membership_number']));
        $dob = Carbon::parse($validated['date_of_birth'])->toDateString();

        if (($validated['action'] ?? 'lookup') !== 'submit') {
            return redirect()->route('membership.renewal', [
                'membership_number' => $membershipNumber,
                'date_of_birth' => $dob,
            ]);
        }

        $profile = MemberProfile::with('user')
            ->whereRaw('UPPER(membership_number) = ?', [$membershipNumber])
            ->first();

        if (! $profile || ! $profile->date_of_birth || $profile->date_of_birth->toDateString() !== $dob) {
            return redirect()->route('membership.renewal', [
                'membership_number' => $membershipNumber,
                'date_of_birth' => $dob,
            ])->with('error', 'No member record matched that Membership ID and Date of Birth.');
        }

        if (MembershipRenewal::where('member_profile_id', $profile->id)->where('status', 'pending')->exists()) {
            return redirect()->route('membership.renewal', [
                'membership_number' => $membershipNumber,
                'date_of_birth' => $dob,
            ])->with('error', 'A renewal request is already pending review for this membership.');
        }

        $renewal = MembershipRenewal::create([
            'member_profile_id' => $profile->id,
            'user_id' => $profile->user_id,
            'requested_years' => (int) ($validated['requested_years'] ?? 1),
            'transaction_ref' => $validated['transaction_ref'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'previous_valid_until' => $profile->valid_until,
            'status' => 'pending',
        ]);

        $mailService->sendMembershipRenewalSubmittedEmails($renewal);

        return redirect()->route('membership.renewal', [
            'membership_number' => $membershipNumber,
            'date_of_birth' => $dob,
        ])->with('success', "Renewal request (#{$renewal->id}) submitted for {$profile->membership_number}.");
    }
}
