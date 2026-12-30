<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\CertificateManagementController;
use App\Http\Controllers\Admin\CmsManagementController;
use App\Http\Controllers\Admin\DonationManagementController;
use App\Http\Controllers\Admin\ExpenseManagementController;
use App\Http\Controllers\Admin\GrievanceManagementController;
use App\Http\Controllers\Admin\MemberManagementController;
use App\Http\Controllers\Admin\NoticeManagementController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\DonationPaymentController;
use App\Http\Controllers\DonationPledgeController;
use App\Http\Controllers\GrievanceController;
use App\Http\Controllers\InquiryController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\Member\MemberPortalController;
use App\Http\Controllers\MembershipController;
use App\Http\Controllers\PublicContentController;
use App\Http\Controllers\SeoController;
use App\Http\Controllers\TrustPageController;
use App\Http\Controllers\VerifyDocumentController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public Trust Pages
Route::get('/', [TrustPageController::class, 'home'])->name('home');
Route::get('/about', [TrustPageController::class, 'about'])->name('about');
Route::get('/programs', [TrustPageController::class, 'programs'])->name('programs.index');
Route::get('/programs/{slug}', [TrustPageController::class, 'programDetail'])->name('programs.show');
Route::get('/transparency', [TrustPageController::class, 'transparency'])->name('transparency');
Route::get('/donate', [TrustPageController::class, 'donate'])->name('donate');
Route::get('/contact', [TrustPageController::class, 'contact'])->name('contact');
Route::get('/terms-and-conditions', fn (Request $r) => app(TrustPageController::class)->legalPolicy($r, 'terms_and_conditions'))->name('legal.terms');
Route::get('/privacy-policy', fn (Request $r) => app(TrustPageController::class)->legalPolicy($r, 'privacy_policy'))->name('legal.privacy');
Route::get('/refund-policy', fn (Request $r) => app(TrustPageController::class)->legalPolicy($r, 'refund_policy'))->name('legal.refund');
Route::get('/disclaimer', fn (Request $r) => app(TrustPageController::class)->legalPolicy($r, 'disclaimer'))->name('legal.disclaimer');
Route::post('/locale', [LocaleController::class, 'update'])->name('locale.update');

// Public Content Modules
Route::get('/activities', [PublicContentController::class, 'activities'])->name('activities.index');
Route::get('/activities/{slug}', [PublicContentController::class, 'activityDetail'])->name('activities.show');
Route::get('/events', [PublicContentController::class, 'events'])->name('events.index');
Route::get('/events/{slug}', [PublicContentController::class, 'eventDetail'])->name('events.show');
Route::post('/events/{event}/register', [PublicContentController::class, 'registerForEvent'])
    ->middleware('throttle:public-form')
    ->name('events.register');
Route::get('/gallery', [PublicContentController::class, 'gallery'])->name('gallery.index');
Route::get('/videos', [PublicContentController::class, 'videos'])->name('videos.index');
Route::get('/news-room', [PublicContentController::class, 'pressNotes'])->name('news-room.index');
Route::redirect('/news-rooms', '/news-room');
Route::get('/press-notes', [PublicContentController::class, 'pressNotes'])->name('press-notes.index');
Route::redirect('/press-note', '/press-notes');
Route::get('/press-notes/{pressNote}/attachment', [PublicContentController::class, 'pressNoteAttachment'])->name('press-notes.attachment');
Route::get('/donors', [PublicContentController::class, 'donors'])->name('donors.index');
Route::get('/membership', [MembershipController::class, 'create'])->name('membership.apply');
Route::get('/user-renewal', [MembershipController::class, 'showRenewalForm'])->name('membership.renewal');
Route::get('/complain', [GrievanceController::class, 'create'])->name('grievances.create');
Route::get('/complain-status', [GrievanceController::class, 'statusLookup'])->name('grievances.status');
Route::get('/complain-list', [GrievanceController::class, 'statusLookup'])->name('grievances.list');

