<?php

namespace Tests\Feature;

use App\Mail\TrustActionMail;
use App\Models\Activity;
use App\Models\AppointmentLetter;
use App\Models\Certificate;
use App\Models\Donation;
use App\Models\EmailLog;
use App\Models\Event;
use App\Models\Grievance;
use App\Models\MemberProfile;
use App\Models\MembershipApplication;
use App\Models\MembershipRenewal;
use App\Models\Notice;
use App\Models\PressNote;
use App\Models\Program;
use App\Models\SiteSetting;
use App\Models\TeamMember;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TrustPortalExpansionTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_new_public_pages_render_and_seed_data_works(): void
    {
        $this->seed();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->has('aboutNgo')
                ->has('presidentMessage')
                ->has('objectives')
                ->has('upcomingEvents')
                ->has('latestActivity')
                ->has('testimonials')
            );

        $this->get('/about')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('About')
                ->has('teamMembers')
                ->has('objectives')
                ->has('presidentMessage')
            );

        $this->get('/activities')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Activities/Index'));

        $activity = Activity::firstOrFail();
        $this->get("/activities/{$activity->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Activities/Show'));

        $this->get('/events')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Events/Index'));

        $this->get('/gallery')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Gallery/Index'));

        $this->get('/videos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Videos/Index'));

        $this->get('/donors')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Donors/Index'));

        $this->get('/membership')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Membership/Apply'));
    }

    public function test_auth_portals_and_role_isolation(): void
    {
        $admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $member = User::create([
            'name' => 'Member User',
            'email' => 'member@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'member',
            'is_active' => true,
        ]);

        // Guest redirects
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->get('/member')->assertRedirect('/member/login');

        // Member cannot log in via admin portal
        $this->post('/admin/login', [
            'email' => $member->email,
            'password' => 'secret123',
        ])->assertSessionHasErrors('email');

        // Member login succeeds on member portal & blocks /admin
        $this->post('/member/login', [
            'email' => $member->email,
            'password' => 'secret123',
        ])->assertRedirect('/member');

        $this->get('/admin')->assertRedirect('/member');

        $this->post('/logout')->assertRedirect('/member/login');

        // Admin login succeeds on admin portal
        $this->post('/admin/login', [
            'email' => $admin->email,
            'password' => 'secret123',
        ])->assertRedirect('/admin');

        $this->get('/admin')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Admin/Dashboard'));
    }

    public function test_membership_application_approval_id_card_and_appointment_letter_flow(): void
    {
        Mail::fake();

        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        // Public submits membership application
        $this->post('/membership', [
            'name' => 'Suresh Pandey',
            'email' => 'suresh@example.com',
            'phone' => '+91 98111 00001',
            'address' => '12, Civil Lines',
            'city' => 'Bareilly',
            'state' => 'Uttar Pradesh',
            'pincode' => '243001',
            'membership_tier' => 'Life Member',
            'seva_interest' => 'Gau Seva & Fodder Support',
        ])->assertRedirect()->assertSessionHas('success');

        $application = MembershipApplication::where('email', 'suresh@example.com')->firstOrFail();
        $this->assertSame('pending', $application->status);

        Mail::assertSent(TrustActionMail::class, 2);

        // Admin approves application -> creates member + profile + issues ready-made ID card
        $this->actingAs($admin)
            ->post("/admin/membership-applications/{$application->id}/approve", [
                'designation' => 'Gau Seva Lead',
                'issue_id_card' => true,
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $application->refresh();
        $this->assertSame('approved', $application->status);

        $memberUser = User::where('email', 'suresh@example.com')->firstOrFail();
        $profile = MemberProfile::where('user_id', $memberUser->id)->firstOrFail();
        $this->assertSame('issued', $profile->id_card_status);

        // Admin issues Appointment Letter
        $this->actingAs($admin)
            ->post('/admin/appointment-letters', [
                'user_id' => $memberUser->id,
                'role_title' => 'Gau Seva Lead',
                'department' => 'Gau Seva Committee',
                'effective_date' => now()->toDateString(),
                'terms_summary' => 'Coordinate weekly Gau Seva fodder support.',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $letter = AppointmentLetter::where('user_id', $memberUser->id)->firstOrFail();

        // Public QR verification for ID Card works
        $this->get("/verify/member/{$profile->membership_number}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Verify/Member')
                ->where('found', true)
            );

        // Member downloads & previews ready-made ID Card PDF + Appointment Letter PDF
        $this->actingAs($memberUser)
            ->get('/member/id-card/pdf')
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        $previewResponse = $this->actingAs($memberUser)
            ->get('/member/id-card/pdf?preview=1')
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
        $this->assertStringContainsString('inline', (string) $previewResponse->headers->get('content-disposition'));

        $adminPreviewResponse = $this->actingAs($admin)
            ->get("/admin/members/{$profile->id}/id-card/pdf?preview=1")
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
        $this->assertStringContainsString('inline', (string) $adminPreviewResponse->headers->get('content-disposition'));

        $this->actingAs($memberUser)
            ->get("/member/appointment-letters/{$letter->id}/pdf")
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        $memberLetterPreview = $this->actingAs($memberUser)
            ->get("/member/appointment-letters/{$letter->id}/pdf?preview=1")
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
        $this->assertStringContainsString('inline', (string) $memberLetterPreview->headers->get('content-disposition'));

        $adminLetterPreview = $this->actingAs($admin)
            ->get("/admin/appointment-letters/{$letter->id}/pdf?preview=1")
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
        $this->assertStringContainsString('inline', (string) $adminLetterPreview->headers->get('content-disposition'));
    }

    public function test_online_and_cash_donations_receipts_and_donor_list(): void
    {
        Mail::fake();

        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        // Public online pledge with donor info
        $this->post('/donate/pledge', [
            'amount' => 5100,
            'frequency' => 'One-Time',
            'cause' => 'Annadan & Mangalwar Bhandara Seva',
            'donor_name' => 'Kavita Sharma',
            'donor_email' => 'kavita@example.com',
            'donor_city' => 'Bareilly',
            'transaction_ref' => 'UPI99887766',
            'show_in_donor_list' => true,
        ])->assertRedirect()->assertSessionHas('pledge');

        $onlineDonation = Donation::where('donor_email', 'kavita@example.com')->firstOrFail();
        $this->assertSame('pledged', $onlineDonation->status);

        // Admin verifies online pledge & issues receipt
        $this->actingAs($admin)
            ->post("/admin/donations/{$onlineDonation->id}/issue-receipt")
            ->assertRedirect()
            ->assertSessionHas('success');

        $onlineDonation->refresh();
        $this->assertSame('receipt_issued', $onlineDonation->status);
        $this->assertNotNull($onlineDonation->receipt_number);

        // Admin records cash donation & instant receipt
        $this->actingAs($admin)
            ->post('/admin/donations/cash', [
                'donor_name' => 'Mohan Lal',
                'donor_email' => 'mohan@example.com',
                'amount' => 2100,
                'cause' => 'Gau Seva & Fodder Support',
                'payment_mode' => 'cash',
                'cash_book_ref' => 'CB-101',
                'collected_by' => 'Treasurer',
                'show_in_donor_list' => true,
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $cashDonation = Donation::where('payment_mode', 'cash')->firstOrFail();
        $this->assertStringStartsWith('HDT-CASH/', (string) $cashDonation->receipt_number);

        // Download & Preview Cash Donation Receipt PDF
        $this->actingAs($admin)
            ->get("/admin/donations/{$cashDonation->id}/receipt-pdf")
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        $adminReceiptPreview = $this->actingAs($admin)
            ->get("/admin/donations/{$cashDonation->id}/receipt-pdf?preview=1")
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
        $this->assertStringContainsString('inline', (string) $adminReceiptPreview->headers->get('content-disposition'));

        // Verify Receipt QR URL
        $this->get("/verify/receipt/{$cashDonation->receipt_number}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Verify/Receipt')
                ->where('found', true)
            );

        // Both donors appear on public List of Donors
        $this->get('/donors')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Donors/Index')
                ->has('donors', 2)
            );
    }

    public function test_notice_system_broadcast_and_member_read_tracking(): void
    {
        Mail::fake();

        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $member = User::create([
            'name' => 'Member',
            'email' => 'member@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'member',
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->post('/admin/notices', [
                'title' => 'Emergency Bhandara Volunteers Needed',
                'body' => 'Please report at 4:00 PM on Tuesday.',
                'category' => 'Urgent',
                'audience' => 'all_members',
                'is_pinned' => true,
                'send_email' => true,
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $notice = Notice::firstOrFail();
        Mail::assertQueued(TrustActionMail::class, fn (TrustActionMail $mail) => $mail->hasTo('member@example.com'));
        $this->assertGreaterThan(0, EmailLog::where('action_name', 'member_notice_published')->count());

        $this->actingAs($member)
            ->post("/member/notices/{$notice->id}/read")
            ->assertRedirect();

        $this->assertDatabaseHas('notice_reads', [
            'notice_id' => $notice->id,
            'user_id' => $member->id,
        ]);
    }

    public function test_admin_cms_modules_and_email_on_inquiry(): void
    {
        Mail::fake();

        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $this->post('/contact', [
            'name' => 'Deepak Verma',
            'email' => 'deepak@example.com',
            'interest' => 'Annadan & Bhandara Support',
            'message' => 'Want to sponsor Tuesday prasad.',
        ])->assertRedirect();

        Mail::assertSent(TrustActionMail::class, 2);

        $this->actingAs($admin)->post('/admin/videos', [
            'title' => 'Evening Aarti Live',
            'youtube_url' => 'https://youtu.be/dQw4w9WgXcQ',
            'category' => 'Aarti & Bhajan',
        ])->assertRedirect();

        $this->assertDatabaseHas('videos', ['youtube_id' => 'dQw4w9WgXcQ']);

        $this->actingAs($admin)->post('/admin/events', [
            'title' => 'Ram Navami Utsav',
            'category' => 'Mahotsav',
            'summary' => 'Special puja and prasad.',
            'event_date' => now()->addDays(10)->toDateString(),
            'venue' => '181 Madhinath, Bareilly',
            'status' => 'upcoming',
        ])->assertRedirect();

        $this->assertSame(1, Event::where('title', 'Ram Navami Utsav')->count());

        $this->actingAs($admin)->post('/admin/activities', [
            'title' => 'Blanket Seva Camp',
            'category' => 'Welfare Drive',
            'summary' => 'Distributed 200 blankets.',
            'activity_date' => now()->toDateString(),
        ])->assertRedirect();

        $this->assertSame(1, Activity::where('title', 'Blanket Seva Camp')->count());

        $this->actingAs($admin)->post('/admin/team', [
            'name' => 'Shri Hari Mohan',
            'designation' => 'Vice President',
            'role_group' => 'Executive',
        ])->assertRedirect();

        $this->assertSame(1, TeamMember::where('name', 'Shri Hari Mohan')->count());

        $this->actingAs($admin)->post('/admin/testimonials', [
            'author_name' => 'Pooja Gupta',
            'role_or_city' => 'Bareilly',
            'quote' => 'Very transparent and welcoming Trust.',
            'rating' => 5,
        ])->assertRedirect();

        $this->assertSame(1, Testimonial::where('author_name', 'Pooja Gupta')->count());
    }

    public function test_member_verification_form_validates_id_card_number_and_date_of_birth(): void
    {
        $this->seed();

        $this->get('/member-verification')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Verify/MemberSearch')
                ->where('searched', false)
            );

        // Correct ID card number + matching DOB (from seeded HDT-MEM-2026-0001)
        $this->post('/member-verification', [
            'membership_number' => 'hdt-mem-2026-0001',
            'date_of_birth' => '1988-04-12',
        ])
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Verify/MemberSearch')
                ->where('searched', true)
                ->where('found', true)
                ->where('member.membership_number', 'HDT-MEM-2026-0001')
            );

        // Mismatched DOB fails verification
        $this->post('/member-verification', [
            'membership_number' => 'HDT-MEM-2026-0001',
            'date_of_birth' => '1999-01-01',
        ])
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Verify/MemberSearch')
                ->where('searched', true)
                ->where('found', false)
                ->where('member', null)
            );
    }

    public function test_admin_can_register_member_with_full_profile_fields_and_verify(): void
    {
        Mail::fake();

        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->post('/admin/members', [
                'name' => 'Rajeshwari Devi',
                'father_or_spouse_name' => 'Shri Rameshwar Dayal',
                'email' => 'rajeshwari@example.com',
                'phone' => '+91 98111 77889',
                'membership_tier' => 'Life Member',
                'designation' => 'Trustee',
                'date_of_birth' => '1982-09-15',
                'gender' => 'Female',
                'blood_group' => 'A+',
                'occupation' => 'Social Worker',
                'address' => '25, Madhinath Road',
                'city' => 'Bareilly',
                'state' => 'Uttar Pradesh',
                'pincode' => '243001',
            ])
            ->assertRedirect()
            ->assertSessionHas('success')
            ->assertSessionHas('issued_profile_id');

        $user = User::where('email', 'rajeshwari@example.com')->firstOrFail();
        $profile = MemberProfile::where('user_id', $user->id)->firstOrFail();

        $this->assertSame('Shri Rameshwar Dayal', $profile->father_or_spouse_name);
        $this->assertSame('Female', $profile->gender);
        $this->assertSame('Social Worker', $profile->occupation);
        $this->assertSame('243001', $profile->pincode);
        $this->assertSame('1982-09-15', $profile->date_of_birth?->toDateString());

        $this->post('/member-verification', [
            'membership_number' => $profile->membership_number,
            'date_of_birth' => '1982-09-15',
        ])
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Verify/MemberSearch')
                ->where('found', true)
                ->where('member.name', 'Rajeshwari Devi')
            );
    }

    public function test_sanity_style_content_studio_updates_images_pages_and_programs(): void
    {
        Storage::fake('public');

        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        // Upload custom hero banner & logo
        $this->actingAs($admin)
            ->post('/admin/content', [
                'branding_media' => [
                    'logo_alt' => 'Custom Emblem Alt',
                    'hero_banner_alt' => 'Custom Hero Alt',
                    'about_banner_alt' => 'About Alt',
                    'contact_banner_alt' => 'Contact Alt',
                ],
                'hero_banner_file' => UploadedFile::fake()->image('hero.jpg', 1200, 600),
                'logo_file' => UploadedFile::fake()->image('logo.png', 256, 256),
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $branding = SiteSetting::getJson('branding_media');
        $this->assertStringStartsWith('/storage/branding/', $branding['hero_banner_path']);
        $this->assertStringStartsWith('/storage/branding/', $branding['logo_path']);

        // Edit home page hero & transparency copy
        $this->actingAs($admin)
            ->post('/admin/content', [
                'home_page' => [
                    'hero_headline_prefix' => 'Sacred Faith.',
                    'hero_headline_highlight' => 'Selfless Seva.',
                    'hero_primary_cta' => 'Donate Now',
                    'hero_secondary_cta' => 'Join Trust',
                    'hero_tertiary_cta' => 'View Seva',
                    'impact_kicker' => 'Our Reach',
                    'impact_heading' => 'Daily Community Impact',
                    'impact_metrics' => [
                        ['value' => 2000, 'suffix' => '+', 'label' => 'Meals', 'detail' => 'Weekly Annadan'],
                    ],
                    'programs_kicker' => 'Seva',
                    'programs_heading' => 'All Initiatives',
                    'cta_badge' => 'Registered Trust',
                    'cta_heading' => 'Join Us Today',
                    'cta_description' => 'Support our charitable mission.',
                ],
            ])
            ->assertRedirect();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->where('siteSettings.branding_media.hero_banner_path', $branding['hero_banner_path'])
                ->where('siteSettings.home_page.hero_headline_prefix', 'Sacred Faith.')
            );

        // Create & update a dynamic Program with custom image
        $this->actingAs($admin)
            ->post('/admin/programs', [
                'title' => 'Community Water Kiosk Seva',
                'hindi_title' => 'प्याऊ सेवा',
                'category' => 'Charitable Welfare',
                'short_description' => 'Clean drinking water booths across Bareilly.',
                'suggested_seva_inr' => 3100,
                'icon_name' => 'heart',
                'image' => UploadedFile::fake()->image('water.jpg', 800, 600),
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $program = Program::where('title', 'Community Water Kiosk Seva')->firstOrFail();
        $this->assertStringStartsWith('/storage/programs/', (string) $program->image_path);

        $this->get("/programs/{$program->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Programs/Show')
                ->where('programData.title', 'Community Water Kiosk Seva')
            );
    }

    public function test_contact_page_supports_prefilled_complaint_interest_and_submission(): void
    {
        Mail::fake();

        $this->get('/contact?interest=File+a+Complaint+%2F+Grievance')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Contact')
                ->where('initialInterest', 'File a Complaint / Grievance')
            );

        $this->post('/contact', [
            'name' => 'Suresh Verma',
            'phone' => '+91 98111 22233',
            'email' => 'suresh@example.com',
            'interest' => 'File a Complaint / Grievance',
            'message' => 'Requesting follow-up regarding drinking water tap near east gate.',
        ])->assertRedirect();

        $this->assertDatabaseHas('inquiries', [
            'email' => 'suresh@example.com',
            'interest' => 'File a Complaint / Grievance',
        ]);
    }

    public function test_admin_can_edit_and_unpin_notice(): void
    {
        $admin = User::create([
            'name' => 'Admin Notice Manager',
            'email' => 'admin-notice@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $notice = Notice::create([
            'title' => 'Initial Meeting Notice',
            'body' => 'Original body text',
            'category' => 'General',
            'audience' => 'all_members',
            'is_pinned' => true,
            'is_public' => false,
            'published_at' => now(),
            'created_by' => $admin->id,
        ]);

        $this->actingAs($admin)
            ->patch("/admin/notices/{$notice->id}/toggle-pin")
            ->assertRedirect()
            ->assertSessionHas('success', 'Notice unpinned.');

        $notice->refresh();
        $this->assertFalse($notice->is_pinned);

        $this->actingAs($admin)
            ->put("/admin/notices/{$notice->id}", [
                'title' => 'Updated Urgent Meeting Notice',
                'body' => 'Updated circular body details',
                'category' => 'Urgent',
                'audience' => 'all_members',
                'is_pinned' => true,
                'is_public' => true,
            ])
            ->assertRedirect()
            ->assertSessionHas('success', 'Notice updated.');

        $notice->refresh();
        $this->assertSame('Updated Urgent Meeting Notice', $notice->title);
        $this->assertSame('Urgent', $notice->category);
        $this->assertTrue($notice->is_pinned);
        $this->assertTrue($notice->is_public);
    }

    public function test_admin_can_manage_news_room_and_press_notes_and_public_can_view_attachments(): void
    {
        Storage::fake('public');

        $admin = User::create([
            'name' => 'Press Admin',
            'email' => 'press-admin@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $pdfFile = UploadedFile::fake()->create('press-release.pdf', 120, 'application/pdf');
        $imgFile = UploadedFile::fake()->image('amar-ujala-clipping.jpg');

        $this->actingAs($admin)->post('/admin/press-notes', [
            'title' => 'Hanuman Jayanti Grand Bhandara Announcement',
            'type' => 'press_note',
            'source' => 'Trust Desk',
            'published_date' => '2026-04-01',
            'summary' => 'Official press note inviting devotees for community bhandara.',
            'is_published' => true,
            'attachment' => $pdfFile,
        ])->assertRedirect();

        $this->actingAs($admin)->post('/admin/press-notes', [
            'title' => 'Amar Ujala Coverage of Winter Relief Camp',
            'type' => 'news_room',
            'source' => 'Amar Ujala Bareilly',
            'published_date' => '2026-01-18',
            'external_url' => 'https://example.com/news/winter-camp',
            'is_published' => true,
            'attachment' => $imgFile,
        ])->assertRedirect();

        $pressNote = PressNote::where('type', 'press_note')->firstOrFail();
        $this->assertSame('pdf', $pressNote->attachment_type);

        // Update press note
        $this->actingAs($admin)->post("/admin/press-notes/{$pressNote->id}", [
            'title' => 'Updated Press Release 2026',
            'type' => 'press_note',
            'source' => 'Shri Hanuman Dham Office',
            'is_published' => true,
        ])->assertRedirect();

        $pressNote->refresh();
        $this->assertSame('Updated Press Release 2026', $pressNote->title);

        $this->get('/news-room')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('PressNotes/Index')
                ->has('items', 2)
            );

        $this->get('/press-notes')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('PressNotes/Index')
                ->where('activeTab', 'press_note')
                ->has('items', 1)
                ->where('items.0.title', 'Updated Press Release 2026')
            );

        // Attachment preview & download work
        $this->get("/press-notes/{$pressNote->id}/attachment?preview=1")->assertOk();
        $this->get("/press-notes/{$pressNote->id}/attachment")->assertOk();

        // Admin delete works
        $this->actingAs($admin)
            ->delete("/admin/press-notes/{$pressNote->id}")
            ->assertRedirect();
        $this->assertDatabaseMissing('press_notes', ['id' => $pressNote->id]);
    }

    public function test_member_renewal_warning_submission_admin_approval_and_verification_validity(): void
    {
        Mail::fake();

        $admin = User::create([
            'name' => 'Renewal Admin',
            'email' => 'renewal-admin@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $memberUser = User::create([
            'name' => 'Ramesh Sharma',
            'email' => 'ramesh-renew@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'member',
            'is_active' => true,
        ]);

        $expiringDate = now()->addDays(15)->toDateString();
        $profile = MemberProfile::create([
            'user_id' => $memberUser->id,
            'membership_number' => 'HDT-MEM-2025-0099',
            'membership_tier' => 'Annual Member',
            'designation' => 'Seva Member',
            'date_of_birth' => '1990-05-10',
            'valid_from' => now()->subYear()->toDateString(),
            'valid_until' => $expiringDate,
            'id_card_status' => 'issued',
            'status' => 'active',
        ]);

        // Dashboard shows expiry warning
        $this->actingAs($memberUser)
            ->get('/member')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Member/Dashboard')
                ->where('renewalInfo.needs_warning', true)
                ->where('renewalInfo.is_expiring_soon', true)
                ->where('renewalInfo.has_pending', false)
            );

        // Public lookup works on /user-renewal
        $this->get('/user-renewal?membership_number=HDT-MEM-2025-0099&date_of_birth=1990-05-10')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Membership/Renewal')
                ->where('found', true)
                ->where('member.membership_number', 'HDT-MEM-2025-0099')
            );

        // Member submits renewal request from /member/renewal
        $this->actingAs($memberUser)
            ->post('/member/renewal', [
                'requested_years' => 2,
                'transaction_ref' => 'UTR-RENEW-2026',
                'notes' => 'Renewing for 2 years',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $renewal = MembershipRenewal::firstOrFail();
        $this->assertSame('pending', $renewal->status);
        $this->assertGreaterThan(0, EmailLog::where('action_name', 'membership_renewal_submitted')->count());

        // Admin approves renewal -> extends valid_until by 2 years and logs approval email
        $this->actingAs($admin)
            ->post("/admin/renewals/{$renewal->id}/approve", [
                'years' => 2,
                'admin_remarks' => 'Verified contribution and extended validity.',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $profile->refresh();
        $renewal->refresh();

        $expectedValidUntil = now()->addDays(15)->addYears(2)->toDateString();
        $this->assertSame('approved', $renewal->status);
        $this->assertSame($expectedValidUntil, $profile->valid_until->toDateString());
        $this->assertSame('issued', $profile->id_card_status);
        $this->assertGreaterThan(0, EmailLog::where('action_name', 'membership_renewal_approved')->count());

        // Public QR verification reflects the newly extended validity date
        $this->get("/verify/member/{$profile->membership_number}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Verify/Member')
                ->where('found', true)
                ->where('member.valid_until', \Illuminate\Support\Carbon::parse($expectedValidUntil)->format('d M Y'))
            );
    }

    public function test_dedicated_grievance_submission_privacy_masked_lookup_and_admin_resolution(): void
    {
        Mail::fake();

        $admin = User::create([
            'name' => 'Grievance Admin',
            'email' => 'grievance-admin@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $this->get('/complain')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Grievances/Create'));

        $this->post('/complain', [
            'complainant_name' => 'Raghavendra Singh',
            'email' => 'raghav.private@example.com',
            'phone' => '+91 98765 43210',
            'city' => 'Bareilly',
            'category' => 'Mandir Premises & Facilities',
            'subject' => 'Drinking water cooler maintenance request',
            'description' => 'The water dispenser near the shoe counter needs servicing.',
        ])->assertRedirect();

        $grievance = Grievance::firstOrFail();
        $this->assertStringStartsWith('HDT-GRV-', $grievance->ticket_number);
        $this->assertSame('Pending', $grievance->status);
        $this->assertGreaterThan(0, EmailLog::where('action_name', 'grievance_submitted')->count());

        // Public lookup never leaks raw email/phone
        $lookupResponse = $this->get("/complain-status?ticket={$grievance->ticket_number}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Grievances/Status')
                ->where('matchedGrievance.ticket_number', $grievance->ticket_number)
                ->where('matchedGrievance.status', 'Pending')
                ->missing('matchedGrievance.email')
                ->missing('matchedGrievance.phone')
            );

        $lookupResponse->assertDontSee('raghav.private@example.com');
        $lookupResponse->assertDontSee('98765 43210');

        // /complain-list alias also works cleanly
        $this->get('/complain-list')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Grievances/Status')
                ->has('recentGrievances', 1)
            );

        // Admin filters and updates grievance status + remarks
        $this->actingAs($admin)
            ->get('/admin/grievances?status=Pending')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Grievances')
                ->has('grievances', 1)
            );

        $this->actingAs($admin)
            ->patch("/admin/grievances/{$grievance->id}", [
                'status' => 'Resolved',
                'resolution_remarks' => 'Technician replaced filter and restored cold water.',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $grievance->refresh();
        $this->assertSame('Resolved', $grievance->status);
        $this->assertNotNull($grievance->resolved_at);
        $this->assertGreaterThan(0, EmailLog::where('action_name', 'grievance_status_updated')->count());
    }

    public function test_admin_sidebar_badges_are_shared_for_admins_and_null_for_members(): void
    {
        $admin = User::create([
            'name' => 'Sidebar Admin',
            'email' => 'sidebar-admin@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $member = User::create([
            'name' => 'Sidebar Member',
            'email' => 'sidebar-member@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'member',
            'is_active' => true,
        ]);

        MembershipApplication::create([
            'name' => 'Pending Applicant',
            'email' => 'pending-app@example.com',
            'phone' => '9876543210',
            'address' => '181 Madhinath, Bareilly',
            'city' => 'Bareilly',
            'state' => 'Uttar Pradesh',
            'pincode' => '243001',
            'membership_tier' => 'Seva Volunteer',
            'status' => 'pending',
        ]);

        \Illuminate\Support\Facades\Cache::forget('admin_sidebar_badges_v1');

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.admin_badges.applications', 1)
                ->has('auth.user.admin_badges.renewals')
                ->has('auth.user.admin_badges.donations')
                ->has('auth.user.admin_badges.grievances')
            );

        $this->actingAs($member)
            ->get('/member')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.admin_badges', null)
            );
    }
}
