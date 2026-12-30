<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\Program;
use App\Models\SiteSetting;
use App\Services\AuditLogService;
use App\Services\CashFlowService;
use App\Services\DocumentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ExpenseManagementController extends Controller
{
    public function index(Request $request, CashFlowService $cashFlow): Response
    {
        $search = $request->string('search')->trim()->toString();
        $category = $request->string('category')->toString() ?: 'All';
        $paymentMode = $request->string('payment_mode')->toString() ?: 'All';
        $status = $request->string('status')->toString() ?: 'All';
        $from = $request->string('from')->toString();
        $to = $request->string('to')->toString();

        $expenses = Expense::with(['program:id,title', 'recorder:id,name', 'approver:id,name', 'canceller:id,name'])
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($inner) use ($search) {
                    $inner->where('voucher_number', 'like', "%{$search}%")
                        ->orWhere('title', 'like', "%{$search}%")
                        ->orWhere('vendor_name', 'like', "%{$search}%")
                        ->orWhere('reference_number', 'like', "%{$search}%")
                        ->orWhere('paid_by', 'like', "%{$search}%");
                });
            })
            ->when($category !== 'All' && $category !== '', fn ($q) => $q->where('category', $category))
            ->when($paymentMode !== 'All' && $paymentMode !== '', fn ($q) => $q->where('payment_mode', $paymentMode))
            ->when($status !== 'All' && $status !== '', fn ($q) => $q->where('status', $status))
            ->when($from !== '', fn ($q) => $q->whereDate('expense_date', '>=', $from))
            ->when($to !== '', fn ($q) => $q->whereDate('expense_date', '<=', $to))
            ->orderByDesc('expense_date')
            ->orderByDesc('id')
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('Admin/Expenses', [
            'expenses' => $expenses,
            'cashFlow' => $cashFlow->getSummary(),
            'financeSettings' => $cashFlow->getFinanceSettings(),
            'categories' => Expense::CATEGORIES,
            'paymentModes' => Expense::PAYMENT_MODES,
            'programs' => Program::orderBy('title')->get(['id', 'title']),
            'filters' => [
                'search' => $search,
                'category' => $category,
                'payment_mode' => $paymentMode,
                'status' => $status,
                'from' => $from,
                'to' => $to,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'min:2', 'max:180'],
            'category' => ['required', 'string', Rule::in(Expense::CATEGORIES)],
            'program_id' => ['nullable', 'exists:programs,id'],
            'vendor_name' => ['required', 'string', 'min:2', 'max:150'],
            'vendor_phone' => ['nullable', 'string', 'max:40'],
            'amount' => ['required', 'integer', 'min:1', 'max:10000000'],
            'payment_mode' => ['required', 'string', Rule::in(array_keys(Expense::PAYMENT_MODES))],
            'reference_number' => ['nullable', 'string', 'max:120'],
            'expense_date' => ['required', 'date'],
            'paid_by' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:2000'],
            'status' => ['nullable', 'in:paid,pending_approval'],
            'bill_attachment' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ]);

        $attachmentPath = null;
        if ($request->hasFile('bill_attachment')) {
            $attachmentPath = '/storage/'.$request->file('bill_attachment')->store('expenses', 'public');
        }

        $status = $validated['status'] ?? 'paid';
        $voucherNumber = Expense::generateVoucherNumber();
        $userId = $request->user()->id;

        $expense = Expense::create([
            'voucher_number' => $voucherNumber,
            'title' => trim($validated['title']),
            'category' => $validated['category'],
            'program_id' => $validated['program_id'] ?? null,
            'vendor_name' => trim($validated['vendor_name']),
            'vendor_phone' => $validated['vendor_phone'] ?? null,
            'amount' => (int) $validated['amount'],
            'payment_mode' => $validated['payment_mode'],
            'reference_number' => $validated['reference_number'] ?? null,
            'expense_date' => $validated['expense_date'],
            'paid_by' => trim($validated['paid_by']),
            'description' => $validated['description'] ?? null,
            'bill_attachment_path' => $attachmentPath,
            'status' => $status,
            'recorded_by' => $userId,
            'approved_by' => $status === 'paid' ? $userId : null,
            'approved_at' => $status === 'paid' ? now() : null,
        ]);

        Cache::forget('admin_sidebar_badges_v1');

        AuditLogService::record(
            action: 'expense.created',
            description: "Recorded {$status} expense {$voucherNumber}: {$expense->title} (₹{$expense->amount})",
            subject: $expense,
            newValues: [
                'voucher_number' => $voucherNumber,
                'amount' => $expense->amount,
                'category' => $expense->category,
                'payment_mode' => $expense->payment_mode,
                'vendor_name' => $expense->vendor_name,
                'status' => $status,
            ],
        );

        return back()->with('success', "Expense Voucher {$voucherNumber} recorded (₹".number_format($expense->amount).').');
    }

    public function approve(Request $request, Expense $expense): RedirectResponse
    {
        if ($expense->status !== 'pending_approval') {
            return back()->with('error', 'Only pending expenses can be approved.');
        }

        $expense->update([
            'status' => 'paid',
            'approved_by' => $request->user()->id,
            'approved_at' => now(),
        ]);

        Cache::forget('admin_sidebar_badges_v1');

        AuditLogService::record(
            action: 'expense.approved',
            description: "Approved expense voucher {$expense->voucher_number} (₹{$expense->amount})",
            subject: $expense,
            oldValues: ['status' => 'pending_approval'],
            newValues: ['status' => 'paid'],
        );

        return back()->with('success', "Expense Voucher {$expense->voucher_number} approved and deducted from balance.");
    }

    public function cancel(Request $request, Expense $expense): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:5', 'max:500'],
        ]);

        if ($expense->status === 'cancelled') {
            return back()->with('error', 'This expense voucher is already cancelled.');
        }

        $oldStatus = $expense->status;
        $expense->update([
            'status' => 'cancelled',
            'cancelled_by' => $request->user()->id,
            'cancelled_at' => now(),
            'cancellation_reason' => trim($validated['reason']),
        ]);

        Cache::forget('admin_sidebar_badges_v1');

        AuditLogService::record(
            action: 'expense.cancelled',
            description: "Cancelled expense voucher {$expense->voucher_number}: {$validated['reason']}",
            subject: $expense,
            oldValues: ['status' => $oldStatus],
            newValues: ['status' => 'cancelled', 'reason' => $validated['reason']],
        );

        return back()->with('success', "Expense Voucher {$expense->voucher_number} cancelled and balance updated.");
    }

    public function downloadVoucherPdf(
        Request $request,
        Expense $expense,
        DocumentService $documents,
    ): HttpResponse {
        $safeFilename = str_replace('/', '-', $expense->voucher_number);
        $pdf = $documents->expenseVoucherPdf($expense);
        $filename = "Voucher-{$safeFilename}.pdf";

        return $request->boolean('preview')
            ? $pdf->stream($filename)
            : $pdf->download($filename);
    }

    public function downloadAttachment(Request $request, Expense $expense): BinaryFileResponse
    {
        abort_if(! $expense->bill_attachment_path, 404);

        $rawPath = str_replace("\0", '', (string) $expense->bill_attachment_path);
        $relativePath = ltrim(str_replace('/storage/', '', $rawPath), '/');
        $expensesBase = realpath(Storage::disk('public')->path('expenses'));
        $fullPath = realpath(Storage::disk('public')->path($relativePath));

        abort_if(
            ! $expensesBase
            || ! $fullPath
            || ! is_file($fullPath)
            || ! str_starts_with($fullPath, $expensesBase.DIRECTORY_SEPARATOR),
            404
        );

        if ($request->boolean('preview')) {
            return response()->file($fullPath);
        }

        return response()->download($fullPath, basename($fullPath));
    }

    public function updateFinanceSettings(Request $request, CashFlowService $cashFlow): RedirectResponse
    {
        $validated = $request->validate([
            'opening_cash_balance' => ['required', 'integer', 'min:0', 'max:1000000000'],
            'opening_bank_balance' => ['required', 'integer', 'min:0', 'max:1000000000'],
            'opening_balance_date' => ['required', 'date'],
            'low_balance_alert_threshold' => ['nullable', 'integer', 'min:0', 'max:1000000000'],
        ]);

        $old = $cashFlow->getFinanceSettings();
        $new = [
            'opening_cash_balance' => (int) $validated['opening_cash_balance'],
            'opening_bank_balance' => (int) $validated['opening_bank_balance'],
            'opening_balance_date' => (string) $validated['opening_balance_date'],
            'low_balance_alert_threshold' => (int) ($validated['low_balance_alert_threshold'] ?? 0),
        ];

        SiteSetting::setJson('finance_settings', $new);

        AuditLogService::record(
            action: 'settings.finance_updated',
            description: 'Updated opening cash/bank balances and low balance alert threshold',
            oldValues: $old,
            newValues: $new,
        );

        return back()->with('success', 'Opening balances and finance settings saved.');
    }

    public function cashFlow(Request $request, CashFlowService $cashFlow): Response
    {
        $from = $request->string('from')->toString() ?: now()->startOfMonth()->toDateString();
        $to = $request->string('to')->toString() ?: now()->toDateString();
        $bucket = $request->string('bucket')->toString() ?: 'All';
        $type = $request->string('type')->toString() ?: 'All';

        if (! in_array($bucket, ['All', 'cash', 'bank'], true)) {
            $bucket = 'All';
        }
        if (! in_array($type, ['All', 'inflow', 'expense', 'refund'], true)) {
            $type = 'All';
        }

        $summary = $cashFlow->getSummary($from, $to);
        $entries = $cashFlow->getLedger($from, $to, $bucket, $type);

        return Inertia::render('Admin/CashFlow', [
            'filters' => [
                'from' => $from,
                'to' => $to,
                'bucket' => $bucket,
                'type' => $type,
            ],
            'summary' => $summary,
            'entries' => $entries,
        ]);
    }
}
