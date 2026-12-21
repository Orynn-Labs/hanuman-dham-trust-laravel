<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="h-full antialiased">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    @php
        $pageTitle = $seo['title'] ?? \App\Support\TrustCatalog::TRUST_NAME.' | Madhinath, Bareilly';
        $pageDesc = $seo['description'] ?? \App\Support\TrustCatalog::DESCRIPTION;
        $canonical = $seo['canonical'] ?? url()->current();
        $ogImage = $seo['image'] ?? url('/images/hero-mandir-banner.jpg');
        $jsonLd = $seo['jsonLd'] ?? \App\Support\TrustCatalog::jsonLd(url('/'));
    @endphp

    <title inertia>{{ $pageTitle }}</title>
    <meta name="description" content="{{ $pageDesc }}">
    <meta name="keywords" content="Shri Rameshwar Hanuman Dham Mandir Trust, Hanuman Mandir Bareilly, Madhinath Bareilly Temple, Religious Charitable Trust Bareilly, Annadan Seva Bareilly, Gau Seva Bareilly, NGO Bareilly Uttar Pradesh">
    <link rel="canonical" href="{{ $canonical }}">

    <meta property="og:type" content="website">
    <meta property="og:locale" content="{{ app()->getLocale() === 'hi' ? 'hi_IN' : 'en_IN' }}">
    <meta property="og:site_name" content="{{ \App\Support\TrustCatalog::TRUST_NAME }}">
    <meta property="og:title" content="{{ $pageTitle }}">
    <meta property="og:description" content="{{ $pageDesc }}">
    <meta property="og:url" content="{{ $canonical }}">
    <meta property="og:image" content="{{ $ogImage }}">

    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{{ $pageTitle }}">
    <meta name="twitter:description" content="{{ $pageDesc }}">
    <meta name="twitter:image" content="{{ $ogImage }}">

    <link rel="icon" href="/favicon.ico" type="image/x-icon" sizes="64x64">
    <link rel="icon" href="/images/favicon.png" type="image/png">
    <link rel="apple-touch-icon" href="/images/trust-logo.jpg">

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Lora:wght@500;600;700&family=Noto+Sans+Devanagari:wght@500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

    <script type="application/ld+json">{!! json_encode($jsonLd, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) !!}</script>

    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    @inertiaHead
</head>
<body class="min-h-full flex flex-col bg-background text-foreground selection:bg-primary/20 selection:text-maroon">
    @inertia
</body>
</html>
