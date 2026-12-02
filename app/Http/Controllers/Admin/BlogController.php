<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BlogController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Blogs/Index', [
            'posts' => BlogPost::query()
                ->latestFirst()
                ->get()
                ->map(fn (BlogPost $post): array => $this->toArray($post)),
            'categories' => collect(BlogPost::CATEGORIES)
                ->map(fn (string $label, string $value): array => [
                    'value' => $value,
                    'label' => $label,
                ])
                ->values(),
            'stats' => [
                'total' => BlogPost::query()->count(),
                'published' => BlogPost::query()->where('is_published', true)->count(),
                'drafts' => BlogPost::query()->where('is_published', false)->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validatePost($request);

        BlogPost::query()->create($this->attributes($validated));

        return back()->with('success', 'Blog post created successfully.');
    }

    public function update(Request $request, BlogPost $blogPost): RedirectResponse
    {
        $validated = $this->validatePost($request, $blogPost);

        $blogPost->update($this->attributes($validated, $blogPost));

        return back()->with('success', 'Blog post updated successfully.');
    }

    public function destroy(BlogPost $blogPost): RedirectResponse
    {
        $blogPost->delete();

        return back()->with('success', 'Blog post deleted successfully.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validatePost(Request $request, ?BlogPost $post = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                'alpha_dash',
                Rule::unique('blog_posts', 'slug')->ignore($post?->id),
            ],
            'category' => ['required', Rule::in(array_keys(BlogPost::CATEGORIES))],
            'excerpt' => ['required', 'string', 'max:500'],
            'content' => ['required', 'string', 'min:50'],
            'author_name' => ['required', 'string', 'max:255'],
            'author_role' => ['nullable', 'string', 'max:255'],
            'read_time' => ['nullable', 'integer', 'min:1', 'max:120'],
            'tags' => ['nullable', 'string', 'max:500'],
            'cover_image_url' => ['nullable', 'url', 'max:255'],
            'is_featured' => ['boolean'],
            'is_published' => ['boolean'],
            'published_at' => ['nullable', 'date'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:500'],
        ]);
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function attributes(array $validated, ?BlogPost $post = null): array
    {
        $isPublished = (bool) ($validated['is_published'] ?? false);
        $publishedAt = $validated['published_at'] ?? null;

        if ($isPublished && blank($publishedAt)) {
            $publishedAt = $post?->published_at ?? now();
        }

        return [
            'title' => $validated['title'],
            'slug' => $this->uniqueSlug($validated['slug'] ?? null, $validated['title'], $post),
            'category' => $validated['category'],
            'excerpt' => $validated['excerpt'],
            'content' => $validated['content'],
            'author_name' => $validated['author_name'],
            'author_role' => $validated['author_role'] ?? null,
            'read_time' => (int) ($validated['read_time'] ?? 6),
            'tags' => $this->parseTags($validated['tags'] ?? null),
            'cover_image_url' => $validated['cover_image_url'] ?? null,
            'is_featured' => (bool) ($validated['is_featured'] ?? false),
            'is_published' => $isPublished,
            'published_at' => $publishedAt,
            'meta_title' => $validated['meta_title'] ?? null,
            'meta_description' => $validated['meta_description'] ?? null,
        ];
    }

    private function uniqueSlug(?string $slug, string $title, ?BlogPost $post = null): string
    {
        $base = Str::slug($slug ?: $title);
        $base = $base !== '' ? $base : 'post';
        $candidate = $base;
        $suffix = 2;

        while (
            BlogPost::query()
                ->where('slug', $candidate)
                ->when($post, fn ($query) => $query->whereKeyNot($post->id))
                ->exists()
        ) {
            $candidate = $base.'-'.$suffix;
            $suffix++;
        }

        return $candidate;
    }

    /**
     * @return array<int, string>
     */
    private function parseTags(?string $tags): array
    {
        if (blank($tags)) {
            return [];
        }

        return collect(explode(',', $tags))
            ->map(fn (string $tag): string => trim($tag))
            ->filter()
            ->unique()
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function toArray(BlogPost $post): array
    {
        return [
            'id' => $post->id,
            'slug' => $post->slug,
            'title' => $post->title,
            'category' => $post->category,
            'category_label' => $post->categoryLabel(),
            'excerpt' => $post->excerpt,
            'content' => $post->content,
            'author_name' => $post->author_name,
            'author_role' => $post->author_role,
            'read_time' => (int) $post->read_time,
            'tags' => implode(', ', $post->tags ?? []),
            'cover_image_url' => $post->cover_image_url,
            'is_featured' => (bool) $post->is_featured,
            'is_published' => (bool) $post->is_published,
            'published_at' => optional($post->published_at)->format('Y-m-d\TH:i') ?? '',
            'meta_title' => $post->meta_title,
            'meta_description' => $post->meta_description,
            'date_label' => $post->publishDateLabel(),
            'public_url' => route('blog.show', $post),
        ];
    }
}
