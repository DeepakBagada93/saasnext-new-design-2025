<?php

namespace Tests\Feature;

use Database\Seeders\AiProductSeeder;
use Database\Seeders\BlogPostSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PublicSiteTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_public_marketing_pages_render(): void
    {
        $this->seed(AiProductSeeder::class);
        $this->seed(BlogPostSeeder::class);

        $pages = [
            '/' => 'Home',
            '/about' => 'About',
            '/services' => 'Services',
            '/portfolio' => 'Portfolio',
            '/contact' => 'Contact',
            '/book' => 'Book',
            '/store' => 'Store/Index',
            '/store/customer-support-lead-agent' => 'Store/Show',
            '/blog' => 'Blog/Index',
            '/blog/why-most-ai-agents-fail-in-production' => 'Blog/Show',
            '/ai-agents' => 'ServiceLanding',
            '/agentic-websites' => 'ServiceLanding',
            '/mcp-development' => 'ServiceLanding',
            '/privacy-policy' => 'Legal',
            '/terms-of-service' => 'Legal',
            '/shipping-policy' => 'Legal',
            '/cancellation-and-refund-policy' => 'Legal',
        ];

        foreach ($pages as $url => $component) {
            $this->get($url)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page->component($component));
        }

        $this->get('/portfolio/proj-23')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('PortfolioDetail'));
    }

    public function test_sitemap_lists_live_marketing_routes(): void
    {
        $this->seed(AiProductSeeder::class);
        $this->seed(BlogPostSeeder::class);

        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertSee('/ai-agents', false)
            ->assertSee('/agentic-websites', false)
            ->assertSee('/mcp-development', false)
            ->assertSee('/store', false)
            ->assertSee('/blog', false)
            ->assertDontSee('/documentation', false);
    }

    public function test_public_documentation_page_redirects_to_contact(): void
    {
        $this->get('/documentation')->assertRedirect('/contact');
    }

    public function test_contact_form_accepts_a_qualified_project_brief(): void
    {
        $this->post('/contact', [
            'name' => 'Aarti Shah',
            'email' => 'aarti@example.com',
            'company' => 'Shah Textiles',
            'service' => 'AI automation',
            'budget' => '₹1,50,000 – ₹3,00,000',
            'timeline' => 'In 1–3 months',
            'message' => 'We want to automate invoice follow-ups and WhatsApp lead routing.',
        ])
            ->assertRedirect()
            ->assertSessionHas('success');
    }

    public function test_contact_form_rejects_an_invalid_email(): void
    {
        $this->post('/contact', [
            'name' => 'Aarti Shah',
            'email' => 'not-an-email',
            'message' => 'Hello',
        ])->assertSessionHasErrors('email');
    }
}
