<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Member ID Card - {{ $profile->membership_number }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; margin: 24px; color: #1c1917; background: #ffffff; }
        .page-title { text-align: center; font-size: 13px; color: #4a1510; margin-bottom: 18px; }
        .cards-table { width: 100%; border-collapse: separate; border-spacing: 18px; }
        .card-cell { width: 50%; vertical-align: top; }
        .card {
            width: 310px;
            height: 472px;
            position: relative;
            border: 2px solid #4a1510;
            border-radius: 12px;
            overflow: hidden;
            background: #fffbf5;
            margin: 0 auto;
        }
        .card-header {
            background: #4a1510;
            color: #fef3c7;
            height: 76px;
            padding: 10px 12px;
            text-align: center;
            border-bottom: 3px solid #d97706;
            box-sizing: border-box;
        }
        .card-header-back-inner {
            padding-top: 16px;
        }
        .card-header img { width: 34px; height: 34px; border-radius: 50%; border: 1px solid #f59e0b; vertical-align: middle; }
        .card-header-title { font-size: 10.5px; font-weight: bold; letter-spacing: 0.4px; margin-top: 4px; color: #ffffff; line-height: 1.25; }
        .card-header-sub { font-size: 8px; color: #fde68a; margin-top: 2px; }
        .badge {
            display: inline-block;
            background: #c2410c;
            color: #ffffff;
            font-size: 9px;
            font-weight: bold;
            padding: 3px 10px;
            border-radius: 99px;
            letter-spacing: 0.5px;
            margin-top: 4px;
        }
        .card-body { padding: 10px 14px 52px; text-align: center; }
        .photo-wrap { margin: 8px auto; width: 82px; height: 94px; border: 2px solid #c2410c; border-radius: 8px; overflow: hidden; background: #fef4e6; }
        .photo-wrap img { width: 82px; height: 94px; object-fit: cover; }
        .member-name { font-size: 14px; font-weight: bold; color: #4a1510; margin-top: 6px; }
        .member-role { font-size: 10.5px; font-weight: bold; color: #c2410c; margin-top: 2px; }
        .info-table { width: 100%; margin-top: 10px; font-size: 9.5px; text-align: left; border-collapse: collapse; }
        .info-table td { padding: 3.5px 4px; border-bottom: 1px solid #ead5be; }
        .info-label { color: #57534e; font-weight: bold; width: 40%; }
        .info-val { color: #1c1917; font-weight: 600; }
        .card-footer {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            height: 36px;
            background: #fef4e6;
            border-top: 1px solid #ead5be;
            padding: 7px 12px;
            font-size: 8.5px;
            color: #4a1510;
            box-sizing: border-box;
        }
        .sig-row { width: 100%; border-collapse: collapse; }
        .sig-row td { vertical-align: middle; }
        .qr-box { text-align: center; margin: 12px auto 8px; }
        .qr-box img { width: 98px; height: 98px; border: 1px solid #ead5be; padding: 4px; background: #ffffff; border-radius: 6px; }
        .back-notes { font-size: 9px; line-height: 1.55; color: #44403c; text-align: left; margin-top: 10px; }
        .back-notes li { margin-bottom: 5px; }
        .cut-note { text-align: center; font-size: 10px; color: #78716c; margin-top: 16px; }
    </style>
</head>
<body>
    <div class="page-title">
        <strong>{{ $trustName }}</strong> — Official Ready-Made Member Identity Card
    </div>

    <table class="cards-table">
        <tr>
            <!-- FRONT SIDE -->
            <td class="card-cell">
                <div class="card">
                    <div class="card-header">
                        @if($logoDataUri)
                            <img src="{{ $logoDataUri }}" alt="Trust Logo">
                        @endif
                        <div class="card-header-title">{{ strtoupper($trustName) }}</div>
                        <div class="card-header-sub">Reg. Public Religious &amp; Charitable Trust • Madhinath, Bareilly</div>
                    </div>

                    <div class="card-body">
                        <span class="badge">{{ strtoupper($profile->membership_tier) }}</span>

                        <div class="photo-wrap">
                            @if($photoDataUri)
                                <img src="{{ $photoDataUri }}" alt="{{ $user->name }}">
                            @endif
                        </div>

                        <div class="member-name">{{ $user->name }}</div>
                        <div class="member-role">{{ $profile->designation }}</div>

                        <table class="info-table">
                            <tr>
                                <td class="info-label">ID Number</td>
                                <td class="info-val">{{ $profile->membership_number }}</td>
                            </tr>
                            <tr>
                                <td class="info-label">Phone</td>
                                <td class="info-val">{{ $user->phone ?: 'N/A' }}</td>
                            </tr>
                            <tr>
                                <td class="info-label">Blood Group</td>
                                <td class="info-val">{{ $profile->blood_group ?: 'N/A' }}</td>
                            </tr>
                            <tr>
                                <td class="info-label">Valid From</td>
                                <td class="info-val">{{ optional($profile->valid_from)->format('d M Y') ?: 'N/A' }}</td>
                            </tr>
                            <tr>
                                <td class="info-label">Valid Until</td>
                                <td class="info-val">{{ optional($profile->valid_until)->format('d M Y') ?: 'Lifetime' }}</td>
                            </tr>
                        </table>
                    </div>

                    <div class="card-footer">
                        <table class="sig-row">
                            <tr>
                                <td style="text-align: left;">
                                    Issued: {{ optional($profile->id_card_issued_at)->format('d M Y') ?: now()->format('d M Y') }}
                                </td>
                                <td style="text-align: right;">
                                    <strong>Authorized Signatory</strong><br>
                                    Hanuman Dham Trust
                                </td>
                            </tr>
                        </table>
                    </div>
                </div>
            </td>

            <!-- BACK SIDE -->
            <td class="card-cell">
                <div class="card">
                    <div class="card-header">
                        <div class="card-header-back-inner">
                            <div class="card-header-title">IDENTITY VERIFICATION &amp; INSTRUCTIONS</div>
                            <div class="card-header-sub">{{ $profile->membership_number }}</div>
                        </div>
                    </div>

                    <div class="card-body">
                        <div class="qr-box">
                            <img src="{{ $qrDataUri }}" alt="Verify Member QR">
                            <div style="font-size: 8.5px; color: #57534e; margin-top: 4px;">
                                Scan QR to verify active membership status online
                            </div>
                        </div>

                        <table class="info-table">
                            <tr>
                                <td class="info-label">Father / Spouse</td>
                                <td class="info-val">{{ $profile->father_or_spouse_name ?: 'N/A' }}</td>
                            </tr>
                            <tr>
                                <td class="info-label">Address</td>
                                <td class="info-val">
                                    {{ trim(implode(', ', array_filter([$profile->address, $profile->city, $profile->state, $profile->pincode]))) ?: 'Bareilly, U.P.' }}
                                </td>
                            </tr>
                        </table>

                        <ul class="back-notes" style="padding-left: 16px;">
                            <li>This card certifies active association with {{ $trustName }}.</li>
                            <li>Non-transferable. Must be presented during Trust seva &amp; events.</li>
                            <li>If found, kindly return to: {{ $trustAddress }}.</li>
                        </ul>
                    </div>

                    <div class="card-footer" style="text-align: center; line-height: 1.3;">
                        Reg. u/s 332(8) &amp; 354(4) • {{ $trustAddress }}
                    </div>
                </div>
            </td>
        </tr>
    </table>

    <div class="cut-note">
        Print at 100% scale on A4 cardstock and fold or laminate along card borders. Verification URL: {{ $verifyUrl }}
    </div>
</body>
</html>
