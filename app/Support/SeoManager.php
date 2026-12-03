<?php

namespace App\Support;

use Illuminate\Http\Request;

class SeoManager
{
    private const ATTRIBUTE_KEY = 'saasnext.seo_overrides';

    /**
     * Store route-specific SEO overrides on the current request.
     *
     * @param  array<string, mixed>  $overrides
     */
    public static function set(Request $request, array $overrides): void
    {
        $existing = $request->attributes->get(self::ATTRIBUTE_KEY, []);
        $request->attributes->set(self::ATTRIBUTE_KEY, array_merge($existing, $overrides));
    }

    /**
     * Resolve complete SEO, Open Graph, Twitter, and Schema.org JSON-LD metadata for the request.
     *
     * @return array{
     *   title: string,
     *   description: string,
     *   keywords: string,
     *   canonical: string,
     *   robots: string,
     *   og_type: string,
     *   og_image: string,
     *   og_image_alt: string,
     *   published_time: ?string,
     *   tags: array<int, string>,
     *   json_ld: array<string, mixed>
     * }
     */
    public static function resolve(Request $request): array
    {
        $path = '/'.ltrim($request->path(), '/');
        if ($path !== '/') {
            $path = rtrim($path, '/');
        }

        $overrides = $request->attributes->get(self::ATTRIBUTE_KEY, []);
        $defaults = self::defaultsForPath($path);

        $merged = array_merge($defaults, $overrides);

        $baseUrl = rtrim(config('app.url') ?: 'https://saasnext.in', '/');
        $canonical = $merged['canonical'] ?? ($baseUrl.($path === '/' ? '/' : $path));

        $defaultImage = $baseUrl.'/saaasnext.png';
        $ogImage = $merged['og_image'] ?? $defaultImage;
        if (is_string($ogImage) && str_starts_with($ogImage, '/')) {
            $ogImage = $baseUrl.$ogImage;
        }

        $extraGraph = $merged['extra_graph'] ?? [];
        $jsonLd = self::buildJsonLdGraph(
            baseUrl: $baseUrl,
            canonical: $canonical,
            path: $path,
            title: $merged['title'],
            description: $merged['description'],
            ogImage: $ogImage,
            extraGraph: $extraGraph,
        );

        return [
            'title' => $merged['title'],
            'description' => $merged['description'],
            'keywords' => $merged['keywords'],
            'canonical' => $canonical,
            'robots' => $merged['robots'],
            'og_type' => $merged['og_type'],
            'og_image' => $ogImage,
            'og_image_alt' => $merged['og_image_alt'] ?? 'SaaSNext — AI Engineering & Autonomous Business OS',
            'published_time' => $merged['published_time'] ?? null,
            'tags' => $merged['tags'] ?? [],
            'json_ld' => $jsonLd,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function defaultsForPath(string $path): array
    {
        $isPrivate = str_starts_with($path, '/admin')
            || str_starts_with($path, '/client')
            || in_array($path, [
                '/login',
                '/register',
                '/dashboard',
                '/profile',
                '/forgot-password',
                '/reset-password',
                '/verify-email',
                '/confirm-password',
            ], true);

        $robots = $isPrivate
            ? 'noindex, nofollow'
            : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

        $map = [
            '/' => [
                'title' => 'SaaSNext — AI Skill Store, MCP Servers & Autonomous AI Agents',
                'description' => 'SaaSNext builds production AI agents, agentic websites, custom MCP servers, and battle-tested AI skill packs with instant Razorpay UPI & USD checkout.',
                'keywords' => 'SaaSNext, AI agents, MCP servers, AI skill store, agentic websites, business automation, LangGraph, n8n workflows, Gujarat, India',
                'og_type' => 'website',
                'extra_graph' => [
                    self::faqSchema([
                        [
                            'question' => 'What does SaaSNext build?',
                            'answer' => 'SaaSNext engineers autonomous AI agents, agentic websites with built-in AI concierges, custom Model Context Protocol (MCP) servers, and ready-to-deploy AI skill packs and automation kits.',
                        ],
                        [
                            'question' => 'What is included in the SaaSNext AI Store?',
                            'answer' => 'Every digital product in the SaaSNext AI Store includes full source code, setup guides, MCP schemas or SKILL.md files, and instant download after Razorpay UPI or USD checkout.',
                        ],
                        [
                            'question' => 'Where is SaaSNext located and who do you serve?',
                            'answer' => 'SaaSNext is founded by Deepak Bagada in Junagadh, Gujarat, India, serving businesses across Ahmedabad, Gandhinagar, India, the USA, UK, and Dubai.',
                        ],
                    ]),
                ],
            ],
            '/services' => [
                'title' => 'AI Services — Agentic Websites, AI Agents & Automation · SaaSNext',
                'description' => 'Fixed-scope agentic websites, production AI agents, custom MCP servers, and workflow automation from SaaSNext with transparent pricing and runbooks.',
                'keywords' => 'AI agent development, agentic website development, MCP server engineering, business automation sprint, SaaSNext services',
                'og_type' => 'website',
            ],
            '/store' => [
                'title' => 'AI Store — Prebuilt AI Agents, MCP Servers & Skill Packs · SaaSNext',
                'description' => 'Buy production-ready AI agents, Model Context Protocol (MCP) servers, n8n automation blueprints, and AI skill packs with full source code and instant delivery.',
                'keywords' => 'AI store, buy AI agents, MCP server templates, AI skill packs, n8n blueprints, Razorpay UPI AI store',
                'og_type' => 'website',
                'extra_graph' => [
                    [
                        '@type' => 'CollectionPage',
                        'name' => 'SaaSNext AI Store',
                        'description' => 'Prebuilt AI agents, MCP servers, agentic website starter kits, and AI skill packs.',
                        'url' => 'https://saasnext.in/store',
                    ],
                ],
            ],
            '/blog' => [
                'title' => 'Blog & Insights — AI Agents, AEO, GEO & Automation · SaaSNext',
                'description' => 'Engineering field notes from SaaSNext on autonomous AI agents, agentic websites, MCP servers, Answer Engine Optimization (AEO), and GEO.',
                'keywords' => 'AI engineering blog, AEO optimization, GEO generative engine optimization, MCP servers guide, AI agents production',
                'og_type' => 'website',
            ],
            '/portfolio' => [
                'title' => 'Portfolio — AI & Web Engineering Case Studies · SaaSNext',
                'description' => 'Explore SaaSNext case studies across AI automation, e-commerce, healthcare, hospitality, and high-converting web engineering with measurable ROI.',
                'keywords' => 'SaaSNext portfolio, AI case studies, web development portfolio India, agentic website examples',
                'og_type' => 'website',
            ],
            '/about' => [
                'title' => 'About SaaSNext — AI Engineering & Autonomous Business OS',
                'description' => 'Meet SaaSNext, founded by Deepak Bagada in Gujarat, India. We build high-ROI autonomous AI agents, MCP servers, and agentic web systems worldwide.',
                'keywords' => 'About SaaSNext, Deepak Bagada, AI agency Junagadh, AI engineering India, autonomous business OS',
                'og_type' => 'website',
            ],
            '/contact' => [
                'title' => 'Contact SaaSNext — Start an AI Agent or Web Project',
                'description' => 'Share your AI agent, agentic website, MCP server, or automation scope with SaaSNext. Receive a fixed-price proposal and timeline within one business day.',
                'keywords' => 'Contact SaaSNext, hire AI engineer India, build AI agent quote, custom MCP server inquiry',
                'og_type' => 'website',
            ],
            '/book' => [
                'title' => 'Book a 30-Minute AI Strategy Call · SaaSNext',
                'description' => 'Schedule a 30-minute discovery call with a SaaSNext engineer. Pick your service, date, and time slot for a scoped AI agent or web automation plan.',
                'keywords' => 'Book AI consultation, SaaSNext strategy call, AI engineering discovery call',
                'og_type' => 'website',
            ],
        ];

        $entry = $map[$path] ?? [
            'title' => 'SaaSNext — AI Engineering, Agents & MCP Infrastructure',
            'description' => 'SaaSNext builds autonomous AI agents, agentic websites, custom MCP servers, and production AI skill packs for modern businesses worldwide.',
            'keywords' => 'SaaSNext, AI agents, MCP servers, agentic websites, AI automation',
            'og_type' => 'website',
        ];

        $entry['robots'] = $robots;

        return $entry;
    }

    /**
     * Build a complete Schema.org @graph tailored to the current page.
     *
     * @param  array<int, array<string, mixed>>  $extraGraph
     * @return array<string, mixed>
     */
    private static function buildJsonLdGraph(
        string $baseUrl,
        string $canonical,
        string $path,
        string $title,
        string $description,
        string $ogImage,
        array $extraGraph = [],
    ): array {
        $graph = [
            [
                '@type' => 'WebSite',
                '@id' => $baseUrl.'/#website',
                'url' => $baseUrl,
                'name' => 'SaaSNext',
                'description' => 'AI Engineering, Autonomous AI Agents, Agentic Websites & Custom MCP Servers',
                'publisher' => ['@id' => $baseUrl.'/#organization'],
                'inLanguage' => 'en',
            ],
            [
                '@type' => ['Organization', 'LocalBusiness'],
                '@id' => $baseUrl.'/#organization',
                'name' => 'SaaSNext',
                'alternateName' => 'SaaSNext AI Business OS',
                'url' => $baseUrl,
                'logo' => $baseUrl.'/icon.png',
                'image' => $ogImage,
                'email' => 'ceo@saasnext.in',
                'telephone' => '+91-7016179234',
                'description' => 'SaaSNext is an AI engineering and autonomous business infrastructure company building production AI agents, agentic websites, and custom Model Context Protocol (MCP) servers.',
                'founder' => [
                    '@type' => 'Person',
                    'name' => 'Deepak Bagada',
                    'url' => 'https://deepakbagada.in',
                ],
                'address' => [
                    '@type' => 'PostalAddress',
                    'addressLocality' => 'Junagadh',
                    'addressRegion' => 'Gujarat',
                    'addressCountry' => 'IN',
                ],
                'areaServed' => [
                    'Junagadh',
                    'Ahmedabad',
                    'Gandhinagar',
                    'Gujarat',
                    'India',
                    'United States',
                    'United Kingdom',
                    'United Arab Emirates',
                    'Worldwide',
                ],
                'priceRange' => '$$',
                'contactPoint' => [
                    '@type' => 'ContactPoint',
                    'contactType' => 'sales',
                    'email' => 'ceo@saasnext.in',
                    'telephone' => '+91-7016179234',
                    'availableLanguage' => ['English', 'Hindi', 'Gujarati'],
                ],
            ],
            [
                '@type' => 'WebPage',
                '@id' => $canonical.'#webpage',
                'url' => $canonical,
                'name' => $title,
                'description' => $description,
                'isPartOf' => ['@id' => $baseUrl.'/#website'],
                'about' => ['@id' => $baseUrl.'/#organization'],
                'inLanguage' => 'en',
            ],
        ];

        if ($path !== '/') {
            $graph[] = self::breadcrumbSchema($baseUrl, $path, $title);
        }

        if ($path === '/') {
            $graph[] = [
                '@type' => 'Service',
                'name' => 'AI Agent Development & Multi-Agent Orchestration',
                'provider' => ['@id' => $baseUrl.'/#organization'],
                'url' => $baseUrl.'/ai-agents',
            ];
            $graph[] = [
                '@type' => 'Service',
                'name' => 'Agentic Websites & Autonomous Web Concierges',
                'provider' => ['@id' => $baseUrl.'/#organization'],
                'url' => $baseUrl.'/agentic-websites',
            ];
            $graph[] = [
                '@type' => 'Service',
                'name' => 'Custom Model Context Protocol (MCP) Server Engineering',
                'provider' => ['@id' => $baseUrl.'/#organization'],
                'url' => $baseUrl.'/mcp-development',
            ];
        }

        foreach ($extraGraph as $node) {
            if (is_array($node) && $node !== []) {
                $graph[] = $node;
            }
        }

        return [
            '@context' => 'https://schema.org',
            '@graph' => $graph,
        ];
    }

    /**
     * @param  array<int, array{question: string, answer: string}>  $faqs
     * @return array<string, mixed>
     */
    public static function faqSchema(array $faqs): array
    {
        return [
            '@type' => 'FAQPage',
            'mainEntity' => array_map(static fn (array $faq): array => [
                '@type' => 'Question',
                'name' => $faq['question'],
                'acceptedAnswer' => [
                    '@type' => 'Answer',
                    'text' => $faq['answer'],
                ],
            ], $faqs),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function breadcrumbSchema(string $baseUrl, string $path, string $currentTitle): array
    {
        $segments = array_values(array_filter(explode('/', trim($path, '/'))));
        $items = [
            [
                '@type' => 'ListItem',
                'position' => 1,
                'name' => 'Home',
                'item' => $baseUrl.'/',
            ],
        ];

        $acc = '';
        $count = count($segments);
        foreach ($segments as $index => $segment) {
            $acc .= '/'.$segment;
            $isLast = $index === $count - 1;
            $name = $isLast
                ? trim(explode('·', explode('—', $currentTitle)[0])[0])
                : ucwords(str_replace('-', ' ', $segment));

            $items[] = [
                '@type' => 'ListItem',
                'position' => $index + 2,
                'name' => $name ?: ucwords($segment),
                'item' => $baseUrl.$acc,
            ];
        }

        return [
            '@type' => 'BreadcrumbList',
            'itemListElement' => $items,
        ];
    }
}
