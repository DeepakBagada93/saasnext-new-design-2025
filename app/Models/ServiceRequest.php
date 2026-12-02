<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'user_id',
    'service_type',
    'description',
    'budget_range',
    'status',
    'metadata',
])]
class ServiceRequest extends Model
{
    public const SERVICE_TYPES = [
        'ai_agent' => 'Autonomous AI Agent',
        'agentic_website' => 'Agentic Website',
        'mcp_development' => 'Custom MCP Server',
        'custom_api' => 'Custom AI API Workflow',
        'enterprise_ai_os' => 'Enterprise AI OS',
    ];

    public const STATUSES = [
        'pending' => 'Submitted',
        'in_review' => 'Under Review',
        'in_progress' => 'Proposal Sent',
        'completed' => 'Accepted & Project Created',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'metadata' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function serviceTypeLabel(): string
    {
        return self::SERVICE_TYPES[$this->service_type] ?? ucfirst(str_replace('_', ' ', (string) $this->service_type));
    }

    public function statusLabel(): string
    {
        return self::STATUSES[$this->status] ?? ucfirst(str_replace('_', ' ', (string) $this->status));
    }
}
