<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\AppointmentLetter;
use App\Models\AuditLog;
use App\Models\Certificate;
use App\Models\Donation;
use App\Models\EmailLog;
use App\Models\Event;
use App\Models\Expense;
use App\Models\Grievance;
use App\Models\Inquiry;
use App\Models\MemberProfile;
use App\Models\MembershipApplication;
use App\Models\MembershipRenewal;
use App\Models\Notice;
use App\Models\SiteSetting;
use App\Services\ActionMailService;
use App\Services\CashFlowService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function index(CashFlowService $cashFlow): Response
    {
        $windowDays = (int) (SiteSetting::getJson('membership_settings')['renewal_window_days'] ?? 60);
        $balance = $cashFlow->getSummary();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'total_members' => MemberProfile::count(),
                'active_members' => MemberProfile::where('status', 'active')->count(),
                'pending_applications' => MembershipApplication::where('status', 'pending')->count(),
                'pending_renewals' => MembershipRenewal::where('status', 'pending')->count(),
                'expiring_members' => MemberProfile::where('status', 'active')
                    ->whereNotNull('valid_until')
                    ->whereDate('valid_until', '<=', now()->addDays($windowDays)->toDateString())
                    ->count(),
                'issued_id_cards' => MemberProfile::where('id_card_status', 'issued')->count(),
                'appointment_letters' => AppointmentLetter::where('status', 'active')->count(),
                'certificates_count' => Certificate::where('status', 'active')->count(),
                'pledged_donations' => Donation::whereIn('status', ['pledged', 'payment_pending'])->count(),
                'verified_donations_total' => (int) Donation::where('status', 'receipt_issued')->sum('amount'),
                'today_donations_total' => (int) Donation::where('status', 'receipt_issued')
                    ->whereDate('donated_at', today())
                    ->sum('amount'),
                'month_donations_total' => (int) Donation::where('status', 'receipt_issued')
                    ->whereYear('donated_at', now()->year)
                    ->whereMonth('donated_at', now()->month)
                    ->sum('amount'),
                'cash_donations_total' => (int) Donation::where('status', 'receipt_issued')
                    ->where('payment_mode', 'cash')
                    ->sum('amount'),
                'total_expenses' => (int) $balance['outflow_expenses_total'],
                'total_outgoing' => (int) $balance['outflow_total'],
                'today_expenses_total' => (int) Expense::where('status', 'paid')
                    ->whereDate('expense_date', today())
                    ->sum('amount'),
                'month_expenses_total' => (int) Expense::where('status', 'paid')
                    ->whereYear('expense_date', now()->year)
                    ->whereMonth('expense_date', now()->month)
                    ->sum('amount'),
                'pending_expenses' => (int) $balance['pending_expenses_count'],
                'remaining_balance' => (int) $balance['remaining_total'],
                'remaining_cash' => (int) $balance['remaining_cash'],
                'remaining_bank' => (int) $balance['remaining_bank'],
                'upcoming_events' => Event::where('status', 'upcoming')
                    ->whereDate('event_date', '>=', today())
                    ->count(),
                'published_notices' => Notice::whereNotNull('published_at')->count(),
                'open_grievances' => Grievance::whereIn('status', ['Pending', 'In Review'])->count(),
                'inquiries_count' => Inquiry::count(),
                'emails_sent' => EmailLog::where('status', 'sent')->count(),
                'emails_failed' => EmailLog::where('status', 'failed')->count(),
            ],
            'recentApplications' => MembershipApplication::orderByDesc('id')->take(5)->get(),
            'recentDonations' => Donation::orderByDesc('id')->take(5)->get(),
            'recentActivities' => Activity::orderByDesc('activity_date')->take(4)->get(),
            'recentEmailLogs' => EmailLog::orderByDesc('id')->take(5)->get(),
            'recentAuditLogs' => AuditLog::with('user:id,name,email')->orderByDesc('id')->take(6)->get(),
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
            'logs' => EmailLog::orderByDesc('id')->take(200)->get(),
        ]);
    }

    public function resendEmail(EmailLog $log, ActionMailService $mailService): RedirectResponse
    {
        $mailService->resendLog($log);

        return back()->with('success', "Email resent to {$log->recipient_email}.");
    }

    public function auditLogs(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $action = $request->string('action')->trim()->toString();

        $logs = AuditLog::with('user:id,name,email')
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($inner) use ($search) {
                    $inner->where('description', 'like', "%{$search}%")
                        ->orWhere('action', 'like', "%{$search}%")
                        ->orWhere('ip_address', 'like', "%{$search}%");
                });
            })
            ->when($action !== '' && $action !== 'All', fn ($q) => $q->where('action', 'like', "{$action}%"))
            ->orderByDesc('id')
            ->paginate(40)
            ->withQueryString();

        return Inertia::render('Admin/AuditLogs', [
            'logs' => $logs,
            'filters' => [
                'search' => $search,
                'action' => $action ?: 'All',
            ],
        ]);
    }
}