// Public Submissions (Rate-Limited)
Route::post('/contact', [InquiryController::class, 'store'])
    ->middleware('throttle:public-form')
    ->name('contact.store');
Route::post('/donate/pledge', [DonationPledgeController::class, 'store'])
    ->middleware('throttle:public-form')
    ->name('donate.pledge');
Route::post('/donate/razorpay/order', [DonationPaymentController::class, 'createOrder'])
    ->middleware('throttle:30,1')
    ->name('donate.razorpay.order');
Route::post('/donate/razorpay/verify', [DonationPaymentController::class, 'verifyPayment'])
    ->middleware('throttle:30,1')
    ->name('donate.razorpay.verify');
Route::post('/donate/razorpay/failed', [DonationPaymentController::class, 'recordFailure'])
    ->middleware('throttle:30,1')
    ->name('donate.razorpay.failed');
Route::get('/donate/receipt/{donation}/pdf', [DonationPaymentController::class, 'downloadSignedReceiptPdf'])
    ->middleware(['signed', 'throttle:30,1'])
    ->name('donate.receipt-pdf');
Route::post('/webhooks/razorpay', [DonationPaymentController::class, 'handleWebhook'])
    ->middleware('throttle:webhook')
    ->name('webhooks.razorpay');
Route::post('/membership', [MembershipController::class, 'store'])
    ->middleware('throttle:public-form')
    ->name('membership.store');
Route::post('/user-renewal', [MembershipController::class, 'handlePublicRenewal'])
    ->middleware('throttle:public-form')
    ->name('membership.renewal.submit');
Route::post('/complain', [GrievanceController::class, 'store'])
    ->middleware('throttle:public-form')
    ->name('grievances.store');

// Public Member & Document Verification (Rate-Limited)
Route::get('/member-verification', [VerifyDocumentController::class, 'showMemberVerification'])->name('member.verify.form');
Route::post('/member-verification', [VerifyDocumentController::class, 'checkMemberVerification'])
    ->middleware('throttle:verification')
    ->name('member.verify.check');
Route::get('/verify/member/{membershipNumber}', [VerifyDocumentController::class, 'verifyMember'])
    ->middleware('throttle:verification')
    ->name('verify.member');
Route::get('/receipt-verification', [VerifyDocumentController::class, 'showReceiptVerification'])
    ->middleware('throttle:verification')
    ->name('receipt.verify.form');
Route::get('/verify/receipt/{receiptNumber}', [VerifyDocumentController::class, 'verifyReceipt'])
    ->where('receiptNumber', '.*')
    ->middleware('throttle:verification')
    ->name('verify.receipt');
Route::get('/certificate-verification', [VerifyDocumentController::class, 'showCertificateVerification'])->name('certificate.verify.form');
Route::post('/certificate-verification', [VerifyDocumentController::class, 'checkCertificateVerification'])
    ->middleware('throttle:verification')
    ->name('certificate.verify.check');
Route::get('/verify/certificate/{certificateNumber}', [VerifyDocumentController::class, 'verifyCertificate'])
    ->middleware('throttle:verification')
    ->name('verify.certificate');

// Authentication (Separate Admin & Member Login Portals + Forgot/Reset Password)
Route::get('/admin/login', [AuthController::class, 'showAdminLogin'])->name('admin.login');
Route::post('/admin/login', fn (Request $r) => app(AuthController::class)->login($r, 'admin'))
    ->middleware('throttle:login')
    ->name('admin.login.post');

Route::get('/member/login', [AuthController::class, 'showMemberLogin'])->name('member.login');
Route::post('/member/login', fn (Request $r) => app(AuthController::class)->login($r, 'member'))
    ->middleware('throttle:login')
    ->name('member.login.post');

Route::get('/forgot-password', [AuthController::class, 'showForgotPassword'])->name('password.request');
Route::post('/forgot-password', [AuthController::class, 'sendResetLink'])
    ->middleware('throttle:login')
    ->name('password.email');
