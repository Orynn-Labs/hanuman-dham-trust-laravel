<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Certificate - {{ $certificate->certificate_number }}</title>
    <style>
        @page { margin: 22px; }
        body { font-family: DejaVu Sans, sans-serif; margin: 0; color: #1c1917; background: #fffbf5; }
        .outer-frame { border: 6px double #4a1510; padding: 14px; background: #fffbf5; }
        .inner-frame { border: 2px solid #d97706; padding: 24px 32px; background: #ffffff; }
        .header-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
        .logo-cell { width: 76px; vertical-align: middle; }
        .logo-cell img { width: 64px; height: 64px; border-radius: 50%; border: 2px solid #d97706; }
        .trust-title { font-size: 20px; font-weight: bold; color: #4a1510; margin: 0; }
        .trust-sub { font-size: 10px; color: #c2410c; font-weight: bold; margin-top: 2px; }
        .trust-addr { font-size: 9.5px; color: #57534e; margin-top: 2px; }
        .cert-badge { text-align: center; margin: 14px 0 6px; }
        .cert-badge span { display: inline-block; background: #fef3c7; border: 1px solid #d97706; color: #4a1510; font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; padding: 4px 14px; border-radius: 99px; }
        .cert-heading { text-align: center; font-size: 24px; font-weight: bold; color: #4a1510; margin: 8px 0 12px; text-transform: uppercase; letter-spacing: 1.5px; }
        .presented-label { text-align: center; font-size: 12px; color: #57534e; margin-bottom: 4px; }
        .recipient-name { text-align: center; font-size: 26px; font-weight: bold; color: #c2410c; margin: 4px 0 14px; border-bottom: 1px solid #ead5be; padding-bottom: 8px; }
        .citation { text-align: center; font-size: 12.5px; line-height: 1.65; color: #292524; margin: 0 auto 22px; max-width: 92%; }
        .footer-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        .footer-table td { vertical-align: bottom; }
        .qr-box { text-align: left; width: 32%; font-size: 8.5px; color: #57534e; }
        .qr-box img { width: 76px; height: 76px; border: 1px solid #ead5be; padding: 3px; background: #fff; }
        .meta-box { text-align: center; width: 36%; font-size: 10px; color: #57534e; }
        .sig-box { text-align: right; width: 32%; }
        .sig-line { display: inline-block; border-top: 1px solid #4a1510; width: 185px; padding-top: 5px; font-size: 10.5px; text-align: center; color: #4a1510; font-weight: bold; }
        .revoked-stamp { text-align: center; color: #b91c1c; font-weight: bold; font-size: 13px; margin-bottom: 8px; text-transform: uppercase; }
    </style>
</head>
<body>
    <div class="outer-frame">
        <div class="inner-frame">
            <table class="header-table">
                <tr>
                    <td class="logo-cell">
                        @if($logoDataUri)
                            <img src="{{ $logoDataUri }}" alt="Trust Emblem">
                        @endif
                    </td>
                    <td>
                        <div class="trust-title">{{ $trustName }}</div>
                        <div class="trust-sub">Public Religious &amp; Charitable Trust • Reg. u/s 332(8) &amp; 354(4)</div>
                        <div class="trust-addr">{{ $trustAddress }}</div>
                    </td>
                </tr>
            </table>

            @if($certificate->status === 'revoked')
                <div class="revoked-stamp">[ REVOKED CERTIFICATE ]</div>
            @endif

            <div class="cert-badge">
                <span>{{ $certificate->category }}</span>
            </div>

            <div class="cert-heading">{{ $certificate->title }}</div>

            <div class="presented-label">This certificate is respectfully presented to</div>
            <div class="recipient-name">{{ $certificate->recipient_name }}</div>

            <div class="citation">{{ $certificate->citation }}</div>

            <table class="footer-table">
                <tr>
                    <td class="qr-box">
                        <img src="{{ $qrDataUri }}" alt="Verification QR"><br>
                        Scan to verify authenticity<br>
                        <strong>{{ $certificate->certificate_number }}</strong>
                    </td>
                    <td class="meta-box">
                        <strong>Certificate No.:</strong> {{ $certificate->certificate_number }}<br>
                        <strong>Date of Issue:</strong> {{ optional($certificate->issued_date)->format('d F Y') }}<br>
                        <strong>Status:</strong> {{ strtoupper($certificate->status) }}
                    </td>
                    <td class="sig-box">
                        <div class="sig-line">
                            Authorized Signatory<br>
                            <span style="font-weight: normal; font-size: 9px; color: #57534e;">Board of Trustees</span>
                        </div>
                    </td>
                </tr>
            </table>
        </div>
    </div>
</body>
</html>
