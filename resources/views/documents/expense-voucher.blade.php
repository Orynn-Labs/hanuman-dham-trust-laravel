<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Payment Voucher - {{ $expense->voucher_number }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; margin: 28px; color: #1c1917; font-size: 11.5px; line-height: 1.5; }
        .frame { border: 2px solid #4a1510; border-radius: 10px; padding: 22px; background: #ffffff; }
        .header { border-bottom: 2px solid #d97706; padding-bottom: 12px; margin-bottom: 16px; }
        .header-table { width: 100%; border-collapse: collapse; }
        .logo-cell { width: 64px; vertical-align: middle; }
        .logo-cell img { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #c2410c; }
        .trust-title { font-size: 17px; font-weight: bold; color: #4a1510; }
        .trust-sub { font-size: 10px; color: #c2410c; font-weight: bold; }
        .trust-meta { font-size: 9px; color: #57534e; margin-top: 2px; }
        .badge {
            display: inline-block;
            padding: 4px 10px;
            border-radius: 99px;
            font-size: 9.5px;
            font-weight: bold;
            border: 1px solid #d97706;
            background: {{ $expense->status === 'cancelled' ? '#fee2e2' : ($expense->status === 'pending_approval' ? '#fef3c7' : '#ffedd5') }};
            color: {{ $expense->status === 'cancelled' ? '#991b1b' : '#4a1510' }};
        }
        .title-bar { background: {{ $expense->status === 'cancelled' ? '#991b1b' : '#4a1510' }}; color: #fff; text-align: center; padding: 7px; font-size: 13px; font-weight: bold; letter-spacing: 0.6px; border-radius: 4px; margin-bottom: 16px; }
        .meta-table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 11px; }
        .details-table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        .details-table td { padding: 7px 10px; border: 1px solid #ead5be; vertical-align: top; }
        .label-col { width: 32%; background: #fffbf5; font-weight: bold; color: #4a1510; }
        .amount-box { background: #fef4e6; border: 1.5px solid #c2410c; border-radius: 6px; padding: 10px 14px; margin: 14px 0; }
        .amount-big { font-size: 18px; font-weight: bold; color: #4a1510; }
        .void-note { background: #fef2f2; border: 1px solid #fca5a5; border-radius: 6px; padding: 10px 12px; font-size: 10px; color: #7f1d1d; margin-top: 12px; }
        .sig-table { width: 100%; border-collapse: collapse; margin-top: 38px; text-align: center; font-size: 10px; }
        .sig-table td { width: 33.33%; padding: 0 12px; }
        .sig-line { border-top: 1px solid #4a1510; padding-top: 5px; }
    </style>
</head>
<body>
    <div class="frame">
        <div class="header">
            <table class="header-table">
                <tr>
                    <td class="logo-cell">
                        @if($logoDataUri)
                            <img src="{{ $logoDataUri }}" alt="Trust Logo">
                        @endif
                    </td>
                    <td>
                        <div class="trust-title">{{ $trustName }}</div>
                        <div class="trust-sub">Public Religious &amp; Charitable Trust • Reg. u/s 332(8) &amp; Approved u/s 354(4)</div>
                        <div class="trust-meta">{{ $trustAddress }} • PAN: {{ $trustMeta['pan'] ?? 'ABOTS1600B' }}</div>
                    </td>
                    <td style="text-align: right; vertical-align: top;">
                        <span class="badge">{{ strtoupper(str_replace('_', ' ', $expense->status)) }}</span>
                    </td>
                </tr>
            </table>
        </div>

        <div class="title-bar">
            @if($expense->status === 'cancelled')
                [CANCELLED] PAYMENT / EXPENSE VOUCHER
            @else
                OFFICIAL PAYMENT / EXPENSE VOUCHER
            @endif
        </div>

        <table class="meta-table">
            <tr>
                <td><strong>Voucher No.:</strong> {{ $expense->voucher_number }}</td>
                <td style="text-align: right;"><strong>Expense Date:</strong> {{ optional($expense->expense_date)->format('d F Y') }}</td>
            </tr>
            <tr>
                <td><strong>Category:</strong> {{ $expense->category }}</td>
                <td style="text-align: right;"><strong>Account Bucket:</strong> {{ strtoupper($expense->bucket()) }}</td>
            </tr>
        </table>

        <table class="details-table">
            <tr>
                <td class="label-col">Paid To (Payee / Vendor)</td>
                <td><strong>{{ $expense->vendor_name }}</strong>{{ $expense->vendor_phone ? ' • '.$expense->vendor_phone : '' }}</td>
            </tr>
            <tr>
                <td class="label-col">Expense Title / Particulars</td>
                <td><strong>{{ $expense->title }}</strong></td>
            </tr>
            @if($expense->program)
                <tr>
                    <td class="label-col">Linked Seva / Program</td>
                    <td>{{ $expense->program->title }}</td>
                </tr>
            @endif
            <tr>
                <td class="label-col">Payment Mode &amp; Reference</td>
                <td>
                    {{ strtoupper(str_replace('_', ' ', $expense->payment_mode)) }}
                    @if($expense->reference_number)
                        — Ref / Bill No.: <strong>{{ $expense->reference_number }}</strong>
                    @endif
                </td>
            </tr>
            <tr>
                <td class="label-col">Disbursed / Paid By</td>
                <td>{{ $expense->paid_by }}</td>
            </tr>
            @if($expense->description)
                <tr>
                    <td class="label-col">Description / Notes</td>
                    <td>{{ $expense->description }}</td>
                </tr>
            @endif
            <tr>
                <td class="label-col">Bill / Receipt Attached</td>
                <td>{{ $expense->bill_attachment_path ? 'Yes — Attached on Portal' : 'No attachment uploaded' }}</td>
            </tr>
        </table>

        <div class="amount-box">
            <div style="font-size: 10px; color: #c2410c; font-weight: bold; text-transform: uppercase;">Disbursed Amount</div>
            <div class="amount-big">₹ {{ number_format($expense->amount) }}/-</div>
            <div style="font-size: 10.5px; color: #4a1510; margin-top: 2px;"><strong>In Words:</strong> {{ $amountInWords }}</div>
        </div>

        @if($expense->status === 'cancelled')
            <div class="void-note">
                <strong>Void / Cancellation Record:</strong> Cancelled on {{ optional($expense->cancelled_at)->format('d M Y, h:i A') }}
                by {{ $expense->canceller?->name ?? 'Admin' }}.<br>
                <strong>Reason:</strong> {{ $expense->cancellation_reason ?: 'Cancelled by Trust Administration.' }}
            </div>
        @endif

        <table class="sig-table">
            <tr>
                <td>
                    <div class="sig-line">
                        <strong>Prepared By</strong><br>
                        {{ $expense->recorder?->name ?? 'Trust Office' }}
                    </div>
                </td>
                <td>
                    <div class="sig-line">
                        <strong>Authorized / Approved By</strong><br>
                        {{ $expense->approver?->name ?? 'Treasurer / Trustee' }}
                    </div>
                </td>
                <td>
                    <div class="sig-line">
                        <strong>Receiver's Signature</strong><br>
                        {{ $expense->vendor_name }}
                    </div>
                </td>
            </tr>
        </table>
    </div>
</body>
</html>
