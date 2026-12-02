<?php

namespace Tests\Feature;

use App\Models\Invoice;
use App\Models\Project;
use App\Models\User;
use Database\Seeders\AiProductSeeder;
use Database\Seeders\DemoClientSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ClientPortalTest extends TestCase
{
    use RefreshDatabase;

    private function demoClient(): User
    {
        $this->seed(AiProductSeeder::class);
        $this->seed(DemoClientSeeder::class);

        return User::where('email', 'client@saasnext.in')->firstOrFail();
    }

    public function test_client_portal_pages_render(): void
    {
        $client = $this->demoClient();

        $pages = [
            '/client/dashboard' => 'Client/Home',
            '/client/agents' => 'Client/Agents',
            '/client/library' => 'Client/Library',
            '/client/projects' => 'Client/Projects',
            '/client/requests' => 'Client/Requests',
            '/client/billing' => 'Client/Billing',
            '/client/documents' => 'Client/Documents',
            '/client/settings' => 'Client/Settings',
        ];

        foreach ($pages as $url => $component) {
            $this->actingAs($client)
                ->get($url)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page->component($component));
        }
    }

    public function test_project_and_invoice_detail_pages_render(): void
    {
        $client = $this->demoClient();

        $project = Project::where('user_id', $client->id)->firstOrFail();
        $invoice = Invoice::where('user_id', $client->id)->firstOrFail();

        $this->actingAs($client)
            ->get("/client/projects/{$project->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Client/ProjectDetail')
                ->has('project.milestones')
                ->has('activity')
            );

        $this->actingAs($client)
            ->get("/client/billing/{$invoice->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Client/InvoiceDetail')
                ->has('invoice.items')
            );
    }

    public function test_client_can_submit_a_service_request(): void
    {
        $client = $this->demoClient();

        $response = $this->actingAs($client)->post('/client/requests', [
            'service_type' => 'mcp_development',
            'description' => 'Build an MCP server that connects Claude Desktop to our internal PostgreSQL warehouse.',
            'integrations' => ['PostgreSQL', 'Custom API'],
            'timeline' => 'rush',
            'budget_range' => '₹50,000 – ₹70,000',
        ]);

        $response->assertRedirect()->assertSessionHas('success');

        $this->assertDatabaseHas('service_requests', [
            'user_id' => $client->id,
            'service_type' => 'mcp_development',
            'status' => 'pending',
        ]);
    }

    public function test_client_cannot_read_another_clients_invoice(): void
    {
        $client = $this->demoClient();
        $other = User::factory()->create(['role' => 'client', 'email_verified_at' => now()]);

        $invoice = Invoice::where('user_id', $client->id)->firstOrFail();

        $this->actingAs($other)
            ->get("/client/billing/{$invoice->id}")
            ->assertNotFound();
    }

    public function test_admin_cannot_access_client_portal(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
            'email_verified_at' => now(),
        ]);

        $this->actingAs($admin)
            ->get('/client/dashboard')
            ->assertForbidden();
    }

    public function test_catalog_api_is_public_and_returns_products(): void
    {
        $this->seed(AiProductSeeder::class);

        $this->getJson('/api/catalog')
            ->assertOk()
            ->assertJsonStructure([
                'provider',
                'count',
                'products' => [
                    ['slug', 'title', 'category', 'price_inr', 'url'],
                ],
            ]);
    }

    public function test_sitemap_and_robots_are_dynamic(): void
    {
        $this->seed(AiProductSeeder::class);

        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml')
            ->assertSee('customer-support-lead-agent', false)
            ->assertSee('/store', false);

        $this->get('/robots.txt')
            ->assertOk()
            ->assertSee('Disallow: /admin/', false)
            ->assertSee('Sitemap:', false);
    }

    public function test_public_booking_api_creates_a_consultation(): void
    {
        $response = $this->postJson('/api/bookings', [
            'client_name' => 'Priya Shah',
            'client_email' => 'priya@example.com',
            'whatsapp' => '+91 9000000002',
            'company_name' => 'Priya Studio',
            'service' => 'MCP server architecture',
            'date' => now()->addDays(2)->toDateString(),
            'time_slot' => '12:00 – 12:30',
            'description' => 'Need an MCP server for our analytics warehouse.',
        ]);

        $response->assertCreated()->assertJsonPath('booking.status', 'confirmed');

        $this->assertDatabaseHas('meeting_requests', [
            'client_email' => 'priya@example.com',
            'status' => 'confirmed',
        ]);
    }
}
