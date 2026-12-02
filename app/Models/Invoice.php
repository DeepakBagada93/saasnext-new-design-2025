<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'invoice_number',
    'user_id',
    'project_id',
    'amount',
    'currency',
    'status',
    'razorpay_order_id',
    'razorpay_payment_id',
    'paid_at',
    'due_date',
    'items',
])]
class Invoice extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'due_date' => 'date',
            'paid_at' => 'datetime',
            'items' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * Generate the next sequential, unique invoice number.
     */
    public static function nextNumber(): string
    {
        $sequence = ((int) static::query()->max('id')) + 10001;

        do {
            $number = 'SN-INV-'.$sequence;
            $sequence++;
        } while (static::query()->where('invoice_number', $number)->exists());

        return $number;
    }

    public function isOverdue(): bool
    {
        return $this->status === 'unpaid'
            && $this->due_date !== null
            && $this->due_date->isPast();
    }

    public function statusLabel(): string
    {
        if ($this->isOverdue()) {
            return 'Overdue';
        }

        return ucfirst((string) $this->status);
    }
}
