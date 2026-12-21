<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AppointmentLetter;
use App\Models\MemberProfile;
use App\Models\MembershipApplication;
use App\Models\MembershipRenewal;
use App\Models\SiteSetting;
use App\Models\User;
use App\Services\ActionMailService;
use App\Services\AuditLogService;
use App\Services\DocumentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MemberManagementController extends Controller
{
    public function applications(): Response
    {
        return Inertia::render('Admin/MembershipApplications', [
            'applications' => MembershipApplication::with('user.memberProfile')
                ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
                ->orderByDesc('id')
                ->get(),
        ]);
    }

    public function approveApplication(
        Request $request,
        MembershipApplication $application,
        ActionMailService $mailService,
    ): RedirectResponse {
        if ($application->status === 'approved') {
            return back()->with('error', 'This application has already been approved.');
        }

        $validated = $request->validate([
            'designation' => ['nullable', 'string', 'max:100'],
            'issue_id_card' => ['nullable', 'boolean'],
            'admin_remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $tempPassword = null;
        $user = User::where('email', $application->email)->first();

        if ($user && $user->role !== 'member') {
            return back()->with('error', 'This email address belongs to an administrator account and cannot be converted into a member profile.');
        }

        $issueIdCard = (bool) ($validated['issue_id_card'] ?? true);

        [$user, $profile] = DB::transaction(function () use ($application, $validated, $request, $user, $issueIdCard, &$tempPassword): array {
            if (! $user) {
                $tempPassword = Str::password(12, symbols: false);
                $user = User::create([
                    'name' => $application->name,
                    'email' => $application->email,
                    'phone' => $application->phone,
                    'role' => 'member',
                    'is_active' => true,
                    'password' => Hash::make($tempPassword),
                ]);
            }

            $profile = MemberProfile::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'membership_number' => $user->memberProfile?->membership_number ?? MemberProfile::generateMembershipNumber(),
                    'membership_tier' => $application->membership_tier,
                    'designation' => ($validated['designation'] ?? null) ?: $application->membership_tier,
                    'father_or_spouse_name' => $application->father_or_spouse_name,
                    'date_of_birth' => $application->date_of_birth,
                    'gender' => $application->gender,
                    'blood_group' => $application->blood_group,
                    'occupation' => $application->occupation,
                    'address' => $application->address,
                    'city' => $application->city,
                    'state' => $application->state,
                    'pincode' => $application->pincode,
                    'photo_path' => $application->photo_path,
                    'valid_from' => now()->toDateString(),
                    'valid_until' => $application->membership_tier === 'Life Member'
                        ? now()->addYears(10)->toDateString()
                        : now()->addYear()->toDateString(),
                    'id_card_status' => $issueIdCard ? 'issued' : 'pending',
                    'id_card_issued_at' => $issueIdCard ? now() : null,
                    'status' => 'active',
                ]
            );

            $application->update([
                'status' => 'approved',
                'admin_remarks' => $validated['admin_remarks'] ?? 'Approved by Trust Admin.',
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'user_id' => $user->id,
            ]);

            return [$user, $profile];
        });

        $mailService->sendMembershipApprovedEmail($user, $profile, $tempPassword);
        AuditLogService::record(
            action: 'membership.approved',
            description: "Approved application #{$application->id} for {$application->name} ({$profile->membership_number})",
            subject: $profile,
            newValues: ['membership_number' => $profile->membership_number, 'tier' => $profile->membership_tier],
        );

        return back()->with(
            'success',
            "Approved {$application->name} ({$profile->membership_number}) and sent welcome email."
        );
    }

    public function rejectApplication(
        Request $request,
        MembershipApplication $application,
        ActionMailService $mailService,
    ): RedirectResponse {
        $validated = $request->validate([
            'admin_remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $application->update([
            'status' => 'rejected',
            'admin_remarks' => $validated['admin_remarks'] ?? 'Unable to approve at this time.',
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        $mailService->sendMembershipRejectedEmail($application);
        AuditLogService::record(
            action: 'membership.rejected',
            description: "Rejected application #{$application->id} ({$application->email})",
            subject: $application,
            newValues: ['admin_remarks' => $application->admin_remarks],
        );

        return back()->with('success', "Application #{$application->id} marked as rejected and applicant notified.");
    }

    public function members(): Response
    {
        return Inertia::render('Admin/Members', [
            'members' => MemberProfile::with('user')->orderByDesc('id')->get(),
        ]);
    }

    public function storeMember(Request $request, ActionMailService $mailService): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'father_or_spouse_name' => ['nullable', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:40'],
            'membership_tier' => ['required', 'string', 'max:50'],
            'designation' => ['required', 'string', 'max:100'],
            'date_of_birth' => ['nullable', 'date'],
            'gender' => ['nullable', 'in:Male,Female,Other'],
            'blood_group' => ['nullable', 'string', 'max:10'],
            'occupation' => ['nullable', 'string', 'max:120'],
            'address' => ['nullable', 'string', 'max:500'],
            'city' => ['nullable', 'string', 'max:80'],
            'state' => ['nullable', 'string', 'max:80'],
            'pincode' => ['nullable', 'string', 'max:20'],
            'valid_until' => ['nullable', 'date'],
            'photo' => ['nullable', 'image', 'max:2048'],
        ]);

        $tempPassword = Str::password(10, symbols: false);
        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'role' => 'member',
            'is_active' => true,
            'password' => Hash::make($tempPassword),
        ]);

        $photoPath = null;
        if ($request->hasFile('photo')) {
            $stored = $request->file('photo')->store('member-photos', 'public');
            $photoPath = '/storage/'.$stored;
        }

        $profile = MemberProfile::create([
            'user_id' => $user->id,
            'membership_number' => MemberProfile::generateMembershipNumber(),
            'membership_tier' => $validated['membership_tier'],
            'designation' => $validated['designation'],
            'father_or_spouse_name' => $validated['father_or_spouse_name'] ?? null,
            'date_of_birth' => $validated['date_of_birth'] ?? null,
            'gender' => $validated['gender'] ?? null,
            'blood_group' => $validated['blood_group'] ?? null,
            'occupation' => $validated['occupation'] ?? null,
            'address' => $validated['address'] ?? null,
            'city' => $validated['city'] ?? 'Bareilly',
            'state' => $validated['state'] ?? 'Uttar Pradesh',
            'pincode' => $validated['pincode'] ?? null,
            'photo_path' => $photoPath,
            'valid_from' => now()->toDateString(),
            'valid_until' => $validated['valid_until'] ?? now()->addYears(2)->toDateString(),
            'id_card_status' => 'issued',
            'id_card_issued_at' => now(),
            'status' => 'active',
        ]);

        $mailService->sendMembershipApprovedEmail($user, $profile, $tempPassword);

        return back()
            ->with('success', "Member {$user->name} added and ready-made ID card {$profile->membership_number} issued.")
            ->with('issued_profile_id', $profile->id);
    }

    public function issueIdCard(
        Request $request,
        MemberProfile $profile,
        ActionMailService $mailService,
    ): RedirectResponse {
        $validated = $request->validate([
            'designation' => ['nullable', 'string', 'max:100'],
            'valid_until' => ['nullable', 'date'],
        ]);

        $profile->update([
            'designation' => ($validated['designation'] ?? null) ?: $profile->designation,
            'valid_from' => $profile->valid_from ?? now()->toDateString(),
            'valid_until' => $validated['valid_until'] ?? $profile->valid_until ?? now()->addYear()->toDateString(),
            'id_card_status' => 'issued',
            'id_card_issued_at' => now(),
        ]);

        $mailService->sendIdCardIssuedEmail($profile);

        return back()
            ->with('success', "ID Card ({$profile->membership_number}) issued and emailed to member.")
            ->with('issued_profile_id', $profile->id);
    }

    public function toggleMemberStatus(MemberProfile $profile): RedirectResponse
    {
        $newStatus = $profile->status === 'active' ? 'suspended' : 'active';
        $profile->update(['status' => $newStatus]);
        $profile->user?->update(['is_active' => $newStatus === 'active']);

        return back()->with('success', "Member {$profile->membership_number} status changed to {$newStatus}.");
    }

    public function downloadIdCardPdf(Request $request, MemberProfile $profile, DocumentService $documents): HttpResponse
    {
        $pdf = $documents->idCardPdf($profile);
        $filename = "ID-Card-{$profile->membership_number}.pdf";

        return $request->boolean('preview')
            ? $pdf->stream($filename)
            : $pdf->download($filename);
    }

    public function appointmentLetters(): Response
    {
        return Inertia::render('Admin/AppointmentLetters', [
            'letters' => AppointmentLetter::with(['user.memberProfile', 'issuer'])->orderByDesc('id')->get(),
            'members' => User::with('memberProfile')->where('role', 'member')->where('is_active', true)->orderBy('name')->get(),
        ]);
    }

    public function storeAppointmentLetter(Request $request, ActionMailService $mailService): RedirectResponse
    {
        $validated = $request->validate([
            'user_id' => ['required', Rule::exists('users', 'id')->where('role', 'member')],
            'role_title' => ['required', 'string', 'max:120'],
            'department' => ['nullable', 'string', 'max:120'],
            'effective_date' => ['required', 'date'],
            'valid_until' => ['nullable', 'date', 'after_or_equal:effective_date'],
            'terms_summary' => ['required', 'string', 'max:3000'],
        ]);

        $letter = AppointmentLetter::create([
            ...$validated,
            'letter_number' => AppointmentLetter::generateLetterNumber(),
            'status' => 'active',
            'issued_by' => $request->user()->id,
            'issued_at' => now(),
        ]);

        $mailService->sendAppointmentLetterEmail($letter);
        AuditLogService::record(
            action: 'appointment_letter.issued',
            description: "Issued appointment letter {$letter->letter_number} ({$letter->role_title})",
            subject: $letter,
            newValues: ['letter_number' => $letter->letter_number, 'user_id' => $letter->user_id],
        );

        return back()->with('success', "Appointment Letter {$letter->letter_number} issued and emailed.");
    }

    public function toggleAppointmentLetter(Request $request, AppointmentLetter $letter): RedirectResponse
    {
        $nextStatus = $letter->status === 'active' ? 'revoked' : 'active';
        $reason = $request->string('reason')->trim()->toString() ?: null;

        $letter->update([
            'status' => $nextStatus,
            'revoked_at' => $nextStatus === 'revoked' ? now() : null,
            'revoked_by' => $nextStatus === 'revoked' ? $request->user()->id : null,
            'revocation_reason' => $nextStatus === 'revoked' ? $reason : null,
        ]);

        AuditLogService::record(
            action: "appointment_letter.{$nextStatus}",
            description: "Appointment letter {$letter->letter_number} marked {$nextStatus}",
            subject: $letter,
            newValues: ['status' => $nextStatus, 'reason' => $reason],
        );

        return back()->with('success', "Appointment Letter {$letter->letter_number} updated.");
    }

    public function downloadAppointmentLetterPdf(
        Request $request,
        AppointmentLetter $letter,
        DocumentService $documents,
    ): HttpResponse {
        $pdf = $documents->appointmentLetterPdf($letter);
        $filename = "Appointment-Letter-{$letter->letter_number}.pdf";

        return $request->boolean('preview')
            ? $pdf->stream($filename)
            : $pdf->download($filename);
    }

    public function renewals(): Response
    {
        $settings = SiteSetting::getJson('membership_settings');

        return Inertia::render('Admin/Renewals', [
            'renewals' => MembershipRenewal::with(['user', 'memberProfile'])
                ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
                ->orderByDesc('id')
                ->get(),
            'renewalWindowDays' => (int) ($settings['renewal_window_days'] ?? 60),
        ]);
    }

    public function updateRenewalSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'renewal_window_days' => ['required', 'integer', 'min:1', 'max:365'],
        ]);

        SiteSetting::setJson('membership_settings', [
            'renewal_window_days' => (int) $validated['renewal_window_days'],
        ]);

        return back()->with('success', 'Membership expiry warning window updated.');
    }

    public function approveRenewal(
        Request $request,
        MembershipRenewal $renewal,
        ActionMailService $mailService,
    ): RedirectResponse {
        if ($renewal->status === 'approved') {
            return back()->with('error', 'This renewal request has already been approved.');
        }

        $validated = $request->validate([
            'years' => ['nullable', 'integer', 'min:1', 'max:10'],
            'admin_remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $years = (int) ($validated['years'] ?? $renewal->requested_years ?? 1);
        $profile = $renewal->memberProfile()->with('user')->firstOrFail();

        $baseDate = ($profile->valid_until && $profile->valid_until->isFuture())
            ? $profile->valid_until->copy()
            : now()->startOfDay();
        $newValidUntil = $baseDate->addYears($years);

        $profileUpdates = [
            'valid_until' => $newValidUntil->toDateString(),
            'status' => 'active',
        ];
        if ($profile->id_card_status === 'issued') {
            $profileUpdates['id_card_issued_at'] = now();
        }
        $profile->update($profileUpdates);

        $renewal->update([
            'status' => 'approved',
            'extended_valid_until' => $newValidUntil->toDateString(),
            'admin_remarks' => $validated['admin_remarks'] ?? "Membership extended by {$years} year(s).",
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        $mailService->sendMembershipRenewalStatusEmail($renewal, true);

        return back()->with(
            'success',
            "Approved renewal for {$profile->membership_number} (valid until {$newValidUntil->format('d M Y')})."
        );
    }

    public function rejectRenewal(
        Request $request,
        MembershipRenewal $renewal,
        ActionMailService $mailService,
    ): RedirectResponse {
        $validated = $request->validate([
            'admin_remarks' => ['required', 'string', 'max:500'],
        ]);

        $renewal->update([
            'status' => 'rejected',
            'admin_remarks' => $validated['admin_remarks'],
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        $mailService->sendMembershipRenewalStatusEmail($renewal, false);

        return back()->with('success', "Renewal request #{$renewal->id} rejected and member notified.");
    }
}
