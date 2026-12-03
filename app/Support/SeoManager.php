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
                'title' => 'SaaSNext — Best AI Agent, Agentic Website & Automation Company in Gujarat, India & Worldwide',
                'description' => 'SaaSNext is a premier AI engineering & website development company in Gujarat, India serving global clients. We build autonomous AI agents, agentic websites, custom MCP servers, and AI automation solutions.',
                'keywords' => 'best website development company in Gujarat, best website developer India, AI agent development company, agentic websites, AI automation agency India, AI automation solutions, custom MCP server development, AI engineering company Junagadh Ahmedabad Gandhinagar, SaaSNext',
                'og_type' => 'website',
                'extra_graph' => [
                    self::faqSchema([
                        [
                            'question' => 'Which is the best website development and AI agent company in Gujarat, India?',
                            'answer' => 'SaaSNext is a leading AI engineering and website development company based in Junagadh, Gujarat, India, serving Ahmedabad, Gandhinagar, Rajkot, and global clients across the USA, UK, and Dubai with agentic websites, autonomous AI agents, and custom MCP servers.',
                        ],
                        [
                            'question' => 'What AI automation solutions and services does SaaSNext build?',
                            'answer' => 'SaaSNext engineers autonomous AI agents (support, sales, operations, research), agentic websites with built-in AI concierges, custom Model Context Protocol (MCP) servers, n8n workflow automation, and ready-to-deploy AI skill packs.',
                        ],
                        [
                            'question' => 'What is included in the SaaSNext AI Store?',
                            'answer' => 'Every digital product in the SaaSNext AI Store includes full source code, setup guides, MCP schemas or SKILL.md files, and instant download after Razorpay UPI (INR) or USD checkout.',
                        ],
                        [
                            'question' => 'Does SaaSNext serve international clients outside India?',
                            'answer' => 'Yes. Founded by Deepak Bagada in Gujarat, India, SaaSNext delivers fixed-scope AI agents, agentic websites, and automation systems for businesses in India, the USA, UK, UAE (Dubai), and worldwide.',
                        ],
                    ]),
                ],
            ],
            '/services' => [
                'title' => 'AI Automation Solutions, Agentic Websites & AI Agents · SaaSNext India',
                'description' => 'Fixed-scope website development, autonomous AI agents, custom MCP servers, and AI automation solutions from SaaSNext in Gujarat, India for global teams.',
                'keywords' => 'AI automation solutions, best website development company Gujarat, AI agent development services India, agentic website agency, MCP server engineering, SaaSNext services',
                'og_type' => 'website',
            ],
            '/store' => [
                'title' => 'AI Store — Prebuilt AI Agents, MCP Servers & Skill Packs · SaaSNext',
                'description' => 'Buy production-ready AI agents, Model Context Protocol (MCP) servers, n8n automation blueprints, and AI skill packs with full source code and instant delivery.',
                'keywords' => 'AI store, buy AI agents, MCP server templates, AI skill packs, n8n automation blueprints, Razorpay UPI AI store, SaaSNext',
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
                'title' => 'Blog & Insights — AI Agents, Website Engineering, AEO & GEO · SaaSNext',
                'description' => 'Engineering field notes from SaaSNext on autonomous AI agents, agentic websites, MCP servers, Answer Engine Optimization (AEO), and GEO.',
                'keywords' => 'AI engineering blog, AEO optimization, GEO generative engine optimization, MCP servers guide, AI agents production, website development India',
                'og_type' => 'website',
            ],
            '/portfolio' => [
                'title' => 'Portfolio — Website Development & AI Automation Case Studies · SaaSNext',
                'description' => 'Explore SaaSNext case studies across AI automation, e-commerce, healthcare, hospitality, and high-converting website development in Gujarat, India & worldwide.',
                'keywords' => 'SaaSNext portfolio, best website developer case studies Gujarat, AI automation portfolio India, agentic website examples',
                'og_type' => 'website',
            ],
            '/about' => [
                'title' => 'About SaaSNext — Best AI Engineering & Website Development Company in Gujarat, India',
                'description' => 'Meet SaaSNext, founded by Deepak Bagada in Junagadh, Gujarat, India. We build high-ROI autonomous AI agents, agentic websites, MCP servers, and automation systems worldwide.',
                'keywords' => 'About SaaSNext, Deepak Bagada, best website developer Gujarat, AI agency Junagadh Ahmedabad Gandhinagar, AI engineering company India',
                'og_type' => 'website',
            ],
            '/contact' => [
                'title' => 'Contact SaaSNext — Hire AI Agent & Website Developers in India',
                'description' => 'Start your AI agent, agentic website, custom MCP server, or AI automation project with SaaSNext. Get a fixed-price proposal within one business day.',
                'keywords' => 'Contact SaaSNext, hire AI agent developer India, website development quote Gujarat, custom MCP server inquiry',
                'og_type' => 'website',
            ],
            '/book' => [
                'title' => 'Book a 30-Minute AI & Website Strategy Call · SaaSNext',
                'description' => 'Schedule a 30-minute discovery call with a SaaSNext engineer. Pick your service, date, and time slot for a scoped AI agent, website, or automation plan.',
                'keywords' => 'Book AI consultation, SaaSNext strategy call, AI automation discovery call India',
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
                    ['@type' => 'City', 'name' => 'Junagadh'],
                    ['@type' => 'City', 'name' => 'Ahmedabad'],
                    ['@type' => 'City', 'name' => 'Gandhinagar'],
                    ['@type' => 'City', 'name' => 'Rajkot'],
                    ['@type' => 'City', 'name' => 'Surat'],
                    ['@type' => 'City', 'name' => 'Vadodara'],
                    ['@type' => 'State', 'name' => 'Gujarat'],
                    ['@type' => 'Country', 'name' => 'India'],
                    ['@type' => 'Country', 'name' => 'United States'],
                    ['@type' => 'Country', 'name' => 'United Kingdom'],
                    ['@type' => 'Country', 'name' => 'United Arab Emirates'],
                    'Worldwide',
                ],
                'knowsAbout' => [
                    'Website Development',
                    'Agentic Websites',
                    'Autonomous AI Agents',
                    'Multi-Agent Systems',
                    'AI Automation Solutions',
                    'Model Context Protocol (MCP) Servers',
                    'LangGraph',
                    'n8n Workflow Automation',
                    'Answer Engine Optimization (AEO)',
                    'Generative Engine Optimization (GEO)',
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
