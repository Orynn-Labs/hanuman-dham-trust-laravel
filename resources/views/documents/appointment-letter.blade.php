<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Appointment Letter - {{ $letter->letter_number }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; margin: 36px; color: #1c1917; font-size: 12px; line-height: 1.6; }
        .letterhead { border-bottom: 3px double #4a1510; padding-bottom: 14px; margin-bottom: 22px; }
        .lh-table { width: 100%; border-collapse: collapse; }
        .lh-logo { width: 68px; vertical-align: middle; }
        .lh-logo img { width: 60px; height: 60px; border-radius: 50%; border: 2px solid #d97706; }
        .lh-title { font-size: 18px; font-weight: bold; color: #4a1510; margin: 0; }
        .lh-sub { font-size: 10px; color: #c2410c; font-weight: bold; margin-top: 2px; }
        .lh-meta { font-size: 9.5px; color: #57534e; margin-top: 3px; }
        .ref-row { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 11px; }
        .doc-title { text-align: center; font-size: 15px; font-weight: bold; color: #4a1510; text-transform: uppercase; letter-spacing: 1px; margin: 14px 0 20px; text-decoration: underline; }
        .details-box { background: #fffbf5; border: 1px solid #ead5be; border-radius: 6px; padding: 12px 16px; margin: 16px 0; }
        .details-table { width: 100%; border-collapse: collapse; font-size: 11px; }
        .details-table td { padding: 4px 6px; }
        .details-label { color: #57534e; font-weight: bold; width: 34%; }
        .signature-block { margin-top: 44px; width: 100%; border-collapse: collapse; }
        .signature-block td { width: 50%; vertical-align: bottom; }
        .sig-line { border-top: 1px solid #4a1510; width: 200px; padding-top: 6px; font-size: 11px; }
        .footer-note { margin-top: 36px; border-top: 1px solid #ead5be; padding-top: 10px; font-size: 9.5px; color: #57534e; text-align: center; }
    </style>
</head>
<body>
    <div class="letterhead">
        <table class="lh-table">
            <tr>
                <td class="lh-logo">
                    @if($logoDataUri)
                        <img src="{{ $logoDataUri }}" alt="Trust Logo">
                    @endif
                </td>
                <td>
                    <div class="lh-title">{{ $trustName }}</div>
                    <div class="lh-sub">Public Religious &amp; Charitable Trust • Reg. u/s 332(8) &amp; 354(4)</div>
                    <div class="lh-meta">{{ $trustAddress }} • Email: seva@hanumandhamtrust.org</div>
                </td>
            </tr>
        </table>
    </div>

    <table class="ref-row">
        <tr>
            <td><strong>Ref No.:</strong> {{ $letter->letter_number }}</td>
            <td style="text-align: right;"><strong>Date:</strong> {{ optional($letter->issued_at)->format('d F Y') }}</td>
        </tr>
    </table>

    <div class="doc-title">Official Letter of Appointment</div>

    <p>
        To,<br>
        <strong>{{ $user->name }}</strong><br>
        @if($profile?->membership_number)
            Membership ID: {{ $profile->membership_number }}<br>
        @endif
        {{ trim(implode(', ', array_filter([$profile?->address, $profile?->city, $profile?->state, $profile?->pincode]))) ?: 'Bareilly, Uttar Pradesh' }}<br>
        Email: {{ $user->email }} @if($user->phone) | Phone: {{ $user->phone }} @endif
    </p>

    <p><strong>Subject:</strong> Appointment as <strong>{{ $letter->role_title }}</strong></p>

    <p>Jai Shri Ram,</p>

    <p>
        With the blessings of Lord Shri Hanuman and the resolution of the Board of Trustees of
        <strong>{{ $trustName }}</strong>, we are pleased to formally appoint you to serve in the following honorary/seva capacity:
    </p>

    <div class="details-box">
        <table class="details-table">
            <tr>
                <td class="details-label">Appointed Role / Designation</td>
                <td><strong>{{ $letter->role_title }}</strong></td>
            </tr>
            @if($letter->department)
            <tr>
                <td class="details-label">Department / Committee</td>
                <td>{{ $letter->department }}</td>
            </tr>
            @endif
            <tr>
                <td class="details-label">Effective Date</td>
                <td>{{ optional($letter->effective_date)->format('d F Y') }}</td>
            </tr>
            <tr>
                <td class="details-label">Tenure / Valid Until</td>
                <td>{{ $letter->valid_until ? $letter->valid_until->format('d F Y') : 'Until further Trust resolution' }}</td>
            </tr>
            <tr>
                <td class="details-label">Status</td>
                <td>{{ strtoupper($letter->status) }}</td>
            </tr>
        </table>
    </div>

    <p><strong>Scope of Seva &amp; Responsibilities:</strong></p>
    <p>{!! nl2br(e($letter->terms_summary)) !!}</p>

    <p>
        You are expected to uphold the spiritual sanctity, charitable ethos, and statutory compliance standards of the Trust in all public and community engagements.
    </p>

    <table class="signature-block">
        <tr>
            <td>
                <div class="sig-line">
                    <strong>Acceptance by Appointee</strong><br>
                    {{ $user->name }}
                </div>
            </td>
            <td style="text-align: right;">
                <div class="sig-line" style="margin-left: auto; text-align: left;">
                    <strong>For {{ $trustName }}</strong><br>
                    Authorized Signatory / President<br>
                    {{ $letter->issuer?->name ?? 'Trust Administration' }}
                </div>
            </td>
        </tr>
    </table>

    <div class="footer-note">
        {{ $trustName }} • {{ $trustAddress }} • Form No. 106 Reg. URN: ABOTS1600BE20261 &amp; ABOTS1600BF20261
    </div>
</body>
</html>
