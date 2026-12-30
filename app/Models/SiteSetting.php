<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class SiteSetting extends Model
{
    private const CACHE_KEY = 'site_settings:all_grouped';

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
                'kicker_hi' => 'हमारे बारे में और ट्रस्ट परिचय',
                'headline' => 'Rooted in Bhakti, Dedicated to Public Welfare',
                'headline_hi' => 'भक्ति में निहित, जन कल्याण को समर्पित',
                'intro' => 'Shri Rameshwar Hanuman Dham Mandir Trust is a registered Public Religious and Charitable Trust situated at 181, Madhinath, Bareilly (U.P.). Founded with the twin spirit of unbroken Mandir Nityaseva and inclusive public welfare, the Trust serves devotees, elders, students, and marginalized families across Bareilly.',
                'intro_hi' => 'श्री रामेश्वर हनुमान धाम मंदिर ट्रस्ट 181, मढ़ीनाथ, बरेली (उ.प्र.) में स्थित एक पंजीकृत सार्वजनिक धार्मिक एवं धर्मार्थ ट्रस्ट है। अटूट मंदिर नित्यसेवा और समावेशी जन कल्याण की दोहरी भावना से स्थापित यह ट्रस्ट बरेली के भक्तों, बुजुर्गों, छात्रों और जरूरतमंद परिवारों की सेवा करता है।',
                'banner_caption' => 'Sanctuary & Courtyard Spirit • Shri Rameshwar Hanuman Dham Mandir Trust, Madhinath, Bareilly',
                'banner_caption_hi' => 'मंदिर प्रांगण एवं सेवा भाव • श्री रामेश्वर हनुमान धाम मंदिर ट्रस्ट, मढ़ीनाथ, बरेली',
                'mission' => 'To preserve Sanatan spiritual heritage through daily Pooja, Sundarkand Path, and sacred festivals while uplifting society through community Annadan, Gau Seva, education aid, and compassionate medical relief.',
                'mission_hi' => 'दैनिक पूजा, सुंदरकांड पाठ और पवित्र उत्सवों के माध्यम से सनातन आध्यात्मिक धरोहर का संरक्षण करना तथा सामुदायिक अन्नदान, गौ सेवा, शिक्षा सहायता और चिकित्सा सेवा के माध्यम से समाज का उत्थान करना।',
                'vision' => 'A self-reliant, compassionate Bareilly community where devotion translates into everyday dignity, nourishment, education, and care for every living being.',
                'vision_hi' => 'एक आत्मनिर्भर, करुणामय बरेली समाज जहाँ भक्ति प्रत्येक जीव के लिए सम्मान, पोषण, शिक्षा और देखभाल का माध्यम बने।',
                'established_year' => '2026',
                'pillars' => [
                    [
                        'title' => 'Public Spiritual Sanctuary',
                        'title_hi' => 'सार्वजनिक आध्यात्मिक धाम',
                        'description' => 'Maintaining daily Aarti, Sundarkand recitations, and sacred festivals open to all devotees without private exclusivity.',
                        'description_hi' => 'सभी भक्तों के लिए बिना किसी भेदभाव के दैनिक आरती, सुंदरकांड पाठ और पवित्र उत्सवों का आयोजन।',
                    ],
                    [
                        'title' => 'Inclusive Social Upliftment',
                        'title_hi' => 'समावेशी सामाजिक उत्थान',
                        'description' => 'Serving food, educational kits, winter garments, and health support across communities—including marginalized sections, women, and children.',
                        'description_hi' => 'वंचित वर्गों, महिलाओं और बच्चों सहित सभी समुदायों को भोजन, शिक्षण सामग्री, शीतकालीन वस्त्र और स्वास्थ्य सहायता प्रदान करना।',
                    ],
                    [
                        'title' => 'Accountable Stewardship',
                        'title_hi' => 'पारदर्शी और उत्तरदायी प्रबंधन',
                        'description' => 'Operating in strict accordance with Income Tax statutory conditions u/s 332(8) and 354(4), ensuring 100% alignment with charitable objectives.',
                        'description_hi' => 'आयकर अधिनियम की धारा 332(8) और 354(4) की वैधानिक शर्तों के पूर्ण अनुपालन के साथ 100% धर्मार्थ उद्देश्यों के अनुरूप कार्य।',
                    ],
                ],
            ],
            'president_message' => [
                'name' => 'Shri Mahant / President Ji',
                'name_hi' => 'श्री महंत / अध्यक्ष जी',
                'title' => 'President, Shri Rameshwar Hanuman Dham Mandir Trust',
                'title_hi' => 'अध्यक्ष, श्री रामेश्वर हनुमान धाम मंदिर ट्रस्ट',
                'headline' => 'When Devotion Becomes Seva, Every Offering Transforms Lives',
                'headline_hi' => 'जब भक्ति सेवा बनती है, तो हर अर्पण जीवन बदल देता है',
                'message' => "Jai Shri Ram. At Shri Rameshwar Hanuman Dham Mandir Trust in Madhinath, Bareilly, our guiding belief is that true worship of Lord Shri Hanuman is incomplete without service to humanity. Whether through a warm Bhandara meal on Tuesday, green fodder for sheltered cows, or notebooks for a child's schooling, every contribution from our devotees and members is stewarded with full transparency and accountability under Sections 332(8) and 354(4).",
                'message_hi' => 'जय श्री राम। मढ़ीनाथ, बरेली स्थित श्री रामेश्वर हनुमान धाम मंदिर ट्रस्ट में हमारा दृढ़ विश्वास है कि मानव सेवा के बिना प्रभु श्री हनुमान की सच्ची आराधना अधूरी है। चाहे मंगलवार का गर्म भंडारा प्रसाद हो, गोशाला की गायों के लिए हरा चारा हो, या किसी बच्चे की पढ़ाई के लिए कॉपी-किताबें—हमारे भक्तों और सदस्यों का प्रत्येक योगदान धारा 332(8) और 354(4) के अंतर्गत पूर्ण पारदर्शिता और उत्तरदायित्व के साथ समर्पित किया जाता है।',
                'photo_path' => '/images/trust-logo.jpg',
            ],
            'objectives' => [
                [
                    'title' => 'Daily Mandir Nityaseva & Spiritual Heritage',
                    'title_hi' => 'दैनिक मंदिर नित्यसेवा एवं आध्यात्मिक धरोहर',
                    'description' => 'Conduct daily Mangala & Sandhya Aarti, Hanuman Chalisa, Tuesday/Saturday Sundarkand Path, and sacred Mahotsavs open to all devotees.',
                    'description_hi' => 'सभी भक्तों के लिए दैनिक मंगला एवं संध्या आरती, हनुमान चालीसा, मंगल/शनिवार सुंदरकांड पाठ और पवित्र महोत्सवों का आयोजन।',
                ],
                [
                    'title' => 'Hunger Relief via Community Annadan',
                    'title_hi' => 'सामुदायिक अन्नदान द्वारा क्षुधा निवारण',
                    'description' => 'Serve nutritious sattvic meals and prasad through regular Mangalwar Bhandara and festival Annadan drives for devotees and daily-wage families.',
                    'description_hi' => 'नियमित मंगलवार भंडारा और उत्सव अन्नदान अभियानों के माध्यम से भक्तों एवं श्रमिक परिवारों को पौष्टिक सात्विक भोजन व प्रसाद वितरण।',
                ],
                [
                    'title' => 'Gau Seva & Animal Compassion',
                    'title_hi' => 'गौ सेवा एवं प्राणी करुणा',
                    'description' => 'Ensure fresh fodder, clean water, shelter support, and timely veterinary care for cows and needy animals in Bareilly.',
                    'description_hi' => 'बरेली में गायों और असहाय पशुओं के लिए ताजा चारा, स्वच्छ जल, आश्रय और समय पर पशु चिकित्सा की व्यवस्था।',
                ],
                [
                    'title' => 'Vedic Sanskar & Education Support',
                    'title_hi' => 'वैदिक संस्कार एवं शिक्षा सहायता',
                    'description' => 'Provide school kits, textbooks, scholarships, and moral/cultural classes for children from underserved households.',
                    'description_hi' => 'जरूरतमंद परिवारों के बच्चों को स्कूल किट, पाठ्यपुस्तकें, छात्रवृत्ति और नैतिक/सांस्कृतिक शिक्षा प्रदान करना।',
                ],
                [
                    'title' => 'Healthcare & Winter Relief Drives',
                    'title_hi' => 'स्वास्थ्य शिविर एवं शीतकालीन राहत अभियान',
                    'description' => 'Organize periodic free medical check-up camps, essential medicine distribution, and winter blanket/vastra daan drives.',
                    'description_hi' => 'नियमित निःशुल्क स्वास्थ्य जांच शिविर, आवश्यक दवा वितरण और सर्दियों में कंबल व वस्त्र दान अभियानों का आयोजन।',
                ],
                [
                    'title' => 'Transparent & Inclusive Stewardship',
                    'title_hi' => 'पारदर्शी एवं समावेशी प्रबंधन',
                    'description' => 'Serve all sections of society without discrimination while maintaining audited books of accounts and statutory compliance.',
                    'description_hi' => 'बिना किसी भेदभाव के समाज के सभी वर्गों की सेवा करते हुए अंकेक्षित लेखा-जोखा और वैधानिक अनुपालन बनाए रखना।',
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
                'upi_qr_path' => '',
                'account_name' => 'Shri Rameshwar Hanuman Dham Mandir Trust',
                'bank_name' => 'State Bank of India (Bareilly Branch)',
                'account_number' => 'XXXX XXXX XXXX',
                'ifsc_code' => 'SBIN000XXXX',
                'admin_notification_email' => 'seva@hanumandhamtrust.org',
            ],
            'membership_settings' => [
                'renewal_window_days' => 60,
            ],
            'finance_settings' => [
                'opening_cash_balance' => 0,
                'opening_bank_balance' => 0,
                'opening_balance_date' => '2026-04-01',
                'low_balance_alert_threshold' => 0,
            ],
            'legal_policies' => [
                'terms_and_conditions' => [
                    'title' => 'Terms & Conditions',
                    'title_hi' => 'नियम एवं शर्तें',
                    'last_updated' => '2026-04-01',
                    'content' => "Welcome to the official portal of Shri Rameshwar Hanuman Dham Mandir Trust (Registered Public Religious & Charitable Trust, Reg. u/s 332(8) & 354(4), 181 Madhinath, Bareilly, Uttar Pradesh - 243001).\n\nBy accessing this website, submitting a membership application, booking seva participation, or making a voluntary donation pledge, you agree to comply with these Terms & Conditions and all applicable laws of India.\n\nAll charitable donations and seva contributions are applied strictly toward the Trust's registered public religious and charitable objects including Nitya Pooja, Annadan Bhandara, Gau Seva, Bal Sanskar education, and humanitarian relief. Membership ID cards and Appointment Letters remain the property of the Trust and are subject to active status and Trust rules.",
                    'content_hi' => "श्री रामेश्वर हनुमान धाम मंदिर ट्रस्ट (पंजीकृत सार्वजनिक धार्मिक एवं धर्मार्थ ट्रस्ट, धारा 332(8) एवं 354(4) के अंतर्गत पंजीकृत, 181 मढ़ीनाथ, बरेली, उत्तर प्रदेश - 243001) के आधिकारिक पोर्टल पर आपका स्वागत है।\n\nइस वेबसाइट का उपयोग करने, सदस्यता आवेदन जमा करने, सेवा सहभागिता दर्ज करने या स्वैच्छिक दान संकल्प करने पर आप इन नियमों एवं शर्तों तथा भारत के सभी लागू कानूनों का पालन करने के लिए सहमत होते हैं।\n\nसभी धर्मार्थ दान और सेवा योगदान पूर्णतः ट्रस्ट के पंजीकृत सार्वजनिक धार्मिक एवं परोपकारी उद्देश्यों—जैसे नित्य पूजा, अन्नदान भंडारा, गौ सेवा, बाल संस्कार शिक्षा और जन कल्याण कार्यों—में ही उपयोग किए जाते हैं।",
                ],
                'privacy_policy' => [
                    'title' => 'Privacy Policy',
                    'title_hi' => 'गोपनीयता नीति',
                    'last_updated' => '2026-04-01',
                    'content' => "Shri Rameshwar Hanuman Dham Mandir Trust respects the privacy of every devotee, donor, and member.\n\nInformation collected through donation pledges, membership applications, contact inquiries, and grievance submissions (such as name, contact details, address, PAN for Section 354(4) tax receipts, and photograph for ID cards) is used exclusively for Trust administration, statutory record keeping, issuing official PDF receipts/ID cards, and sending transactional email confirmations.\n\nWe never sell or rent personal contact details to third parties. Phone numbers and email addresses are never displayed on public donor lists, verification portals, or grievance status trackers.",
                    'content_hi' => "श्री रामेश्वर हनुमान धाम मंदिर ट्रस्ट प्रत्येक भक्त, दानदाता और सदस्य की गोपनीयता का सम्मान करता है।\n\nदान संकल्प, सदस्यता आवेदन, संपर्क पूछताछ और शिकायत निवारण के माध्यम से एकत्र की गई जानकारी (जैसे नाम, संपर्क विवरण, पता, धारा 354(4) कर रसीद हेतु पैन, और पहचान पत्र हेतु फोटो) का उपयोग केवल ट्रस्ट प्रशासन, वैधानिक अभिलेख, आधिकारिक पीडीएफ रसीद/पहचान पत्र जारी करने और ईमेल पुष्टि भेजने के लिए किया जाता है।\n\nहम कभी भी किसी तृतीय पक्ष को व्यक्तिगत संपर्क विवरण नहीं बेचते या साझा नहीं करते। फ़ोन नंबर और ईमेल पते सार्वजनिक दानदाता सूची या सत्यापन पोर्टल पर कभी प्रदर्शित नहीं किए जाते।",
                ],
                'refund_policy' => [
                    'title' => 'Refund & Cancellation Policy',
                    'title_hi' => 'धनवापसी एवं रद्दीकरण नीति',
                    'last_updated' => '2026-04-01',
                    'content' => "Voluntary donations and seva contributions made to Shri Rameshwar Hanuman Dham Mandir Trust are charitable gifts applied immediately toward religious worship and public welfare programs and are generally non-refundable and non-cancellable.\n\nExceptions for Genuine Technical Errors: In the event of an accidental duplicate debit or an erroneous transaction amount caused by a technical payment gateway error, the donor may submit a written refund request within 7 calendar days of the transaction along with the transaction reference/UTR, date, and amount to seva@hanumandhamtrust.org.\n\nVerified duplicate or erroneous refunds are processed within 7 to 10 working days back to the original payment source.",
                    'content_hi' => "श्री रामेश्वर हनुमान धाम मंदिर ट्रस्ट को किए गए स्वैच्छिक दान और सेवा योगदान धार्मिक पूजा और जन कल्याण कार्यक्रमों में समर्पित धर्मार्थ सहयोग हैं और सामान्यतः अपरिवर्तनीय तथा गैर-वापसी योग्य हैं।\n\nतकनीकी त्रुटि की स्थिति में अपवाद: यदि पेमेंट गेटवे की तकनीकी त्रुटि के कारण गलती से दोहरा भुगतान या गलत राशि कट जाती है, तो दानदाता लेन-देन के 7 दिनों के भीतर यूटीआर/संदर्भ संख्या, तिथि और राशि के विवरण के साथ seva@hanumandhamtrust.org पर लिखित अनुरोध भेज सकते हैं।\n\nसत्यापित तकनीकी त्रुटि की धनवापसी 7 से 10 कार्यदिवसों में मूल भुगतान माध्यम में कर दी जाएगी।",
                ],
                'disclaimer' => [
                    'title' => 'Disclaimer',
                    'title_hi' => 'अस्वीकरण',
                    'last_updated' => '2026-04-01',
                    'content' => "The information published on the website of Shri Rameshwar Hanuman Dham Mandir Trust is provided in good faith for religious, charitable, and informational awareness.\n\nWhile the Trust Administration strives to keep event schedules, darshan timings, seva campaigns, and statutory compliance details accurate and up to date, darshan timings and festival programs may be adjusted for sacred observances or local administrative advisories.\n\nExternal links (such as YouTube videos, news coverage links, or Google Maps directions) are provided solely for visitor convenience, and the Trust does not assume liability for external third-party platforms.",
                    'content_hi' => "श्री रामेश्वर हनुमान धाम मंदिर ट्रस्ट की वेबसाइट पर प्रकाशित जानकारी धार्मिक, धर्मार्थ और जन-जागरूकता के उद्देश्य से सद्भावपूर्वक प्रदान की जाती है।\n\nयद्यपि ट्रस्ट प्रशासन कार्यक्रम तिथियों, दर्शन समय, सेवा अभियानों और वैधानिक विवरणों को अद्यतन रखने का पूर्ण प्रयास करता है, पवित्र अवसरों या स्थानीय परिस्थितियों के अनुसार दर्शन एवं कार्यक्रम समय में परिवर्तन संभव है।\n\nबाहरी लिंक (जैसे यूट्यूब वीडियो, समाचार कतरन लिंक या गूगल मैप्स दिशा-निर्देश) केवल आगंतुकों की सुविधा के लिए दिए गए हैं।",
                ],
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
        Cache::forget(self::CACHE_KEY);
    }

    /**
     * Return cached settings map for internal/admin use.
     *
     * @return array<string, mixed>
     */
    public static function allGrouped(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, function (): array {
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
        });
    }

    /**
     * Redacted public-safe settings for Inertia shared props.
     * Never exposes admin notification emails or hidden PAN publicly.
     *
     * @return array<string, mixed>
     */
    public static function publicSettings(): array
    {
        $all = self::allGrouped();

        if (isset($all['donation_settings']) && is_array($all['donation_settings'])) {
            unset($all['donation_settings']['admin_notification_email']);
        }

        unset($all['finance_settings']);

        if (
            isset($all['transparency_legal'])
            && is_array($all['transparency_legal'])
            && empty($all['transparency_legal']['show_pan_publicly'])
        ) {
            $all['transparency_legal']['pan'] = '';
        }

        return $all;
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
