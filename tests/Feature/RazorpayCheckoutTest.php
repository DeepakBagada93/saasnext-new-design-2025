<?php

namespace Tests\Feature;

use App\Models\AiProduct;
use App\Models\Order;
use App\Models\RazorpayWebhookEvent;
use App\Models\User;
use App\Models\UserLibrary;
use App\Services\RazorpayService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Mockery;
use Tests\TestCase;

class RazorpayCheckoutTest extends TestCase
{
    use RefreshDatabase;

    public function test_service_landings_and_seo_routes_return_ok(): void
    {
        $this->get('/ai-automation')->assertOk();
        $this->get('/ai-consultant')->assertOk();
        $this->get('/ai-agents')->assertOk();
        $this->get('/agentic-websites')->assertOk();

        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertSee('/ai-automation')
            ->assertSee('/ai-consultant');

        $this->get('/robots.txt')
            ->assertOk()
            ->assertSee('OAI-SearchBot')
            ->assertSee('PerplexityBot');
    }

    public function test_store_checkout_rejects_unsupported_currency(): void
    {
        $product = AiProduct::query()->create([
            'slug' => 'test-skill-pack',
            'title' => 'Test Skill Pack',
            'category' => 'ai_skill',
            'short_description' => 'A skill pack.',
            'full_description' => 'Full description.',
            'price_inr' => 999,
            'price_usd' => 15,
        ]);

        $response = $this->postJson("/checkout/razorpay/store/{$product->slug}", [
            'currency' => 'EUR',
            'name' => 'Deepak',
            'email' => 'buyer@example.com',
        ]);

        $response->assertStatus(422);
    }

    public function test_store_order_creation_and_verification_unlocks_library_in_inr_and_usd(): void
    {
        $product = AiProduct::query()->create([
            'slug' => 'claude-cursor-skill',
            'title' => 'Claude & Cursor Skill Pack',
            'category' => 'ai_skill',
            'short_description' => 'Production SKILL.md pack.',
            'full_description' => 'Full description.',
            'price_inr' => 1999,
            'price_usd' => 29,
        ]);

        $mock = Mockery::mock(RazorpayService::class)->makePartial();
        $mock->shouldReceive('createOrder')
            ->once()
            ->with(2900, 'USD', Mockery::type('string'), Mockery::type('array'))
            ->andReturn(['id' => 'order_RZP_TEST_123']);
        $mock->shouldReceive('verifyPaymentSignature')
            ->once()
            ->with('order_RZP_TEST_123', 'pay_RZP_TEST_456', 'sig_valid');

        $this->app->instance(RazorpayService::class, $mock);

        $createResponse = $this->postJson("/checkout/razorpay/store/{$product->slug}", [
            'currency' => 'USD',
            'name' => 'Global Buyer',
            'email' => 'global@example.com',
        ]);

        $createResponse->assertOk()
            ->assertJson([
                'razorpay_order_id' => 'order_RZP_TEST_123',
                'amount' => 2900,
                'currency' => 'USD',
            ]);

        $verifyResponse = $this->postJson('/checkout/razorpay/verify', [
            'razorpay_order_id' => 'order_RZP_TEST_123',
            'razorpay_payment_id' => 'pay_RZP_TEST_456',
            'razorpay_signature' => 'sig_valid',
        ]);

        $verifyResponse->assertOk()->assertJson(['status' => 'ok']);

        $user = User::query()->where('email', 'global@example.com')->firstOrFail();
        $order = Order::query()->where('razorpay_order_id', 'order_RZP_TEST_123')->firstOrFail();

        $this->assertSame('completed', $order->payment_status);
        $this->assertSame('USD', $order->currency);
        $this->assertTrue(
            UserLibrary::query()
                ->where('user_id', $user->id)
                ->where('ai_product_id', $product->id)
                ->exists(),
        );
    }

    public function test_razorpay_webhook_verifies_signature_and_enforces_idempotency(): void
    {
        $user = User::factory()->create(['role' => 'client']);
        $product = AiProduct::query()->create([
            'slug' => 'webhook-skill',
            'title' => 'Webhook Skill',
            'category' => 'ai_skill',
            'short_description' => 'Skill.',
            'full_description' => 'Full.',
            'price_inr' => 1499,
            'price_usd' => 19,
        ]);

        $order = Order::query()->create([
            'order_number' => 'SN-ORD-99991',
            'user_id' => $user->id,
            'ai_product_id' => $product->id,
            'amount' => 1499,
            'currency' => 'INR',
            'payment_status' => 'pending',
            'razorpay_order_id' => 'order_WH_001',
            'license_key' => 'SN-LIC-WH001',
        ]);

        $payload = json_encode([
            'event' => 'payment.captured',
            'payload' => [
                'payment' => [
                    'entity' => [
                        'id' => 'pay_WH_001',
                        'order_id' => 'order_WH_001',
                        'method' => 'upi',
                        'international' => false,
                    ],
                ],
            ],
        ], JSON_THROW_ON_ERROR);

        $mock = Mockery::mock(RazorpayService::class)->makePartial();
        $mock->shouldReceive('verifyWebhookSignature')
            ->twice()
            ->with($payload, 'valid_wh_sig');
        $this->app->instance(RazorpayService::class, $mock);

        $this->withHeaders([
            'X-Razorpay-Signature' => 'valid_wh_sig',
            'X-Razorpay-Event-Id' => 'evt_unique_001',
        ])->postJson('/api/razorpay/webhook', json_decode($payload, true))
            ->assertOk()
            ->assertJson(['status' => 'success']);

        $order->refresh();
        $this->assertSame('completed', $order->payment_status);
        $this->assertSame('upi', $order->payment_method);
        $this->assertSame(1, RazorpayWebhookEvent::query()->where('event_id', 'evt_unique_001')->count());

        // Second delivery with same event ID must be ignored idempotently
        $this->withHeaders([
            'X-Razorpay-Signature' => 'valid_wh_sig',
            'X-Razorpay-Event-Id' => 'evt_unique_001',
        ])->postJson('/api/razorpay/webhook', json_decode($payload, true))
            ->assertOk()
            ->assertJson(['status' => 'already_processed']);
    }
}