Route::get('/reset-password/{token}', [AuthController::class, 'showResetPassword'])->name('password.reset');
Route::post('/reset-password', [AuthController::class, 'resetPassword'])
    ->middleware('throttle:login')
    ->name('password.update');

Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth')->name('logout');

// Member Portal
Route::prefix('member')->name('member.')->middleware(['auth', 'role:member'])->group(function () {
    Route::get('/', [MemberPortalController::class, 'dashboard'])->name('dashboard');
    Route::get('/id-card', [MemberPortalController::class, 'idCard'])->name('id-card');
    Route::get('/id-card/pdf', [MemberPortalController::class, 'downloadIdCardPdf'])->name('id-card.pdf');
    Route::get('/appointment-letters', [MemberPortalController::class, 'appointmentLetters'])->name('appointment-letters');
    Route::get('/appointment-letters/{letter}/pdf', [MemberPortalController::class, 'downloadAppointmentLetterPdf'])->name('appointment-letters.pdf');
    Route::get('/notices', [MemberPortalController::class, 'notices'])->name('notices');
    Route::post('/notices/{notice}/read', [MemberPortalController::class, 'markNoticeRead'])->name('notices.read');
    Route::get('/donations', [MemberPortalController::class, 'donations'])->name('donations');
    Route::get('/donations/{donation}/receipt-pdf', [MemberPortalController::class, 'downloadDonationReceiptPdf'])->name('donations.receipt-pdf');
    Route::get('/profile', [MemberPortalController::class, 'profile'])->name('profile');
    Route::put('/profile', [MemberPortalController::class, 'updateProfile'])->name('profile.update');
    Route::post('/renewal', [MemberPortalController::class, 'requestRenewal'])->name('renewal.request');
    Route::get('/certificates', [MemberPortalController::class, 'certificates'])->name('certificates');
    Route::get('/certificates/{certificate}/pdf', [MemberPortalController::class, 'downloadCertificatePdf'])->name('certificates.pdf');
});

