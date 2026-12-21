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
            'branding_media' => [
                'logo_path' => '/images/trust-logo.jpg',
                'logo_alt' => 'Shri Rameshwar Hanuman Dham Mandir Trust emblem',
                'hero_banner_path' => '/images/hero-mandir-banner.jpg',
                'hero_banner_alt' => 'Sunlit Hanuman Mandir sandstone courtyard decorated with marigold garlands and glowing diyas',
                'about_banner_path' => '/images/about-dham-courtyard.jpg',
                'about_banner_alt' => 'Peaceful sandstone temple veranda with carved arches, hanging brass bells, and sacred Tulsi plant',
                'contact_banner_path' => '/images/contact-dham-veranda.jpg',
                'contact_banner_alt' => 'Mandir sandstone courtyard and bells welcoming visitors in Madhinath, Bareilly',
            ],
            'trust_identity' => [
                'name' => 'Shri Rameshwar Hanuman Dham Mandir Trust',
                'short_name' => 'Hanuman Dham Trust',
                'hindi_name' => 'श्री रामेश्वर हनुमान धाम मंदिर ट्रस्ट',
                'invocation' => '॥ श्री राम जय राम जय जय राम ॥',
                'tagline' => 'Registered Public Religious & Charitable Trust • Madhinath, Bareilly',
                'description' => 'A registered Public Religious and Charitable Trust in Madhinath, Bareilly dedicated to daily Mandir Nityaseva, community Annadan, Gau Seva, Vedic education, and compassionate public welfare.',
                'address_street' => '181, Madhinath',
                'address_locality' => 'Bareilly',
                'address_state' => 'Uttar Pradesh',
                'address_postal_code' => '243001',
                'address_country' => 'India',
                'address_full' => '181, Madhinath, Bareilly, Uttar Pradesh, India - 243001',
                'phone' => '+91 98XXX XXXXX',
                'email' => 'seva@hanumandhamtrust.org',
                'office_hours' => 'Daily: 7:00 AM – 12:30 PM & 4:30 PM – 8:30 PM',
                'darshan_timings' => [
                    ['label' => 'Mangala Aarti & Abhishek', 'time' => '5:30 AM – 6:30 AM'],
                    ['label' => 'Morning Darshan', 'time' => '6:30 AM – 12:00 PM'],
                    ['label' => 'Afternoon Vishram', 'time' => '12:00 PM – 4:00 PM'],
                    ['label' => 'Evening Darshan & Sundarkand', 'time' => '4:00 PM – 7:30 PM'],
                    ['label' => 'Sandhya Maha Aarti & Prasad', 'time' => '7:30 PM – 8:45 PM'],
                ],
                'credibility_badges' => [
                    'Public Religious & Charitable Trust',
                    'Reg. u/s 332(8) • Form No. 106',
                    'Donor Approval u/s 354(4)',
                    '100% Dedicated to Public Objects',
                ],
            ],
            'home_page' => [
                'hero_headline_prefix' => 'Devotion in Action.',
                'hero_headline_highlight' => 'Service to Humanity.',
                'hero_primary_cta' => 'Support a Seva',
                'hero_secondary_cta' => 'Apply for Membership',
                'hero_tertiary_cta' => 'Explore Programs',
                'impact_kicker' => 'Community Impact',
                'impact_heading' => 'Serving Faith & Society Every Day',
                'impact_metrics' => [
                    [
                        'value' => 1500,
                        'suffix' => '+',
                        'label' => 'Weekly Prasad & Annadan Meals',
                        'detail' => 'Nourishing devotees and underserved families in Bareilly',
                    ],
                    [
                        'value' => 365,
                        'suffix' => '',
                        'label' => 'Days of Nitya Pooja & Aarti',
                        'detail' => 'Uninterrupted morning and evening temple worship',
                    ],
                    [
                        'value' => 100,
                        'suffix' => '%',
                        'label' => 'Public Welfare Application',
                        'detail' => 'Funds strictly directed to religious & charitable objects',
                    ],
                    [
                        'value' => 250,
                        'suffix' => '+',
                        'label' => 'Active Seva Volunteers',
                        'detail' => 'Community members serving across festivals and welfare drives',
                    ],
                ],
                'programs_kicker' => 'Our Initiatives',
                'programs_heading' => 'Religious Seva & Charitable Welfare',
                'cta_badge' => 'Verified Statutory Compliance • Bareilly, U.P.',
                'cta_heading' => 'Join Our Mission of Faith, Food & Community Care',
                'cta_description' => 'Apply for Trust membership to receive your official ID card, stay updated through member notices, or support Seva with Section 354(4) tax-exempt receipts.',
            ],
            'about_ngo' => [
                'kicker' => 'About Us & About NGO',
                'headline' => 'Rooted in Bhakti, Dedicated to Public Welfare',
                'intro' => 'Shri Rameshwar Hanuman Dham Mandir Trust is a registered Public Religious and Charitable Trust situated at 181, Madhinath, Bareilly (U.P.). Founded with the twin spirit of unbroken Mandir Nityaseva and inclusive public welfare, the Trust serves devotees, elders, students, and marginalized families across Bareilly.',
                'banner_caption' => 'Sanctuary & Courtyard Spirit • Shri Rameshwar Hanuman Dham Mandir Trust, Madhinath, Bareilly',
                'mission' => 'To preserve Sanatan spiritual heritage through daily Pooja, Sundarkand Path, and sacred festivals while uplifting society through community Annadan, Gau Seva, education aid, and compassionate medical relief.',
                'vision' => 'A self-reliant, compassionate Bareilly community where devotion translates into everyday dignity, nourishment, education, and care for every living being.',
                'established_year' => '2026',
                'pillars' => [
                    [
                        'title' => 'Public Spiritual Sanctuary',
                        'description' => 'Maintaining daily Aarti, Sundarkand recitations, and sacred festivals open to all devotees without private exclusivity.',
                    ],
                    [
                        'title' => 'Inclusive Social Upliftment',
                        'description' => 'Serving food, educational kits, winter garments, and health support across communities—including marginalized sections, women, and children.',
                    ],
                    [
                        'title' => 'Accountable Stewardship',
                        'description' => 'Operating in strict accordance with Income Tax statutory conditions u/s 332(8) and 354(4), ensuring 100% alignment with charitable objectives.',
                    ],
                ],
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
            'transparency_legal' => [
                'nature_of_activities' => 'Public Religious and Charitable',
                'pan' => 'ABOTS1600B',
                'show_pan_publicly' => false,
                'validity_period' => 'TY 2026-27 to TY 2028-29',
                'registrations' => [
                    [
                        'title' => 'Provisional Registration u/s 332(8)',
                        'form' => 'Form No. 106 (Rule 181)',
                        'urn' => 'ABOTS1600BE20261',
                        'din' => 'ABOTS1600BE2026101',
                        'date' => '21-11-2026',
                        'validity' => 'TY 2026-27 to TY 2028-29',
                        'purpose' => 'Recognizes the Trust as a registered Public Religious and Charitable non-profit organization.',
                    ],
                    [
                        'title' => 'Provisional Approval u/s 354(4)',
                        'form' => 'Form No. 106 (Rule 181)',
                        'urn' => 'ABOTS1600BF20261',
                        'din' => 'ABOTS1600BF2026102',
                        'date' => '21-11-2026',
                        'validity' => 'TY 2026-27 to TY 2028-29',
                        'purpose' => 'Enables eligible donors to claim applicable income-tax deductions on charitable contributions.',
                    ],
                ],
                'commitments' => [
                    'All Trust income is applied exclusively toward public religious and charitable objects without private benefit.',
                    'Charitable welfare serves the community without discrimination, including support for Scheduled Castes, Scheduled Tribes, backward classes, women, and children.',
                    'Dedicated books of accounts are maintained and audited in compliance with statutory guidelines.',
                    'Any incidental activity remains strictly aligned with the Trust\'s public charitable objectives.',
                ],
                'annual_reports_heading' => 'Annual Reports & Audit Statements',
                'annual_reports_body' => 'Audited annual financial statements and activity summaries for TY 2026-27 to TY 2028-29 will be published here after each tax year closes, ensuring open access for devotees and donors.',
            ],
            'pages_copy' => [
                'programs' => [
                    'kicker' => 'Religious & Charitable Activities',
                    'heading' => 'Programs & Seva Initiatives',
                    'subtitle' => 'Every activity conducted by Shri Rameshwar Hanuman Dham Mandir Trust advances either sacred public worship at our Bareilly Dham or direct humanitarian care for local families.',
                ],
                'transparency' => [
                    'kicker' => 'Public Accountability',
                    'heading' => 'Transparency & Statutory Compliance',
                    'subtitle' => 'Shri Rameshwar Hanuman Dham Mandir Trust operates with complete legal and financial accountability. Below are our verified Income Tax Department registrations and governance commitments.',
                ],
                'donate' => [
                    'kicker' => 'Sacred Offering & Charity',
                    'heading' => 'Support a Seva or Charitable Cause',
                    'subtitle' => "Every offering strengthens Shri Rameshwar Hanuman Dham Mandir Trust's public religious worship and compassionate community welfare in Madhinath, Bareilly.",
                ],
                'contact' => [
                    'kicker' => 'Visit & Volunteer',
                    'heading' => 'Connect With the Dham',
                    'subtitle' => 'Whether you wish to visit for Darshan, join our volunteer seva team, or inquire about sponsoring a Bhandara or welfare drive, we welcome you warmly.',
                ],
                'activities' => [
                    'kicker' => 'Seva Chronicles',
                    'heading' => 'Latest & Recent Activities',
                    'subtitle' => 'Follow our latest charitable drives, Mangalwar Bhandara meals, Gau Seva outreach, and community welfare activities in Bareilly.',
                ],
                'events' => [
                    'kicker' => 'Mandir & Community Calendar',
                    'heading' => 'Upcoming Events & Mahotsavs',
                    'subtitle' => 'Join our upcoming Sundarkand recitals, Mangalwar Bhandaras, free medical camps, and sacred festivals in Madhinath, Bareilly.',
                ],
                'gallery' => [
                    'kicker' => 'Visual Chronicles',
                    'heading' => 'Mandir & Seva Photo Gallery',
                    'subtitle' => 'Glimpses of daily Nitya Pooja, Gau Seva, Bal Sanskar education kits, winter relief drives, and Hanuman Jayanti celebrations.',
                ],
                'videos' => [
                    'kicker' => 'Satsang, Aarti & Seva Clips',
                    'heading' => 'YouTube Video Library',
                    'subtitle' => 'Watch Hanuman Chalisa recitations, Sundarkand Path, Bhajan Sandhya, and community welfare highlights.',
                ],
                'donors' => [
                    'kicker' => 'Gratitude & Public Transparency',
                    'heading' => 'List of Donors & Seva Supporters',
                    'subtitle' => 'With heartfelt gratitude to devotees and patrons whose verified online and cash contributions sustain daily Mandir worship and charitable seva.',
                ],
                'membership' => [
                    'kicker' => 'Join Hanuman Dham Trust',
                    'heading' => 'Membership Application Form',
                    'subtitle' => 'Apply to become an official Member or Seva Volunteer. Once approved by Trust Administration, you receive Member Portal access, a ready-made QR-verified ID Card, and official Notices.',
                ],
                'verification' => [
                    'kicker' => 'Member Verification',
                    'heading' => 'Member Verification',
                    'subtitle' => 'Verify an official Shri Rameshwar Hanuman Dham Mandir Trust Member ID Card using the Membership ID Number and Date of Birth.',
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
            'membership_settings' => [
                'renewal_window_days' => 60,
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
        if (! is_array($decoded)) {
            return $default;
        }

        return self::mergeWithDefault($default, $decoded);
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
                $result[$key] = is_array($decoded)
                    ? self::mergeWithDefault($default, $decoded)
                    : $default;
            } else {
                $result[$key] = $default;
            }
        }

        return $result;
    }

    /**
     * Merge associative settings with defaults while allowing lists to be replaced outright.
     *
     * @param  array<mixed>  $default
     * @param  array<mixed>  $stored
     * @return array<mixed>
     */
    private static function mergeWithDefault(array $default, array $stored): array
    {
        if (array_is_list($default) || array_is_list($stored)) {
            return $stored;
        }

        $merged = $default;
        foreach ($stored as $k => $v) {
            if (isset($default[$k]) && is_array($default[$k]) && is_array($v) && ! array_is_list($default[$k]) && ! array_is_list($v)) {
                $merged[$k] = self::mergeWithDefault($default[$k], $v);
            } else {
                $merged[$k] = $v;
            }
        }

        return $merged;
    }
}
