<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="dark">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#030303">

        @php ob_start(); @endphp
        @inertiaHead
        @php
            $ssrHead = ob_get_clean();
            preg_match('/<title[^>]*>(.*?)<\/title>/is', $ssrHead, $titleMatch);
            $pageTitle = $titleMatch[1] ?? config('app.name', 'SaaSNext');
            $ssrHead = preg_replace('/<title[^>]*>.*?<\/title>/is', '', $ssrHead);
        @endphp
        <title>{!! $pageTitle !!}</title>
        <link rel="icon" type="image/png" href="/icon.png" sizes="any">
        <link rel="apple-touch-icon" href="/icon.png">
        <link rel="canonical" href="{{ url()->current() }}">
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
            {!! json_encode([
                '@context' => 'https://schema.org',
                '@graph' => [
                    [
                        '@type' => 'WebSite',
                        '@id' => 'https://saasnext.in/#website',
                        'url' => 'https://saasnext.in',
                        'name' => 'SaaSNext',
                        'description' => 'AI Agent Development, Agentic Websites & Custom MCP Servers',
                        'publisher' => ['@id' => 'https://saasnext.in/#localbusiness'],
                    ],
                    [
                        '@type' => 'LocalBusiness',
                        '@id' => 'https://saasnext.in/#localbusiness',
                        'name' => 'SaaSNext',
                        'url' => 'https://saasnext.in',
                        'email' => 'ceo@saasnext.in',
                        'description' => 'SaaSNext builds autonomous AI agents, agentic websites, and custom Model Context Protocol (MCP) servers.',
                        'founder' => ['@type' => 'Person', 'name' => 'Deepak Bagada'],
                        'areaServed' => 'Worldwide',
                        'priceRange' => '$$',
                    ],
                    [
                        '@type' => 'Service',
                        'name' => 'AI Agent Development & Multi-Agent Orchestration',
                        'provider' => ['@id' => 'https://saasnext.in/#localbusiness'],
                        'url' => 'https://saasnext.in/ai-agents',
                    ],
                    [
                        '@type' => 'Service',
                        'name' => 'Agentic Websites & Autonomous Web Concierges',
                        'provider' => ['@id' => 'https://saasnext.in/#localbusiness'],
                        'url' => 'https://saasnext.in/agentic-websites',
                    ],
                    [
                        '@type' => 'Service',
                        'name' => 'Custom Model Context Protocol (MCP) Server Engineering',
                        'provider' => ['@id' => 'https://saasnext.in/#localbusiness'],
                        'url' => 'https://saasnext.in/mcp-development',
                    ],
                    [
                        '@type' => 'Service',
                        'name' => 'AI APIs & Enterprise RAG Pipeline Engineering',
                        'provider' => ['@id' => 'https://saasnext.in/#localbusiness'],
                        'url' => 'https://saasnext.in/services',
                    ],
                ],
            ], JSON_UNESCAPED_SLASHES) !!}
        </script>
    </head>
    <body class="font-body antialiased">
        @inertia
    </body>
</html>
