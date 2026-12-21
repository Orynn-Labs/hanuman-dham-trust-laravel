# Missing & Partially Implemented Modules

**Date:** 2026-12-21

## P0 — Critical / Broken Functionality
1. **`ActionMailService::sendCertificateIssuedEmail(Certificate $certificate)`** — Called at `CertificateManagementController.php:65` but missing; causes fatal HTTP 500 on every certificate issuance.
2. **Missing database migrations causing fresh-deploy crashes** — 3 migrations executed in `database/database.sqlite` are absent from `database/migrations/` (`programs.{goal_amount,raised_amount}`, `users.{assigned_ward,permissions}`, `member_profiles.{ward,show_in_public_directory}`, `events.created_by`, `activities.created_by`).
3. **Receipt numbering concurrency safety** — `Donation::generateReceiptNumber()` (and `MemberProfile`, `AppointmentLetter`, `Certificate`, `Grievance` generators) lack locking/sequence table and numeric max ordering.
4. **Razorpay verification strictness** — `verifyPayment()` & `finalizeDonationPayment()` skip amount/currency verification when `fetchPayment()` returns `null`, accept non-`captured` statuses, and do not assert `order_id === $locked->gateway_order_id`.
5. **Program campaign persistence** — `CmsManagementController::storeProgram()` & `updateProgram()` ignore `goal_amount`/`raised_amount`; `Program::recordConfirmedDonationForCause()` can double-count.
6. **Monthly donation billing mismatch** — UI offers `Monthly` frequency, but Razorpay creates one-time orders only (should either integrate Razorpay Subscriptions or clearly mark as pledge/one-time until recurring mandates exist).
7. **Broken `ActionMailService::resendLog()`** — Sends generic placeholder message without original body, details table, or PDF attachment.

## P1 — Essential Missing Functionality
1. **Forgot Password & Reset Password** — `password_reset_tokens` table exists, zero routes/controllers/UI pages on Admin or Member login portals.
2. **Rate Limiting (`throttle`)** — Missing on logins, `/contact`, `/donate/pledge`, `/membership`, `/user-renewal`, `/complain`, and `/verify/*` routes.
3. **Donation Cancellation, Void & Refund Workflow** — No admin void/cancel/refund actions, no receipt immutability guard, no correction/reissue linkage, no `refund.*`/`dispute.*` webhook handling.
4. **Financial Reports & Exports (`/admin/reports`)** — Missing daily, monthly, annual/FY (Apr–Mar), donor-wise (Form 10BD), category/cause, collector, cash vs online vs cheque, and member reports; no date-range filtering or CSV/PDF exports.
5. **Admin Audit Logs (`/admin/audit-logs`)** — No `audit_logs` table recording login attempts, member/donation/receipt/CMS/`SiteSetting` changes with actor, IP, user agent, old/new diffs.
6. **Webhook Event Log (`webhook_events`)** — Razorpay webhook payloads not stored for audit/replay/reconciliation.
7. **Expired ID Card Check & Role Collision Guards** — `/verify/member/*` marks expired cards as "active"; `approveApplication()` lacks non-member email guard; appointment/certificate creation lacks `role='member'` validation.
8. **Notice Audience, Expiry & Attachments** — `audience` (`committee`) selector/filtering unimplemented; `expires_at` missing in Admin UI & unfiltered on Dashboard/Home; `attachment_path` upload/display missing.
9. **Admin Dashboard Metrics & Bug Fixes** — Missing today's/monthly donations, pending renewals, open grievances, expiring members, certificates count, failed emails count; dropped `active_members`/`pledged_donations`/`upcoming_events`/`recentActivities`; `failed` email badge hardcoded green.
10. **CMS Security & Orphan File Cleanup** — Unvalidated `social_links`, `map_location`, `branding_media`, `pages_copy`, `legal_policies`; `Storage::disk('public')->delete()` missing on update/delete across CMS modules.
11. **Dynamic Trust/Statutory Metadata** — Hardcoded PAN/URN/DIN/email/address in PDFs, email template, `DonateInteractive`, and `trust.ts` instead of `SiteSetting`.
12. **Membership Rejection Email** — `rejectApplication()` sends no notification email.
13. **Current Password Requirement** — `MemberPortalController::updateProfile()` allows password change without confirming current password.

## P2 — Important Missing Functionality
1. **Events Registration, Attendance & Reminders** — No `event_registrations` table, RSVP/capacity, attendance check-in, event detail route `/events/{slug}`, edit form, `event_date >= today` auto-archiving, or reminder emails.
2. **Search, Filtering & Pagination** — Missing across `Admin/Members`, `Admin/MembershipApplications`, `Admin/Renewals`, `Admin/Donations`, `Admin/AppointmentLetters`, `Admin/Certificates`, `Admin/Notices`, `Admin/EmailLogs`, `Admin/Grievances`, `Admin/Inquiries`, `Donors/Index`, and Member Portal lists.
3. **Member Edit, Detail/History & Status Workflow** — No edit profile/tier/designation/ward by Admin, no unified member history view, no confirmation/reason/email on status change.
4. **Admin Modals for Approvals/Rejections/Revocations** — Hardcoded remarks in Applications & Renewals; unconfirmed 1-click revoke on Appointment Letters & Certificates; missing `revoked_at`/`revoked_by`/reason and `[REVOKED]` watermark on Appointment Letter PDF.
5. **Admin Notice Read Receipts & Draft/Scheduled Publish** — No `withCount('reads')`, no draft/unpublish toggle, no Member "Mark All Read" / "Mark Unread".
6. **Public Receipt Verification Search Page** (`/receipt-verification`) + case-insensitive matching across all verify endpoints + privacy masking.
7. **Edit CRUD for CMS Modules** — Events, Activities, Gallery, Videos, Team, Testimonials lack edit/update endpoints & UI.
8. **Duplicate Manual Pledge Prevention** — No UTR/transaction reference duplicate warning/check.
9. **Inquiry Status & Grievance Internal Notes** — No status/notes/archive for Inquiries; no private admin notes separate from public `resolution_remarks` for Grievances.
10. **Queued Email Broadcasts & Scheduled Reminders** — `TrustActionMail` not queued; `routes/console.php` lacks membership expiry reminders, event reminders, and backup schedule.
11. **Database Backup Command** — No automated SQLite/storage backup command or schedule.
12. **Custom Error Pages** — `resources/views/errors/{404,500}.blade.php` missing.
13. **TypeScript Errors** — 6 errors in 4 files (`CertificateItem` export, `CampaignProgressBar` nullability).

## P3 — Enhancements
1. Configurable ID Card / Appointment Letter / Certificate templates (brand colors, uploaded signatory signature image & stamp, custom footer copy).
2. Email Verification (`MustVerifyEmail`) and forced password change (`must_change_password`) for admin-created/approved accounts.
3. ID proof file upload on Membership Application form.
4. Public QR verification for Appointment Letters.
5. Devanagari font bundled in DomPDF for Hindi PDF receipts/certificates.
6. Editable email templates & retry counters in Admin Communication Studio.
7. `SiteSetting::allGrouped()` caching with invalidation on `setJson()`.
8. Print-friendly HTML receipt view.
9. Razorpay `fee`/`tax` numeric settlement columns.
10. Anonymous donation explicit toggle & configurable preset amounts in `SiteSetting`.
