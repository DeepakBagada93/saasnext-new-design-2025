<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'slug',
    'title',
    'category',
    'excerpt',
    'content',
    'author_name',
    'author_role',
    'read_time',
    'tags',
    'cover_image_url',
    'is_featured',
    'is_published',
    'published_at',
    'meta_title',
    'meta_description',
])]
class BlogPost extends Model
{
    public const CATEGORIES = [
        'agentic-websites' => 'Agentic Websites',
        'ai-agents' => 'AI Agents',
        'ai-automation' => 'AI Automation',
        'aeo-seo' => 'AEO & SEO',
        'buying-guides' => 'Buying Guides',
        'case-studies' => 'Case Studies',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tags' => 'array',
            'is_featured' => 'boolean',
            'is_published' => 'boolean',
            'published_at' => 'datetime',
            'read_time' => 'integer',
        ];
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    /**
     * Only posts that are live and whose publish date has arrived.
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query
            ->where('is_published', true)
            ->where(function (Builder $query): void {
                $query->whereNull('published_at')
                    ->orWhere('published_at', '<=', now());
            });
    }

    public function scopeLatestFirst(Builder $query): Builder
    {
        return $query
            ->orderByDesc('published_at')
            ->orderByDesc('created_at');
    }

    public function categoryLabel(): string
    {
        return self::CATEGORIES[$this->category] ?? ucfirst(str_replace('-', ' ', $this->category));
    }

    public function metaTitle(): string
    {
        return $this->meta_title ?: $this->title;
    }

    public function metaDescription(): string
    {
        return $this->meta_description ?: $this->excerpt;
    }

    public function publishDateLabel(): string
    {
        return ($this->published_at ?? $this->created_at)?->format('d M Y') ?? '';
    }
}