// Admin Console
Route::prefix('admin')->name('admin.')->middleware(['auth', 'role:admin'])->group(function () {
    Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');

    // Membership Applications & Member ID Cards
    Route::get('/membership-applications', [MemberManagementController::class, 'applications'])->name('applications.index');
    Route::post('/membership-applications/{application}/approve', [MemberManagementController::class, 'approveApplication'])->name('applications.approve');
    Route::post('/membership-applications/{application}/reject', [MemberManagementController::class, 'rejectApplication'])->name('applications.reject');

    Route::get('/renewals', [MemberManagementController::class, 'renewals'])->name('renewals.index');
    Route::post('/renewals/settings', [MemberManagementController::class, 'updateRenewalSettings'])->name('renewals.settings');
    Route::post('/renewals/{renewal}/approve', [MemberManagementController::class, 'approveRenewal'])->name('renewals.approve');
    Route::post('/renewals/{renewal}/reject', [MemberManagementController::class, 'rejectRenewal'])->name('renewals.reject');

    Route::get('/members', [MemberManagementController::class, 'members'])->name('members.index');
    Route::post('/members', [MemberManagementController::class, 'storeMember'])->name('members.store');
    Route::post('/members/{profile}/issue-id-card', [MemberManagementController::class, 'issueIdCard'])->name('members.issue-id-card');
    Route::patch('/members/{profile}/status', [MemberManagementController::class, 'toggleMemberStatus'])->name('members.toggle-status');
    Route::get('/members/{profile}/id-card/pdf', [MemberManagementController::class, 'downloadIdCardPdf'])->name('members.id-card.pdf');

    // Appointment Letters
    Route::get('/appointment-letters', [MemberManagementController::class, 'appointmentLetters'])->name('appointment-letters.index');
    Route::post('/appointment-letters', [MemberManagementController::class, 'storeAppointmentLetter'])->name('appointment-letters.store');
    Route::patch('/appointment-letters/{letter}/toggle', [MemberManagementController::class, 'toggleAppointmentLetter'])->name('appointment-letters.toggle');
    Route::get('/appointment-letters/{letter}/pdf', [MemberManagementController::class, 'downloadAppointmentLetterPdf'])->name('appointment-letters.pdf');

    // Award & Appreciation Certificates
    Route::get('/certificates', [CertificateManagementController::class, 'index'])->name('certificates.index');
    Route::post('/certificates', [CertificateManagementController::class, 'store'])->name('certificates.store');
    Route::patch('/certificates/{certificate}/toggle', [CertificateManagementController::class, 'toggle'])->name('certificates.toggle');
    Route::get('/certificates/{certificate}/pdf', [CertificateManagementController::class, 'downloadPdf'])->name('certificates.pdf');

    // Donations & Cash Donation Receipts
    Route::get('/donations', [DonationManagementController::class, 'index'])->name('donations.index');
    Route::post('/donations/cash', [DonationManagementController::class, 'storeCashDonation'])->name('donations.cash');
    Route::post('/donations/{donation}/issue-receipt', [DonationManagementController::class, 'issueReceipt'])->name('donations.issue-receipt');
    Route::post('/donations/{donation}/cancel', [DonationManagementController::class, 'cancelDonation'])->name('donations.cancel');
    Route::patch('/donations/{donation}/visibility', [DonationManagementController::class, 'toggleDonorListVisibility'])->name('donations.visibility');
    Route::get('/donations/{donation}/receipt-pdf', [DonationManagementController::class, 'downloadReceiptPdf'])->name('donations.receipt-pdf');

    // Expenses, Vouchers & Unified Cash Flow Ledger
    Route::get('/expenses', [ExpenseManagementController::class, 'index'])->name('expenses.index');
    Route::post('/expenses', [ExpenseManagementController::class, 'store'])->name('expenses.store');
    Route::post('/expenses/{expense}/approve', [ExpenseManagementController::class, 'approve'])->name('expenses.approve');
    Route::post('/expenses/{expense}/cancel', [ExpenseManagementController::class, 'cancel'])->name('expenses.cancel');
    Route::get('/expenses/{expense}/voucher-pdf', [ExpenseManagementController::class, 'downloadVoucherPdf'])->name('expenses.voucher-pdf');
    Route::get('/expenses/{expense}/attachment', [ExpenseManagementController::class, 'downloadAttachment'])->name('expenses.attachment');
    Route::post('/finance/settings', [ExpenseManagementController::class, 'updateFinanceSettings'])->name('finance.settings');
    Route::get('/cash-flow', [ExpenseManagementController::class, 'cashFlow'])->name('cash-flow.index');

    // Financial & Member Reports + Exports
    Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');
    Route::get('/reports/export/csv', [ReportController::class, 'exportCsv'])->name('reports.export.csv');
    Route::get('/reports/export/pdf', [ReportController::class, 'exportPdf'])->name('reports.export.pdf');

    // Audit Logs
    Route::get('/audit-logs', [AdminDashboardController::class, 'auditLogs'])->name('audit-logs.index');

    // Notices
    Route::get('/notices', [NoticeManagementController::class, 'index'])->name('notices.index');
    Route::post('/notices', [NoticeManagementController::class, 'store'])->name('notices.store');
    Route::put('/notices/{notice}', [NoticeManagementController::class, 'update'])->name('notices.update');
    Route::patch('/notices/{notice}/toggle-pin', [NoticeManagementController::class, 'togglePin'])->name('notices.toggle-pin');
    Route::post('/notices/{notice}/broadcast', [NoticeManagementController::class, 'broadcast'])->name('notices.broadcast');
    Route::delete('/notices/{notice}', [NoticeManagementController::class, 'destroy'])->name('notices.destroy');

    // CMS Modules
    Route::get('/events', [CmsManagementController::class, 'events'])->name('events.index');
    Route::post('/events', [CmsManagementController::class, 'storeEvent'])->name('events.store');
    Route::patch('/events/{event}/status', [CmsManagementController::class, 'updateEventStatus'])->name('events.status');
    Route::delete('/events/{event}', [CmsManagementController::class, 'destroyEvent'])->name('events.destroy');

    Route::get('/activities', [CmsManagementController::class, 'activities'])->name('activities.index');
    Route::post('/activities', [CmsManagementController::class, 'storeActivity'])->name('activities.store');
    Route::delete('/activities/{activity}', [CmsManagementController::class, 'destroyActivity'])->name('activities.destroy');

    Route::get('/gallery', [CmsManagementController::class, 'gallery'])->name('gallery.index');
    Route::post('/gallery', [CmsManagementController::class, 'storeGallery'])->name('gallery.store');
    Route::delete('/gallery/{item}', [CmsManagementController::class, 'destroyGallery'])->name('gallery.destroy');

    Route::get('/videos', [CmsManagementController::class, 'videos'])->name('videos.index');
    Route::post('/videos', [CmsManagementController::class, 'storeVideo'])->name('videos.store');
    Route::delete('/videos/{video}', [CmsManagementController::class, 'destroyVideo'])->name('videos.destroy');

    Route::get('/press-notes', [CmsManagementController::class, 'pressNotes'])->name('press-notes.index');
    Route::post('/press-notes', [CmsManagementController::class, 'storePressNote'])->name('press-notes.store');
    Route::post('/press-notes/{pressNote}', [CmsManagementController::class, 'updatePressNote'])->name('press-notes.update');
    Route::delete('/press-notes/{pressNote}', [CmsManagementController::class, 'destroyPressNote'])->name('press-notes.destroy');

    Route::get('/team', [CmsManagementController::class, 'team'])->name('team.index');
    Route::post('/team', [CmsManagementController::class, 'storeTeam'])->name('team.store');
    Route::delete('/team/{member}', [CmsManagementController::class, 'destroyTeam'])->name('team.destroy');

    Route::get('/testimonials', [CmsManagementController::class, 'testimonials'])->name('testimonials.index');
    Route::post('/testimonials', [CmsManagementController::class, 'storeTestimonial'])->name('testimonials.store');
    Route::delete('/testimonials/{testimonial}', [CmsManagementController::class, 'destroyTestimonial'])->name('testimonials.destroy');

    Route::get('/content', [CmsManagementController::class, 'contentSettings'])->name('content.index');
    Route::post('/content', [CmsManagementController::class, 'updateContentSettings'])->name('content.update');

    Route::get('/programs', [CmsManagementController::class, 'programs'])->name('programs.index');
    Route::post('/programs', [CmsManagementController::class, 'storeProgram'])->name('programs.store');
    Route::post('/programs/{program}', [CmsManagementController::class, 'updateProgram'])->name('programs.update');
    Route::delete('/programs/{program}', [CmsManagementController::class, 'destroyProgram'])->name('programs.destroy');

    // Inquiries, Grievances & Email Audit Logs
    Route::get('/inquiries', [AdminDashboardController::class, 'inquiries'])->name('inquiries.index');
    Route::get('/grievances', [GrievanceManagementController::class, 'index'])->name('grievances.index');
    Route::patch('/grievances/{grievance}', [GrievanceManagementController::class, 'update'])->name('grievances.update');
    Route::get('/email-logs', [AdminDashboardController::class, 'emailLogs'])->name('email-logs.index');
    Route::post('/email-logs/{log}/resend', [AdminDashboardController::class, 'resendEmail'])->name('email-logs.resend');
});

// SEO
Route::get('/sitemap.xml', [SeoController::class, 'sitemap'])->name('sitemap');
Route::get('/robots.txt', [SeoController::class, 'robots'])->name('robots');
