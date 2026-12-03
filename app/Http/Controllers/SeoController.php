<?php

namespace App\Http\Controllers;

use App\Models\AiProduct;
use App\Models\BlogPost;
use Illuminate\Http\Response;

class SeoController extends Controller
{
    /**
     * Dynamic XML sitemap covering marketing routes and the live AI catalog.
     */
    public function sitemap(): Response
    {
        $staticPages = [
            ['loc' => '/', 'priority' => '1.0', 'changefreq' => 'weekly'],
            ['loc' => '/ai-agents', 'priority' => '0.95', 'changefreq' => 'weekly'],
            ['loc' => '/agentic-websites', 'priority' => '0.95', 'changefreq' => 'weekly'],
            ['loc' => '/ai-automation', 'priority' => '0.95', 'changefreq' => 'weekly'],
            ['loc' => '/ai-consultant', 'priority' => '0.95', 'changefreq' => 'weekly'],
            ['loc' => '/mcp-development', 'priority' => '0.9', 'changefreq' => 'monthly'],
            ['loc' => '/store', 'priority' => '0.95', 'changefreq' => 'weekly'],
            ['loc' => '/blog', 'priority' => '0.9', 'changefreq' => 'weekly'],
            ['loc' => '/services', 'priority' => '0.8', 'changefreq' => 'monthly'],
            ['loc' => '/portfolio', 'priority' => '0.8', 'changefreq' => 'monthly'],
            ['loc' => '/about', 'priority' => '0.7', 'changefreq' => 'monthly'],
            ['loc' => '/contact', 'priority' => '0.7', 'changefreq' => 'monthly'],
            ['loc' => '/book', 'priority' => '0.7', 'changefreq' => 'monthly'],
            ['loc' => '/privacy-policy', 'priority' => '0.3', 'changefreq' => 'yearly'],
            ['loc' => '/terms-of-service', 'priority' => '0.3', 'changefreq' => 'yearly'],
            ['loc' => '/shipping-policy', 'priority' => '0.3', 'changefreq' => 'yearly'],
            ['loc' => '/cancellation-and-refund-policy', 'priority' => '0.3', 'changefreq' => 'yearly'],
        ];

        $portfolioIds = [
            'proj-1', 'proj-2', 'proj-3', 'proj-4', 'proj-5', 'proj-7', 'proj-9',
            'proj-12', 'proj-13', 'proj-14', 'proj-15', 'proj-16', 'proj-17', 'proj-18',
            'proj-19', 'proj-20', 'proj-21', 'proj-22', 'proj-23', 'proj-24', 'proj-26',
            'proj-27', 'proj-28', 'proj-29', 'proj-30', 'proj-31', 'proj-32', 'proj-33',
        ];

        $portfolioPages = collect($portfolioIds)->map(fn (string $id) => [
            'loc' => "/portfolio/{$id}",
            'priority' => '0.7',
            'changefreq' => 'monthly',
        ]);

        $products = AiProduct::query()
            ->orderBy('sort_order')
            ->get()
            ->map(fn (AiProduct $product) => [
                'loc' => "/store/{$product->slug}",
                'priority' => '0.8',
                'changefreq' => 'weekly',
                'lastmod' => $product->updated_at?->toAtomString(),
            ]);

        $urls = collect($staticPages)
            ->merge($portfolioPages)
            ->merge($products);

        $posts = BlogPost::query()
            ->published()
            ->latestFirst()
            ->get()
            ->map(fn (BlogPost $post) => [
                'loc' => "/blog/{$post->slug}",
                'priority' => '0.8',
                'changefreq' => 'monthly',
                'lastmod' => $post->updated_at?->toAtomString(),
            ]);

        $urls = $urls->merge($posts);

        $xml = '<?xml version="1.0" encoding="UTF-8"?>'
            .'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';

        foreach ($urls as $url) {
            $xml .= '<url>';
            $xml .= '<loc>'.htmlspecialchars(url($url['loc']), ENT_XML1).'</loc>';
            if (! empty($url['lastmod'])) {
                $xml .= '<lastmod>'.$url['lastmod'].'</lastmod>';
            }
            $xml .= '<changefreq>'.$url['changefreq'].'</changefreq>';
            $xml .= '<priority>'.$url['priority'].'</priority>';
            $xml .= '</url>';
        }

        $xml .= '</urlset>';

        return response($xml, 200, ['Content-Type' => 'application/xml']);
    }

    public function robots(): Response
    {
        $content = implode("\n", [
            'User-agent: *',
            'Allow: /',
            'Disallow: /admin/',
            'Disallow: /client/',
            'Disallow: /api/',
            'Disallow: /dashboard',
            'Disallow: /profile',
            '',
            'User-agent: GPTBot',
            'Allow: /',
            '',
            'User-agent: OAI-SearchBot',
            'Allow: /',
            '',
            'User-agent: ChatGPT-User',
            'Allow: /',
            '',
            'User-agent: PerplexityBot',
            'Allow: /',
            '',
            'User-agent: ClaudeBot',
            'Allow: /',
            '',
            'User-agent: Claude-Web',
            'Allow: /',
            '',
            'User-agent: Google-Extended',
            'Allow: /',
            '',
            'User-agent: Applebot-Extended',
            'Allow: /',
            '',
            'User-agent: anthropic-ai',
            'Allow: /',
            '',
            'Sitemap: '.url('/sitemap.xml'),
            '# LLM Context: '.url('/llms.txt'),
            '',
        ]);

        return response($content, 200, ['Content-Type' => 'text/plain']);
    }
}
