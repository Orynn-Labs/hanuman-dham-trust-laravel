# Project Audit — Shri Rameshwar Hanuman Dham Mandir Trust

**Audit Date:** 2026-12-21  
**Application:** Laravel 13.17 (`PHP 8.4`) + Inertia.js v3 + React 19 + TypeScript 7 + Tailwind CSS v4 + Vite 8 + DomPDF 3.1 + `chillerlan/php-qrcode` 6.0  
**Database:** SQLite (`database/database.sqlite` locally; migrations drift noted below)  
**Staging URL:** `https://tropical-mintcream-kingfisher-90.hostingersite.com/`  

---

## Architecture Overview

- **Backend:** Monolithic Laravel 13 application (`app/Http/Controllers/{,Admin,Auth,Member}`, `app/Models`, `app/Services/{ActionMailService,DocumentService,RazorpayService}.php`, `app/Mail/TrustActionMail.php`, `app/Http/Middleware/{EnsureRole,HandleInertiaRequests,SetLocale}.php`).
- **Frontend:** Inertia React 19 SPA pages (`resources/js/Pages/**`), shared layouts (`AppLayout`, `PortalLayout`), reusable components (`BaseForm`, `FormField`, `Toast`, `FlashToaster`, `PdfViewerModal`, `IconActionButton`, `DonateInteractive`, `CampaignProgressBar`), i18n English/Hindi switcher (`resources/js/i18n/hi.ts`).
- **PDF & QR:** DomPDF Blade views (`resources/views/documents/{id-card,appointment-letter,certificate,donation-receipt}.blade.php`) with embedded PNG QR codes generated via `chillerlan/php-qrcode`.
- **Payments:** Native Laravel `Http` Razorpay REST API integration (`/v1/orders`, `/v1/payments/{id}`, HMAC-SHA256 verification, CSRF-excluded webhook `/webhooks/razorpay`) plus Admin-uploaded official UPI QR and manual bank pledge flow.
- **Email:** Synchronous `TrustActionMail` logged into `email_logs`.
- **Settings:** JSON key-value store in `site_settings` (`SiteSetting::defaults()` / `allGrouped()`).

---

## Module Classification Matrix

