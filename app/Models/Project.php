<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'user_id',
    'title',
    'project_type',
    'description',
    'status',
    'progress',
    'start_date',
    'end_date',
    'deliverables',
])]
class Project extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'progress' => 'integer',
            'start_date' => 'date',
            'end_date' => 'date',
            'deliverables' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function milestones(): HasMany
    {
        return $this->hasMany(ProjectMilestone::class)->orderBy('sort_order');
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    /**
     * Progress derived from milestones (falls back to the stored progress).
     */
    public function completion(): int
    {
        $milestones = $this->relationLoaded('milestones')
            ? $this->milestones
            : $this->milestones()->get();

        if ($milestones->isEmpty()) {
            return (int) $this->progress;
        }

        $completed = $milestones->where('status', 'completed')->count();

        return (int) round(($completed / $milestones->count()) * 100);
    }

    public function statusLabel(): string
    {
        return match ($this->status) {
            'active' => 'In Progress',
            'completed' => 'Completed',
            'on_hold' => 'On Hold',
            default => ucfirst((string) $this->status),
        };
    }
}
