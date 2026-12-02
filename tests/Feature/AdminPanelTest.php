<?php

namespace Tests\Feature;

use App\Models\AiProduct;
use App\Models\Invoice;
use App\Models\Package;
use App\Models\Project;
use App\Models\ServiceRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminPanelTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_away_from_the_admin_panel(): void
    {
        $this->get('/admin/analytics')->assertRedirect('/login');
    }

    public function test_clients_cannot_access_the_admin_panel(): void
    {
        $client = User::factory()->create(['role' => 'client']);

        $this->actingAs($client)->get('/admin/analytics')->assertForbidden();
    }

    public function test_admin_login_page_is_available(): void
    {
        $this->get('/admin-login')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Admin/Login'));
    }

    public function test_admins_can_view_the_admin_panel_pages(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $client = User::factory()->create(['role' => 'client']);

        $this->actingAs($admin)
            ->get('/admin/analytics')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Admin/Analytics'));

        $this->actingAs($admin)->get('/admin/clients')->assertOk();
        $this->actingAs($admin)->get("/admin/clients/{$client->id}")->assertOk();
        $this->actingAs($admin)->get('/admin/products')->assertOk();
        $this->actingAs($admin)->get('/admin/requests')->assertOk();
        $this->actingAs($admin)->get('/admin/projects')->assertOk();
        $this->actingAs($admin)->get('/admin/billing')->assertOk();
        $this->actingAs($admin)->get('/admin/settings/packages')->assertOk();
    }

    public function test_admin_can_create_and_update_a_quotation(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $client = User::factory()->create(['role' => 'client']);

        $this->actingAs($admin)
            ->post('/admin/billing', [
                'user_id' => $client->id,
                'currency' => 'INR',
                'status' => 'unpaid',
                'due_date' => now()->addDays(10)->toDateString(),
                'items' => [
                    ['description' => 'Discovery workshop', 'quantity' => 2, 'price' => 5000],
                ],
            ])
            ->assertRedirect();

        $invoice = Invoice::query()->firstOrFail();

        $this->assertSame('SN-INV-10001', $invoice->invoice_number);
        $this->assertSame(10000.0, (float) $invoice->amount);
        $this->assertSame($client->id, $invoice->user_id);

        $this->actingAs($admin)
            ->patch("/admin/billing/{$invoice->id}", [
                'user_id' => $client->id,
                'currency' => 'INR',
                'status' => 'paid',
                'due_date' => now()->addDays(10)->toDateString(),
                'items' => [
                    ['description' => 'Discovery workshop', 'quantity' => 2, 'price' => 5000],
                ],
            ])
            ->assertRedirect();

        $this->assertSame('paid', $invoice->fresh()->status);
    }

    public function test_admin_can_create_update_and_delete_a_product(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->post('/admin/products', [
                'title' => 'Test Agent Pack',
                'category' => 'ai_skill',
                'short_description' => 'A test skill pack.',
                'full_description' => 'Long form description for the test skill pack.',
                'price_inr' => 4999,
                'price_usd' => 99,
                'compatibility' => ['Claude Desktop', 'Cursor'],
                'features' => ['Feature one', 'Feature two'],
                'is_featured' => true,
                'sort_order' => 5,
                'download' => UploadedFile::fake()->create('pack.zip', 200),
            ])
            ->assertRedirect();

        $product = AiProduct::query()->firstOrFail();

        $this->assertSame('test-agent-pack', $product->slug);
        $this->assertSame(['Claude Desktop', 'Cursor'], $product->compatibility);
        $this->assertTrue($product->is_featured);
        $this->assertNotNull($product->download_file_path);
        Storage::disk('public')->assertExists($product->download_file_path);

        $this->actingAs($admin)
            ->post("/admin/products/{$product->slug}", [
                'title' => 'Updated Agent Pack',
                'category' => 'ai_skill',
                'short_description' => 'Updated short description.',
                'full_description' => 'Updated long description.',
                'price_inr' => 5999,
                'price_usd' => 119,
                'is_featured' => false,
                'sort_order' => 1,
            ])
            ->assertRedirect();

        $this->assertSame('Updated Agent Pack', $product->fresh()->title);
        $this->assertSame('updated-agent-pack', $product->fresh()->slug);

        $this->actingAs($admin)
            ->delete("/admin/products/{$product->fresh()->slug}")
            ->assertRedirect();

        $this->assertDatabaseMissing('ai_products', ['id' => $product->id]);
    }

    public function test_admin_can_triage_a_service_request(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $client = User::factory()->create(['role' => 'client']);

        $serviceRequest = ServiceRequest::create([
            'user_id' => $client->id,
            'service_type' => 'ai_agent',
            'description' => 'Automate our support inbox.',
            'budget_range' => '₹50k – ₹75k',
            'status' => 'pending',
        ]);

        $this->actingAs($admin)
            ->patch("/admin/requests/{$serviceRequest->id}", [
                'status' => 'in_progress',
                'quote_amount' => 75000,
                'quote_currency' => 'INR',
                'admin_notes' => 'Scope agreed on the call.',
            ])
            ->assertRedirect();

        $serviceRequest->refresh();

        $this->assertSame('in_progress', $serviceRequest->status);
        $this->assertSame(75000.0, (float) $serviceRequest->metadata['quote_amount']);
        $this->assertSame('Scope agreed on the call.', $serviceRequest->metadata['admin_notes']);
    }

    public function test_admin_can_manage_project_milestones(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $client = User::factory()->create(['role' => 'client']);

        $project = Project::create([
            'user_id' => $client->id,
            'title' => 'Support Agent Rollout',
            'status' => 'active',
        ]);

        $this->actingAs($admin)
            ->post("/admin/projects/{$project->id}/milestones", [
                'title' => 'Discovery workshop',
                'description' => 'Map the support workflow.',
                'status' => 'completed',
                'sort_order' => 1,
            ])
            ->assertRedirect();

        $milestone = $project->milestones()->firstOrFail();

        $this->assertSame('completed', $milestone->status);
        $this->assertNotNull($milestone->completed_at);
        $this->assertSame(100, $project->fresh()->completion());

        $this->actingAs($admin)
            ->post("/admin/projects/{$project->id}/milestones", [
                'title' => 'Agent build',
                'status' => 'pending',
                'sort_order' => 2,
            ])
            ->assertRedirect();

        $this->assertSame(50, $project->fresh()->completion());

        $this->actingAs($admin)
            ->patch("/admin/milestones/{$milestone->id}", [
                'title' => 'Discovery workshop (revised)',
                'status' => 'in_progress',
                'sort_order' => 1,
            ])
            ->assertRedirect();

        $this->assertSame('in_progress', $milestone->fresh()->status);
        $this->assertNull($milestone->fresh()->completed_at);

        $this->actingAs($admin)
            ->delete("/admin/milestones/{$milestone->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('project_milestones', ['id' => $milestone->id]);

        $this->actingAs($admin)
            ->patch("/admin/projects/{$project->id}/status", ['status' => 'on_hold'])
            ->assertRedirect();

        $this->assertSame('on_hold', $project->fresh()->status);
    }

    public function test_admin_can_create_update_and_delete_a_package(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->post('/admin/settings/packages', [
                'category' => 'AI Business OS',
                'title' => 'Test Package',
                'price' => '₹10,000',
                'price_usd' => '$120',
                'description' => 'A test package.',
                'features' => ['Feature one', 'Feature two'],
                'cta' => 'Get Started',
                'popular' => true,
                'sort_order' => 5,
            ])
            ->assertRedirect();

        $package = Package::query()->firstOrFail();

        $this->assertSame(['Feature one', 'Feature two'], $package->features);
        $this->assertTrue($package->popular);

        $this->actingAs($admin)
            ->patch("/admin/settings/packages/{$package->id}", [
                'category' => 'AI Business OS',
                'title' => 'Updated Package',
                'price' => '₹12,000',
                'price_usd' => '$140',
                'description' => 'Updated description.',
                'features' => ['Only feature'],
                'cta' => 'Book Now',
                'popular' => false,
                'sort_order' => 1,
            ])
            ->assertRedirect();

        $this->assertSame('Updated Package', $package->fresh()->title);

        $this->actingAs($admin)
            ->delete("/admin/settings/packages/{$package->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('packages', ['id' => $package->id]);
    }
}
