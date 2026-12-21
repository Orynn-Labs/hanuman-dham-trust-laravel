<?php

namespace App\Http\Controllers;

use App\Models\Activity;
use App\Models\Donation;
use App\Models\Event;
use App\Models\GalleryItem;
use App\Models\Notice;
use App\Models\Program;
use App\Models\SiteSetting;
use App\Models\TeamMember;
use App\Models\Testimonial;
use App\Models\Video;
use App\Services\RazorpayService;
use App\Support\TrustCatalog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TrustPageController extends Controller
{
    public function home(Request $request): Response
    {
        $latestActivity = Activity::where('is_published', true)
            ->orderByDesc('is_featured')
            ->orderByDesc('activity_date')
            ->first();

        $recentActivities = Activity::where('is_published', true)
            ->when($latestActivity, fn ($q) => $q->where('id', '!=', $latestActivity->id))
            ->orderByDesc('activity_date')
            ->take(4)
            ->get();

        $upcomingEvents = Event::where('status', 'upcoming')
            ->whereDate('event_date', '>=', today())
            ->orderBy('event_date')
            ->take(3)
            ->get();

        $featuredGallery = GalleryItem::where('is_published', true)
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->take(4)
            ->get();

        $featuredVideos = Video::where('is_published', true)
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->take(2)
            ->get();

        $testimonials = Testimonial::where('is_published', true)
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->take(6)
            ->get();

        $recentDonors = Donation::where('status', 'receipt_issued')
            ->where('show_in_donor_list', true)
            ->orderByDesc('donated_at')
            ->take(6)
            ->get()
            ->map(fn (Donation $d) => [
                'id' => $d->id,
                'donor_name' => $d->donor_name,
                'donor_city' => $d->donor_city,
                'cause' => $d->cause,
                'amount' => $d->hide_amount_publicly ? null : $d->amount,
                'donated_at' => optional($d->donated_at)->format('d M Y'),
            ]);

        $publicNotices = Notice::where('is_public', true)
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>=', now());
            })
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at')
            ->take(3)
            ->get();

        return Inertia::render('Home', [
            'aboutNgo' => SiteSetting::getJson('about_ngo'),
            'presidentMessage' => SiteSetting::getJson('president_message'),
            'objectives' => SiteSetting::getJson('objectives'),
            'latestActivity' => $latestActivity,
            'recentActivities' => $recentActivities,
            'upcomingEvents' => $upcomingEvents,
            'featuredGallery' => $featuredGallery,
            'featuredVideos' => $featuredVideos,
            'testimonials' => $testimonials,
            'recentDonors' => $recentDonors,
            'publicNotices' => $publicNotices,
        ])->withViewData([
            'seo' => $this->seo(
                $request,
                TrustCatalog::TRUST_NAME.' | Madhinath, Bareilly',
                TrustCatalog::DESCRIPTION,
                '/',
            ),
        ]);
    }

    public function about(Request $request): Response
    {
        $teamMembers = TeamMember::where('is_published', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id', 'name', 'designation', 'role_group', 'bio', 'photo_path', 'sort_order']);

        return Inertia::render('About', [
            'aboutNgo' => SiteSetting::getJson('about_ngo'),
            'presidentMessage' => SiteSetting::getJson('president_message'),
            'objectives' => SiteSetting::getJson('objectives'),
            'teamMembers' => $teamMembers,
        ])->withViewData([
            'seo' => $this->seo(
                $request,
                'About the Trust & Governance | '.TrustCatalog::SHORT_NAME,
                'Learn about the spiritual mission, charitable pillars, objectives, and management team of '.TrustCatalog::TRUST_NAME.' at '.TrustCatalog::ADDRESS_FULL.'.',
                '/about',
            ),
        ]);
    }

    public function programs(Request $request): Response
    {
        return Inertia::render('Programs/Index')->withViewData([
            'seo' => $this->seo(
                $request,
                'Programs & Seva Initiatives | '.TrustCatalog::SHORT_NAME,
                'Explore the public religious seva and charitable welfare initiatives of '.TrustCatalog::TRUST_NAME.' in Madhinath, Bareilly.',
                '/programs',
            ),
        ]);
    }

    public function programDetail(Request $request, string $slug): Response
    {
        $dbProgram = Program::where('slug', $slug)
            ->where('is_published', true)
            ->first();

        $catalog = TrustCatalog::programs();

        if ($dbProgram) {
            $programMeta = [
                'title' => $dbProgram->title,
                'description' => $dbProgram->short_description,
                'image' => $dbProgram->image_path ?: '/images/program-nitya-pooja.jpg',
            ];
            $programPayload = [
                'id' => $dbProgram->id,
                'slug' => $dbProgram->slug,
                'title' => $dbProgram->title,
                'hindiTitle' => $dbProgram->hindi_title ?? '',
                'category' => $dbProgram->category,
                'shortDescription' => $dbProgram->short_description,
                'shortDescriptionHi' => $dbProgram->short_description_hi ?? '',
                'overview' => $dbProgram->overview ?: $dbProgram->short_description,
                'overviewHi' => $dbProgram->overview_hi ?? '',
                'schedule' => $dbProgram->schedule ?? '',
                'scheduleHi' => $dbProgram->schedule_hi ?? '',
                'beneficiaries' => $dbProgram->beneficiaries ?? '',
                'beneficiariesHi' => $dbProgram->beneficiaries_hi ?? '',
                'suggestedSevaInr' => $dbProgram->suggested_seva_inr,
                'highlights' => $dbProgram->highlights ?? [],
                'iconName' => $dbProgram->icon_name,
                'image' => $dbProgram->image_path ?: '/images/program-nitya-pooja.jpg',
                'imageAlt' => $dbProgram->image_alt ?: $dbProgram->title,
            ];
        } else {
            abort_unless(isset($catalog[$slug]), 404);
            $programMeta = $catalog[$slug];
            $programPayload = null;
        }

        return Inertia::render('Programs/Show', [
            'slug' => $slug,
            'programData' => $programPayload,
        ])->withViewData([
            'seo' => $this->seo(
                $request,
                $programMeta['title'].' | '.TrustCatalog::SHORT_NAME,
                $programMeta['description'],
                "/programs/{$slug}",
                $programMeta['image'],
            ),
        ]);
    }

    public function transparency(Request $request): Response
    {
        return Inertia::render('Transparency')->withViewData([
            'seo' => $this->seo(
                $request,
                'Transparency & Statutory Compliance | '.TrustCatalog::SHORT_NAME,
                'Official registration, tax-exemption approval u/s 332(8) and 354(4), and governance commitments of '.TrustCatalog::TRUST_NAME.'.',
                '/transparency',
            ),
        ]);
    }

    public function donate(Request $request, RazorpayService $razorpay): Response
    {
        $amount = $request->integer('amount');

        return Inertia::render('Donate', [
            'initialAmount' => $amount > 0 ? $amount : 1100,
            'initialCause' => $request->string('cause')->toString() ?: 'General Trust Fund (Seva & Welfare)',
            'razorpay' => [
                'enabled' => $razorpay->isConfigured(),
                'keyId' => $razorpay->isConfigured() ? $razorpay->keyId() : null,
                'currency' => $razorpay->currency(),
            ],
        ])->withViewData([
            'seo' => $this->seo(
                $request,
                'Donate & Support Seva | '.TrustCatalog::SHORT_NAME,
                'Support daily Nityaseva, Annadan, Gau Seva, and charitable welfare at '.TrustCatalog::TRUST_NAME.', Bareilly. Approved u/s 354(4).',
                '/donate',
            ),
        ]);
    }

    public function contact(Request $request): Response
    {
        return Inertia::render('Contact', [
            'initialInterest' => $request->string('interest')->toString() ?: 'Volunteer for Seva / Bhandara',
        ])->withViewData([
            'seo' => $this->seo(
                $request,
                'Contact & Visit Mandir | '.TrustCatalog::SHORT_NAME,
                'Visit '.TrustCatalog::TRUST_NAME.' at '.TrustCatalog::ADDRESS_FULL.', view Darshan timings, or volunteer for religious and charitable seva.',
                '/contact',
            ),
        ]);
    }

    public function legalPolicy(Request $request, string $policyKey): Response
    {
        $policies = SiteSetting::getJson('legal_policies');
        $defaults = SiteSetting::defaults()['legal_policies'];
        abort_unless(isset($defaults[$policyKey]), 404);

        $policy = $policies[$policyKey] ?? $defaults[$policyKey];
        $pathMap = [
            'terms_and_conditions' => '/terms-and-conditions',
            'privacy_policy' => '/privacy-policy',
            'refund_policy' => '/refund-policy',
            'disclaimer' => '/disclaimer',
        ];
        $title = (string) ($policy['title'] ?? 'Legal Policy');

        return Inertia::render('Legal/Policy', [
            'policyKey' => $policyKey,
            'policy' => $policy,
        ])->withViewData([
            'seo' => $this->seo(
                $request,
                "{$title} | ".TrustCatalog::SHORT_NAME,
                "{$title} for ".TrustCatalog::TRUST_NAME.', Bareilly.',
                $pathMap[$policyKey] ?? '/terms-and-conditions',
            ),
        ]);
    }

    /**
     * @return array{title: string, description: string, canonical: string, image: string, jsonLd: array<string, mixed>}
     */
    private function seo(
        Request $request,
        string $title,
        string $description,
        string $path,
        string $image = '/images/hero-mandir-banner.jpg',
    ): array {
        $baseUrl = rtrim($request->getSchemeAndHttpHost(), '/');
        $canonical = $path === '/' ? $baseUrl.'/' : $baseUrl.$path;

        return [
            'title' => $title,
            'description' => $description,
            'canonical' => $canonical,
            'image' => $baseUrl.$image,
            'jsonLd' => TrustCatalog::jsonLd($baseUrl),
        ];
    }
}
