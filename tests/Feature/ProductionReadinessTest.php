<?php

namespace Tests\Feature;

use App\Mail\TrustActionMail;
use App\Models\AuditLog;
use App\Models\Certificate;
use App\Models\Donation;
use App\Models\Event;
use App\Models\MemberProfile;
use App\Models\MembershipApplication;
use App\Models\Program;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProductionReadinessTest extends TestCase
{
    use RefreshDatabase;

    private function makeAdmin(): User
    {
        return User::create([
            'name' => 'Admin User',
            'email' => 'admin-audit@example.com',
            'password' => Hash::make('StrongPass123'),
            'role' => 'admin',
            'is_active' => true,
        ]);
    }

    private function makeMember(string $email = 'member-audit@example.com'): User
    {
        return User::create([
            'name' => 'Member User',
            'email' => $email,
            'password' => Hash::make('StrongPass123'),
            'role' => 'member',
            'is_active' => true,
        ]);
    }

    public function test_certificate_issuance_succeeds_and_emails_pdf(): void
    {
        Mail::fake();
        $admin = $this->makeAdmin();
        $member = $this->makeMember();

        $this->actingAs($admin)
            ->post('/admin/certificates', [
                'user_id' => $member->id,
                'title' => 'Certificate of Devoted Seva',
                'category' => 'Appreciation',
                'citation' => 'For dedicated Annadan seva in Madhinath, Bareilly.',
                'issued_date' => now()->toDateString(),
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $cert = Certificate::firstOrFail();
        $this->assertSame('active', $cert->status);
        Mail::assertSent(TrustActionMail::class, 1);
        $this->assertDatabaseHas('audit_logs', ['action' => 'certificate.issued']);

        $this->get("/verify/certificate/{$cert->certificate_number}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Verify/Certificate')
                ->where('found', true)
            );
    }

    public function test_public_settings_never_expose_admin_email_or_hidden_pan(): void
    {
        SiteSetting::setJson('transparency_legal', [
            ...SiteSetting::defaults()['transparency_legal'],
            'pan' => 'SECRET1234X',
            'show_pan_publicly' => false,
        ]);

        $this->get('/')
            ->assertOk()
            ->assertDontSee('SECRET1234X')
            ->assertInertia(fn (Assert $page) => $page
                ->where('siteSettings.transparency_legal.pan', '')
                ->missing('siteSettings.donation_settings.admin_notification_email')
            );
    }

    public function test_verify_receipt_masks_hidden_amount_and_supports_search(): void
    {
        $donation = Donation::create([
            'receipt_number' => 'HDT/2026-27/0099',
            'donor_name' => 'Private Devotee',
            'donor_email' => 'priv@example.com',
            'amount' => 5100,
            'frequency' => 'One-Time',
            'cause' => 'Gau Seva & Fodder Support',
            'payment_mode' => 'online_upi',
            'status' => 'receipt_issued',
            'show_in_donor_list' => true,
            'hide_amount_publicly' => true,
            'donated_at' => now(),
            'receipt_issued_at' => now(),
        ]);

        $this->get('/verify/receipt/hdt/2026-27/0099')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Verify/Receipt')
                ->where('found', true)
                ->where('donation.receipt_number', $donation->receipt_number)
                ->where('donation.amount', null)
            );

        $this->get('/receipt-verification?receipt_number=HDT/2026-27/0099')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Verify/Receipt')
                ->where('searched', true)
                ->where('found', true)
            );
    }

    public function test_expired_member_id_is_flagged_as_expired_on_verification(): void
    {
        $member = $this->makeMember();
        MemberProfile::create([
            'user_id' => $member->id,
            'membership_number' => 'HDT-MEM-2024-0001',
            'membership_tier' => 'Annual Member',
            'designation' => 'Seva Member',
            'date_of_birth' => '1990-01-01',
            'valid_from' => now()->subYears(2)->toDateString(),
            'valid_until' => now()->subDay()->toDateString(),
            'id_card_status' => 'issued',
            'status' => 'active',
        ]);

        $this->get('/verify/member/hdt-mem-2024-0001')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Verify/Member')
                ->where('found', true)
                ->where('member.is_expired', true)
            );
    }

    public function test_admin_email_collision_blocked_on_application_approval(): void
    {
        $admin = $this->makeAdmin();
        $app = MembershipApplication::create([
            'name' => 'Spoof Admin',
            'email' => $admin->email,
            'phone' => '9876543210',
            'date_of_birth' => '1990-01-01',
            'address' => 'Test Address',
            'city' => 'Bareilly',
            'state' => 'UP',
            'pincode' => '243001',
            'membership_tier' => 'Life Member',
            'status' => 'pending',
        ]);

        $this->actingAs($admin)
            ->post("/admin/membership-applications/{$app->id}/approve")
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertNull($admin->fresh()->memberProfile);
    }

    public function test_forgot_and_reset_password_flow(): void
    {
        Mail::fake();
        $member = $this->makeMember('resetme@example.com');

        $this->post('/forgot-password', ['email' => $member->email])
            ->assertRedirect()
            ->assertSessionHas('success');

        Mail::assertSent(TrustActionMail::class, 1);

        $row = DB::table('password_reset_tokens')->where('email', $member->email)->first();
        $this->assertNotNull($row);

        // Replace hashed token with known token for testing reset form submission
        DB::table('password_reset_tokens')->where('email', $member->email)->update([
            'token' => Hash::make('valid-test-token-123'),
        ]);

        $this->post('/reset-password', [
            'token' => 'valid-test-token-123',
            'email' => $member->email,
            'password' => 'NewStrongPass123',
            'password_confirmation' => 'NewStrongPass123',
        ])->assertRedirect(route('member.login'));

        $this->assertTrue(Hash::check('NewStrongPass123', $member->fresh()->password));
    }

    public function test_financial_reports_exports_and_cancellation_workflow(): void
    {
        Mail::fake();
        $admin = $this->makeAdmin();

        $program = Program::create([
            'slug' => 'gau-seva-report',
            'title' => 'Gau Seva Report Test',
            'category' => 'Charitable Welfare',
            'short_description' => 'Test',
            'suggested_seva_inr' => 1100,
            'goal_amount' => 10000,
            'raised_amount' => 0,
            'is_published' => true,
        ]);

        $donation = Donation::create([
            'receipt_number' => Donation::generateReceiptNumber('online_upi'),
            'donor_name' => 'Report Donor',
            'donor_email' => 'report@example.com',
            'amount' => 2500,
            'frequency' => 'One-Time',
            'cause' => $program->title,
            'payment_mode' => 'online_upi',
            'status' => 'receipt_issued',
            'donated_at' => now(),
            'receipt_issued_at' => now(),
        ]);

        $this->actingAs($admin)
            ->get('/admin/reports')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Reports')
                ->where('summary.total_amount', 2500)
                ->where('summary.online_total', 2500)
            );

        $csv = $this->actingAs($admin)
            ->get('/admin/reports/export/csv?type=donations')
            ->assertOk();
        $this->assertStringContainsString('text/csv', (string) $csv->headers->get('Content-Type'));

        $this->actingAs($admin)
            ->get('/admin/reports/export/pdf')
            ->assertOk();

        // Cancel receipt & confirm program total recomputes cleanly
        $this->actingAs($admin)
            ->post("/admin/donations/{$donation->id}/cancel", [
                'status' => 'cancelled',
                'reason' => 'Duplicate bank entry verified by treasurer.',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertSame('cancelled', $donation->fresh()->status);
        $this->assertSame(0, $program->fresh()->raised_amount);
        $this->assertTrue(AuditLog::where('action', 'donation.cancelled')->exists());
    }

    public function test_event_registration_rsvp_and_security_headers(): void
    {
        Mail::fake();

        $event = Event::create([
            'title' => 'Sundarkand Maha Path',
            'slug' => 'sundarkand-maha-path',
            'category' => 'Mahotsav',
            'summary' => 'Weekly collective recitation.',
            'event_date' => now()->addDays(7)->toDateString(),
            'venue' => 'Madhinath Dham',
            'status' => 'upcoming',
        ]);

        $response = $this->get("/events/{$event->slug}")
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'SAMEORIGIN');

        $response->assertInertia(fn (Assert $page) => $page->component('Events/Show'));

        $this->post("/events/{$event->id}/register", [
            'name' => 'Bhakt Devotee',
            'email' => 'bhakt@example.com',
            'phone' => '9876543210',
            'guests_count' => 3,
        ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertDatabaseHas('event_registrations', [
            'event_id' => $event->id,
            'email' => 'bhakt@example.com',
            'guests_count' => 3,
        ]);
        Mail::assertSent(TrustActionMail::class, 1);
    }

    public function test_cms_rejects_javascript_scheme_in_social_links(): void
    {
        $admin = $this->makeAdmin();

        $this->actingAs($admin)
            ->post('/admin/content', [
                'social_links' => [
                    'facebook' => 'javascript:alert(1)',
                ],
            ])
            ->assertSessionHasErrors('social_links.facebook');
    }

    public function test_robots_txt_serves_dynamic_sitemap_and_duplicate_utr_rejected(): void
    {
        $this->get('/robots.txt')
            ->assertOk()
            ->assertSee('Sitemap:')
            ->assertSee('/sitemap.xml');

        Donation::create([
            'donor_name' => 'First Donor',
            'amount' => 1100,
            'frequency' => 'One-Time',
            'cause' => 'General Trust Fund (Seva & Welfare)',
            'payment_mode' => 'online_upi',
            'transaction_ref' => 'UTR1234567890',
            'status' => 'pledged',
            'donated_at' => now(),
        ]);

        $this->post('/donate/pledge', [
            'amount' => 1100,
            'frequency' => 'One-Time',
            'cause' => 'General Trust Fund (Seva & Welfare)',
            'transaction_ref' => 'UTR1234567890',
        ])->assertSessionHasErrors('transaction_ref');
    }
}
