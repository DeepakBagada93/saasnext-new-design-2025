<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Package;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PackageController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Packages/Index', [
            'packages' => Package::query()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (Package $package): array => $this->toArray($package)),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validatePackage($request);

        Package::query()->create($this->attributes($validated));

        return back()->with('success', 'Package created successfully.');
    }

    public function update(Request $request, Package $package): RedirectResponse
    {
        $validated = $this->validatePackage($request);

        $package->update($this->attributes($validated, $package));

        return back()->with('success', 'Package updated successfully.');
    }

    public function destroy(Package $package): RedirectResponse
    {
        $package->delete();

        return back()->with('success', 'Package deleted successfully.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validatePackage(Request $request): array
    {
        return $request->validate([
            'category' => ['required', 'string', 'max:100'],
            'title' => ['required', 'string', 'max:255'],
            'price' => ['required', 'string', 'max:100'],
            'price_usd' => ['required', 'string', 'max:100'],
            'description' => ['required', 'string'],
            'timeline' => ['nullable', 'string', 'max:100'],
            'outcome' => ['nullable', 'string'],
            'features' => ['nullable', 'array'],
            'features.*' => ['string', 'max:255'],
            'cta' => ['required', 'string', 'max:100'],
            'popular' => ['boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function attributes(array $validated, ?Package $package = null): array
    {
        $features = collect($validated['features'] ?? [])
            ->map(fn (string $feature): string => trim($feature))
            ->filter()
            ->values()
            ->all();

        return [
            'category' => $validated['category'],
            'title' => $validated['title'],
            'price' => $validated['price'],
            'price_usd' => $validated['price_usd'],
            'description' => $validated['description'],
            'timeline' => $validated['timeline'] ?? $package?->timeline ?? '',
            'outcome' => $validated['outcome'] ?? $package?->outcome ?? '',
            'features' => $features,
            'cta' => $validated['cta'],
            'popular' => (bool) ($validated['popular'] ?? false),
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function toArray(Package $package): array
    {
        return [
            'id' => $package->id,
            'category' => $package->category,
            'title' => $package->title,
            'price' => $package->price,
            'price_usd' => $package->price_usd,
            'description' => $package->description,
            'timeline' => $package->timeline,
            'outcome' => $package->outcome,
            'features' => $package->features ?? [],
            'cta' => $package->cta,
            'popular' => (bool) $package->popular,
            'sort_order' => (int) $package->sort_order,
        ];
    }
}
