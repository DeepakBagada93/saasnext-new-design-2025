<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AgentController extends Controller
{
    public function index(Request $request): Response
    {
        $agents = $request->user()
            ->deployedAgents()
            ->latest()
            ->get()
            ->map(fn ($agent) => [
                'id' => $agent->id,
                'name' => $agent->agent_name,
                'type' => $agent->agent_type,
                'type_label' => $agent->typeLabel(),
                'status' => $agent->status,
                'model' => $agent->model_name,
                'webhook_url' => $agent->webhook_url,
                'api_key' => $agent->api_key,
                'executions' => $agent->executions_count,
                'last_active_at' => optional($agent->last_active_at)->diffForHumans(),
                'mcp_config' => $agent->mcpConfig(),
            ]);

        return Inertia::render('Client/Agents', [
            'agents' => $agents,
            'summary' => [
                'total' => $agents->count(),
                'live' => $agents->where('status', 'live')->count(),
                'idle' => $agents->where('status', 'idle')->count(),
                'error' => $agents->where('status', 'error')->count(),
                'executions' => (int) $agents->sum('executions'),
            ],
            'models' => [
                'Claude 3.5 Sonnet',
                'GPT-4o',
                'Llama 3.1 70B',
                'Gemini 1.5 Pro',
                'Custom (OpenRouter)',
            ],
        ]);
    }
}
