<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'category',
    'title',
    'price',
    'price_usd',
    'description',
    'timeline',
    'outcome',
    'features',
    'cta',
    'popular',
    'sort_order',
])]
class Package extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'features' => 'array',
            'popular' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
