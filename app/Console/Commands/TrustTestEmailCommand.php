<?php

namespace App\Console\Commands;

use App\Mail\TrustActionMail;
use App\Models\EmailLog;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use Throwable;

class TrustTestEmailCommand extends Command
{
    protected $signature = 'trust:test-email {to : Recipient email address}';

    protected $description = 'Send a test email through the configured default mailer (Resend)';

    public function handle(): int
    {
        $to = trim((string) $this->argument('to'));
        $mailer = (string) config('mail.default');
        $from = (string) config('mail.from.address');

        $mail = new TrustActionMail(
            actionName: 'resend_integration_test',
            mailSubject: 'Hello World — Hanuman Dham Trust (Resend Test)',
            heading: 'Resend Email Integration Verified',
            greeting: 'Jai Shri Ram,',
            lines: [
                'Congrats on sending your first email through Resend from the Shri Rameshwar Hanuman Dham Mandir Trust Laravel application!',
                'All transactional emails (donation receipts, membership approvals, ID cards, certificates, appointment letters, notices, grievances, event RSVPs, and password resets) now send through this mailer.',
            ],
            details: [
                'Mailer Driver' => strtoupper($mailer),
                'From Address' => $from,
                'Environment' => (string) config('app.env'),
            ],
            ctaLabel: 'Open Website',
            ctaUrl: (string) config('app.url'),
        );

        try {
            Mail::to($to)->send($mail);

            EmailLog::create([
                'action_name' => 'resend_integration_test',
                'mailable_class' => TrustActionMail::class,
                'recipient_email' => $to,
                'recipient_name' => null,
                'subject' => $mail->mailSubject,
                'status' => 'sent',
                'error_message' => null,
                'sent_at' => now(),
            ]);

            $this->info("Test email sent to {$to} via '{$mailer}' (from: {$from}).");

            return self::SUCCESS;
        } catch (Throwable $e) {
            EmailLog::create([
                'action_name' => 'resend_integration_test',
                'mailable_class' => TrustActionMail::class,
                'recipient_email' => $to,
                'recipient_name' => null,
                'subject' => $mail->mailSubject,
                'status' => 'failed',
                'error_message' => $e->getMessage(),
                'sent_at' => null,
            ]);

            $this->error("Failed to send test email: {$e->getMessage()}");

            return self::FAILURE;
        }
    }
}
