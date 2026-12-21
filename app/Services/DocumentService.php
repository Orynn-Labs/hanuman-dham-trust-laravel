<?php

namespace App\Services;

use App\Models\AppointmentLetter;
use App\Models\Certificate;
use App\Models\Donation;
use App\Models\MemberProfile;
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
        $candidate = $path ?: $fallback;

        $filePath = null;
        if (str_starts_with($candidate, '/storage/')) {
            $rel = substr($candidate, strlen('/storage/'));
            $storageCandidate = storage_path('app/public/'.$rel);
            if (is_file($storageCandidate)) {
                $filePath = $storageCandidate;
            }
        } elseif (str_starts_with($candidate, '/')) {
            $publicCandidate = public_path(ltrim($candidate, '/'));
            if (is_file($publicCandidate)) {
                $filePath = $publicCandidate;
            }
        } elseif (is_file(storage_path('app/public/'.$candidate))) {
            $filePath = storage_path('app/public/'.$candidate);
        }

        if (! $filePath) {
            $fallbackPath = public_path(ltrim($fallback, '/'));
            $filePath = is_file($fallbackPath) ? $fallbackPath : null;
        }

        if (! $filePath) {
            return '';
        }

        $mime = mime_content_type($filePath) ?: 'image/jpeg';
        $data = base64_encode((string) file_get_contents($filePath));

        return "data:{$mime};base64,{$data}";
    }

    public function idCardPdf(MemberProfile $profile): DomPdfInstance
    {
        $profile->loadMissing('user');
        $verifyUrl = route('verify.member', ['membershipNumber' => $profile->membership_number]);

        return Pdf::loadView('documents.id-card', [
            'profile' => $profile,
            'user' => $profile->user,
            'logoDataUri' => $this->resolveLocalImageDataUri('/images/trust-logo.jpg'),
            'photoDataUri' => $this->resolveLocalImageDataUri($profile->photo_path, '/images/trust-logo.jpg'),
            'qrDataUri' => $this->makeQrDataUri($verifyUrl),
            'verifyUrl' => $verifyUrl,
            'trustName' => TrustCatalog::TRUST_NAME,
            'trustAddress' => TrustCatalog::ADDRESS_FULL,
        ])->setPaper('a4', 'portrait');
    }

    public function appointmentLetterPdf(AppointmentLetter $letter): DomPdfInstance
    {
        $letter->loadMissing(['user.memberProfile', 'issuer']);

        return Pdf::loadView('documents.appointment-letter', [
            'letter' => $letter,
            'user' => $letter->user,
            'profile' => $letter->user?->memberProfile,
            'logoDataUri' => $this->resolveLocalImageDataUri('/images/trust-logo.jpg'),
            'trustName' => TrustCatalog::TRUST_NAME,
            'trustAddress' => TrustCatalog::ADDRESS_FULL,
        ])->setPaper('a4', 'portrait');
    }

    public function donationReceiptPdf(Donation $donation): DomPdfInstance
    {
        $verifyUrl = route('verify.receipt', ['receiptNumber' => $donation->receipt_number]);

        return Pdf::loadView('documents.donation-receipt', [
            'donation' => $donation,
            'amountInWords' => $this->amountInIndianWords($donation->amount),
            'logoDataUri' => $this->resolveLocalImageDataUri('/images/trust-logo.jpg'),
            'qrDataUri' => $this->makeQrDataUri($verifyUrl),
            'verifyUrl' => $verifyUrl,
            'trustName' => TrustCatalog::TRUST_NAME,
            'trustAddress' => TrustCatalog::ADDRESS_FULL,
        ])->setPaper('a4', 'portrait');
    }

    public function certificatePdf(Certificate $certificate): DomPdfInstance
    {
        $verifyUrl = route('verify.certificate', ['certificateNumber' => $certificate->certificate_number]);

        return Pdf::loadView('documents.certificate', [
            'certificate' => $certificate,
            'logoDataUri' => $this->resolveLocalImageDataUri('/images/trust-logo.jpg'),
            'qrDataUri' => $this->makeQrDataUri($verifyUrl),
            'verifyUrl' => $verifyUrl,
            'trustName' => TrustCatalog::TRUST_NAME,
            'trustAddress' => TrustCatalog::ADDRESS_FULL,
        ])->setPaper('a4', 'landscape');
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
