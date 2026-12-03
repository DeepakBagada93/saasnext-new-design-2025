<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCustomBuildRequest;
use App\Mail\CustomBuildRequestConfirmation;
use App\Mail\ServiceRequestReceived;
use App\Mail\StorePurchaseConfirmation;
use App\Models\AiProduct;
use App\Models\Invoice;
use App\Models\Order;
use App\Models\ServiceRequest;
use App\Models\User;
use App\Models\UserLibrary;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class StoreController extends Controller
{
    /**
     * Map a store project type onto a commissionable service type.
     */
    private const SERVICE_TYPE_MAP = [
        'agentic_website' => 'agentic_website',
        'prebuilt_agent' => 'ai_agent',
        'ai_automation' => 'ai_agent',
        'plugin' => 'custom_api',
        'ai_skill' => 'custom_api',
        'mcp_server' => 'mcp_development',
        'enterprise_ai_os' => 'enterprise_ai_os',
        'other' => 'custom_api',
    ];

    public function index(Request $request): Response
    {
        $user = $request->user();
        $ownedIds = $this->ownedProductIds($user);

        $products = AiProduct::query()
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->orderBy('title')
            ->get();

        return Inertia::render('Client/Store/Index', [
            'products' => $products
                ->map(fn (AiProduct $product): array => $this->productPayload($product, in_array($product->id, $ownedIds, true)))
                ->values(),
            'categories' => collect(AiProduct::CATEGORIES)
                ->map(fn (string $label, string $value): array => [
                    'value' => $value,
                    'label' => $label,
                    'count' => $products->where('category', $value)->count(),
                ])
                ->values(),
            'stats' => [
                'products' => $products->count(),
                'owned' => count($ownedIds),
                'categories' => count(AiProduct::CATEGORIES),
                'instant_delivery' => true,
            ],
            'customBuild' => $this->customBuildOptions($user),
        ]);
    }

    public function show(Request $request, AiProduct $product): Response
    {
        $user = $request->user();
        $ownedIds = $this->ownedProductIds($user);

        $related = AiProduct::query()
            ->where('category', $product->category)
            ->whereKeyNot($product->id)
            ->orderBy('sort_order')
            ->take(3)
            ->get();

        return Inertia::render('Client/Store/Show', [
            'product' => $this->productPayload($product, in_array($product->id, $ownedIds, true)),
            'related' => $related
                ->map(fn (AiProduct $relatedProduct): array => $this->productPayload($relatedProduct, in_array($relatedProduct->id, $ownedIds, true)))
                ->values(),
            'customBuild' => $this->customBuildOptions($user),
        ]);
    }

    public function checkout(Request $request, AiProduct $product): RedirectResponse
    {
        $user = $request->user();

        $alreadyOwned = $user->library()
            ->where('ai_product_id', $product->id)
            ->exists();

        if ($alreadyOwned) {
            return redirect()
                ->route('client.library')
                ->with('success', 'This product is already in your Digital Library.');
        }

        $licenseKey = $this->uniqueLicenseKey();

        $order = DB::transaction(function () use ($user, $product, $licenseKey): Order {
            $amount = (float) $product->price_inr;

            $order = Order::query()->create([
                'order_number' => Order::nextNumber(),
                'user_id' => $user->id,
                'ai_product_id' => $product->id,
                'amount' => $amount,
                'currency' => 'INR',
                'payment_status' => $amount > 0 ? 'pending' : 'completed',
                'license_key' => $licenseKey,
            ]);

            Invoice::query()->create([
                'invoice_number' => Invoice::nextNumber(),
                'user_id' => $user->id,
                'amount' => $amount,
                'currency' => 'INR',
                'status' => 'unpaid',
                'due_date' => now()->addDays(7)->toDateString(),
                'items' => [
                    [
                        'description' => $product->title,
                        'quantity' => 1,
                        'price' => $amount,
                        'amount' => $amount,
                    ],
                ],
            ]);

            UserLibrary::query()->create([
                'user_id' => $user->id,
                'ai_product_id' => $product->id,
                'order_id' => $order->id,
                'license_key' => $licenseKey,
                'download_count' => 0,
            ]);

            return $order;
        });

        $this->sendPurchaseConfirmation($order, $user);

        return redirect()
            ->route('client.library')
            ->with('success', "Order {$order->order_number} placed. Your invoice is ready in Billing and “{$product->title}” is now unlocked in your Digital Library.");
    }

    public function customRequest(StoreCustomBuildRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        $serviceRequest = ServiceRequest::query()->create([
            'user_id' => $user->id,
            'service_type' => self::SERVICE_TYPE_MAP[$validated['project_type']] ?? 'custom_api',
            'description' => $validated['description'],
            'budget_range' => $validated['budget_range'],
            'status' => 'pending',
            'metadata' => [
                'contact_email' => $validated['email'],
                'contact_name' => $user->full_name,
                'company' => $validated['company'] ?? $user->company_name,
                'project_type' => $validated['project_type'],
                'project_type_label' => StoreCustomBuildRequest::PROJECT_TYPES[$validated['project_type']],
                'timeline' => $validated['timeline'],
                'integrations' => [],
                'submitted_from' => 'client_store',
            ],
        ]);

        if (filled(config('mail.admin_address'))) {
            try {
                Mail::to(config('mail.admin_address'))->send(new ServiceRequestReceived($serviceRequest));
            } catch (\Throwable $exception) {
                report($exception);
            }
        }

        try {
            Mail::to($validated['email'])->send(new CustomBuildRequestConfirmation($serviceRequest));
        } catch (\Throwable $exception) {
            report($exception);
        }

        return back()->with(
            'success',
            "Brief received. We will email a scoped proposal to {$validated['email']} within one business day.",
        );
    }

    /**
     * @return array<int, int>
     */
    private function ownedProductIds(User $user): array
    {
        return $user->library()
            ->pluck('ai_product_id')
            ->map(fn ($id): int => (int) $id)
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function productPayload(AiProduct $product, bool $owned): array
    {
        return [
            'id' => $product->id,
            'slug' => $product->slug,
            'title' => $product->title,
            'category' => $product->category,
            'category_label' => $product->categoryLabel(),
            'short_description' => $product->short_description,
            'full_description' => $product->full_description,
            'price_inr' => (float) $product->price_inr,
            'compare_price_inr' => $product->compare_price_inr !== null ? (float) $product->compare_price_inr : null,
            'price_usd' => (float) $product->price_usd,
            'compare_price_usd' => $product->compare_price_usd !== null ? (float) $product->compare_price_usd : null,
            'compatibility' => $product->compatibility ?? [],
            'features' => $product->features ?? [],
            'demo_url' => $product->demo_url,
            'github_repo_url' => $product->github_repo_url,
            'is_featured' => (bool) $product->is_featured,
            'owned' => $owned,
            'download_url' => $owned && $product->download_file_path
                ? Storage::disk('public')->url($product->download_file_path)
                : null,
            'url' => route('client.store.show', $product),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function customBuildOptions(User $user): array
    {
        return [
            'projectTypes' => collect(StoreCustomBuildRequest::PROJECT_TYPES)
                ->map(fn (string $label, string $value): array => ['value' => $value, 'label' => $label])
                ->values(),
            'budgets' => StoreCustomBuildRequest::BUDGETS,
            'timelines' => collect(StoreCustomBuildRequest::TIMELINES)
                ->map(fn (string $label, string $value): array => ['value' => $value, 'label' => $label])
                ->values(),
            'defaults' => [
                'email' => $user->email,
                'company' => $user->company_name,
            ],
        ];
    }

    private function uniqueLicenseKey(): string
    {
        do {
            $licenseKey = 'SN-LIC-'.Str::upper(Str::random(12));
        } while (UserLibrary::query()->where('license_key', $licenseKey)->exists());

        return $licenseKey;
    }

    private function sendPurchaseConfirmation(Order $order, User $user): void
    {
        try {
            Mail::to($user->email)->send(new StorePurchaseConfirmation($order->loadMissing('user', 'aiProduct')));
        } catch (\Throwable $exception) {
            report($exception);
        }
    }
}
