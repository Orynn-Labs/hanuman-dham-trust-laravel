<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Donation Receipt - {{ $donation->receipt_number }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; margin: 30px; color: #1c1917; font-size: 11.5px; line-height: 1.5; }
        .receipt-frame { border: 2px solid #4a1510; border-radius: 10px; padding: 22px; background: #ffffff; }
        .header { border-bottom: 2px solid #d97706; padding-bottom: 12px; margin-bottom: 16px; }
        .header-table { width: 100%; border-collapse: collapse; }
        .logo-cell { width: 64px; vertical-align: middle; }
        .logo-cell img { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #c2410c; }
        .trust-title { font-size: 17px; font-weight: bold; color: #4a1510; }
        .trust-sub { font-size: 10px; color: #c2410c; font-weight: bold; }
        .trust-meta { font-size: 9px; color: #57534e; margin-top: 2px; }
        .mode-badge {
            display: inline-block;
            padding: 4px 10px;
            border-radius: 99px;
            font-size: 9.5px;
            font-weight: bold;
            background: {{ $donation->payment_mode === 'cash' ? '#fef3c7' : '#ffedd5' }};
            color: #4a1510;
            border: 1px solid #d97706;
        }
        .title-bar { background: #4a1510; color: #ffffff; text-align: center; padding: 7px; font-size: 13px; font-weight: bold; letter-spacing: 0.6px; border-radius: 4px; margin-bottom: 16px; }
        .meta-table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 11px; }
        .details-table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        .details-table td { padding: 7px 10px; border: 1px solid #ead5be; }
        .label-col { width: 32%; background: #fffbf5; font-weight: bold; color: #4a1510; }
        .amount-box { background: #fef4e6; border: 1.5px solid #c2410c; border-radius: 6px; padding: 10px 14px; margin: 14px 0; }
        .amount-big { font-size: 18px; font-weight: bold; color: #4a1510; }
        .tax-note { background: #fffbeb; border: 1px solid #fcd34d; border-radius: 6px; padding: 10px 12px; font-size: 9.5px; color: #44403c; margin-top: 14px; }
        .bottom-table { width: 100%; border-collapse: collapse; margin-top: 22px; }
        .bottom-table td { vertical-align: bottom; }
        .qr-img { width: 78px; height: 78px; border: 1px solid #ead5be; padding: 3px; border-radius: 4px; }
        .sig-line { border-top: 1px solid #4a1510; width: 200px; margin-left: auto; padding-top: 5px; font-size: 10.5px; text-align: left; }
    </style>
</head>
<body>
    <div class="receipt-frame">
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
                        <div class="trust-meta">{{ $trustAddress }} • PAN: {{ $trustMeta['pan'] ?? 'ABOTS1600B' }} • URN (354(4)): {{ $trustMeta['reg354Urn'] ?? 'ABOTS1600BF20261' }}</div>
                    </td>
                    <td style="text-align: right; vertical-align: top;">
                        <span class="mode-badge">
                            {{ $donation->payment_mode === 'cash' ? 'CASH DONATION RECEIPT' : 'DONATION RECEIPT' }}
                        </span>
                    </td>
                </tr>
            </table>
        </div>

        <div class="title-bar">
            @if(in_array($donation->status, ['cancelled', 'refunded'], true))
                [{{ strtoupper($donation->status) }}] CHARITABLE CONTRIBUTION RECEIPT
            @elseif($donation->payment_mode === 'cash' && $donation->amount > 2000)
                OFFICIAL CASH DONATION RECEIPT
            @else
                OFFICIAL CHARITABLE CONTRIBUTION RECEIPT (U/S 354(4))
            @endif
        </div>

        <table class="meta-table">
            <tr>
                <td><strong>Receipt No.:</strong> {{ $donation->receipt_number }}</td>
                <td style="text-align: right;"><strong>Donation Date:</strong> {{ optional($donation->donated_at)->format('d F Y') }}</td>
            </tr>
            <tr>
                <td><strong>Frequency:</strong> {{ $donation->frequency }}</td>
                <td style="text-align: right;"><strong>Issued On:</strong> {{ optional($donation->receipt_issued_at ?? now())->format('d F Y') }}</td>
            </tr>
        </table>

        <table class="details-table">
            <tr>
                <td class="label-col">Received With Thanks From</td>
                <td><strong>{{ $donation->donor_name }}</strong></td>
            </tr>
            <tr>
                <td class="label-col">Donor Address</td>
                <td>{{ trim(implode(', ', array_filter([$donation->donor_address, $donation->donor_city]))) ?: 'Bareilly / India' }}</td>
            </tr>
            <tr>
                <td class="label-col">Contact &amp; Email</td>
                <td>{{ trim(implode(' | ', array_filter([$donation->donor_phone, $donation->donor_email]))) ?: 'N/A' }}</td>
            </tr>
            <tr>
                <td class="label-col">Donor PAN (for Tax Deduction)</td>
                <td>{{ $donation->donor_pan ? strtoupper($donation->donor_pan) : 'Not Provided' }}</td>
            </tr>
            <tr>
                <td class="label-col">Seva / Purpose</td>
                <td><strong>{{ $donation->cause }}</strong></td>
            </tr>
            <tr>
                <td class="label-col">Payment Mode &amp; Reference</td>
                <td>
                    {{ strtoupper(str_replace('_', ' ', $donation->payment_mode)) }}
                    @if($donation->transaction_ref)
                        — Txn Ref: <strong>{{ $donation->transaction_ref }}</strong>
                    @endif
                    @if($donation->cash_book_ref)
                        — Cash Book Ref: <strong>{{ $donation->cash_book_ref }}</strong>
                    @endif
                    @if($donation->collected_by)
                        (Collected by: {{ $donation->collected_by }})
                    @endif
                </td>
            </tr>
        </table>

        <div class="amount-box">
            <div style="font-size: 10px; color: #c2410c; font-weight: bold; text-transform: uppercase;">Contribution Amount</div>
            <div class="amount-big">₹ {{ number_format($donation->amount) }}/-</div>
            <div style="font-size: 10.5px; color: #4a1510; margin-top: 2px;"><strong>In Words:</strong> {{ $amountInWords }}</div>
        </div>

        <div class="tax-note">
            <strong>Statutory Note:</strong> {{ $trustName }} holds Provisional Approval u/s 354(4) (Form No. 106, DIN: {{ $trustMeta['reg354Din'] ?? 'ABOTS1600BF2026102' }}, Valid {{ $trustMeta['validityPeriod'] ?? 'TY 2026-27 to TY 2028-29' }}). Please preserve this official receipt for your records.
            @if($donation->payment_mode === 'cash' && $donation->amount > 2000)
                <strong>Important:</strong> Cash donations exceeding ₹2,000 may not be eligible for income-tax deduction under prevailing statutory limits.
            @endif
            @if(in_array($donation->status, ['cancelled', 'refunded'], true))
                <br><strong>Status Notice:</strong> This receipt was marked {{ strtoupper($donation->status) }} on {{ optional($donation->cancelled_at)->format('d M Y') }} ({{ $donation->cancellation_reason ?: 'Voided by Trust office' }}).
            @endif
        </div>

        <table class="bottom-table">
            <tr>
                <td style="width: 45%;">
                    <img src="{{ $qrDataUri }}" alt="Verify Receipt QR" class="qr-img">
                    <div style="font-size: 8.5px; color: #57534e; margin-top: 3px;">
                        Scan QR to verify authenticity<br>{{ $verifyUrl }}
                    </div>
                </td>
                <td style="width: 55%; text-align: right;">
                    <div class="sig-line">
                        <strong>For {{ $trustName }}</strong><br>
                        Authorized Receiver / Treasurer<br>
                        {{ $donation->collected_by ?: ($donation->issuer?->name ?? 'Trust Office, Bareilly') }}
                    </div>
                </td>
            </tr>
        </table>
    </div>
</body>
</html>
