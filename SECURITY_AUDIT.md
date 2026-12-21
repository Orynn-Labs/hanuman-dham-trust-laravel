# Security Audit — Shri Rameshwar Hanuman Dham Mandir Trust

**Audit Date:** 2026-12-21  
**Mode:** Static & architectural review (no secret values reproduced)

---

## Summary of Findings

| ID | Severity | Area | Status | Issue |
|---|---|---|---|---|
| C1 | Critical | Certificates | Fixed in Stage 1 | Fatal undefined `ActionMailService::sendCertificateIssuedEmail()` |
| C2 | Critical | Database / Migrations | Fixed in Stage 1 | 3 executed migrations missing from `database/migrations/` (breaks fresh deploy & Razorpay finalization) |
| H1 | High | Abuse / Brute Force | Fixed in Stage 1 | Missing `throttle` rate limiting on logins, public forms, renewals & verification |
| H2 | High | Privacy / Enumeration | Fixed in Stage 1 | `/verify/receipt/{receiptNumber}` exposed hidden donation amounts; `/verify/member/*` bypassed DOB check & allowed case mismatch; `latestRenewal` leaked full model |
| H3 | High | Info Disclosure | Fixed in Stage 1 | `SiteSetting::allGrouped()` leaked `admin_notification_email` & `pan` publicly on every Inertia request; hardcoded PAN in `resources/js/data/trust.ts`; `TeamMember` exposed `phone`/`email` on `/about` |
| H4 | High | Path Traversal | Fixed in Stage 1 | `DocumentService::resolveLocalImageDataUri()`, `CmsManagementController` QR deletion, and `PublicContentController::pressNoteAttachment()` lacked `realpath()` containment check |
| H5 | High | Input Validation / XSS | Fixed in Stage 1 | `social_links`, `map_location`, `branding_media`, `pages_copy`, `legal_policies` saved unvalidated; `external_url` allowed non-HTTP schemes; missing `mimes` on image uploads |
| H6 | High | Default Credentials | Fixed in Stage 1 | `DatabaseSeeder` seeded weak passwords (`Admin@12345`, `Member@12345`) even in production |
| H7 | High | Payment Integrity | Fixed in Stage 1 | Razorpay `verifyPayment()` skipped amount/currency check if `fetchPayment()` returned `null`, allowed non-captured status, and lacked `order_id` assertion |
| M1 | Medium | Headers / Web Root | Fixed in Stage 1 | Missing security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS); root `.htaccess` lacked direct deny rules |
| M2 | Medium | XSS Defense-in-Depth | Fixed in Stage 1 | JSON-LD `json_encode` in `app.blade.php` lacked `JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT` |
| M3 | Medium | Account Takeover | Fixed in Stage 2 | `MemberPortalController::updateProfile()` changed password without checking `current_password` |
| M4 | Medium | Model Serialization | Fixed in Stage 1 | `Donation` lacked `$hidden = ['gateway_signature']` |
| M5 | Medium | Authorization / Notices | Fixed in Stage 3 | `audience = 'committee'` notices visible & emailed to all members |
| M6 | Medium | Race Conditions | Fixed in Stage 1 | Sequential ID/receipt generators lacked lock/numeric ordering |
| M7 | Medium | SEO Config | Fixed in Stage 1 | Static `public/robots.txt` shadowed dynamic `SeoController::robots()` |
| M8 | Medium | Type Safety | Fixed in Stage 1 | 6 TypeScript errors (`CertificateItem` missing, `CampaignProgressBar` nullability) |
| L1 | Low | Operations | Fixed in Stage 3 | No custom 404/500 pages, duplicate `APP_URL` in `.env.example`, `single` log channel, no backup command |
| L2 | Low | HTTPS / Sessions | Pending Env Config | `URL::forceScheme('https')` added in production; set `SESSION_SECURE_COOKIE=true`, `SESSION_ENCRYPT=true`, `APP_DEBUG=false`, `LOG_CHANNEL=daily` on live server |
| L3 | Low | CSV Formula Injection | Fixed in Stage 3 | CSV exports neutralize cells starting with `=`, `+`, `-`, `@` |

---

## Verified Good Practices Already Present
- **SQL Injection:** No raw interpolated SQL found; all `whereRaw` calls use bound parameters.
- **XSS in React:** No `dangerouslySetInnerHTML`, `innerHTML`, or `eval` usage found.
- **CSRF:** Protected globally via Laravel middleware; only `webhooks/razorpay` is exempted, and it verifies `X-Razorpay-Signature` via constant-time `hash_equals()`.
- **Password Hashing:** Uses Laravel's `bcrypt` cast (`hashed`).
- **Role Middleware:** `EnsureRole` checks authentication, `is_active`, and exact role match server-side on all `/admin/*` and `/member/*` routes.
- **Git Hygiene:** `.env` and `database/database.sqlite` are gitignored and not tracked.
- **Webhook Secrets:** `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` are never passed to Inertia/React.

## Operational Security Reminders (Manual Actions Required)
1. **Rotate Razorpay Test Credentials:** Earlier `.env.example` briefly contained test keys; regenerate Key Secret & Webhook Secret in Razorpay Dashboard if ever pushed to GitHub.
2. **Production DocumentRoot:** Configure Hostinger to point directly to `public/` (root `.htaccess` is hardened as defense-in-depth).
3. **Production `.env`:** Enforce `APP_ENV=production`, `APP_DEBUG=false`, `SESSION_SECURE_COOKIE=true`, `SESSION_ENCRYPT=true`, `LOG_CHANNEL=daily`, `LOG_DAILY_DAYS=14`, and real SMTP + Razorpay Live credentials.
4. **Database Backups:** Schedule `php artisan trust:backup` daily via Hostinger cron and store backups off-site.
