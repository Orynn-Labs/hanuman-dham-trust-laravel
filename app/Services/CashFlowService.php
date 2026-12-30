<?php

namespace App\Services;

use App\Models\Donation;
use App\Models\Expense;
use App\Models\SiteSetting;
use Illuminate\Support\Carbon;

class CashFlowService
{
    /**
     * @return array{opening_cash_balance: int, opening_bank_balance: int, opening_balance_date: string, low_balance_alert_threshold: int}
     */
    public function getFinanceSettings(): array
    {
        $settings = SiteSetting::getJson('finance_settings');

        return [
            'opening_cash_balance' => max(0, (int) ($settings['opening_cash_balance'] ?? 0)),
            'opening_bank_balance' => max(0, (int) ($settings['opening_bank_balance'] ?? 0)),
            'opening_balance_date' => (string) ($settings['opening_balance_date'] ?? '2026-04-01'),
            'low_balance_alert_threshold' => max(0, (int) ($settings['low_balance_alert_threshold'] ?? 0)),
        ];
    }

    /**
     * Calculate exact cash, bank/online, and total balances.
     * When $from is provided, computes dynamic period opening balance prior to $from
     * so date-filtered statements always reconcile to the all-time closing balance.
     *
     * @return array<string, int|string>
     */
    public function getSummary(?string $from = null, ?string $to = null): array
    {
        $cfg = $this->getFinanceSettings();
        $openingCash = $cfg['opening_cash_balance'];
        $openingBank = $cfg['opening_bank_balance'];

        if ($from !== null && $from !== '') {
            $priorInflowCash = (int) Donation::where('status', 'receipt_issued')
                ->where('payment_mode', 'cash')
                ->whereDate('donated_at', '<', $from)
                ->sum('amount');
            $priorInflowBank = (int) Donation::where('status', 'receipt_issued')
                ->where('payment_mode', '!=', 'cash')
                ->whereDate('donated_at', '<', $from)
                ->sum('amount');
            $priorExpCash = (int) Expense::where('status', 'paid')
                ->where('payment_mode', 'cash')
                ->whereDate('expense_date', '<', $from)
                ->sum('amount');
            $priorExpBank = (int) Expense::where('status', 'paid')
                ->where('payment_mode', '!=', 'cash')
                ->whereDate('expense_date', '<', $from)
                ->sum('amount');
            $priorRefundCash = $this->sumRefunds('cash', null, $from, true);
            $priorRefundBank = $this->sumRefunds('bank', null, $from, true);

            $openingCash += $priorInflowCash - $priorExpCash - $priorRefundCash;
            $openingBank += $priorInflowBank - $priorExpBank - $priorRefundBank;
        }

        $donationQuery = fn () => Donation::where('status', 'receipt_issued')
            ->when($from, fn ($q) => $q->whereDate('donated_at', '>=', $from))
            ->when($to, fn ($q) => $q->whereDate('donated_at', '<=', $to));

        $expenseQuery = fn () => Expense::where('status', 'paid')
            ->when($from, fn ($q) => $q->whereDate('expense_date', '>=', $from))
            ->when($to, fn ($q) => $q->whereDate('expense_date', '<=', $to));

        $inflowCash = (int) $donationQuery()->where('payment_mode', 'cash')->sum('amount');
        $inflowBank = (int) $donationQuery()->where('payment_mode', '!=', 'cash')->sum('amount');
        $inflowTotal = $inflowCash + $inflowBank;

        $outflowExpCash = (int) $expenseQuery()->where('payment_mode', 'cash')->sum('amount');
        $outflowExpBank = (int) $expenseQuery()->where('payment_mode', '!=', 'cash')->sum('amount');
        $outflowExpTotal = $outflowExpCash + $outflowExpBank;

        $outflowRefundCash = $this->sumRefunds('cash', $from, $to);
        $outflowRefundBank = $this->sumRefunds('bank', $from, $to);
        $outflowRefundTotal = $outflowRefundCash + $outflowRefundBank;

        $outflowCash = $outflowExpCash + $outflowRefundCash;
        $outflowBank = $outflowExpBank + $outflowRefundBank;
        $outflowTotal = $outflowCash + $outflowBank;

        $remainingCash = $openingCash + $inflowCash - $outflowCash;
        $remainingBank = $openingBank + $inflowBank - $outflowBank;
        $remainingTotal = $remainingCash + $remainingBank;

        $pendingQuery = Expense::where('status', 'pending_approval');

        return [
            'opening_cash' => $openingCash,
            'opening_bank' => $openingBank,
            'opening_total' => $openingCash + $openingBank,
            'inflow_cash' => $inflowCash,
            'inflow_bank' => $inflowBank,
            'inflow_total' => $inflowTotal,
            'outflow_expenses_cash' => $outflowExpCash,
            'outflow_expenses_bank' => $outflowExpBank,
            'outflow_expenses_total' => $outflowExpTotal,
            'outflow_refunds_cash' => $outflowRefundCash,
            'outflow_refunds_bank' => $outflowRefundBank,
            'outflow_refunds_total' => $outflowRefundTotal,
            'outflow_cash' => $outflowCash,
            'outflow_bank' => $outflowBank,
            'outflow_total' => $outflowTotal,
            'net_period_change' => $inflowTotal - $outflowTotal,
            'remaining_cash' => $remainingCash,
            'remaining_bank' => $remainingBank,
            'remaining_total' => $remainingTotal,
            'pending_expenses_count' => (clone $pendingQuery)->count(),
            'pending_expenses_amount' => (int) (clone $pendingQuery)->sum('amount'),
            'low_balance_threshold' => $cfg['low_balance_alert_threshold'],
        ];
    }

