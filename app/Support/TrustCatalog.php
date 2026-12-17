<?php

namespace App\Support;

class TrustCatalog
{
    public const TRUST_NAME = 'Shri Rameshwar Hanuman Dham Mandir Trust';

    public const SHORT_NAME = 'Hanuman Dham Trust';

    public const HINDI_NAME = 'श्री रामेश्वर हनुमान धाम मंदिर ट्रस्ट';

    public const DESCRIPTION = 'A registered Public Religious and Charitable Trust in Madhinath, Bareilly dedicated to daily Mandir Nityaseva, community Annadan, Gau Seva, Vedic education, and compassionate public welfare.';

    public const ADDRESS_FULL = '181, Madhinath, Bareilly, Uttar Pradesh, India - 243001';

    /**
     * Canonical program metadata mirrored for server-side SEO, routing validation, and sitemaps.
     *
     * @return array<string, array{title: string, description: string, image: string}>
     */
    public static function programs(): array
    {
        return [
            'nitya-pooja-hanuman-chalisa' => [
                'title' => 'Nitya Pooja & Sundarkand Path',
                'description' => 'Daily Mangala Aarti, Hanuman Chalisa recitation, and Tuesday/Saturday collective Sundarkand Path at the Dham.',
                'image' => '/images/program-nitya-pooja.jpg',
            ],
            'annadan-bhandara-seva' => [
                'title' => 'Annadan & Mangalwar Bhandara Seva',
                'description' => 'Nutritious sanctified meals and prasad served with dignity to devotees, elders, daily-wage workers, and families in need.',
                'image' => '/images/program-annadan.svg',
            ],
            'gau-seva-sanctuary-support' => [
                'title' => 'Gau Seva & Fodder Support',
                'description' => 'Providing nutritious green fodder, clean water, and veterinary care support for sheltered and stray cows in Bareilly.',
                'image' => '/images/program-gau-seva.jpg',
            ],
            'vedic-sanskar-shiksha-sahayata' => [
                'title' => 'Bal Sanskar & Shiksha Sahayata',
                'description' => 'School notebooks, bags, scholarship support, and moral/cultural value classes for children from underserved households.',
                'image' => '/images/program-shiksha.jpg',
            ],
            'swasthya-shivir-vastra-daan' => [
                'title' => 'Swasthya Shivir & Winter Vastra Daan',
                'description' => 'Periodic free health check-up camps, essential medicine aid, and winter blanket distribution for vulnerable citizens.',
                'image' => '/images/program-swasthya-vastra.jpg',
            ],
            'hanuman-jayanti-utsav-seva' => [
                'title' => 'Hanuman Jayanti & Sacred Mahotsav',
                'description' => 'Grand floral decoration, Akhand Ramcharitmanas Path, bhajan sandhya, and community prasad during major festivals.',
                'image' => '/images/program-mahotsav.jpg',
            ],
        ];
    }

    /**
     * Schema.org NGO structured data rendered server-side in Blade.
     *
     * @return array<string, mixed>
     */
    public static function jsonLd(string $baseUrl): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'NGO',
            'name' => self::TRUST_NAME,
            'alternateName' => self::HINDI_NAME,
            'description' => self::DESCRIPTION,
            'url' => rtrim($baseUrl, '/'),
            'address' => [
                '@type' => 'PostalAddress',
                'streetAddress' => '181, Madhinath',
                'addressLocality' => 'Bareilly',
                'addressRegion' => 'Uttar Pradesh',
                'postalCode' => '243001',
                'addressCountry' => 'IN',
            ],
            'areaServed' => [
                '@type' => 'City',
                'name' => 'Bareilly',
            ],
            'knowsAbout' => [
                'Public Religious Seva',
                'Charitable Welfare',
                'Annadan',
                'Gau Seva',
                'Education Support',
            ],
        ];
    }
}
