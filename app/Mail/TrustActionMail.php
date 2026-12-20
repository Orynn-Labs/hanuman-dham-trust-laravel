<?php

namespace App\Mail;

use App\Support\TrustCatalog;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class TrustActionMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * @param  list<string>  $lines
     * @param  array<string, string>  $details
     */
    public function __construct(
        public string $actionName,
        public string $mailSubject,
        public string $heading,
        public string $greeting = '',
        public array $lines = [],
        public array $details = [],
        public ?string $ctaLabel = null,
        public ?string $ctaUrl = null,
        public ?string $pdfBinary = null,
        public ?string $pdfFilename = null,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->mailSubject,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.trust-action',
            with: [
                'trustName' => TrustCatalog::TRUST_NAME,
                'mailSubject' => $this->mailSubject,
                'heading' => $this->heading,
                'greeting' => $this->greeting,
                'lines' => $this->lines,
                'details' => $this->details,
                'ctaLabel' => $this->ctaLabel,
                'ctaUrl' => $this->ctaUrl,
            ],
        );
    }

    /**
     * @return array<int, Attachment>
     */
    public function attachments(): array
    {
        if (! $this->pdfBinary || ! $this->pdfFilename) {
            return [];
        }

        return [
            Attachment::fromData(fn () => $this->pdfBinary, $this->pdfFilename)
                ->withMime('application/pdf'),
        ];
    }
}
