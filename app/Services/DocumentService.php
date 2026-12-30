<?php

namespace App\Services;

use App\Models\AppointmentLetter;
use App\Models\Certificate;
use App\Models\Donation;
use App\Models\Expense;
use App\Models\MemberProfile;
use App\Models\SiteSetting;
use App\Support\TrustCatalog;
use Barryvdh\DomPDF\Facade\Pdf;
use Barryvdh\DomPDF\PDF as DomPdfInstance;
use chillerlan\QRCode\Output\QRGdImagePNG;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;

class DocumentService
{
    public function makeQrDataUri(string $url): string
    {
        $options = new QROptions([
            'outputInterface' => QRGdImagePNG::class,
            'scale' => 4,
            'imageBase64' => true,
        ]);

        return (new QRCode($options))->render($url);
    }

    public function resolveLocalImageDataUri(?string $path, string $fallback = '/images/trust-logo.jpg'): string
    {
        $candidate = str_replace("\0", '', (string) ($path ?: $fallback));
        $storageBase = realpath(storage_path('app/public'));
        $publicBase = realpath(public_path());

        $filePath = null;
        if (str_starts_with($candidate, '/storage/') && $storageBase) {
            $rel = ltrim(substr($candidate, strlen('/storage/')), '/');
            $resolved = realpath($storageBase.DIRECTORY_SEPARATOR.$rel);
            if ($resolved && is_file($resolved) && str_starts_with($resolved, $storageBase.DIRECTORY_SEPARATOR)) {
                $filePath = $resolved;
            }
        } elseif (str_starts_with($candidate, '/') && $publicBase) {
            $resolved = realpath($publicBase.DIRECTORY_SEPARATOR.ltrim($candidate, '/'));
            if ($resolved && is_file($resolved) && str_starts_with($resolved, $publicBase.DIRECTORY_SEPARATOR)) {
                $filePath = $resolved;
            }
        } elseif ($storageBase) {
            $resolved = realpath($storageBase.DIRECTORY_SEPARATOR.ltrim($candidate, '/'));
            if ($resolved && is_file($resolved) && str_starts_with($resolved, $storageBase.DIRECTORY_SEPARATOR)) {
                $filePath = $resolved;
            }
        }

        if (! $filePath && $publicBase) {
            $fallbackResolved = realpath($publicBase.DIRECTORY_SEPARATOR.ltrim($fallback, '/'));
            $filePath = ($fallbackResolved && is_file($fallbackResolved) && str_starts_with($fallbackResolved, $publicBase.DIRECTORY_SEPARATOR))
                ? $fallbackResolved
                : null;
        }

        if (! $filePath) {
            return '';
        }

        $mime = mime_content_type($filePath) ?: 'image/jpeg';
        $data = base64_encode((string) file_get_contents($filePath));

        return "data:{$mime};base64,{$data}";
    }

    /**
     * @return array{trustName: string, trustAddress: string, trustEmail: string, pan: string, reg332Urn: string, reg354Urn: string, reg354Din: string, validityPeriod: string}
     */
    private function trustMeta(): array
    {
        $identity = SiteSetting::getJson('trust_identity');
        $legal = SiteSetting::getJson('transparency_legal');
        $regs = $legal['registrations'] ?? [];

        return [
            'trustName' => (string) ($identity['name'] ?? TrustCatalog::TRUST_NAME),
            'trustAddress' => (string) ($identity['address_full'] ?? TrustCatalog::ADDRESS_FULL),
            'trustEmail' => (string) ($identity['email'] ?? 'seva@hanumandhamtrust.org'),
            'pan' => (string) ($legal['pan'] ?? 'ABOTS1600B'),
            'reg332Urn' => (string) ($regs[0]['urn'] ?? 'ABOTS1600BE20261'),
            'reg354Urn' => (string) ($regs[1]['urn'] ?? 'ABOTS1600BF20261'),
            'reg354Din' => (string) ($regs[1]['din'] ?? 'ABOTS1600BF2026102'),
            'validityPeriod' => (string) ($legal['validity_period'] ?? 'TY 2026-27 to TY 2028-29'),
        ];
    }

    public function idCardPdf(MemberProfile $profile): DomPdfInstance
    {
        $profile->loadMissing('user');
        $verifyUrl = route('verify.member', ['membershipNumber' => $profile->membership_number]);
        $meta = $this->trustMeta();

        return Pdf::loadView('documents.id-card', [
            'profile' => $profile,
            'user' => $profile->user,
            'logoDataUri' => $this->resolveLocalImageDataUri('/images/trust-logo.jpg'),
            'photoDataUri' => $this->resolveLocalImageDataUri($profile->photo_path, '/images/trust-logo.jpg'),
            'qrDataUri' => $this->makeQrDataUri($verifyUrl),
            'verifyUrl' => $verifyUrl,
            'trustName' => $meta['trustName'],
            'trustAddress' => $meta['trustAddress'],
            'trustMeta' => $meta,
        ])->setPaper('a4', 'portrait');
    }

