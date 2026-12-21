# Production Deployment Checklist — Shri Rameshwar Hanuman Dham Mandir Trust

**Staging Environment:** `https://tropical-mintcream-kingfisher-90.hostingersite.com/` *(Treat as staging until custom production domain & SSL are verified.)*

## 1. Environment & Secrets (`.env`)
- [ ] `APP_ENV=production`
- [ ] `APP_DEBUG=false`
- [ ] `APP_URL=https://your-production-domain.com` (no duplicate `APP_URL` lines!)
- [ ] Strong `APP_KEY` generated (`php artisan key:generate`)
- [ ] `LOG_CHANNEL=daily`, `LOG_DAILY_DAYS=14`, `LOG_LEVEL=warning`
- [ ] `SESSION_DRIVER=database`, `SESSION_SECURE_COOKIE=true`, `SESSION_ENCRYPT=true`
- [ ] `QUEUE_CONNECTION=database` (configure cron worker below)
- [ ] Real SMTP credentials configured (`MAIL_MAILER=smtp`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`)
- [ ] **Razorpay Live Keys** (24-char Key Secret!): `RAZORPAY_KEY_ID=rzp_live_...`, `RAZORPAY_KEY_SECRET=...`, `RAZORPAY_WEBHOOK_SECRET=...`, `RAZORPAY_CURRENCY=INR`
- [ ] Regenerate any Razorpay secret that ever appeared in `.env.example` or git history.

## 2. Hosting, Domain & SSL
- [ ] Point custom production domain DNS to hosting server & enable SSL (HTTPS forced).
- [ ] Set web server **DocumentRoot** directly to `<project>/public` (preferred over root `.htaccess`).
- [ ] Verify dotfiles (`.env`, `.git`), `database/`, `storage/logs/`, `vendor/` return `403`/`404` over HTTP.
- [ ] Confirm PHP 8.3+ / 8.4 with extensions: `gd`, `mbstring`, `openssl`, `pdo_sqlite`/`pdo_mysql`, `xml`, `fileinfo`, `curl`, `zip`.
- [ ] Confirm `public/storage` symlink exists (`php artisan storage:link`).

## 3. Database & Backups
- [ ] Take a fresh database backup before running migrations.
- [ ] Consider migrating from SQLite to managed MySQL/MariaDB if concurrent traffic/writes grow.
- [ ] Run `php artisan migrate --force`.
- [ ] Confirm NO demo credentials (`Admin@12345`, `Member@12345`) exist in production DB.
- [ ] Add daily cron for automated backups: `0 2 * * * php /path/to/artisan trust:backup` and sync off-site.

## 4. Build, Caching & Background Jobs
- [ ] Merge feature branch into `main` before deploying.
- [ ] Install PHP deps: `composer install --no-dev --optimize-autoloader`.
- [ ] Build assets: `npm ci && npm run build` (or deploy freshly built `public/build/`).
- [ ] Clear & warm caches: `php artisan optimize:clear && php artisan config:cache && php artisan route:cache && php artisan view:cache`.
- [ ] Add queue worker cron (shared hosting friendly): `* * * * * php /path/to/artisan queue:work --stop-when-empty --max-time=50`.
- [ ] Add Laravel scheduler cron: `* * * * * php /path/to/artisan schedule:run >> /dev/null 2>&1`.

## 5. Third-Party Webhooks & Branding
- [ ] Register Razorpay Live Webhook: `https://your-production-domain.com/webhooks/razorpay`
- [ ] Webhook events enabled: `payment.captured`, `order.paid`, `payment.failed`, `refund.created`, `refund.processed`.
- [ ] Upload **Official Trust UPI QR Code** in **Admin → Content Settings → Donation & Email Settings**.
- [ ] Replace placeholder bank account number (`XXXX XXXX XXXX`), IFSC (`SBIN000XXXX`), phone (`+91 98XXX XXXXX`), and UPI ID (`hanumandhamtrust@upi`).
- [ ] Verify favicon, OG image, `/robots.txt` (includes `Sitemap:`), and `/sitemap.xml`.

## 6. Post-Deploy Smoke Test
- [ ] Public pages render (`200`): `/`, `/about`, `/programs`, `/donate`, `/events`, `/donors`, `/contact`, `/transparency`, `/receipt-verification`.
- [ ] Non-existent URL returns branded `404` page.
- [ ] `POST /webhooks/razorpay` without signature returns `400` (NOT `404` or `419`!).
- [ ] Complete 1 real small (e.g., ₹101) Razorpay payment → confirm receipt PDF emailed, QR verifies, Admin Dashboard & Reports reflect ₹101.
- [ ] Verify admin login, member login, password reset email, certificate issuance PDF, and audit log entry.
- [ ] Verify `storage/logs/laravel.log` shows no errors.
