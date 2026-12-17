<?php

namespace App\Http\Controllers;

use App\Models\Inquiry;
use App\Services\ActionMailService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class InquiryController extends Controller
{
    public function store(Request $request, ActionMailService $mailService): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:40'],
            'email' => ['required', 'email', 'max:160'],
            'interest' => ['required', 'string', 'max:120'],
            'message' => ['required', 'string', 'max:2000'],
        ]);

        $inquiry = Inquiry::create($validated);

        $mailService->sendInquiryEmails($inquiry);

        return back()->with('success', 'Your seva / inquiry message has been recorded and an acknowledgement email has been sent.');
    }
}
