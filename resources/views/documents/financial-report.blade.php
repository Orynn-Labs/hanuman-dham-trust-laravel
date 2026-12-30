<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Financial Report ({{ $from }} to {{ $to }})</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 10px; color: #1c1917; margin: 20px; }
        h1 { font-size: 16px; color: #4a1510; margin: 0 0 3px; }
        .sub { color: #c2410c; font-size: 10px; margin-bottom: 12px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
        th, td { border: 1px solid #e7d8c5; padding: 5px 7px; text-align: left; }
        th { background: #fef4e6; color: #4a1510; font-size: 9px; text-transform: uppercase; }
        .kpi td { text-align: center; font-weight: bold; font-size: 12px; }
        .right { text-align: right; }
    </style>
</head>
<body>
    <h1>{{ $trustName }} — Financial Collection Report</h1>
    <div class="sub">{{ $trustAddress }} • Period: {{ $from }} to {{ $to }} • Mode: {{ $paymentMode }} • Cause: {{ $cause }}</div>

    @if(isset($cashFlow))
        <table class="kpi">
            <tr>
                <th>Opening Balance</th>
                <th>Total Incoming (+)</th>
                <th>Expenses (−)</th>
                <th>Refunds (−)</th>
                <th>Cash-in-Hand</th>
                <th>Bank / Online</th>
                <th>Remaining Balance</th>
            </tr>
            <tr>
                <td>₹{{ number_format($cashFlow['opening_total']) }}</td>
                <td>₹{{ number_format($cashFlow['inflow_total']) }}</td>
                <td>₹{{ number_format($cashFlow['outflow_expenses_total']) }}</td>
                <td>₹{{ number_format($cashFlow['outflow_refunds_total']) }}</td>
                <td>₹{{ number_format($cashFlow['remaining_cash']) }}</td>
                <td>₹{{ number_format($cashFlow['remaining_bank']) }}</td>
                <td>₹{{ number_format($cashFlow['remaining_total']) }}</td>
            </tr>
        </table>
    @else
        <table class="kpi">
            <tr>
                <th>Total Verified (INR)</th>
                <th>Online (INR)</th>
                <th>Cash (INR)</th>
                <th>Cheque (INR)</th>
                <th>Receipts Issued</th>
                <th>Cancelled/Refunded (INR)</th>
            </tr>
            <tr>
                <td>₹{{ number_format($summary['total_amount']) }}</td>
                <td>₹{{ number_format($summary['online_total']) }}</td>
                <td>₹{{ number_format($summary['cash_total']) }}</td>
                <td>₹{{ number_format($summary['cheque_total']) }}</td>
                <td>{{ $summary['receipt_count'] }}</td>
                <td>₹{{ number_format($summary['cancelled_total']) }}</td>
            </tr>
        </table>
    @endif

    @if(isset($expenseBreakdown) && count($expenseBreakdown['byCategory'] ?? []) > 0)
        <table>
            <thead>
                <tr>
                    <th>Expense Category</th>
                    <th class="right">Vouchers</th>
                    <th class="right">Total Outgoing (INR)</th>
                </tr>
            </thead>
            <tbody>
                @foreach($expenseBreakdown['byCategory'] as $cat)
                    <tr>
                        <td>{{ $cat['category'] }}</td>
                        <td class="right">{{ $cat['count'] }}</td>
                        <td class="right">₹{{ number_format($cat['amount']) }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif

    <table>
        <thead>
            <tr>
                <th>Receipt No.</th>
                <th>Date</th>
                <th>Donor</th>
                <th>PAN</th>
                <th>Cause</th>
                <th>Mode</th>
                <th>Ref</th>
                <th class="right">Amount (INR)</th>
            </tr>
        </thead>
        <tbody>
            @forelse($donations as $d)
                <tr>
                    <td>{{ $d->receipt_number }}</td>
                    <td>{{ optional($d->donated_at)->format('d M Y') }}</td>
                    <td>{{ $d->donor_name }}</td>
                    <td>{{ $d->donor_pan ?: '—' }}</td>
                    <td>{{ $d->cause }}</td>
                    <td>{{ strtoupper(str_replace('_', ' ', $d->payment_mode)) }}</td>
                    <td>{{ $d->transaction_ref ?: ($d->gateway_payment_id ?: '—') }}</td>
                    <td class="right">₹{{ number_format($d->amount) }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="8" style="text-align:center;">No verified donations in this date range.</td>
                </tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>
