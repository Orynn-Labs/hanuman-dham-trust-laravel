<?php

namespace App\Http\Controllers;

use App\Support\TrustCatalog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TrustPageController extends Controller
{
    public function home(Request $request): Response
    {
        return Inertia::render('Home')->withViewData([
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
        return Inertia::render('About')->withViewData([
            'seo' => $this->seo(
                $request,
                'About the Trust & Governance | '.TrustCatalog::SHORT_NAME,
                'Learn about the spiritual mission, charitable pillars, and governance of '.TrustCatalog::TRUST_NAME.' at '.TrustCatalog::ADDRESS_FULL.'.',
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
        $programs = TrustCatalog::programs();
        abort_unless(isset($programs[$slug]), 404);

        $program = $programs[$slug];

        return Inertia::render('Programs/Show', [
            'slug' => $slug,
        ])->withViewData([
            'seo' => $this->seo(
                $request,
                $program['title'].' | '.TrustCatalog::SHORT_NAME,
                $program['description'],
                "/programs/{$slug}",
                $program['image'],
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

    public function donate(Request $request): Response
    {
        $amount = $request->integer('amount');

        return Inertia::render('Donate', [
            'initialAmount' => $amount > 0 ? $amount : 1100,
            'initialCause' => $request->string('cause')->toString() ?: 'General Trust Fund (Seva & Welfare)',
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
        return Inertia::render('Contact')->withViewData([
            'seo' => $this->seo(
                $request,
                'Contact & Visit Mandir | '.TrustCatalog::SHORT_NAME,
                'Visit '.TrustCatalog::TRUST_NAME.' at '.TrustCatalog::ADDRESS_FULL.', view Darshan timings, or volunteer for religious and charitable seva.',
                '/contact',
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
