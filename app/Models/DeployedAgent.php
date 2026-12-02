<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'user_id',
    'agent_name',
    'agent_type',
    'status',
    'model_name',
    'webhook_url',
    'api_key',
    'executions_count',
    'last_active_at',
    'config_json',
])]
class DeployedAgent extends Model
{
    public const TYPES = [
        'customer_support' => 'Customer Support',
        'lead_gen' => 'Lead Generation',
        'researcher' => 'Research',
        'mcp_server' => 'MCP Server',
        'custom' => 'Custom Agent',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'executions_count' => 'integer',
            'last_active_at' => 'datetime',
            'config_json' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function typeLabel(): string
    {
        return self::TYPES[$this->agent_type] ?? ucfirst(str_replace('_', ' ', (string) $this->agent_type));
    }

    /**
     * Simple health flag used by the agent roster UI.
     */
    public function isHealthy(): bool
    {
        return $this->status === 'live';
    }

    /**
     * Ready-to-copy MCP client configuration (Claude Desktop / Cursor).
     */
    public function mcpConfig(): array
    {
        $slug = str($this->agent_name)->slug()->toString();

        return [
            'mcpServers' => [
                "saasnext-{$slug}" => [
                    'command' => 'node',
                    'args' => ["/path/to/{$slug}/server.js"],
                    'env' => [
                        'API_KEY' => $this->api_key ?: 'sn_live_xxxxxxxxxxxx',
                        'WEBHOOK_URL' => $this->webhook_url ?: "https://api.saasnext.in/agents/{$this->id}",
                    ],
                ],
            ],
        ];
    }
}