| # | Module | Classification | Key Strengths | Key Deficiencies |
|---|---|---|---|---|
| 1 | **Authentication & Authorization** | Needs Security Improvement | Separate `/admin/login` & `/member/login`, role middleware, inactive account blocking, session regeneration | No rate limiting/throttling; no forgot/reset password; no `current_password` check on password change; no email verification; plaintext temp passwords emailed |
| 2 | **Member Management** | Partially Functional | Application form + photo, approve/reject, direct creation, ID card issuance, renewal requests & configurable window | Expired cards verify as active; admin email collision risk on approval; no edit/detail/history; no search/filter/pagination; hardcoded approve/reject remarks; no rejection email; no ID-proof upload |
| 3 | **Member Dashboard & Portal** | Partially Functional | Profile edit, ID card, donations/receipts, notices, appointment letters, certificates, renewal banner | Expired notices leak onto dashboard; missing certificates stat; `valid_from` missing on UI card; old profile photo not deleted; no search/filter/pagination |
| 4 | **Admin Dashboard** | Partially Functional | Real DB counts & recent lists for applications, donations, emails | Drops `active_members`, `pledged_donations`, `upcoming_events`, `recentActivities`; missing today/monthly donations, renewals, grievances, expiring members, certificates, failed email count; `failed` email badge hardcoded green; no empty states |
| 5 | **Donation Management** | Partially Functional | Cash, cheque, Razorpay online order/verify/webhook, manual UPI QR/pledge, privacy toggles | Receipt number race condition; Razorpay skips amount/currency if `fetchPayment()` is null & allows non-captured status; `Monthly` charged only once; no duplicate UTR check; no refund/cancellation workflow; cheque missing from cash+online KPI split |
| 6 | **Receipt Management** | Partially Functional | Auto numbering (`HDT`/`HDT-CASH`), DomPDF PDF with amount in Indian words & QR, member/admin download | Number race condition; no immutability guard/correction/void workflow; hardcoded PAN/URN/DIN in Blade; no cash >₹2,000 statutory warning; no public search form; `/verify/receipt/*` leaks hidden amounts; no print HTML view |
| 7 | **ID Card Management** | Partially Functional | PDF + QR + preview/download + issue/revoke | Hardcoded Blade template & colors; no signature image upload; expired cards verify as active; case-sensitive QR URL lookup; no configurability via `SiteSetting` |
| 8 | **Appointment Letter Management** | Partially Functional | Create, PDF, email with attachment, active/revoked toggle | No `role='member'` validation; no confirmation/reason/email on revoke; no `[REVOKED]` watermark; no public QR verification; hardcoded letterhead/URNs; no search/filter/pagination |
| 9 | **Certificate Management** | **Broken (P0 Fatal)** | Create, PDF, public search & QR verification | **HTTP 500 crash** in `CertificateManagementController::store()` calling nonexistent `ActionMailService::sendCertificateIssuedEmail()`; missing `CertificateItem` TS export; no `role='member'` validation; no edit/delete/search/pagination |
| 10 | **Notice Management** | Partially Functional | Create/edit, pin/unpin, delete, broadcast, member read tracking & unread count | `audience` (`committee`) selector & filtering missing; `expires_at` input missing & leaked on Dashboard/Home; `attachment_path` dead code; no draft/scheduled publish; no admin read counts; synchronous broadcast |
| 11 | **Events Management** | Partially Functional | Public upcoming/past calendar, admin create/status/delete, banner upload | Past events stay "upcoming" (no `event_date >= today` filter); no edit form, detail page, registration/RSVP, attendance tracking, draft flag, or reminders; missing `description`/`is_featured` inputs in UI |
| 12 | **Website Content Management (CMS)** | Needs Security Improvement | Rich Content Studio (`SiteSetting`), Activities, Gallery, Videos, Press Notes, Team, Testimonials, Programs, Legal Policies, UPI QR upload | `storeProgram`/`updateProgram` drop `goal_amount`/`raised_amount`; unvalidated `social_links`/`map_location`/`branding_media`; orphaned files on delete/replace; no Edit CRUD on 6 modules; hardcoded fallbacks; no `SiteSetting` cache |
| 13 | **Communication System** | Partially Functional | `ActionMailService` + `EmailLog` audit table across most actions | Undefined `sendCertificateIssuedEmail()`; `resendLog()` strips PDF/details/body; synchronous mail sending; `donationReceiptPdf` outside `try/catch`; missing rejection/event/refund/expiry emails; no editable templates |
| 14 | **Reports & Financial Management** | Not Implemented | Basic summary cards on `/admin/donations` | No `/admin/reports`, daily/monthly/annual/FY, donor-wise (Form 10BD), category, collector, or member reports; no date filters; no CSV/PDF exports |
| 15 | **Audit Logs** | Not Implemented | `email_logs` tracks outbound emails only | No `audit_logs` table tracking logins, member changes, donations, receipts, cancellations, `SiteSetting` diffs, or CMS actions; no `webhook_events` table |
| 16 | **Grievances & Inquiries** | Needs UX Improvement | Public complaint submission, ticket lookup, admin status updates, contact inquiries | No rate limiting/honeypot; public list exposes remarks/subject; inquiries lack status/notes/archive/filter |
| 17 | **SEO, Errors & Infrastructure** | Needs Security Improvement | Dynamic sitemap, JSON-LD, favicon, Hindi/English i18n | Static `public/robots.txt` shadows dynamic route; no custom 404/500 pages; missing security headers; root `.htaccess` exposes risk if docroot misconfigured; migration drift (3 missing migrations); 6 TS errors; no backups; `single` log channel |

---

## Verified Local Environment Notes
- **Existing tests (prior to audit edits):** `30/30` passing (`661` assertions) via `php artisan test`.
- **TypeScript (`npx tsc --noEmit`):** 6 pre-existing errors across 4 files (`ProgramsExplorer.tsx`, `Programs/Show.tsx`, `Admin/Certificates.tsx`, `Member/Certificates.tsx`).
- **Database drift:** `database/database.sqlite` contains columns (`programs.{goal_amount,raised_amount}`, `users.{assigned_ward,permissions}`, `member_profiles.{ward,show_in_public_directory}`, `events.created_by`, `activities.created_by`) from 3 missing migration files.
- **Git hygiene:** `.env` and `database/database.sqlite` are properly gitignored. `.env.example` had a duplicate `APP_URL` line pointing to staging.
- **Live staging status:** Earlier probe showed `https://tropical-mintcream-kingfisher-90.hostingersite.com/` had not yet deployed the Razorpay branch (`404` on `/webhooks/razorpay` and `/donate/razorpay/order`).
