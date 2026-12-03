<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AiProduct;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Products/Index', [
            'products' => AiProduct::query()
                ->orderBy('sort_order')
                ->orderBy('title')
                ->get()
                ->map(fn (AiProduct $product): array => $this->toArray($product)),
            'categories' => collect(AiProduct::CATEGORIES)
                ->map(fn (string $label, string $value): array => [
                    'value' => $value,
                    'label' => $label,
                ])
                ->values(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateProduct($request);

        AiProduct::query()->create($this->attributes($request, $validated));

        return back()->with('success', 'Product created successfully.');
    }

    public function update(Request $request, AiProduct $product): RedirectResponse
    {
        $validated = $this->validateProduct($request, $product);

        $attributes = $this->attributes($request, $validated, $product);

        if (isset($attributes['download_file_path'])) {
            $this->deleteDownload($product->download_file_path);
        }

        $product->update($attributes);

        return back()->with('success', 'Product updated successfully.');
    }

    public function destroy(AiProduct $product): RedirectResponse
    {
        $this->deleteDownload($product->download_file_path);

        $product->delete();

        return back()->with('success', 'Product deleted successfully.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateProduct(Request $request, ?AiProduct $product = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                'alpha_dash',
                Rule::unique('ai_products', 'slug')->ignore($product?->id),
            ],
            'category' => ['required', Rule::in(array_keys(AiProduct::CATEGORIES))],
            'short_description' => ['required', 'string', 'max:500'],
            'full_description' => ['required', 'string'],
            'price_inr' => ['required', 'numeric', 'min:0'],
            'compare_price_inr' => ['nullable', 'numeric', 'min:0'],
            'price_usd' => ['required', 'numeric', 'min:0'],
            'compare_price_usd' => ['nullable', 'numeric', 'min:0'],
            'compatibility' => ['nullable', 'array'],
            'compatibility.*' => ['string', 'max:100'],
            'features' => ['nullable', 'array'],
            'features.*' => ['string', 'max:255'],
            'demo_url' => ['nullable', 'url', 'max:255'],
            'github_repo_url' => ['nullable', 'url', 'max:255'],
            'is_featured' => ['boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'download' => ['nullable', 'file', 'max:10240'],
        ]);
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function attributes(Request $request, array $validated, ?AiProduct $product = null): array
    {
        $attributes = [
            'title' => $validated['title'],
            'slug' => $this->uniqueSlug($validated['slug'] ?? null, $validated['title'], $product),
            'category' => $validated['category'],
            'short_description' => $validated['short_description'],
            'full_description' => $validated['full_description'],
            'price_inr' => $validated['price_inr'],
            'compare_price_inr' => $validated['compare_price_inr'] ?? null,
            'price_usd' => $validated['price_usd'],
            'compare_price_usd' => $validated['compare_price_usd'] ?? null,
            'compatibility' => $this->cleanList($validated['compatibility'] ?? []),
            'features' => $this->cleanList($validated['features'] ?? []),
            'demo_url' => $validated['demo_url'] ?? null,
            'github_repo_url' => $validated['github_repo_url'] ?? null,
            'is_featured' => (bool) ($validated['is_featured'] ?? false),
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
        ];

        if ($request->hasFile('download')) {
            /** @var UploadedFile $file */
            $file = $request->file('download');

            $attributes['download_file_path'] = $file->store('downloads', 'public');
        }

        return $attributes;
    }

    private function uniqueSlug(?string $slug, string $title, ?AiProduct $product = null): string
    {
        $base = Str::slug($slug ?: $title);
        $base = $base !== '' ? $base : 'product';
        $candidate = $base;
        $suffix = 2;

        while (
            AiProduct::query()
                ->where('slug', $candidate)
                ->when($product, fn ($query) => $query->whereKeyNot($product->id))
                ->exists()
        ) {
            $candidate = $base.'-'.$suffix;
            $suffix++;
        }

        return $candidate;
    }

    /**
     * @param  array<int, mixed>  $values
     * @return array<int, string>
     */
    private function cleanList(array $values): array
    {
        return collect($values)
            ->map(fn ($value): string => trim((string) $value))
            ->filter()
            ->values()
            ->all();
    }

    private function deleteDownload(?string $path): void
    {
        if ($path && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function toArray(AiProduct $product): array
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
            'download_file_path' => $product->download_file_path,
            'download_url' => $product->download_file_path
                ? Storage::disk('public')->url($product->download_file_path)
                : null,
            'is_featured' => (bool) $product->is_featured,
            'sort_order' => (int) $product->sort_order,
            'store_url' => route('store.show', $product),
        ];
    }
}
