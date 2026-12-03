<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\AiProduct;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        $featuredProducts = AiProduct::query()
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->take(6)
            ->get()
            ->map(fn (AiProduct $product) => [
                'slug' => $product->slug,
                'title' => $product->title,
                'category' => $product->category,
                'category_label' => $product->categoryLabel(),
                'short_description' => $product->short_description,
                'price_inr' => (float) $product->price_inr,
                'compare_price_inr' => $product->compare_price_inr !== null ? (float) $product->compare_price_inr : null,
                'price_usd' => (float) $product->price_usd,
                'compare_price_usd' => $product->compare_price_usd !== null ? (float) $product->compare_price_usd : null,
                'compatibility' => $product->compatibility ?? [],
                'is_featured' => (bool) $product->is_featured,
                'url' => route('store.show', $product),
            ]);

        return Inertia::render('Home', [
            'offers' => config('offers'),
            'featuredProducts' => $featuredProducts,
        ]);
    }
}