    /**
     * Build a chronological ledger merging incoming donations, paid expenses, and refunds
     * with exact running balance.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getLedger(
        string $from,
        string $to,
        string $bucket = 'All',
        string $type = 'All',
    ): array {
        $summary = $this->getSummary($from, $to);
        $runningBalance = match ($bucket) {
            'cash' => (int) $summary['opening_cash'],
            'bank' => (int) $summary['opening_bank'],
            default => (int) $summary['opening_total'],
        };

        $entries = [];

        if ($type === 'All' || $type === 'inflow') {
            $donations = Donation::where('status', 'receipt_issued')
                ->whereDate('donated_at', '>=', $from)
                ->whereDate('donated_at', '<=', $to)
                ->when($bucket === 'cash', fn ($q) => $q->where('payment_mode', 'cash'))
                ->when($bucket === 'bank', fn ($q) => $q->where('payment_mode', '!=', 'cash'))
                ->orderBy('donated_at')
                ->orderBy('id')
                ->get();

            foreach ($donations as $d) {
                $entries[] = [
                    'key' => "don-{$d->id}",
                    'record_id' => $d->id,
                    'type' => 'inflow',
                    'date' => optional($d->donated_at)->toDateString() ?? $from,
                    'timestamp' => optional($d->donated_at)->getTimestamp() ?? 0,
                    'reference' => (string) ($d->receipt_number ?: "DON-#{$d->id}"),
                    'particulars' => "{$d->donor_name} — {$d->cause}",
                    'category' => $d->cause,
                    'payment_mode' => $d->payment_mode,
                    'bucket' => $d->payment_mode === 'cash' ? 'cash' : 'bank',
                    'credit' => (int) $d->amount,
                    'debit' => 0,
                    'document_url' => $d->receipt_number ? "/admin/donations/{$d->id}/receipt-pdf?preview=1" : null,
                ];
            }
        }

        if ($type === 'All' || $type === 'expense') {
            $expenses = Expense::where('status', 'paid')
                ->whereDate('expense_date', '>=', $from)
                ->whereDate('expense_date', '<=', $to)
                ->when($bucket === 'cash', fn ($q) => $q->where('payment_mode', 'cash'))
                ->when($bucket === 'bank', fn ($q) => $q->where('payment_mode', '!=', 'cash'))
                ->orderBy('expense_date')
                ->orderBy('id')
                ->get();

            foreach ($expenses as $e) {
                $entries[] = [
                    'key' => "exp-{$e->id}",
                    'record_id' => $e->id,
                    'type' => 'expense',
                    'date' => optional($e->expense_date)->toDateString() ?? $from,
                    'timestamp' => optional($e->expense_date)->getTimestamp() ?? 0,
                    'reference' => $e->voucher_number,
                    'particulars' => "{$e->title} — {$e->vendor_name}",
                    'category' => $e->category,
                    'payment_mode' => $e->payment_mode,
                    'bucket' => $e->bucket(),
                    'credit' => 0,
                    'debit' => (int) $e->amount,
                    'document_url' => "/admin/expenses/{$e->id}/voucher-pdf?preview=1",
                ];
            }
        }

        if ($type === 'All' || $type === 'refund') {
            $refunds = Donation::where('status', 'refunded')
                ->where(function ($q) use ($from, $to) {
                    $q->where(function ($inner) use ($from, $to) {
                        $inner->whereNotNull('cancelled_at')
                            ->whereDate('cancelled_at', '>=', $from)
                            ->whereDate('cancelled_at', '<=', $to);
                    })->orWhere(function ($inner) use ($from, $to) {
                        $inner->whereNull('cancelled_at')
                            ->whereDate('donated_at', '>=', $from)
                            ->whereDate('donated_at', '<=', $to);
                    });
                })
                ->when($bucket === 'cash', fn ($q) => $q->where('payment_mode', 'cash'))
                ->when($bucket === 'bank', fn ($q) => $q->where('payment_mode', '!=', 'cash'))
                ->orderBy('cancelled_at')
                ->orderBy('id')
                ->get();

            foreach ($refunds as $r) {
                $refundDate = $r->cancelled_at ?? $r->donated_at;
                $refundAmt = (int) ($r->refund_amount ?? $r->amount);
                $entries[] = [
                    'key' => "ref-{$r->id}",
                    'record_id' => $r->id,
                    'type' => 'refund',
                    'date' => optional($refundDate)->toDateString() ?? $from,
                    'timestamp' => optional($refundDate)->getTimestamp() ?? 0,
                    'reference' => (string) ($r->refund_id ?: ($r->receipt_number ?: "REF-#{$r->id}")),
                    'particulars' => "Refund: {$r->donor_name}".($r->cancellation_reason ? " ({$r->cancellation_reason})" : ''),
                    'category' => 'Donation Refund',
                    'payment_mode' => $r->payment_mode,
                    'bucket' => $r->payment_mode === 'cash' ? 'cash' : 'bank',
                    'credit' => 0,
                    'debit' => $refundAmt,
                    'document_url' => null,
                ];
            }
        }

        usort($entries, function (array $a, array $b): int {
            $dateCmp = strcmp($a['date'], $b['date']);
            if ($dateCmp !== 0) {
                return $dateCmp;
            }
            $typeOrder = ['inflow' => 0, 'expense' => 1, 'refund' => 2];

            return ($typeOrder[$a['type']] ?? 9) <=> ($typeOrder[$b['type']] ?? 9)
                ?: $a['record_id'] <=> $b['record_id'];
        });

        foreach ($entries as &$entry) {
            $runningBalance += $entry['credit'] - $entry['debit'];
            $entry['balance_after'] = $runningBalance;
            $entry['display_date'] = Carbon::parse($entry['date'])->format('d M Y');
        }
        unset($entry);

        return $entries;
    }

    /**
     * Expense breakdowns by category, payment mode, and linked program/campaign.
     *
     * @return array{byCategory: array<int, array<string, mixed>>, byPaymentMode: array<int, array<string, mixed>>, byProgram: array<int, array<string, mixed>>}
     */
    public function getExpenseBreakdown(string $from, string $to): array
    {
        $paid = Expense::with('program:id,title')
            ->where('status', 'paid')
            ->whereDate('expense_date', '>=', $from)
            ->whereDate('expense_date', '<=', $to)
            ->get();

        $byCategory = $paid->groupBy('category')->map(fn ($items, $cat) => [
            'category' => (string) $cat,
            'count' => $items->count(),
            'amount' => (int) $items->sum('amount'),
        ])->sortByDesc('amount')->values()->all();

        $byPaymentMode = $paid->groupBy('payment_mode')->map(fn ($items, $mode) => [
            'mode' => (string) $mode,
            'count' => $items->count(),
            'amount' => (int) $items->sum('amount'),
        ])->sortByDesc('amount')->values()->all();

        $byProgram = $paid->filter(fn (Expense $e) => $e->program !== null)
            ->groupBy(fn (Expense $e) => (string) $e->program?->title)
            ->map(function ($items, $title) use ($from, $to) {
                $income = (int) Donation::where('status', 'receipt_issued')
                    ->where('cause', $title)
                    ->whereDate('donated_at', '>=', $from)
                    ->whereDate('donated_at', '<=', $to)
                    ->sum('amount');
                $spent = (int) $items->sum('amount');

                return [
                    'program' => (string) $title,
                    'income' => $income,
                    'spent' => $spent,
                    'net' => $income - $spent,
                    'count' => $items->count(),
                ];
            })
            ->sortByDesc('spent')
            ->values()
            ->all();

        return [
            'byCategory' => $byCategory,
            'byPaymentMode' => $byPaymentMode,
            'byProgram' => $byProgram,
        ];
    }

