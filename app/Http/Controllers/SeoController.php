<?php

namespace App\Http\Controllers;

use App\Models\Program;
use App\Support\TrustCatalog;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class SeoController extends Controller
{
    public function sitemap(Request $request): Response
    {
        $baseUrl = rtrim($request->getSchemeAndHttpHost(), '/');
        $lastMod = now()->toAtomString();

        $urls = [
            ['loc' => $baseUrl.'/', 'changefreq' => 'weekly', 'priority' => '1.0'],
            ['loc' => $baseUrl.'/about', 'changefreq' => 'monthly', 'priority' => '0.8'],
            ['loc' => $baseUrl.'/programs', 'changefreq' => 'monthly', 'priority' => '0.8'],
            ['loc' => $baseUrl.'/activities', 'changefreq' => 'weekly', 'priority' => '0.8'],
            ['loc' => $baseUrl.'/events', 'changefreq' => 'weekly', 'priority' => '0.8'],
            ['loc' => $baseUrl.'/gallery', 'changefreq' => 'weekly', 'priority' => '0.7'],
            ['loc' => $baseUrl.'/videos', 'changefreq' => 'weekly', 'priority' => '0.7'],
            ['loc' => $baseUrl.'/news-room', 'changefreq' => 'weekly', 'priority' => '0.7'],
            ['loc' => $baseUrl.'/press-notes', 'changefreq' => 'weekly', 'priority' => '0.7'],
            ['loc' => $baseUrl.'/donors', 'changefreq' => 'weekly', 'priority' => '0.7'],
            ['loc' => $baseUrl.'/membership', 'changefreq' => 'monthly', 'priority' => '0.8'],
            ['loc' => $baseUrl.'/member-verification', 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['loc' => $baseUrl.'/certificate-verification', 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['loc' => $baseUrl.'/complain', 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['loc' => $baseUrl.'/complain-status', 'changefreq' => 'weekly', 'priority' => '0.6'],
            ['loc' => $baseUrl.'/transparency', 'changefreq' => 'monthly', 'priority' => '0.8'],
            ['loc' => $baseUrl.'/donate', 'changefreq' => 'monthly', 'priority' => '0.8'],
            ['loc' => $baseUrl.'/contact', 'changefreq' => 'monthly', 'priority' => '0.8'],
            ['loc' => $baseUrl.'/terms-and-conditions', 'changefreq' => 'yearly', 'priority' => '0.4'],
            ['loc' => $baseUrl.'/privacy-policy', 'changefreq' => 'yearly', 'priority' => '0.4'],
            ['loc' => $baseUrl.'/refund-policy', 'changefreq' => 'yearly', 'priority' => '0.4'],
            ['loc' => $baseUrl.'/disclaimer', 'changefreq' => 'yearly', 'priority' => '0.4'],
        ];

        $slugs = Program::where('is_published', true)->pluck('slug');
        if ($slugs->isEmpty()) {
            $slugs = collect(array_keys(TrustCatalog::programs()));
        }

        foreach ($slugs as $slug) {
            $urls[] = [
                'loc' => $baseUrl."/programs/{$slug}",
                'changefreq' => 'monthly',
                'priority' => '0.7',
            ];
        }

        $xml = view('seo.sitemap', [
            'urls' => $urls,
            'lastMod' => $lastMod,
        ])->render();

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }

    public function robots(Request $request): Response
    {
        $baseUrl = rtrim($request->getSchemeAndHttpHost(), '/');
        $content = "User-agent: *\nAllow: /\n\nSitemap: {$baseUrl}/sitemap.xml\n";

        return response($content, 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }
}
