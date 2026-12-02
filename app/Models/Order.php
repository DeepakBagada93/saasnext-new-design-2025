<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable([
    'order_number',
    'user_id',
    'ai_product_id',
    'amount',
    'currency',
    'payment_status',
    'razorpay_order_id',
    'razorpay_payment_id',
    'razorpay_signature',
    'payment_method',
    'is_international',
    'paid_at',
    'license_key',
])]
class Order extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'is_international' => 'boolean',
            'paid_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Generate the next sequential, unique order number.
     */
    public static function nextNumber(): string
    {
        $sequence = ((int) static::query()->max('id')) + 10001;

        do {
            $number = 'SN-ORD-'.$sequence;
            $sequence++;
        } while (static::query()->where('order_number', $number)->exists());

        return $number;
    }

    public function aiProduct(): BelongsTo
    {
        return $this->belongsTo(AiProduct::class);
    }

    public function libraryEntry(): HasOne
    {
        return $this->hasOne(UserLibrary::class);
    }
}
