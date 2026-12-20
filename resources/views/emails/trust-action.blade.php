<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>{{ $mailSubject }}</title>
</head>
<body style="margin:0; padding:0; background-color:#fffbf5; font-family: Arial, Helvetica, sans-serif; color:#1c1917;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#fffbf5; padding:24px 12px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px; width:100%; background:#ffffff; border:1px solid #ead5be; border-radius:12px; overflow:hidden;">
                    <tr>
                        <td style="background:#4a1510; padding:20px 24px; border-bottom:3px solid #d97706;">
                            <div style="font-size:11px; color:#fde68a; letter-spacing:0.6px; text-transform:uppercase;">
                                ॥ श्री राम जय राम जय जय राम ॥
                            </div>
                            <div style="font-size:19px; font-weight:bold; color:#ffffff; margin-top:4px;">
                                {{ $trustName }}
                            </div>
                            <div style="font-size:12px; color:#fef3c7; margin-top:2px;">
                                181, Madhinath, Bareilly, Uttar Pradesh - 243001
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:26px 24px; font-size:14px; line-height:1.65; color:#292524;">
                            <h2 style="margin:0 0 12px; font-size:18px; color:#4a1510;">{{ $heading }}</h2>
                            @if(!empty($greeting))
                                <p style="margin:0 0 12px;"><strong>{{ $greeting }}</strong></p>
                            @endif

                            @foreach($lines as $line)
                                <p style="margin:0 0 12px;">{{ $line }}</p>
                            @endforeach

                            @if(!empty($details))
                                <table width="100%" cellpadding="8" cellspacing="0" style="margin:16px 0; background:#fef4e6; border:1px solid #ead5be; border-radius:8px; font-size:13px;">
                                    @foreach($details as $label => $value)
                                        <tr>
                                            <td style="width:40%; color:#57534e; font-weight:bold; border-bottom:1px solid #ead5be;">{{ $label }}</td>
                                            <td style="color:#1c1917; border-bottom:1px solid #ead5be;">{{ $value }}</td>
                                        </tr>
                                    @endforeach
                                </table>
                            @endif

                            @if(!empty($ctaUrl) && !empty($ctaLabel))
                                <p style="margin:20px 0;">
                                    <a href="{{ $ctaUrl }}" style="display:inline-block; background:#c2410c; color:#ffffff; text-decoration:none; font-weight:bold; font-size:13px; padding:11px 22px; border-radius:999px;">
                                        {{ $ctaLabel }}
                                    </a>
                                </p>
                            @endif

                            <p style="margin:18px 0 0; font-size:13px; color:#57534e;">
                                With warm regards &amp; blessings,<br>
                                <strong style="color:#4a1510;">{{ $trustName }}</strong>
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="background:#fef4e6; padding:14px 24px; border-top:1px solid #ead5be; font-size:11px; color:#57534e; text-align:center;">
                            Registered Public Religious &amp; Charitable Trust • Reg. u/s 332(8) &amp; Approved u/s 354(4)
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
