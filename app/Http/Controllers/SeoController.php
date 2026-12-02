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

        $products = AiProduct::query()
            ->orderBy('sort_order')
            ->get()
            ->map(fn (AiProduct $product) => [
                'loc' => "/store/{$product->slug}",
                'priority' => '0.8',
                'changefreq' => 'weekly',
                'lastmod' => $product->updated_at?->toAtomString(),
            ]);

        $urls = collect($staticPages)->merge($products);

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
            '',
            'User-agent: OAI-SearchBot',
            'Allow: /',
            '',
            'User-agent: PerplexityBot',
            'Allow: /',
            '',
            'User-agent: Claude-Web',
            'Allow: /',
            '',
            'Sitemap: '.url('/sitemap.xml'),
            '',
        ]);

        return response($content, 200, ['Content-Type' => 'text/plain']);
    }
}