    public function appointmentLetterPdf(AppointmentLetter $letter): DomPdfInstance
    {
        $letter->loadMissing(['user.memberProfile', 'issuer']);
        $meta = $this->trustMeta();

        return Pdf::loadView('documents.appointment-letter', [
            'letter' => $letter,
            'user' => $letter->user,
            'profile' => $letter->user?->memberProfile,
            'logoDataUri' => $this->resolveLocalImageDataUri('/images/trust-logo.jpg'),
            'trustName' => $meta['trustName'],
            'trustAddress' => $meta['trustAddress'],
            'trustMeta' => $meta,
        ])->setPaper('a4', 'portrait');
    }

    public function donationReceiptPdf(Donation $donation): DomPdfInstance
    {
        $donation->loadMissing('issuer');
        $verifyUrl = route('verify.receipt', ['receiptNumber' => $donation->receipt_number]);
        $meta = $this->trustMeta();

        return Pdf::loadView('documents.donation-receipt', [
            'donation' => $donation,
            'amountInWords' => $this->amountInIndianWords($donation->amount),
            'logoDataUri' => $this->resolveLocalImageDataUri('/images/trust-logo.jpg'),
            'qrDataUri' => $this->makeQrDataUri($verifyUrl),
            'verifyUrl' => $verifyUrl,
            'trustName' => $meta['trustName'],
            'trustAddress' => $meta['trustAddress'],
            'trustMeta' => $meta,
        ])->setPaper('a4', 'portrait');
    }

    public function certificatePdf(Certificate $certificate): DomPdfInstance
    {
        $verifyUrl = route('verify.certificate', ['certificateNumber' => $certificate->certificate_number]);
        $meta = $this->trustMeta();

        return Pdf::loadView('documents.certificate', [
            'certificate' => $certificate,
            'logoDataUri' => $this->resolveLocalImageDataUri('/images/trust-logo.jpg'),
            'qrDataUri' => $this->makeQrDataUri($verifyUrl),
            'verifyUrl' => $verifyUrl,
            'trustName' => $meta['trustName'],
            'trustAddress' => $meta['trustAddress'],
            'trustMeta' => $meta,
        ])->setPaper('a4', 'landscape');
    }

    public function expenseVoucherPdf(Expense $expense): DomPdfInstance
    {
        $expense->loadMissing(['program', 'recorder', 'approver', 'canceller']);
        $meta = $this->trustMeta();

        return Pdf::loadView('documents.expense-voucher', [
            'expense' => $expense,
            'amountInWords' => $this->amountInIndianWords($expense->amount),
            'logoDataUri' => $this->resolveLocalImageDataUri('/images/trust-logo.jpg'),
            'trustName' => $meta['trustName'],
            'trustAddress' => $meta['trustAddress'],
            'trustMeta' => $meta,
        ])->setPaper('a4', 'portrait');
    }

    public function amountInIndianWords(int $number): string
    {
        if ($number <= 0) {
            return 'Zero Rupees Only';
        }

        $ones = [
            '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
            'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
            'Seventeen', 'Eighteen', 'Nineteen',
        ];
        $tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

        $convertTwoDigits = function (int $n) use ($ones, $tens): string {
            if ($n < 20) {
                return $ones[$n];
            }

            return trim($tens[(int) ($n / 10)].' '.$ones[$n % 10]);
        };

        $convertThreeDigits = function (int $n) use ($ones, $convertTwoDigits): string {
            $str = '';
            if ($n >= 100) {
                $str .= $ones[(int) ($n / 100)].' Hundred ';
                $n %= 100;
            }
            if ($n > 0) {
                $str .= $convertTwoDigits($n);
            }

            return trim($str);
        };

        $parts = [];
        if ($number >= 10000000) {
            $parts[] = $convertThreeDigits((int) ($number / 10000000)).' Crore';
            $number %= 10000000;
        }
        if ($number >= 100000) {
            $parts[] = $convertTwoDigits((int) ($number / 100000)).' Lakh';
            $number %= 100000;
        }
        if ($number >= 1000) {
            $parts[] = $convertTwoDigits((int) ($number / 1000)).' Thousand';
            $number %= 1000;
        }
        if ($number > 0) {
            $parts[] = $convertThreeDigits($number);
        }

        return trim(implode(' ', $parts)).' Rupees Only';
    }
}
