<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\AiProduct;
use App\Support\SeoManager;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StoreController extends Controller
{
    public function index(): Response
    {
        $products = AiProduct::query()
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->get()
            ->map(fn (AiProduct $product) => $this->toArray($product));

        return Inertia::render('Store/Index', [
            'products' => $products,
            'categories' => collect(AiProduct::CATEGORIES)
                ->map(fn (string $label, string $key) => ['value' => $key, 'label' => $label])
                ->values(),
        ]);
    }

    public function show(Request $request, AiProduct $product): Response
    {
        $vaultProduct = $product->slug === 'all-access-skill-vault'
            ? null
            : AiProduct::query()->where('slug', 'all-access-skill-vault')->first();

        $baseUrl = rtrim(config('app.url') ?: 'https://saasnext.in', '/');
        $productUrl = route('store.show', $product);

        SeoManager::set($request, [
            'title' => "{$product->title} — {$product->categoryLabel()} · SaaSNext AI Store",
            'description' => $product->short_description,
            'canonical' => $productUrl,
            'og_type' => 'product',
            'extra_graph' => [
                [
                    '@type' => 'Product',
                    'name' => $product->title,
                    'description' => $product->short_description,
                    'category' => $product->categoryLabel(),
                    'url' => $productUrl,
                    'brand' => ['@type' => 'Brand', 'name' => 'SaaSNext'],
                    'seller' => ['@id' => "{$baseUrl}/#organization"],
                    'offers' => [
                        [
                            '@type' => 'Offer',
                            'priceCurrency' => 'INR',
                            'price' => (float) $product->price_inr,
                            'availability' => 'https://schema.org/InStock',
                            'url' => $productUrl,
                        ],
                        [
                            '@type' => 'Offer',
                            'priceCurrency' => 'USD',
                            'price' => (float) $product->price_usd,
                            'availability' => 'https://schema.org/InStock',
                            'url' => $productUrl,
                        ],
                    ],
                ],
            ],
        ]);

        return Inertia::render('Store/Show', [
            'product' => $this->toArray($product),
            'vaultProduct' => $vaultProduct ? $this->toArray($vaultProduct) : null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function toArray(AiProduct $product): array
    {
        return [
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
            'url' => route('store.show', $product),
        ];
    }
}
