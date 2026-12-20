<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\AppointmentLetter;
use App\Models\Donation;
use App\Models\EmailLog;
use App\Models\Event;
use App\Models\Inquiry;
use App\Models\MemberProfile;
use App\Models\MembershipApplication;
use App\Models\Notice;
use App\Services\ActionMailService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'pending_applications' => MembershipApplication::where('status', 'pending')->count(),
                'active_members' => MemberProfile::where('status', 'active')->count(),
                'issued_id_cards' => MemberProfile::where('id_card_status', 'issued')->count(),
                'appointment_letters' => AppointmentLetter::where('status', 'active')->count(),
                'pledged_donations' => Donation::where('status', 'pledged')->count(),
                'verified_donations_total' => (int) Donation::where('status', 'receipt_issued')->sum('amount'),
                'cash_donations_total' => (int) Donation::where('status', 'receipt_issued')->where('payment_mode', 'cash')->sum('amount'),
                'upcoming_events' => Event::where('status', 'upcoming')->count(),
                'published_notices' => Notice::whereNotNull('published_at')->count(),
                'inquiries_count' => Inquiry::count(),
                'emails_sent' => EmailLog::where('status', 'sent')->count(),
            ],
            'recentApplications' => MembershipApplication::orderByDesc('id')->take(5)->get(),
            'recentDonations' => Donation::orderByDesc('id')->take(5)->get(),
            'recentActivities' => Activity::orderByDesc('activity_date')->take(4)->get(),
            'recentEmailLogs' => EmailLog::orderByDesc('id')->take(5)->get(),
        ]);
    }

    public function inquiries(): Response
    {
        return Inertia::render('Admin/Inquiries', [
            'inquiries' => Inquiry::orderByDesc('id')->get(),
        ]);
    }

    public function emailLogs(): Response
    {
        return Inertia::render('Admin/EmailLogs', [
            'logs' => EmailLog::orderByDesc('id')->take(100)->get(),
        ]);
    }

    public function resendEmail(EmailLog $log, ActionMailService $mailService): RedirectResponse
    {
        $mailService->resendLog($log);

        return back()->with('success', "Email resent to {$log->recipient_email}.");
    }
}
