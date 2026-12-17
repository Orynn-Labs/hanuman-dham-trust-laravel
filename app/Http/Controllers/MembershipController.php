<?php

namespace App\Http\Controllers;

use App\Models\MembershipApplication;
use App\Services\ActionMailService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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
}
