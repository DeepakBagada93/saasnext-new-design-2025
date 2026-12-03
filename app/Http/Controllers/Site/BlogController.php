<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Support\SeoManager;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BlogController extends Controller
{
    public function index(): Response
    {
        $posts = BlogPost::query()
            ->published()
            ->latestFirst()
            ->get();

        $featured = $posts->firstWhere('is_featured', true) ?? $posts->first();

        return Inertia::render('Blog/Index', [
            'posts' => $posts
                ->map(fn (BlogPost $post): array => $this->toArray($post))
                ->values(),
            'featured' => $featured ? $this->toArray($featured) : null,
            'categories' => collect(BlogPost::CATEGORIES)
                ->map(fn (string $label, string $value): array => [
                    'value' => $value,
                    'label' => $label,
                    'count' => $posts->where('category', $value)->count(),
                ])
                ->values(),
            'stats' => [
                'posts' => $posts->count(),
                'categories' => collect(BlogPost::CATEGORIES)
                    ->keys()
                    ->filter(fn (string $category): bool => $posts->where('category', $category)->isNotEmpty())
                    ->count(),
                'updated' => optional($posts->first()?->published_at)->format('M Y'),
            ],
        ]);
    }

    public function show(Request $request, BlogPost $post): Response
    {
        abort_unless(
            $post->is_published && ($post->published_at === null || $post->published_at->isPast()),
            404,
        );

        $baseUrl = rtrim(config('app.url') ?: 'https://saasnext.in', '/');
        $canonical = route('blog.show', $post);

        SeoManager::set($request, [
            'title' => $post->metaTitle(),
            'description' => $post->metaDescription(),
            'canonical' => $canonical,
            'og_type' => 'article',
            'og_image' => $post->cover_image_url ?: $baseUrl.'/saaasnext.png',
            'published_time' => optional($post->published_at)->toAtomString(),
            'tags' => $post->tags ?? [],
            'extra_graph' => [
                [
                    '@type' => 'BlogPosting',
                    'headline' => $post->title,
                    'description' => $post->metaDescription(),
                    'url' => $canonical,
                    'image' => $post->cover_image_url ?: $baseUrl.'/saaasnext.png',
                    'datePublished' => optional($post->published_at)->toAtomString(),
                    'dateModified' => optional($post->updated_at)->toAtomString(),
                    'author' => [
                        '@type' => 'Person',
                        'name' => $post->author_name ?: 'Deepak Bagada',
                    ],
                    'publisher' => ['@id' => "{$baseUrl}/#organization"],
                    'keywords' => implode(', ', $post->tags ?? []),
                ],
            ],
        ]);

        $related = BlogPost::query()
            ->published()
            ->where('category', $post->category)
            ->whereKeyNot($post->id)
            ->latestFirst()
            ->take(3)
            ->get();

        if ($related->count() < 3) {
            $related = $related
                ->merge(
                    BlogPost::query()
                        ->published()
                        ->whereKeyNot($post->id)
                        ->whereNotIn('id', $related->pluck('id'))
                        ->latestFirst()
                        ->take(3 - $related->count())
                        ->get(),
                )
                ->values();
        }

        return Inertia::render('Blog/Show', [
            'post' => $this->toArray($post, withContent: true),
            'related' => $related
                ->map(fn (BlogPost $relatedPost): array => $this->toArray($relatedPost))
                ->values(),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function toArray(BlogPost $post, bool $withContent = false): array
    {
        return [
            'slug' => $post->slug,
            'title' => $post->title,
            'category' => $post->category,
            'category_label' => $post->categoryLabel(),
            'excerpt' => $post->excerpt,
            'content' => $withContent ? $post->content : null,
            'author_name' => $post->author_name,
            'author_role' => $post->author_role,
            'read_time' => (int) $post->read_time,
            'tags' => $post->tags ?? [],
            'cover_image_url' => $post->cover_image_url,
            'is_featured' => (bool) $post->is_featured,
            'published_at' => optional($post->published_at)->toAtomString(),
            'date_label' => $post->publishDateLabel(),
            'meta_title' => $post->metaTitle(),
            'meta_description' => $post->metaDescription(),
            'url' => route('blog.show', $post, false),
            'canonical' => route('blog.show', $post),
        ];
    }
}
