<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Donation;
use App\Models\Expense;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ExpenseAndCashFlowTest extends TestCase
{
    use RefreshDatabase;

    private function makeAdmin(): User
    {
        return User::create([
            'name' => 'Treasurer Admin',
            'email' => 'treasurer@example.com',
            'password' => Hash::make('StrongPass123'),
            'role' => 'admin',
            'is_active' => true,
        ]);
    }

    private function makeMember(): User
    {
        return User::create([
            'name' => 'Regular Member',
            'email' => 'member-exp@example.com',
            'password' => Hash::make('StrongPass123'),
            'role' => 'member',
            'is_active' => true,
        ]);
    }

    public function test_expense_recording_with_bill_and_balance_math(): void
    {
        Storage::fake('public');
        $admin = $this->makeAdmin();

        // Set opening balances: Cash 10,000, Bank 25,000
        $this->actingAs($admin)
            ->post('/admin/finance/settings', [
                'opening_cash_balance' => 10000,
                'opening_bank_balance' => 25000,
                'opening_balance_date' => now()->startOfMonth()->toDateString(),
                'low_balance_alert_threshold' => 5000,
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        // Confirm finance_settings are redacted from public Inertia props
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->missing('siteSettings.finance_settings')
            );

        // Incoming verified donations: Cash 5,000, Online UPI 8,000, plus a pledged (must not count)
        Donation::create([
            'receipt_number' => Donation::generateReceiptNumber('cash'),
            'donor_name' => 'Cash Donor',
            'amount' => 5000,
            'frequency' => 'One-Time',
            'cause' => 'Annadan & Mangalwar Bhandara Seva',
            'payment_mode' => 'cash',
            'status' => 'receipt_issued',
            'donated_at' => now(),
            'receipt_issued_at' => now(),
        ]);
        Donation::create([
            'receipt_number' => Donation::generateReceiptNumber('online_upi'),
            'donor_name' => 'UPI Donor',
            'amount' => 8000,
            'frequency' => 'One-Time',
            'cause' => 'Gau Seva & Fodder Support',
            'payment_mode' => 'online_upi',
            'status' => 'receipt_issued',
            'donated_at' => now(),
            'receipt_issued_at' => now(),
        ]);
        Donation::create([
            'donor_name' => 'Pledged Donor',
            'amount' => 9999,
            'frequency' => 'One-Time',
            'cause' => 'General Trust Fund (Seva & Welfare)',
            'payment_mode' => 'online_upi',
            'status' => 'pledged',
            'donated_at' => now(),
        ]);

        // Record Cash expense 3,000 with bill attachment
        $bill = UploadedFile::fake()->image('bhandara-bill.jpg', 300, 300);
        $this->actingAs($admin)
            ->post('/admin/expenses', [
                'title' => 'Tuesday Bhandara Ration',
                'category' => 'Annadan & Bhandara',
                'vendor_name' => 'Gupta Kirana Store',
                'amount' => 3000,
                'payment_mode' => 'cash',
                'expense_date' => now()->toDateString(),
                'paid_by' => 'Trust Cashier',
                'status' => 'paid',
                'bill_attachment' => $bill,
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $cashExp = Expense::firstOrFail();
        $this->assertStringStartsWith('HDT-EXP/', $cashExp->voucher_number);
        $this->assertNotNull($cashExp->bill_attachment_path);
        $rel = ltrim(substr($cashExp->bill_attachment_path, strlen('/storage/')), '/');
        Storage::disk('public')->assertExists($rel);
        $this->assertTrue(AuditLog::where('action', 'expense.created')->exists());

        // Record UPI expense 4,500
        $this->actingAs($admin)
            ->post('/admin/expenses', [
                'title' => 'Gau Shala Fodder',
                'category' => 'Gau Seva & Fodder',
                'vendor_name' => 'Kisan Dairy Supply',
                'amount' => 4500,
                'payment_mode' => 'upi',
                'reference_number' => 'UTR987654321',
                'expense_date' => now()->toDateString(),
                'paid_by' => 'Treasurer',
                'status' => 'paid',
            ])
            ->assertRedirect();

        // Pending expense 2,000 (must NOT reduce balance until approved)
        $this->actingAs($admin)
            ->post('/admin/expenses', [
                'title' => 'Temple Lighting Repair',
                'category' => 'Maintenance & Repairs',
                'vendor_name' => 'Sharma Electricals',
                'amount' => 2000,
                'payment_mode' => 'bank_transfer',
                'expense_date' => now()->toDateString(),
                'paid_by' => 'Secretary',
                'status' => 'pending_approval',
            ])
            ->assertRedirect();

        $pendingExp = Expense::where('status', 'pending_approval')->firstOrFail();

        // Expected Cash: 10000 + 5000 - 3000 = 12000
        // Expected Bank: 25000 + 8000 - 4500 = 28500
        // Expected Total: 40500
        $this->actingAs($admin)
            ->get('/admin/expenses')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Expenses')
                ->where('cashFlow.remaining_cash', 12000)
                ->where('cashFlow.remaining_bank', 28500)
                ->where('cashFlow.remaining_total', 40500)
                ->where('cashFlow.pending_expenses_count', 1)
            );

        // Approve pending expense -> Bank drops to 26500, Total drops to 38500
        $this->actingAs($admin)
            ->post("/admin/expenses/{$pendingExp->id}/approve")
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->actingAs($admin)
            ->get('/admin/expenses')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('cashFlow.remaining_bank', 26500)
                ->where('cashFlow.remaining_total', 38500)
                ->where('cashFlow.pending_expenses_count', 0)
            );

        // Cancel cash expense -> Cash rebounds to 15000, Total rebounds to 41500
        $this->actingAs($admin)
            ->post("/admin/expenses/{$cashExp->id}/cancel", [
                'reason' => 'Duplicate entry entered by mistake.',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->actingAs($admin)
            ->get('/admin/cash-flow')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/CashFlow')
                ->where('summary.remaining_cash', 15000)
                ->where('summary.remaining_bank', 26500)
                ->where('summary.remaining_total', 41500)
            );

        // Voucher PDF & attachment download
        $this->actingAs($admin)->get("/admin/expenses/{$cashExp->id}/voucher-pdf")->assertOk();
        $this->actingAs($admin)->get("/admin/expenses/{$cashExp->id}/attachment")->assertOk();

        // Reports & CSV exports
        $this->actingAs($admin)->get('/admin/reports/export/csv?type=expenses')->assertOk();
        $this->actingAs($admin)->get('/admin/reports/export/csv?type=cashflow')->assertOk();
        $this->actingAs($admin)->get('/admin/reports/export/pdf')->assertOk();

        // Admin Dashboard reflects live remaining balance
        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('stats.remaining_balance', 41500)
                ->where('stats.remaining_cash', 15000)
                ->where('stats.remaining_bank', 26500)
            );
    }

    public function test_refunded_donation_reduces_remaining_balance(): void
    {
        $admin = $this->makeAdmin();
        SiteSetting::setJson('finance_settings', [
            'opening_cash_balance' => 0,
            'opening_bank_balance' => 10000,
            'opening_balance_date' => now()->startOfMonth()->toDateString(),
            'low_balance_alert_threshold' => 0,
        ]);

        Donation::create([
            'receipt_number' => Donation::generateReceiptNumber('online_upi'),
            'donor_name' => 'Refund Donor',
            'amount' => 2000,
            'frequency' => 'One-Time',
            'cause' => 'General Trust Fund (Seva & Welfare)',
            'payment_mode' => 'online_upi',
            'status' => 'refunded',
            'refund_amount' => 2000,
            'refund_id' => 'rfnd_test001',
            'cancellation_reason' => 'Duplicate debit refunded',
            'donated_at' => now(),
            'cancelled_at' => now(),
        ]);

        $this->actingAs($admin)
            ->get('/admin/cash-flow')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('summary.outflow_refunds_bank', 2000)
                ->where('summary.remaining_bank', 8000)
                ->where('summary.remaining_total', 8000)
            );
    }

    public function test_non_admin_cannot_access_expenses_or_cash_flow(): void
    {
        $member = $this->makeMember();

        $this->get('/admin/expenses')->assertRedirect(route('admin.login'));
        $this->get('/admin/cash-flow')->assertRedirect(route('admin.login'));

        $this->actingAs($member)->get('/admin/expenses')->assertRedirect(route('member.dashboard'));
        $this->actingAs($member)->get('/admin/cash-flow')->assertRedirect(route('member.dashboard'));
    }
}
