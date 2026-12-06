<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Lux Sofa</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:24px;">
        <tr>
            <td align="center">
                <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;">
                    <tr>
                        <td style="background:#0B1E9C;padding:24px 32px;text-align:center;">
                            <h1 style="margin:0;color:#ffffff;font-size:20px;">Lux Sofa</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:32px;text-align:center;">
                            <p style="margin:0 0 16px;color:#333333;font-size:15px;">
                                Your {{ $purpose }} code is:
                            </p>
                            <div style="display:inline-block;background:#0B1E9C;color:#ffffff;font-size:32px;font-weight:bold;letter-spacing:8px;padding:16px 24px;border-radius:8px;">
                                {{ $code }}
                            </div>
                            <p style="margin:16px 0 0;color:#666666;font-size:13px;">
                                This code expires in 10 minutes. If you didn't request this, you can safely ignore this email.
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:16px 32px;text-align:center;background:#fafafa;">
                            <p style="margin:0;color:#999999;font-size:12px;">
                                &copy; {{ date('Y') }} Lux Sofa &middot; Kumaripati, Lalitpur, Nepal
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
