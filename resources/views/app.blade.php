<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="dark">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#030303">

        @php
            $seo = \App\Support\SeoManager::resolve(request());
            ob_start();
        @endphp
        @inertiaHead
        @php
            $ssrHead = ob_get_clean();
            preg_match('/<title[^>]*>(.*?)<\/title>/is', $ssrHead, $titleMatch);
            $ssrTitle = isset($titleMatch[1]) ? trim(html_entity_decode(strip_tags($titleMatch[1]), ENT_QUOTES, 'UTF-8')) : '';
            $pageTitle = ($ssrTitle !== '' && $ssrTitle !== config('app.name', 'SaaSNext'))
                ? $ssrTitle
                : $seo['title'];

            // Strip tags that we render authoritatively server-side to avoid duplicates when SSR is enabled.
            $ssrHead = preg_replace('/<title[^>]*>.*?<\/title>/is', '', $ssrHead);
            $ssrHead = preg_replace('/<meta[^>]+name=["\']description["\'][^>]*>/is', '', $ssrHead);
            $ssrHead = preg_replace('/<meta[^>]+property=["\']og:[^"\']+["\'][^>]*>/is', '', $ssrHead);
            $ssrHead = preg_replace('/<meta[^>]+name=["\']twitter:[^"\']+["\'][^>]*>/is', '', $ssrHead);
            $ssrHead = preg_replace('/<script[^>]+type=["\']application\/ld\+json["\'][^>]*>.*?<\/script>/is', '', $ssrHead);
        @endphp
        <title>{{ $pageTitle }}</title>
        <meta name="description" content="{{ $seo['description'] }}">
        <meta name="keywords" content="{{ $seo['keywords'] }}">
        <meta name="robots" content="{{ $seo['robots'] }}">
        <meta name="author" content="SaaSNext — Deepak Bagada">
        <link rel="icon" type="image/png" href="/icon.png" sizes="any">
        <link rel="apple-touch-icon" href="/icon.png">
        <link rel="canonical" href="{{ $seo['canonical'] }}">
        <link rel="alternate" type="text/plain" title="SaaSNext LLM Context" href="{{ url('/llms.txt') }}">

        <!-- Open Graph -->
        <meta property="og:locale" content="en_US">
        <meta property="og:site_name" content="SaaSNext">
        <meta property="og:type" content="{{ $seo['og_type'] }}">
        <meta property="og:title" content="{{ $pageTitle }}">
        <meta property="og:description" content="{{ $seo['description'] }}">
        <meta property="og:url" content="{{ $seo['canonical'] }}">
        <meta property="og:image" content="{{ $seo['og_image'] }}">
        <meta property="og:image:alt" content="{{ $seo['og_image_alt'] }}">
        @if(!empty($seo['published_time']))
            <meta property="article:published_time" content="{{ $seo['published_time'] }}">
        @endif
        @foreach($seo['tags'] as $tag)
            <meta property="article:tag" content="{{ $tag }}">
        @endforeach

        <!-- Twitter Card -->
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="{{ $pageTitle }}">
        <meta name="twitter:description" content="{{ $seo['description'] }}">
        <meta name="twitter:image" content="{{ $seo['og_image'] }}">
        <!-- Fonts: Space Grotesk (headings) + PT Sans (body) -->
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link
            href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400&family=Space+Grotesk:wght@400;500;600;700&display=swap"
            rel="stylesheet"
            media="print"
            onload="this.media='all'"
        >
        <noscript>
            <link
                href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400&family=Space+Grotesk:wght@400;500;600;700&display=swap"
                rel="stylesheet"
            >
        </noscript>

        <!-- Google Analytics (GA4) + Google Ads (deferred until after load) -->
        <script>
            window.dataLayer = window.dataLayer || [];
            function gtag() { dataLayer.push(arguments); }
            window.addEventListener('load', function () {
                setTimeout(function () {
                    var s = document.createElement('script');
                    s.async = true;
                    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-7WV5GJXKXS';
                    document.head.appendChild(s);
                    gtag('js', new Date());
                    gtag('config', 'G-7WV5GJXKXS', { page_path: window.location.pathname });
                    gtag('config', 'AW-16689867019', { page_path: window.location.pathname });
                }, 1200);
            });
        </script>

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/Pages/{$page['component']}.tsx"])
        {!! $ssrHead !!}

        <script type="application/ld+json">
            {!! json_encode($seo['json_ld'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}
        </script>
    </head>
    <body class="font-body antialiased">
        @inertia
    </body>
</html>
