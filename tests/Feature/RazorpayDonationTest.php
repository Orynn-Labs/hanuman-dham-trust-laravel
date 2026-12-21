<?php

namespace Tests\Feature;

use App\Mail\TrustActionMail;
use App\Models\Donation;
use App\Models\Program;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RazorpayDonationTest extends TestCase
{
    use RefreshDatabase;

    private function configureRazorpay(): void
    {
        config([
            'services.razorpay.key_id' => 'rzp_test_1234567890',
            'services.razorpay.key_secret' => 'test_secret_abcdef',
            'services.razorpay.webhook_secret' => 'test_webhook_secret',
            'services.razorpay.currency' => 'INR',
        ]);
    }

    public function test_donate_page_shares_only_public_razorpay_config(): void
    {
        $this->configureRazorpay();

        $this->get('/donate')
            ->assertOk()
            ->assertDontSee('test_secret_abcdef')
            ->assertDontSee('test_webhook_secret')
            ->assertInertia(fn (Assert $page) => $page
                ->component('Donate')
                ->where('razorpay.enabled', true)
                ->where('razorpay.keyId', 'rzp_test_1234567890')
                ->where('razorpay.currency', 'INR')
            );
    }

    public function test_create_order_returns_503_when_razorpay_not_configured(): void
    {
        config([
            'services.razorpay.key_id' => null,
            'services.razorpay.key_secret' => null,
        ]);

        $this->postJson('/donate/razorpay/order', [
            'amount' => 1100,
            'frequency' => 'One-Time',
            'cause' => 'General Trust Fund (Seva & Welfare)',
            'donor_name' => 'Amit Verma',
            'donor_email' => 'amit@example.com',
            'donor_phone' => '9876543210',
        ])->assertStatus(503);
    }

    public function test_create_order_and_verify_payment_issues_receipt_idempotently(): void
    {
        Mail::fake();
        $this->configureRazorpay();

        if (! Schema::hasColumn('programs', 'goal_amount')) {
            Schema::table('programs', function (Blueprint $table) {
                $table->unsignedInteger('goal_amount')->nullable();
                $table->unsignedInteger('raised_amount')->default(0);
            });
        }

        $program = Program::create([
            'slug' => 'annadan-test',
            'title' => 'Annadan & Mangalwar Bhandara Seva',
            'category' => 'Charitable Welfare',
            'short_description' => 'Annadan seva test',
            'suggested_seva_inr' => 2500,
            'goal_amount' => 50000,
            'raised_amount' => 1000,
            'is_published' => true,
        ]);

        Http::fake([
            'https://api.razorpay.com/v1/orders' => Http::response([
                'id' => 'order_TestOrder001',
                'amount' => 250000,
                'currency' => 'INR',
                'status' => 'created',
            ], 200),
            'https://api.razorpay.com/v1/payments/pay_TestPay001' => Http::response([
                'id' => 'pay_TestPay001',
                'order_id' => 'order_TestOrder001',
                'amount' => 250000,
                'currency' => 'INR',
                'status' => 'captured',
                'method' => 'upi',
                'vpa' => 'devotee@upi',
                'acquirer_data' => [
                    'rrn' => '432198765432',
                ],
            ], 200),
        ]);

        $orderResponse = $this->postJson('/donate/razorpay/order', [
            'amount' => 2500,
            'frequency' => 'One-Time',
            'cause' => $program->title,
            'donor_name' => 'Devotee Kumar',
            'donor_email' => 'devotee@example.com',
            'donor_phone' => '9876543210',
            'donor_city' => 'Bareilly',
            'donor_pan' => 'abcde1234f',
            'show_in_donor_list' => true,
        ])->assertOk()
            ->assertJson([
                'order_id' => 'order_TestOrder001',
                'amount' => 250000,
                'currency' => 'INR',
                'key_id' => 'rzp_test_1234567890',
            ]);

        $donationId = $orderResponse->json('donation_id');

        $this->assertDatabaseHas('donations', [
            'id' => $donationId,
            'gateway' => 'razorpay',
            'gateway_order_id' => 'order_TestOrder001',
            'status' => 'payment_pending',
            'donor_pan' => 'ABCDE1234F',
        ]);

        $signature = hash_hmac('sha256', 'order_TestOrder001|pay_TestPay001', 'test_secret_abcdef');

        $verifyResponse = $this->postJson('/donate/razorpay/verify', [
            'donation_id' => $donationId,
            'razorpay_order_id' => 'order_TestOrder001',
            'razorpay_payment_id' => 'pay_TestPay001',
            'razorpay_signature' => $signature,
        ])->assertOk()
            ->assertJson([
                'verified' => true,
                'donation_id' => $donationId,
                'amount' => 2500,
                'payment_mode' => 'online_upi',
                'payment_id' => 'pay_TestPay001',
                'transaction_ref' => '432198765432',
            ]);

        $receiptNumber = $verifyResponse->json('receipt_number');
        $this->assertNotEmpty($receiptNumber);

        $donation = Donation::findOrFail($donationId);
        $this->assertSame('receipt_issued', $donation->status);
        $this->assertSame('captured', $donation->gateway_status);
        $this->assertSame('upi', $donation->gateway_method);
        $this->assertNotNull($donation->payment_verified_at);
        $this->assertSame(3500, $program->fresh()->raised_amount);

        Mail::assertSent(TrustActionMail::class, 1);

        // Repeat verify call must be idempotent (no duplicate receipt or email or raised_amount bump)
        $this->postJson('/donate/razorpay/verify', [
            'donation_id' => $donationId,
            'razorpay_order_id' => 'order_TestOrder001',
            'razorpay_payment_id' => 'pay_TestPay001',
            'razorpay_signature' => $signature,
        ])->assertOk()
            ->assertJson(['receipt_number' => $receiptNumber]);

        $this->assertSame(3500, $program->fresh()->raised_amount);
        Mail::assertSent(TrustActionMail::class, 1);
    }

    public function test_verify_payment_rejects_invalid_signature_and_mismatched_amount(): void
    {
        Mail::fake();
        $this->configureRazorpay();

        $donation = Donation::create([
            'donor_name' => 'Test Donor',
            'donor_email' => 'donor@example.com',
            'donor_phone' => '9876543210',
            'amount' => 1100,
            'frequency' => 'One-Time',
            'cause' => 'General Trust Fund (Seva & Welfare)',
            'payment_mode' => 'online_upi',
            'gateway' => 'razorpay',
            'gateway_order_id' => 'order_BadSig001',
            'gateway_status' => 'created',
            'status' => 'payment_pending',
            'donated_at' => now(),
        ]);

        // Bad signature
        $this->postJson('/donate/razorpay/verify', [
            'donation_id' => $donation->id,
            'razorpay_order_id' => 'order_BadSig001',
            'razorpay_payment_id' => 'pay_BadSig001',
            'razorpay_signature' => 'invalid_signature',
        ])->assertStatus(422);

        $this->assertSame('payment_pending', $donation->fresh()->status);

        // Valid signature but tampered/mismatched amount from gateway API
        Http::fake([
            'https://api.razorpay.com/v1/payments/pay_Tampered001' => Http::response([
                'id' => 'pay_Tampered001',
                'order_id' => 'order_BadSig001',
                'amount' => 100,
                'currency' => 'INR',
                'status' => 'captured',
                'method' => 'upi',
            ], 200),
        ]);

        $validSig = hash_hmac('sha256', 'order_BadSig001|pay_Tampered001', 'test_secret_abcdef');
        $this->postJson('/donate/razorpay/verify', [
            'donation_id' => $donation->id,
            'razorpay_order_id' => 'order_BadSig001',
            'razorpay_payment_id' => 'pay_Tampered001',
            'razorpay_signature' => $validSig,
        ])->assertStatus(422);

        $this->assertSame('payment_pending', $donation->fresh()->status);
        Mail::assertNothingSent();
    }

    public function test_razorpay_webhook_verifies_signature_and_handles_captured_and_failed(): void
    {
        Mail::fake();
        $this->configureRazorpay();

        $capturedDonation = Donation::create([
            'donor_name' => 'Webhook Donor',
            'donor_email' => 'webhook@example.com',
            'donor_phone' => '9876543210',
            'amount' => 5100,
            'frequency' => 'One-Time',
            'cause' => 'Gau Seva & Fodder Support',
            'payment_mode' => 'online_upi',
            'gateway' => 'razorpay',
            'gateway_order_id' => 'order_HookCap001',
            'gateway_status' => 'created',
            'status' => 'payment_pending',
            'donated_at' => now(),
        ]);

        $payload = json_encode([
            'event' => 'payment.captured',
            'payload' => [
                'payment' => [
                    'entity' => [
                        'id' => 'pay_HookCap001',
                        'order_id' => 'order_HookCap001',
                        'amount' => 510000,
                        'currency' => 'INR',
                        'status' => 'captured',
                        'method' => 'card',
                        'card' => ['network' => 'Visa', 'last4' => '4242'],
                    ],
                ],
            ],
        ]);

        // Reject invalid signature
        $this->call(
            'POST',
            '/webhooks/razorpay',
            [],
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_X_RAZORPAY_SIGNATURE' => 'wrong_sig',
            ],
            $payload
        )->assertStatus(400);

        $sig = hash_hmac('sha256', $payload, 'test_webhook_secret');
        $this->call(
            'POST',
            '/webhooks/razorpay',
            [],
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_X_RAZORPAY_SIGNATURE' => $sig,
            ],
            $payload
        )->assertOk()->assertJson(['status' => 'ok']);

        $capturedDonation->refresh();
        $this->assertSame('receipt_issued', $capturedDonation->status);
        $this->assertSame('online_card', $capturedDonation->payment_mode);
        $this->assertSame('pay_HookCap001', $capturedDonation->gateway_payment_id);
        $this->assertNotNull($capturedDonation->receipt_number);
        Mail::assertSent(TrustActionMail::class, 1);

        // Failed payment webhook
        $failedDonation = Donation::create([
            'donor_name' => 'Failed Donor',
            'donor_email' => 'fail@example.com',
            'amount' => 501,
            'frequency' => 'One-Time',
            'cause' => 'General Trust Fund (Seva & Welfare)',
            'payment_mode' => 'online_upi',
            'gateway' => 'razorpay',
            'gateway_order_id' => 'order_HookFail001',
            'gateway_status' => 'created',
            'status' => 'payment_pending',
            'donated_at' => now(),
        ]);

        $failPayload = json_encode([
            'event' => 'payment.failed',
            'payload' => [
                'payment' => [
                    'entity' => [
                        'id' => 'pay_HookFail001',
                        'order_id' => 'order_HookFail001',
                        'error_code' => 'BAD_REQUEST_ERROR',
                        'error_description' => 'Payment failed due to insufficient funds',
                    ],
                ],
            ],
        ]);
        $failSig = hash_hmac('sha256', $failPayload, 'test_webhook_secret');

        $this->call(
            'POST',
            '/webhooks/razorpay',
            [],
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_X_RAZORPAY_SIGNATURE' => $failSig,
            ],
            $failPayload
        )->assertOk();

        $this->assertSame('payment_failed', $failedDonation->fresh()->status);
        $this->assertSame('failed', $failedDonation->fresh()->gateway_status);
    }

    public function test_auto_qr_endpoint_removed_and_admin_sees_gateway_status(): void
    {
        $this->configureRazorpay();

        $this->get('/donate/upi-qr?amount=1100&cause=Annadan')->assertNotFound();

        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->get('/admin/donations')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Donations')
                ->where('gateway.configured', true)
                ->where('gateway.mode', 'test')
                ->where('gateway.webhook_configured', true)
                ->has('summary.total_online')
            );
    }

    public function test_admin_can_upload_and_remove_official_upi_qr_image(): void
    {
        Storage::fake('public');

        $admin = User::create([
            'name' => 'Admin QR',
            'email' => 'admin-qr@example.com',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $qrFile = UploadedFile::fake()->image('official-upi-qr.png', 300, 300);

        $this->actingAs($admin)
            ->post('/admin/content', [
                'donation_settings' => [
                    'upi_id' => 'trustqr@upi',
                    'account_name' => 'Hanuman Dham Trust',
                    'bank_name' => 'SBI',
                    'account_number' => '1234567890',
                    'ifsc_code' => 'SBIN0000123',
                    'admin_notification_email' => 'seva@hanumandhamtrust.org',
                ],
                'upi_qr_file' => $qrFile,
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $settings = SiteSetting::getJson('donation_settings');
        $this->assertStringStartsWith('/storage/donations/', (string) ($settings['upi_qr_path'] ?? ''));

        $relativePath = ltrim(substr($settings['upi_qr_path'], strlen('/storage/')), '/');
        Storage::disk('public')->assertExists($relativePath);

        // Shared on /donate
        $this->get('/donate')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Donate')
                ->where('siteSettings.donation_settings.upi_qr_path', $settings['upi_qr_path'])
            );

        // Admin removes uploaded QR
        $this->actingAs($admin)
            ->post('/admin/content', [
                'donation_settings' => [
                    'upi_id' => 'trustqr@upi',
                    'upi_qr_path' => '',
                    'account_name' => 'Hanuman Dham Trust',
                    'bank_name' => 'SBI',
                    'account_number' => '1234567890',
                    'ifsc_code' => 'SBIN0000123',
                    'admin_notification_email' => 'seva@hanumandhamtrust.org',
                ],
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertSame('', SiteSetting::getJson('donation_settings')['upi_qr_path']);
        Storage::disk('public')->assertMissing($relativePath);
    }
}
