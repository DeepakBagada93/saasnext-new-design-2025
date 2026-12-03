<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'slug',
    'title',
    'category',
    'short_description',
    'full_description',
    'price_inr',
    'compare_price_inr',
    'price_usd',
    'compare_price_usd',
    'compatibility',
    'features',
    'demo_url',
    'download_file_path',
    'github_repo_url',
    'is_featured',
    'sort_order',
])]
class AiProduct extends Model
{
    public const CATEGORIES = [
        'agentic_website' => 'Agentic Website',
        'prebuilt_agent' => 'Prebuilt AI Agent',
        'ai_automation' => 'AI Automation',
        'plugin' => 'Plugin',
        'ai_skill' => 'AI Skill Pack',
        'mcp_server' => 'MCP Server',
        'custom_api' => 'Custom AI API',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'compatibility' => 'array',
            'features' => 'array',
            'price_inr' => 'decimal:2',
            'compare_price_inr' => 'decimal:2',
            'price_usd' => 'decimal:2',
            'compare_price_usd' => 'decimal:2',
            'is_featured' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function userLibraries(): HasMany
    {
        return $this->hasMany(UserLibrary::class);
    }

    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('is_featured', true);
    }

    public function scopeOfCategory(Builder $query, string $category): Builder
    {
        return $query->where('category', $category);
    }

    public function categoryLabel(): string
    {
        return self::CATEGORIES[$this->category] ?? ucfirst(str_replace('_', ' ', (string) $this->category));
    }
}
