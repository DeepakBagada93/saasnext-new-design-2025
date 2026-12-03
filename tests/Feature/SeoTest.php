<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeoTest extends TestCase
{
    use RefreshDatabase;
    public function test_public_pages_render_server_side_meta_title_description_and_json_ld(): void
    {
        $routes = [
            '/' => 'SaaSNext — AI Skill Store, MCP Servers & Autonomous AI Agents',
            '/services' => 'AI Services — Agentic Websites, AI Agents & Automation',
            '/ai-agents' => 'AI Agents & Automation',
            '/agentic-websites' => 'Agentic Websites',
            '/mcp-development' => 'MCP Server Development',
            '/portfolio' => 'Portfolio — AI & Web Engineering Case Studies',
            '/about' => 'About SaaSNext — AI Engineering & Autonomous Business OS',
            '/contact' => 'Contact SaaSNext — Start an AI Agent or Web Project',
            '/book' => 'Book a 30-Minute AI Strategy Call',
        ];

        foreach ($routes as $uri => $expectedTitlePart) {
            $response = $this->get($uri);
            $response->assertOk();

            $html = $response->getContent();
            $this->assertStringContainsString('<title>', $html, "Missing <title> on {$uri}");
            $this->assertStringContainsString($expectedTitlePart, $html, "Missing expected title on {$uri}");
            $this->assertMatchesRegularExpression(
                '/<meta\s+name="description"\s+content="[^"]{40,}"/i',
                $html,
                "Missing or empty meta description on {$uri}"
            );
            $this->assertStringContainsString('property="og:title"', $html, "Missing og:title on {$uri}");
            $this->assertStringContainsString('property="og:description"', $html, "Missing og:description on {$uri}");
            $this->assertStringContainsString('name="twitter:card"', $html, "Missing twitter:card on {$uri}");
            $this->assertStringContainsString('rel="canonical"', $html, "Missing canonical on {$uri}");
            $this->assertStringContainsString('application/ld+json', $html, "Missing JSON-LD on {$uri}");
        }
    }

    public function test_private_pages_render_noindex_robots_meta(): void
    {
        $response = $this->get('/login');
        $response->assertOk();
        $response->assertSee('name="robots" content="noindex, nofollow"', false);
    }

    public function test_robots_and_sitemap_include_ai_crawlers_and_portfolio(): void
    {
        $robots = $this->get('/robots.txt');
        $robots->assertOk();
        $robots->assertSee('PerplexityBot', false);
        $robots->assertSee('OAI-SearchBot', false);
        $robots->assertSee('ClaudeBot', false);
        $robots->assertSee('llms.txt', false);

        $sitemap = $this->get('/sitemap.xml');
        $sitemap->assertOk();
        $sitemap->assertSee('/portfolio/proj-1', false);
        $sitemap->assertSee('/ai-agents', false);
    }
}