    private function sumRefunds(string $bucket, ?string $from = null, ?string $to = null, bool $strictlyBefore = false): int
    {
        $query = Donation::where('status', 'refunded')
            ->when($bucket === 'cash', fn ($q) => $q->where('payment_mode', 'cash'))
            ->when($bucket === 'bank', fn ($q) => $q->where('payment_mode', '!=', 'cash'));

        if ($strictlyBefore && $to) {
            $query->where(function ($q) use ($to) {
                $q->where(function ($inner) use ($to) {
                    $inner->whereNotNull('cancelled_at')->whereDate('cancelled_at', '<', $to);
                })->orWhere(function ($inner) use ($to) {
                    $inner->whereNull('cancelled_at')->whereDate('donated_at', '<', $to);
                });
            });
        } else {
            if ($from) {
                $query->where(function ($q) use ($from) {
                    $q->where(function ($inner) use ($from) {
                        $inner->whereNotNull('cancelled_at')->whereDate('cancelled_at', '>=', $from);
                    })->orWhere(function ($inner) use ($from) {
                        $inner->whereNull('cancelled_at')->whereDate('donated_at', '>=', $from);
                    });
                });
            }
            if ($to) {
                $query->where(function ($q) use ($to) {
                    $q->where(function ($inner) use ($to) {
                        $inner->whereNotNull('cancelled_at')->whereDate('cancelled_at', '<=', $to);
                    })->orWhere(function ($inner) use ($to) {
                        $inner->whereNull('cancelled_at')->whereDate('donated_at', '<=', $to);
                    });
                });
            }
        }

        return (int) $query->get(['amount', 'refund_amount'])
            ->sum(fn (Donation $d) => (int) ($d->refund_amount ?? $d->amount));
    }
}
