<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\AiProduct;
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

    public function show(AiProduct $product): Response
    {
        return Inertia::render('Store/Show', [
            'product' => $this->toArray($product),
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
            'price_usd' => (float) $product->price_usd,
            'compatibility' => $product->compatibility ?? [],
            'features' => $product->features ?? [],
            'demo_url' => $product->demo_url,
            'github_repo_url' => $product->github_repo_url,
            'is_featured' => (bool) $product->is_featured,
            'url' => route('store.show', $product),
        ];
    }
}
