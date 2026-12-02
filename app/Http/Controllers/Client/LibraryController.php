<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LibraryController extends Controller
{
    public function index(Request $request): Response
    {
        $items = $request->user()
            ->library()
            ->with(['aiProduct', 'order'])
            ->latest()
            ->get()
            ->map(fn ($entry) => [
                'id' => $entry->id,
                'license_key' => $entry->license_key,
                'download_count' => $entry->download_count,
                'acquired_at' => $entry->created_at->format('d M Y'),
                'order_number' => optional($entry->order)->order_number,
                'product' => $entry->aiProduct ? [
                    'id' => $entry->aiProduct->id,
                    'slug' => $entry->aiProduct->slug,
                    'title' => $entry->aiProduct->title,
                    'category' => $entry->aiProduct->category,
                    'category_label' => $entry->aiProduct->categoryLabel(),
                    'short_description' => $entry->aiProduct->short_description,
                    'full_description' => $entry->aiProduct->full_description,
                    'features' => $entry->aiProduct->features ?? [],
                    'compatibility' => $entry->aiProduct->compatibility ?? [],
                    'download_file_path' => $entry->aiProduct->download_file_path,
                    'github_repo_url' => $entry->aiProduct->github_repo_url,
                    'demo_url' => $entry->aiProduct->demo_url,
                ] : null,
            ]);

        return Inertia::render('Client/Library', [
            'items' => $items,
            'categories' => $items
                ->pluck('product.category_label')
                ->filter()
                ->unique()
                ->values(),
            'summary' => [
                'total' => $items->count(),
                'downloads' => (int) $items->sum('download_count'),
            ],
        ]);
    }
}
