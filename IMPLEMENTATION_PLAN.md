# Implementation Plan — Production Readiness Completion

Prioritized, incremental roadmap ensuring the application stays runnable and tested after every stage.

## Stage 1 — P0 Critical Fixes & Security Hardening (Immediate)
1. **Restore missing migrations** (`programs.{goal_amount,raised_amount}`, `users.{assigned_ward,permissions}`, `member_profiles.{ward,show_in_public_directory}`, `events.created_by`, `activities.created_by`) using idempotent `Schema::hasColumn()` guards so existing SQLite DBs remain untouched and fresh DBs migrate cleanly.
2. **Fix Certificate HTTP 500 crash** — Implement `ActionMailService::sendCertificateIssuedEmail(Certificate $certificate)` attaching the generated PDF.
3. **Add `Donation` concurrency-safe receipt sequence** — Add `receipt_sequences` table & transactional `lockForUpdate()` generator with numeric max safety; fix `Program::recordConfirmedDonationForCause()` to recompute cleanly from confirmed donations; fix `CmsManagementController::storeProgram()`/`updateProgram()` to save `goal_amount` & `raised_amount`.
4. **Harden Razorpay verification & webhook tracking** — Strictly check `status === 'captured'` and `order_id === $locked->gateway_order_id`, fail safely when `fetchPayment()` returns `null` (deferring to webhook), check `status === 'receipt_issued'` before calling API, handle `refund.*` webhook events, and log incoming webhook events in `webhook_events`.
5. **Fix `Donation` immutability, `$hidden`, & cheque KPI split** — Add `$hidden = ['gateway_signature']`, protect issued receipts from accidental modification, fix `total_online`/`total_cash`/`total_cheque` in `DonationManagementController`.
6. **Security hardening middleware & headers** — Add `SecurityHeaders` middleware, harden root `.htaccess` against dotfile/DB/storage access, add `JSON_HEX_TAG` flags in `app.blade.php`, enforce `URL::forceScheme('https')` in production, strip sensitive fields (`admin_notification_email`, redacted `pan`) from `HandleInertiaRequests` public props, guard `DatabaseSeeder` demo credentials against production, and canonicalize file paths (`realpath()`) in `DocumentService`, `CmsManagementController`, and `PublicContentController::pressNoteAttachment()`.
7. **Rate limiting (`throttle`)** — Add `RateLimiter` / `throttle` middleware across login portals, public submissions (`/contact`, `/donate/pledge`, `/membership`, `/user-renewal`, `/complain`), and `/verify/*` routes.
8. **Fix `/verify/*` privacy & expiry bugs** — Respect `hide_amount_publicly` in `verifyReceipt()`, normalize `verifyMember()` & `verifyReceipt()` case-insensitively, check `valid_until` expiry in `Verify/Member.tsx` & `Verify/MemberSearch.tsx`.
9. **Fix TypeScript compilation errors & static `public/robots.txt`** — Export `CertificateItem`, fix `CampaignProgressBar` prop types, remove static `public/robots.txt` shadowing `SeoController::robots()`, clean duplicate `APP_URL` in `.env.example`, and fix `DatabaseSeeder` duplicate insert.

## Stage 2 — P1 Authentication, Audit Logs & Receipt Governance
1. **Forgot & Reset Password flow** — Implement routes, controller, email notification, and React pages (`ForgotPassword.tsx`, `ResetPassword.tsx`) for both Admin and Member portals using `password_reset_tokens`. Require `current_password` when changing password in `MemberPortalController::updateProfile()`.
2. **Audit Logs system** — Create `audit_logs` table + `AuditLog` model + `AuditLogService`, logging login success/failure, logout, member approval/rejection/status, donation creation, receipt issuance/cancellation/refund, `SiteSetting` updates (with diffs), certificate/appointment issuance & revocation, and CMS deletes. Add `/admin/audit-logs` viewer with search/filter/pagination.
3. **Donation Cancellation, Void & Refund Workflow** — Add `cancelled_at`, `cancelled_by`, `cancellation_reason`, `refund_id`, `refund_amount`, `replaces_receipt_id`, `is_anonymous` columns on `donations`; add admin cancel/void/refund endpoints with confirmation modal and audit logging; update donor/program totals automatically; fix PAN regex on admin cash/issue-receipt endpoints; add anonymous donation checkbox.
4. **Role & collision guards** — Prevent `approveApplication()` from attaching a member profile to an admin email; restrict `user_id` to `role = 'member'` on Appointment Letters & Certificates; send membership rejection email; add confirmation + `revoked_at`/`revoked_by`/reason + `[REVOKED]` PDF watermark on Appointment Letters & Certificates.
5. **Fix `ActionMailService::resendLog()`** & wrap PDF generation inside `try/catch` in `sendDonationReceiptEmail()`.
6. **Admin Dashboard upgrade** — Render `active_members`, `pledged_donations` (aligned with `payment_pending`), `upcoming_events`, `recentActivities`; add today's donations, this month's donations, pending renewals, open grievances, expiring members, certificates count, failed emails count; fix `failed` email badge color; add empty states.
7. **Strict CMS validation & orphan file cleanup** — Validate `social_links`, `map_location` (`url:http,https`), `branding_media`, `pages_copy`, `legal_policies`, image `mimes:jpg,jpeg,png,webp`; delete superseded files safely inside `Storage::disk('public')`.

## Stage 3 — P2 Financial Reports, Events, Notices & Search/UX
1. **Financial Reports & Exports (`/admin/reports`)** — Daily, monthly, annual/FY (Apr–Mar), donor-wise (Form 10BD-ready with PAN), category/cause-wise, payment mode (cash/online/cheque), collector-wise, and member reports; date range filters; CSV export (with formula-injection protection) and DomPDF printable PDF export.
2. **Notice module completion** — Enforce `expires_at` on Dashboard & Home; add `audience` selector + filtering; add draft/scheduled publish & `withCount('reads')`; add PDF/image attachment upload & display; add Member Mark All Read / Mark Unread; queue broadcast emails.
3. **Events module completion** — Filter upcoming events by `event_date >= today`; add `event_registrations` table, public `/events/{slug}` detail + RSVP registration form, admin attendance tracking, edit form, confirmation email, and event reminder command.
4. **Public Receipt Verification search page** (`/receipt-verification`) + print-friendly HTML receipt view + link from `/donors`.
5. **Search, filter & pagination** on Admin Donations, Members, Applications, Renewals, Email Logs, Notices, Appointments, Certificates, and Inquiries (plus Inquiry status/notes).
6. **Duplicate UTR check** on manual pledges & `SiteSetting::allGrouped()` caching with invalidation.
7. **Custom branded error pages** (`resources/views/errors/{404,500}.blade.php`) & `trust:backup` Artisan command + scheduled reminder stubs in `routes/console.php`.

## Stage 4 — P3 Verification, Documentation & Polish
1. Write comprehensive feature tests covering all 16 required workflows (registration, approval, login, password reset, profile update, ID card, online/cash donation, receipt generation/download/cancel/verify, notice create/publish/audience/expiry, event create/RSVP, appointment letter, member search, financial reports/CSV/PDF, unauthorized access/IDOR/rate limiting, audit logs).
2. Run `vendor/bin/pint`, `npx tsc --noEmit`, `php artisan test`, and `npm run build`.
3. Update `TESTING_REPORT.md` and `PRODUCTION_CHECKLIST.md` with exact verified results.
