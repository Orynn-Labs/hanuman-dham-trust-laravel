<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    protected $fillable = [
        'key',
        'value',
    ];

    /**
     * @return array<string, mixed>
     */
    public static function defaults(): array
    {
        return [
            'about_ngo' => [
                'headline' => 'Rooted in Bhakti, Dedicated to Public Welfare',
                'intro' => 'Shri Rameshwar Hanuman Dham Mandir Trust is a registered Public Religious and Charitable Trust situated at 181, Madhinath, Bareilly (U.P.). Founded with the twin spirit of unbroken Mandir Nityaseva and inclusive public welfare, the Trust serves devotees, elders, students, and marginalized families across Bareilly.',
                'mission' => 'To preserve Sanatan spiritual heritage through daily Pooja, Sundarkand Path, and sacred festivals while uplifting society through community Annadan, Gau Seva, education aid, and compassionate medical relief.',
                'vision' => 'A self-reliant, compassionate Bareilly community where devotion translates into everyday dignity, nourishment, education, and care for every living being.',
                'established_year' => '2026',
            ],
            'president_message' => [
                'name' => 'Shri Mahant / President Ji',
                'title' => 'President, Shri Rameshwar Hanuman Dham Mandir Trust',
                'headline' => 'When Devotion Becomes Seva, Every Offering Transforms Lives',
                'message' => "Jai Shri Ram. At Shri Rameshwar Hanuman Dham Mandir Trust in Madhinath, Bareilly, our guiding belief is that true worship of Lord Shri Hanuman is incomplete without service to humanity. Whether through a warm Bhandara meal on Tuesday, green fodder for sheltered cows, or notebooks for a child's schooling, every contribution from our devotees and members is stewarded with full transparency and accountability under Sections 332(8) and 354(4).",
                'photo_path' => '/images/trust-logo.jpg',
            ],
            'objectives' => [
                [
                    'title' => 'Daily Mandir Nityaseva & Spiritual Heritage',
                    'description' => 'Conduct daily Mangala & Sandhya Aarti, Hanuman Chalisa, Tuesday/Saturday Sundarkand Path, and sacred Mahotsavs open to all devotees.',
                ],
                [
                    'title' => 'Hunger Relief via Community Annadan',
                    'description' => 'Serve nutritious sattvic meals and prasad through regular Mangalwar Bhandara and festival Annadan drives for devotees and daily-wage families.',
                ],
                [
                    'title' => 'Gau Seva & Animal Compassion',
                    'description' => 'Ensure fresh fodder, clean water, shelter support, and timely veterinary care for cows and needy animals in Bareilly.',
                ],
                [
                    'title' => 'Vedic Sanskar & Education Support',
                    'description' => 'Provide school kits, textbooks, scholarships, and moral/cultural classes for children from underserved households.',
                ],
                [
                    'title' => 'Healthcare & Winter Relief Drives',
                    'description' => 'Organize periodic free medical check-up camps, essential medicine distribution, and winter blanket/vastra daan drives.',
                ],
                [
                    'title' => 'Transparent & Inclusive Stewardship',
                    'description' => 'Serve all sections of society without discrimination while maintaining audited books of accounts and statutory compliance.',
                ],
            ],
            'social_links' => [
                'facebook' => 'https://www.facebook.com/',
                'instagram' => 'https://www.instagram.com/',
                'youtube' => 'https://www.youtube.com/',
                'whatsapp' => 'https://wa.me/919800000000',
                'x' => '',
            ],
            'map_location' => [
                'label' => 'Shri Rameshwar Hanuman Dham Mandir, 181 Madhinath, Bareilly',
                'landmark' => 'Near Madhinath Road, Bareilly, Uttar Pradesh 243001',
                'embed_url' => 'https://maps.google.com/maps?q=181%20Madhinath%2C%20Bareilly%2C%20Uttar%20Pradesh%20243001%2C%20India&t=&z=15&ie=UTF8&iwloc=&output=embed',
                'directions_url' => 'https://www.google.com/maps/search/?api=1&query=181+Madhinath+Bareilly+Uttar+Pradesh+243001+India',
            ],
            'donation_settings' => [
                'upi_id' => 'hanumandhamtrust@upi',
                'account_name' => 'Shri Rameshwar Hanuman Dham Mandir Trust',
                'bank_name' => 'State Bank of India (Bareilly Branch)',
                'account_number' => 'XXXX XXXX XXXX',
                'ifsc_code' => 'SBIN000XXXX',
                'admin_notification_email' => 'seva@hanumandhamtrust.org',
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function getJson(string $key, ?array $fallback = null): array
    {
        $defaults = self::defaults();
        $default = $fallback ?? ($defaults[$key] ?? []);
        $record = static::where('key', $key)->first();
        if (! $record || ! $record->value) {
            return $default;
        }

        $decoded = json_decode($record->value, true);

        return is_array($decoded) ? $decoded : $default;
    }

    /**
     * @param  array<string, mixed>|list<mixed>  $value
     */
    public static function setJson(string $key, array $value): void
    {
        static::updateOrCreate(
            ['key' => $key],
            ['value' => json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]
        );
    }

    /**
     * @return array<string, mixed>
     */
    public static function allGrouped(): array
    {
        $defaults = self::defaults();
        $rows = static::all()->keyBy('key');
        $result = [];

        foreach ($defaults as $key => $default) {
            if ($rows->has($key) && $rows[$key]->value) {
                $decoded = json_decode($rows[$key]->value, true);
                $result[$key] = is_array($decoded) ? $decoded : $default;
            } else {
                $result[$key] = $default;
            }
        }

        return $result;
    }
}
