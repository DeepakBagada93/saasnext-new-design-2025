<?php

namespace Tests\Feature;

use App\Mail\CustomBuildRequestConfirmation;
use App\Mail\ServiceRequestReceived;
use App\Mail\StorePurchaseConfirmation;
use App\Models\AiProduct;
use App\Models\Invoice;
use App\Models\Order;
use App\Models\ServiceRequest;
use App\Models\User;
use App\Models\UserLibrary;
use Database\Seeders\AiProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ClientStoreTest extends TestCase
{
    use RefreshDatabase;

    private function client(): User
    {
        $this->seed(AiProductSeeder::class);

        return User::factory()->create(['role' => User::ROLE_CLIENT]);
    }

    public function test_store_catalog_and_product_detail_render(): void
    {
        $client = $this->client();
        $product = AiProduct::query()->where('category', 'plugin')->firstOrFail();

        $this->actingAs($client)
            ->get('/client/store')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Client/Store/Index')
                ->has('products')
                ->has('categories')
                ->where('stats.products', AiProduct::query()->count())
            );

        $this->actingAs($client)
            ->get("/client/store/{$product->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Client/Store/Show')
                ->where('product.slug', $product->slug)
                ->where('product.owned', false)
                ->has('related')
            );
    }

    public function test_checkout_creates_an_order_invoice_and_library_entry(): void
    {
        Mail::fake();

        $client = $this->client();
        $product = AiProduct::query()->where('category', 'agentic_website')->firstOrFail();

        $response = $this->actingAs($client)->post("/client/store/{$product->slug}/checkout");

        $response->assertRedirect(route('client.library', absolute: false));

        $order = Order::query()->where('user_id', $client->id)->firstOrFail();

        $this->assertSame($product->id, $order->ai_product_id);
        $this->assertSame('pending', $order->payment_status);
        $this->assertNotEmpty($order->license_key);

        $this->assertDatabaseHas('user_library', [
            'user_id' => $client->id,
            'ai_product_id' => $product->id,
            'order_id' => $order->id,
            'license_key' => $order->license_key,
        ]);

        $this->assertDatabaseHas('invoices', [
            'user_id' => $client->id,
            'status' => 'unpaid',
        ]);

        Mail::assertSent(StorePurchaseConfirmation::class);
    }

    public function test_a_product_cannot_be_purchased_twice(): void
    {
        $client = $this->client();
        $product = AiProduct::query()->firstOrFail();

        UserLibrary::query()->create([
            'user_id' => $client->id,
            'ai_product_id' => $product->id,
            'order_id' => Order::query()->create([
                'order_number' => Order::nextNumber(),
                'user_id' => $client->id,
                'ai_product_id' => $product->id,
                'amount' => $product->price_inr,
                'currency' => 'INR',
                'payment_status' => 'completed',
                'license_key' => 'SN-LIC-EXISTING01',
            ])->id,
            'license_key' => 'SN-LIC-EXISTING01',
        ]);

        $this->actingAs($client)
            ->post("/client/store/{$product->slug}/checkout")
            ->assertRedirect(route('client.library', absolute: false));

        $this->assertSame(1, Order::query()->where('user_id', $client->id)->count());
        $this->assertSame(0, Invoice::query()->where('user_id', $client->id)->count());
    }

    public function test_client_can_submit_a_custom_build_brief(): void
    {
        Mail::fake();

        $client = $this->client();

        $response = $this->actingAs($client)->post('/client/store/custom-request', [
            'email' => 'founder@acme.test',
            'company' => 'Acme Labs',
            'project_type' => 'ai_automation',
            'budget_range' => '₹50,000 – ₹1,00,000',
            'timeline' => 'standard',
            'description' => 'Automate invoice reminders and route overdue accounts to our finance team.',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $serviceRequest = ServiceRequest::query()->where('user_id', $client->id)->firstOrFail();

        $this->assertSame('ai_agent', $serviceRequest->service_type);
        $this->assertSame('founder@acme.test', $serviceRequest->metadata['contact_email']);
        $this->assertSame('client_store', $serviceRequest->metadata['submitted_from']);

        Mail::assertSent(ServiceRequestReceived::class);
        Mail::assertSent(CustomBuildRequestConfirmation::class);
    }

    public function test_custom_build_brief_requires_valid_contact_details(): void
    {
        $client = $this->client();

        $this->actingAs($client)
            ->from('/client/store')
            ->post('/client/store/custom-request', [
                'email' => 'not-an-email',
                'project_type' => 'agentic_website',
                'budget_range' => 'Under ₹25,000',
                'timeline' => 'standard',
                'description' => 'Too short',
            ])
            ->assertRedirect('/client/store')
            ->assertSessionHasErrors(['email', 'description']);
    }

    public function test_guests_and_admins_cannot_open_the_client_store(): void
    {
        $this->get('/client/store')->assertRedirect('/login');

        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

        $this->actingAs($admin)->get('/client/store')->assertForbidden();
    }
}
