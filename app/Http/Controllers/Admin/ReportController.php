<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Donation;
use App\Models\MemberProfile;
use App\Models\SiteSetting;
use App\Services\AuditLogService;
use App\Support\TrustCatalog;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(Request $request): Response
    {
        $from = $request->string('from')->toString() ?: now()->startOfMonth()->toDateString();
        $to = $request->string('to')->toString() ?: now()->toDateString();
        $paymentMode = $request->string('payment_mode')->toString() ?: 'All';
        $cause = $request->string('cause')->toString() ?: 'All';

        $data = $this->buildReportData($from, $to, $paymentMode, $cause);

        return Inertia::render('Admin/Reports', [
            'filters' => [
                'from' => $from,
                'to' => $to,
                'payment_mode' => $paymentMode,
                'cause' => $cause,
            ],
            ...$data,
            'causes' => Donation::distinct()->orderBy('cause')->pluck('cause')->values(),
        ]);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $type = $request->string('type')->toString() ?: 'donations';
        $from = $request->string('from')->toString() ?: now()->startOfYear()->toDateString();
        $to = $request->string('to')->toString() ?: now()->toDateString();
        $paymentMode = $request->string('payment_mode')->toString() ?: 'All';
        $cause = $request->string('cause')->toString() ?: 'All';

        AuditLogService::record(
            action: 'report.export_csv',
            description: "Exported {$type} CSV report ({$from} to {$to})",
            newValues: ['type' => $type, 'from' => $from, 'to' => $to],
        );

        $filename = "hanuman-dham-{$type}-{$from}-to-{$to}.csv";

        return response()->streamDownload(function () use ($type, $from, $to, $paymentMode, $cause) {
            $out = fopen('php://output', 'w');
            if ($out === false) {
                return;
            }

            if ($type === 'members') {
                fputcsv($out, ['Membership No', 'Name', 'Email', 'Phone', 'Tier', 'Designation', 'City', 'Status', 'ID Card Status', 'Valid Until']);
                MemberProfile::with('user')->orderBy('membership_number')->chunk(200, function ($rows) use ($out) {
                    foreach ($rows as $m) {
                        fputcsv($out, array_map([$this, 'csvSafe'], [
                            $m->membership_number,
                            $m->user?->name ?? '',
                            $m->user?->email ?? '',
                            $m->user?->phone ?? '',
                            $m->membership_tier,
                            $m->designation,
                            $m->city ?? '',
                            $m->status,
                            $m->id_card_status,
                            optional($m->valid_until)->format('Y-m-d') ?? '',
                        ]));
                    }
                });
            } else {
                fputcsv($out, ['Receipt No', 'Date', 'Donor Name', 'Email', 'Phone', 'PAN', 'City', 'Cause', 'Payment Mode', 'Txn Ref', 'Collected By', 'Amount (INR)', 'Status']);
                $query = $this->donationsQuery($from, $to, $paymentMode, $cause);
                $query->orderBy('donated_at')->chunk(200, function ($rows) use ($out) {
                    foreach ($rows as $d) {
                        fputcsv($out, array_map([$this, 'csvSafe'], [
                            $d->receipt_number ?? '',
                            optional($d->donated_at)->format('Y-m-d') ?? '',
                            $d->donor_name,
                            $d->donor_email ?? '',
                            $d->donor_phone ?? '',
                            $d->donor_pan ?? '',
                            $d->donor_city ?? '',
                            $d->cause,
                            $d->payment_mode,
                            $d->transaction_ref ?? $d->gateway_payment_id ?? '',
                            $d->collected_by ?? '',
                            (string) $d->amount,
                            $d->status,
                        ]));
                    }
                });
            }

            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function exportPdf(Request $request): HttpResponse
    {
        $from = $request->string('from')->toString() ?: now()->startOfMonth()->toDateString();
        $to = $request->string('to')->toString() ?: now()->toDateString();
        $paymentMode = $request->string('payment_mode')->toString() ?: 'All';
        $cause = $request->string('cause')->toString() ?: 'All';

        $data = $this->buildReportData($from, $to, $paymentMode, $cause);
        $identity = SiteSetting::getJson('trust_identity');

        AuditLogService::record(
            action: 'report.export_pdf',
            description: "Exported financial PDF report ({$from} to {$to})",
            newValues: ['from' => $from, 'to' => $to],
        );

        $pdf = Pdf::loadView('documents.financial-report', [
            'trustName' => $identity['name'] ?? TrustCatalog::TRUST_NAME,
            'trustAddress' => $identity['address_full'] ?? TrustCatalog::ADDRESS_FULL,
            'from' => $from,
            'to' => $to,
            'paymentMode' => $paymentMode,
            'cause' => $cause,
            ...$data,
        ])->setPaper('a4', 'landscape');

        return $pdf->download("Financial-Report-{$from}-to-{$to}.pdf");
    }

    /**
     * @return array<string, mixed>
     */
    private function buildReportData(string $from, string $to, string $paymentMode, string $cause): array
    {
        $verified = $this->donationsQuery($from, $to, $paymentMode, $cause)
            ->where('status', 'receipt_issued')
            ->orderByDesc('donated_at')
            ->get();

        $totalAmount = (int) $verified->sum('amount');
        $cashTotal = (int) $verified->where('payment_mode', 'cash')->sum('amount');
        $chequeTotal = (int) $verified->where('payment_mode', 'cheque')->sum('amount');
        $onlineTotal = $totalAmount - $cashTotal - $chequeTotal;

        $byCause = $verified->groupBy('cause')->map(fn ($items, $name) => [
            'cause' => $name,
            'count' => $items->count(),
            'amount' => (int) $items->sum('amount'),
        ])->sortByDesc('amount')->values()->all();

        $byMode = $verified->groupBy('payment_mode')->map(fn ($items, $mode) => [
            'mode' => $mode,
            'count' => $items->count(),
            'amount' => (int) $items->sum('amount'),
        ])->sortByDesc('amount')->values()->all();

        $byDonor = $verified->groupBy(fn (Donation $d) => mb_strtolower($d->donor_email ?: $d->donor_name))->map(function ($items) {
            /** @var Donation $first */
            $first = $items->first();

            return [
                'donor_name' => $first->donor_name,
                'donor_email' => $first->donor_email,
                'donor_pan' => $first->donor_pan,
                'count' => $items->count(),
                'amount' => (int) $items->sum('amount'),
            ];
        })->sortByDesc('amount')->take(100)->values()->all();

        $cancelledTotal = (int) $this->donationsQuery($from, $to, $paymentMode, $cause)
            ->whereIn('status', ['cancelled', 'refunded'])
            ->sum('amount');

        return [
            'summary' => [
                'total_amount' => $totalAmount,
                'receipt_count' => $verified->count(),
                'cash_total' => $cashTotal,
                'cheque_total' => $chequeTotal,
                'online_total' => $onlineTotal,
                'cancelled_total' => $cancelledTotal,
                'members_total' => MemberProfile::count(),
                'members_active' => MemberProfile::where('status', 'active')->count(),
            ],
            'byCause' => $byCause,
            'byMode' => $byMode,
            'byDonor' => $byDonor,
            'donations' => $verified->take(200)->values(),
        ];
    }

    private function donationsQuery(string $from, string $to, string $paymentMode, string $cause)
    {
        return Donation::query()
            ->whereDate('donated_at', '>=', $from)
            ->whereDate('donated_at', '<=', $to)
            ->when($paymentMode !== 'All' && $paymentMode !== '', fn ($q) => $q->where('payment_mode', $paymentMode))
            ->when($cause !== 'All' && $cause !== '', fn ($q) => $q->where('cause', $cause));
    }

    /**
     * Neutralize spreadsheet formula injection characters in CSV exports.
     */
    private function csvSafe(mixed $value): string
    {
        $str = (string) ($value ?? '');
        if ($str !== '' && in_array($str[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'".$str;
        }

        return $str;
    }
}
