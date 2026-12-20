<?php

namespace Database\Seeders;

use App\Models\Activity;
use App\Models\AppointmentLetter;
use App\Models\Donation;
use App\Models\Event;
use App\Models\GalleryItem;
use App\Models\MemberProfile;
use App\Models\MembershipApplication;
use App\Models\Notice;
use App\Models\Program;
use App\Models\SiteSetting;
use App\Models\TeamMember;
use App\Models\Testimonial;
use App\Models\User;
use App\Models\Video;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $admin = User::firstOrCreate(
            ['email' => 'admin@hanumandhamtrust.org'],
            [
                'name' => 'Trust Administrator',
                'password' => Hash::make('Admin@12345'),
                'role' => 'admin',
                'phone' => '+91 98000 00001',
                'is_active' => true,
            ]
        );

        $member = User::firstOrCreate(
            ['email' => 'member@hanumandhamtrust.org'],
            [
                'name' => 'Raghavendra Mishra',
                'password' => Hash::make('Member@12345'),
                'role' => 'member',
                'phone' => '+91 98111 22334',
                'is_active' => true,
            ]
        );

        MemberProfile::firstOrCreate(
            ['user_id' => $member->id],
            [
                'membership_number' => 'HDT-MEM-2026-0001',
                'membership_tier' => 'Life Member',
                'designation' => 'Seva Coordinator (Madhinath)',
                'father_or_spouse_name' => 'Shri Mahesh Chandra Mishra',
                'date_of_birth' => '1988-04-12',
                'gender' => 'Male',
                'blood_group' => 'B+',
                'occupation' => 'Social Worker & Educator',
                'address' => '42, Civil Lines',
                'city' => 'Bareilly',
                'state' => 'Uttar Pradesh',
                'pincode' => '243001',
                'photo_path' => '/images/trust-logo.jpg',
                'valid_from' => now()->startOfYear(),
                'valid_until' => now()->addYears(5)->endOfYear(),
                'id_card_status' => 'issued',
                'id_card_issued_at' => now()->subDays(10),
                'status' => 'active',
            ]
        );

        AppointmentLetter::firstOrCreate(
            ['letter_number' => 'HDT-APT-2026-0001'],
            [
                'user_id' => $member->id,
                'role_title' => 'Seva Coordinator — Annadan & Bhandara',
                'department' => 'Charitable Welfare & Bhandara Committee',
                'effective_date' => now()->startOfMonth(),
                'valid_until' => now()->addYear(),
                'terms_summary' => 'You are hereby appointed to coordinate weekly Mangalwar Bhandara operations, volunteer scheduling, and prasad distribution at Shri Rameshwar Hanuman Dham Mandir Trust, Madhinath, Bareilly in alignment with Trust guidelines.',
                'status' => 'active',
                'issued_by' => $admin->id,
                'issued_at' => now()->subDays(7),
            ]
        );

        MembershipApplication::firstOrCreate(
            ['email' => 'anjali.verma@example.com'],
            [
                'name' => 'Anjali Verma',
                'father_or_spouse_name' => 'Shri Suresh Verma',
                'phone' => '+91 98222 33445',
                'date_of_birth' => '1994-08-21',
                'gender' => 'Female',
                'blood_group' => 'O+',
                'occupation' => 'School Teacher',
                'address' => '14, Subhash Nagar',
                'city' => 'Bareilly',
                'state' => 'Uttar Pradesh',
                'pincode' => '243001',
                'membership_tier' => 'Seva Volunteer',
                'seva_interest' => 'Bal Sanskar & Shiksha Sahayata',
                'notes' => 'Would love to teach weekend value-education sessions for children.',
                'status' => 'pending',
            ]
        );

        foreach (SiteSetting::defaults() as $key => $value) {
            SiteSetting::firstOrCreate(
                ['key' => $key],
                ['value' => json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]
            );
        }

        if (Program::count() === 0) {
            $defaultPrograms = [
                [
                    'slug' => 'nitya-pooja-hanuman-chalisa',
                    'title' => 'Nitya Pooja & Sundarkand Path',
                    'hindi_title' => 'नित्य पूजा एवं सुंदरकांड पाठ',
                    'category' => 'Religious Seva',
                    'short_description' => 'Daily Mangala Aarti, Hanuman Chalisa recitation, and Tuesday/Saturday collective Sundarkand Path at the Dham.',
                    'overview' => 'Rooted in devotion at 181 Madhinath, Bareilly, our daily Nitya Pooja sustains an uplifting spiritual sanctuary open to all devotees. Every Tuesday and Saturday features collective Hanuman Chalisa and Sundarkand recitals, devotional bhajans, and sacred prasad distribution.',
                    'schedule' => 'Daily Aarti (5:30 AM & 7:30 PM) • Special Path on Tuesdays & Saturdays',
                    'beneficiaries' => 'Open to all devotees and local families',
                    'suggested_seva_inr' => 1100,
                    'highlights' => [
                        'Daily Abhishek, Shringar, and Maha Aarti',
                        'Collective Tuesday & Saturday Sundarkand recitations',
                        'Clean, peaceful temple premises open for all devotees',
                    ],
                    'icon_name' => 'flame',
                    'image_path' => '/images/program-nitya-pooja.jpg',
                    'image_alt' => 'Brass aarti thali with glowing diya lamps, marigold garlands, and temple bells during Nitya Pooja',
                    'sort_order' => 1,
                ],
                [
                    'slug' => 'annadan-bhandara-seva',
                    'title' => 'Annadan & Mangalwar Bhandara Seva',
                    'hindi_title' => 'अन्नदान एवं मंगलवार भंडारा सेवा',
                    'category' => 'Charitable Welfare',
                    'short_description' => 'Nutritious sanctified meals and prasad served with dignity to devotees, elders, daily-wage workers, and families in need.',
                    'overview' => 'Guided by the principle that serving food is serving the Divine, our Annadan program organizes regular Tuesday Bhandara meals and festival community feasts. Hygienically prepared sattvic meals ensure no visitor leaves hungry.',
                    'schedule' => 'Every Tuesday & Major Sacred Festivals',
                    'beneficiaries' => 'Devotees, senior citizens, daily-wage earners, and economically weaker families',
                    'suggested_seva_inr' => 2500,
                    'highlights' => [
                        'Freshly cooked sattvic meals served in clean, respectful settings',
                        'Special community Annadan during Hanuman Jayanti and Ram Navami',
                        "Opportunities for families to sponsor Bhandara in loved ones' honor",
                    ],
                    'icon_name' => 'utensils',
                    'image_path' => '/images/program-annadan.svg',
                    'image_alt' => 'Traditional brass thali with sattvic prasad bowls and sacred diya representing Annadan Bhandara Seva',
                    'sort_order' => 2,
                ],
                [
                    'slug' => 'gau-seva-sanctuary-support',
                    'title' => 'Gau Seva & Fodder Support',
                    'hindi_title' => 'गौ सेवा एवं चारा सहायता',
                    'category' => 'Charitable Welfare',
                    'short_description' => 'Providing nutritious green fodder, clean water, and veterinary care support for sheltered and stray cows in Bareilly.',
                    'overview' => 'Our Gau Seva initiative channels devotee contributions into daily green fodder, jaggery, winter shelter care, and emergency medical treatment for injured or abandoned cattle in the surrounding community.',
                    'schedule' => 'Ongoing Daily Care',
                    'beneficiaries' => 'Sheltered and rescued cattle across Bareilly',
                    'suggested_seva_inr' => 1500,
                    'highlights' => [
                        'Daily dry & green fodder procurement',
                        'Winter tarpaulin & warmth drives during cold waves',
                        'Coordination with local veterinary caregivers',
                    ],
                    'icon_name' => 'heart',
                    'image_path' => '/images/program-gau-seva.jpg',
                    'image_alt' => 'Indigenous Indian cows eating fresh green fodder in a sunlit gaushala courtyard',
                    'sort_order' => 3,
                ],
                [
                    'slug' => 'vedic-sanskar-shiksha-sahayata',
                    'title' => 'Bal Sanskar & Shiksha Sahayata',
                    'hindi_title' => 'बाल संस्कार एवं शिक्षा सहायता',
                    'category' => 'Charitable Welfare',
                    'short_description' => 'School notebooks, bags, scholarship support, and moral/cultural value classes for children from underserved households.',
                    'overview' => 'True charity empowers the next generation. Through Shiksha Sahayata, the Trust supports school-going children from economically vulnerable backgrounds—including women-led households and marginalized communities—with stationery kits, school fees assistance, and evening value-education sessions.',
                    'schedule' => 'Weekend Sanskar Classes & Annual Academic Kit Drives',
                    'beneficiaries' => 'Underserved students, women, and children in Madhinath & nearby wards',
                    'suggested_seva_inr' => 2100,
                    'highlights' => [
                        'Annual distribution of notebooks, uniforms, and school bags',
                        'Moral storytelling, yoga, and cultural heritage workshops',
                        'Inclusive support focused on backward classes, women, and children',
                    ],
                    'icon_name' => 'book',
                    'image_path' => '/images/program-shiksha.jpg',
                    'image_alt' => 'Stacked school notebooks, backpacks, pencils, and a brass desk lamp prepared for student Shiksha Sahayata',
                    'sort_order' => 4,
                ],
                [
                    'slug' => 'swasthya-shivir-vastra-daan',
                    'title' => 'Swasthya Shivir & Winter Vastra Daan',
                    'hindi_title' => 'स्वास्थ्य शिविर एवं वस्त्र दान',
                    'category' => 'Charitable Welfare',
                    'short_description' => 'Periodic free health check-up camps, essential medicine aid, and winter blanket distribution for vulnerable citizens.',
                    'overview' => 'During extreme North Indian winters and seasonal health challenges, the Trust mobilizes volunteers and partner doctors to host free general health camps and distribute warm blankets and clothing across Madhinath and Bareilly.',
                    'schedule' => 'Seasonal Health Camps & Winter Drives (Nov–Feb)',
                    'beneficiaries' => 'Elderly citizens, marginalized families, and outdoor workers',
                    'suggested_seva_inr' => 1100,
                    'highlights' => [
                        'Free blood pressure, sugar, and eye screening camps',
                        'Winter blanket and warm garment distribution drives',
                        'Emergency assistance coordination for needy patients',
                    ],
                    'icon_name' => 'stethoscope',
                    'image_path' => '/images/program-swasthya-vastra.jpg',
                    'image_alt' => 'Folded warm woollen blankets and medical check-up supplies in a sunlit temple courtyard',
                    'sort_order' => 5,
                ],
                [
                    'slug' => 'hanuman-jayanti-utsav-seva',
                    'title' => 'Hanuman Jayanti & Sacred Mahotsav',
                    'hindi_title' => 'हनुमान जयंती एवं पावन महोत्सव',
                    'category' => 'Religious Seva',
                    'short_description' => 'Grand floral decoration, Akhand Ramcharitmanas Path, bhajan sandhya, and community prasad during major festivals.',
                    'overview' => 'Throughout the sacred calendar—Hanuman Jayanti, Ram Navami, Guru Purnima, and Shravan—the Dham brings the entire Madhinath community together in joyous devotion, floral mandir shringar, Akhand Path, and Maha Bhandara.',
                    'schedule' => 'Major Hindu Festivals Year-Round',
                    'beneficiaries' => 'Thousands of participating devotees across Bareilly',
                    'suggested_seva_inr' => 5100,
                    'highlights' => [
                        '24-hour Akhand Ramcharitmanas & Hanuman Chalisa Path',
                        'Traditional floral & deepmala illumination of the Mandir',
                        'All-day Maha Prasad distribution for visiting devotees',
                    ],
                    'icon_name' => 'sparkles',
                    'image_path' => '/images/program-mahotsav.jpg',
                    'image_alt' => 'Temple arches decorated with marigold flower garlands and glowing diyas for Hanuman Jayanti Mahotsav',
                    'sort_order' => 6,
                ],
            ];

            foreach ($defaultPrograms as $prog) {
                Program::create($prog);
            }
        }

        if (TeamMember::count() === 0) {
            TeamMember::insert([
                [
                    'name' => 'Shri Ramakant Tripathi',
                    'designation' => 'President & Managing Trustee',
                    'role_group' => 'Executive',
                    'bio' => 'Guiding daily Mandir worship, public charitable governance, and spiritual initiatives in Madhinath, Bareilly.',
                    'photo_path' => '/images/trust-logo.jpg',
                    'sort_order' => 1,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'name' => 'Shri Devendra Kumar Sharma',
                    'designation' => 'General Secretary',
                    'role_group' => 'Executive',
                    'bio' => 'Oversees Trust administration, membership outreach, and volunteer coordination across Bareilly.',
                    'photo_path' => '/images/about-dham-courtyard.jpg',
                    'sort_order' => 2,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'name' => 'Smt. Sunita Agarwal',
                    'designation' => 'Treasurer & Compliance Lead',
                    'role_group' => 'Trustee',
                    'bio' => 'Maintains audited books of accounts, Section 354(4) donor receipts, and statutory compliance.',
                    'photo_path' => '/images/contact-dham-veranda.jpg',
                    'sort_order' => 3,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'name' => 'Shri Raghavendra Mishra',
                    'designation' => 'Annadan & Bhandara Coordinator',
                    'role_group' => 'Committee',
                    'bio' => 'Leads Tuesday/Saturday Bhandara seva and festival prasad distribution for devotees and needy families.',
                    'photo_path' => '/images/program-nitya-pooja.jpg',
                    'sort_order' => 4,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]);
        }


        if (Event::count() === 0) {
            Event::insert([
                [
                    'title' => 'Mangalwar Maha Sundarkand & Community Bhandara',
                    'slug' => 'mangalwar-maha-sundarkand-bhandara',
                    'category' => 'Spiritual & Annadan',
                    'summary' => 'Collective Sundarkand recitation at 5:00 PM followed by Sandhya Maha Aarti and open sattvic Bhandara prasad.',
                    'description' => 'Join devotees in Madhinath, Bareilly for collective Sundarkand Path, Hanuman Chalisa chanting, Maha Aarti, and community Annadan prasad.',
                    'event_date' => now()->addDays(5)->toDateString(),
                    'start_time' => '05:00 PM',
                    'end_time' => '08:45 PM',
                    'venue' => 'Shri Rameshwar Hanuman Dham Mandir Courtyard, 181 Madhinath, Bareilly',
                    'banner_path' => '/images/program-nitya-pooja.jpg',
                    'is_featured' => true,
                    'status' => 'upcoming',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'title' => 'Free Netra & Swasthya Chikitsa Shivir',
                    'slug' => 'free-netra-swasthya-chikitsa-shivir',
                    'category' => 'Health Camp',
                    'summary' => 'Free general health screening, blood pressure & diabetes check-up, and essential medicines for senior citizens and families.',
                    'description' => 'Organized by the Trust medical seva volunteers in partnership with local Bareilly physicians. Registration starts at 8:30 AM at the Mandir veranda.',
                    'event_date' => now()->addDays(14)->toDateString(),
                    'start_time' => '09:00 AM',
                    'end_time' => '02:00 PM',
                    'venue' => 'Mandir Seva Kendra, 181 Madhinath, Bareilly',
                    'banner_path' => '/images/program-swasthya-vastra.jpg',
                    'is_featured' => true,
                    'status' => 'upcoming',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'title' => 'Shri Hanuman Jayanti Akhand Path & Mahotsav',
                    'slug' => 'shri-hanuman-jayanti-akhand-path-mahotsav',
                    'category' => 'Mahotsav',
                    'summary' => '24-hour Akhand Ramcharitmanas Path, floral shringar, bhajan sandhya, and mega Annadan prasad.',
                    'description' => 'Grand annual celebration of Shri Hanuman Jayanti with continuous Vedic chanting, cultural presentations by Bal Sanskar children, and prasad distribution.',
                    'event_date' => now()->addDays(32)->toDateString(),
                    'start_time' => '05:30 AM',
                    'end_time' => '09:30 PM',
                    'venue' => 'Shri Rameshwar Hanuman Dham Mandir, Madhinath, Bareilly',
                    'banner_path' => '/images/program-mahotsav.jpg',
                    'is_featured' => true,
                    'status' => 'upcoming',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]);
        }


        if (Activity::count() === 0) {
            Activity::insert([
                [
                    'title' => 'Winter Kambal & Vastra Daan Drive Across Bareilly',
                    'slug' => 'winter-kambal-vastra-daan-bareilly',
                    'category' => 'Welfare Drive',
                    'summary' => 'Distributed 350 warm woollen blankets and hot sattvic khichdi prasad to elderly residents and night-shelter families.',
                    'body' => 'Volunteers of Shri Rameshwar Hanuman Dham Mandir Trust conducted an evening seva drive covering Madhinath, Junction Road, and nearby shelters in Bareilly, distributing 350 blankets along with warm prasad.',
                    'activity_date' => now()->subDays(2)->toDateString(),
                    'location' => 'Madhinath & Bareilly Junction Area',
                    'image_path' => '/images/program-swasthya-vastra.jpg',
                    'beneficiaries_count' => 350,
                    'is_featured' => true,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'title' => 'Mangalwar Community Annadan Serving 600+ Devotees',
                    'slug' => 'mangalwar-community-annadan-600-devotees',
                    'category' => 'Annadan Seva',
                    'summary' => 'Freshly prepared sattvic Bhandara meals served respectfully after Sandhya Maha Aarti at the Dham courtyard.',
                    'body' => 'Over 600 devotees, elders, and local workers partook in the weekly Tuesday Bhandara prepared by Mandir volunteers.',
                    'activity_date' => now()->subDays(6)->toDateString(),
                    'location' => '181, Madhinath, Bareilly',
                    'image_path' => '/images/hero-mandir-banner.jpg',
                    'beneficiaries_count' => 620,
                    'is_featured' => false,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'title' => 'Green Fodder & Gau Seva Sanctuary Support',
                    'slug' => 'green-fodder-gau-seva-support',
                    'category' => 'Gau Seva',
                    'summary' => 'Delivered 2 tonnes of fresh green fodder, jaggery, and clean water troughs for sheltered cows.',
                    'body' => 'As part of our weekly Gau Seva commitment, Trust volunteers arranged green fodder and veterinary check-ups for indigenous cows in Bareilly.',
                    'activity_date' => now()->subDays(11)->toDateString(),
                    'location' => 'Bareilly Gaushala Outreach',
                    'image_path' => '/images/program-gau-seva.jpg',
                    'beneficiaries_count' => 140,
                    'is_featured' => false,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'title' => 'Bal Sanskar Notebook & School Kit Distribution',
                    'slug' => 'bal-sanskar-school-kit-distribution',
                    'category' => 'Education Aid',
                    'summary' => 'Provided school bags, notebooks, geometry boxes, and storytelling books to 110 students.',
                    'body' => 'Children from underserved families in Madhinath received annual stationery kits along with cultural value-education sessions.',
                    'activity_date' => now()->subDays(18)->toDateString(),
                    'location' => 'Madhinath Seva Kendra, Bareilly',
                    'image_path' => '/images/program-shiksha.jpg',
                    'beneficiaries_count' => 110,
                    'is_featured' => false,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]);
        }

        Activity::firstOrCreate(
            ['slug' => 'free-health-screening-medicine-seva-camp'],
            [
                'title' => 'Free Health Screening & Medicine Seva Camp',
                'category' => 'Health Camp',
                'summary' => 'Conducted blood pressure, blood sugar, and general physician consultations with free essential medicines for 180 seniors.',
                'body' => 'Volunteer doctors and Mandir seva coordinators hosted a morning health camp at Madhinath, Bareilly providing free vitals screening, consultations, and essential medicines.',
                'activity_date' => now()->subDays(24)->toDateString(),
                'location' => 'Mandir Seva Kendra, Madhinath, Bareilly',
                'image_path' => '/images/about-dham-courtyard.jpg',
                'beneficiaries_count' => 180,
                'is_featured' => false,
                'is_published' => true,
            ]
        );


        Activity::firstOrCreate(
            ['slug' => 'free-health-screening-medicine-seva-camp'],
            [
                'title' => 'Free Health Screening & Medicine Seva Camp',
                'category' => 'Health Camp',
                'summary' => 'Conducted blood pressure, blood sugar, and general physician consultations with free essential medicines for 180 seniors.',
                'body' => 'Volunteer doctors and Mandir seva coordinators hosted a morning health camp at Madhinath, Bareilly providing free vitals screening, consultations, and essential medicines.',
                'activity_date' => now()->subDays(24)->toDateString(),
                'location' => 'Mandir Seva Kendra, Madhinath, Bareilly',
                'image_path' => '/images/about-dham-courtyard.jpg',
                'beneficiaries_count' => 180,
                'is_featured' => false,
                'is_published' => true,
            ]
        );

        if (GalleryItem::count() === 0) {
            GalleryItem::insert([
                [
                    'title' => 'Sandhya Maha Aarti Courtyard',
                    'caption' => 'Marigold garlands and glowing diyas illuminating the Dham courtyard.',
                    'category' => 'Mandir Darshan',
                    'image_path' => '/images/hero-mandir-banner.jpg',
                    'taken_on' => now()->subDays(5)->toDateString(),
                    'is_featured' => true,
                    'sort_order' => 1,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'title' => 'Peaceful Sandstone Veranda',
                    'caption' => 'Morning prayer space and sacred Tulsi courtyard at 181 Madhinath.',
                    'category' => 'Mandir Darshan',
                    'image_path' => '/images/about-dham-courtyard.jpg',
                    'taken_on' => now()->subDays(9)->toDateString(),
                    'is_featured' => true,
                    'sort_order' => 2,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'title' => 'Gau Seva Fodder Outreach',
                    'caption' => 'Serving fresh green fodder to sheltered cows.',
                    'category' => 'Gau Seva',
                    'image_path' => '/images/program-gau-seva.jpg',
                    'taken_on' => now()->subDays(12)->toDateString(),
                    'is_featured' => true,
                    'sort_order' => 3,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'title' => 'Shiksha Sahayata Kits',
                    'caption' => 'Notebooks and backpacks prepared for Bareilly students.',
                    'category' => 'Education',
                    'image_path' => '/images/program-shiksha.jpg',
                    'taken_on' => now()->subDays(18)->toDateString(),
                    'is_featured' => true,
                    'sort_order' => 4,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'title' => 'Winter Blanket & Medical Seva',
                    'caption' => 'Blankets and primary healthcare supplies ready for distribution.',
                    'category' => 'Welfare Drives',
                    'image_path' => '/images/program-swasthya-vastra.jpg',
                    'taken_on' => now()->subDays(3)->toDateString(),
                    'is_featured' => false,
                    'sort_order' => 5,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'title' => 'Hanuman Jayanti Floral Shringar',
                    'caption' => 'Festive marigold arches during sacred Mahotsav celebrations.',
                    'category' => 'Festivals',
                    'image_path' => '/images/program-mahotsav.jpg',
                    'taken_on' => now()->subDays(25)->toDateString(),
                    'is_featured' => false,
                    'sort_order' => 6,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]);
        }


        if (Video::count() === 0) {
            Video::insert([
                [
                    'title' => 'Shri Hanuman Chalisa & Morning Mangala Aarti',
                    'description' => 'Sacred morning prayers and devotional Hanuman Chalisa recitation for peace and strength.',
                    'youtube_url' => 'https://www.youtube.com/watch?v=AETFvQonfV8',
                    'youtube_id' => 'AETFvQonfV8',
                    'category' => 'Aarti & Bhajan',
                    'published_date' => now()->subDays(4)->toDateString(),
                    'is_featured' => true,
                    'sort_order' => 1,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'title' => 'Sampoorna Sundarkand Path Highlights',
                    'description' => 'Devotional Sundarkand Path recital shared with Bareilly satsang devotees.',
                    'youtube_url' => 'https://www.youtube.com/watch?v=1w4L0A5Q8vQ',
                    'youtube_id' => '1w4L0A5Q8vQ',
                    'category' => 'Sundarkand',
                    'published_date' => now()->subDays(10)->toDateString(),
                    'is_featured' => true,
                    'sort_order' => 2,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]);
        }


        if (Testimonial::count() === 0) {
            Testimonial::insert([
                [
                    'author_name' => 'Dr. Arvind Saxena',
                    'role_or_city' => 'Bareilly, U.P.',
                    'quote' => 'The Tuesday Bhandara and free health camps at Madhinath are organized with remarkable warmth, cleanliness, and transparency. Every rupee reaches genuine beneficiaries.',
                    'rating' => 5,
                    'is_featured' => true,
                    'sort_order' => 1,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'author_name' => 'Smt. Kavita Joshi',
                    'role_or_city' => 'Life Member, Subhash Nagar',
                    'quote' => 'Receiving my official Trust ID card and joining the Bal Sanskar volunteers has been deeply fulfilling. Our children love the Sunday cultural classes.',
                    'rating' => 5,
                    'is_featured' => true,
                    'sort_order' => 2,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'author_name' => 'Shri Manoj Agarwal',
                    'role_or_city' => 'Donor & Supporter, Civil Lines',
                    'quote' => 'Immediate Section 354(4) donation receipt with clear accounting gives complete confidence to contribute regularly toward Gau Seva and Annadan.',
                    'rating' => 5,
                    'is_featured' => true,
                    'sort_order' => 3,
                    'is_published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]);
        }


        if (Notice::count() === 0) {
            Notice::create([
                'title' => 'Executive & Seva Volunteers Monthly Coordination Meeting',
                'body' => 'All active members and committee coordinators are requested to attend the monthly seva planning meeting this Sunday at 10:30 AM in the Mandir Veranda Hall. Agenda includes upcoming Swasthya Shivir and Hanuman Jayanti preparations.',
                'category' => 'Meeting',
                'audience' => 'all_members',
                'is_pinned' => true,
                'is_public' => true,
                'published_at' => now()->subDays(2),
                'created_by' => $admin->id,
            ]);

            Notice::create([
                'title' => 'Digital Member ID Cards & Section 354(4) Receipts Live',
                'body' => 'Members can now download their ready-made QR-verified Trust ID Card, Appointment Letters, and Donation Receipts directly from the Member Portal.',
                'category' => 'General',
                'audience' => 'all_members',
                'is_pinned' => false,
                'is_public' => false,
                'published_at' => now()->subDay(),
                'created_by' => $admin->id,
            ]);
        }


        if (Donation::count() === 0) {
            Donation::create([
                'user_id' => $member->id,
                'receipt_number' => 'HDT/2026-27/0001',
                'donor_name' => 'Raghavendra Mishra',
                'donor_email' => 'member@hanumandhamtrust.org',
                'donor_phone' => '+91 98111 22334',
                'donor_address' => '42, Civil Lines, Bareilly',
                'donor_city' => 'Bareilly',
                'donor_pan' => 'ABCDE1234F',
                'amount' => 5100,
                'frequency' => 'One-Time',
                'cause' => 'Annadan & Mangalwar Bhandara Seva',
                'payment_mode' => 'online_upi',
                'transaction_ref' => 'UPI435190823411',
                'status' => 'receipt_issued',
                'show_in_donor_list' => true,
                'hide_amount_publicly' => false,
                'donated_at' => now()->subDays(8),
                'receipt_issued_at' => now()->subDays(8),
                'issued_by' => $admin->id,
            ]);

            Donation::create([
                'receipt_number' => 'HDT-CASH/2026-27/0001',
                'donor_name' => 'Shri Harishankar Gupta',
                'donor_email' => 'harishankar@example.com',
                'donor_phone' => '+91 98333 44556',
                'donor_address' => 'Madhinath, Bareilly',
                'donor_city' => 'Bareilly',
                'amount' => 2100,
                'frequency' => 'One-Time',
                'cause' => 'Gau Seva & Fodder Support',
                'payment_mode' => 'cash',
                'cash_book_ref' => 'CB-2026-041',
                'collected_by' => 'Smt. Sunita Agarwal',
                'status' => 'receipt_issued',
                'show_in_donor_list' => true,
                'hide_amount_publicly' => false,
                'donated_at' => now()->subDays(4),
                'receipt_issued_at' => now()->subDays(4),
                'issued_by' => $admin->id,
            ]);

            Donation::create([
                'receipt_number' => 'HDT/2026-27/0002',
                'donor_name' => 'Smt. Meenakshi Rastogi',
                'donor_email' => 'meenakshi@example.com',
                'donor_city' => 'Bareilly',
                'amount' => 11000,
                'frequency' => 'One-Time',
                'cause' => 'Bal Sanskar & Shiksha Sahayata',
                'payment_mode' => 'bank_transfer',
                'transaction_ref' => 'NEFT8827190021',
                'status' => 'receipt_issued',
                'show_in_donor_list' => true,
                'hide_amount_publicly' => false,
                'donated_at' => now()->subDays(2),
                'receipt_issued_at' => now()->subDays(2),
                'issued_by' => $admin->id,
            ]);
        }

    }
}
