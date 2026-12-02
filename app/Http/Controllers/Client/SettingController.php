<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Client/Settings', [
            'profile' => [
                'full_name' => $user->full_name,
                'email' => $user->email,
                'company_name' => $user->company_name,
                'phone' => $user->phone,
                'avatar_url' => $user->avatar_url,
                'whatsapp_alerts' => (bool) data_get($user->notification_preferences, 'whatsapp_alerts', true),
                'email_notifications' => (bool) data_get($user->notification_preferences, 'email_notifications', true),
            ],
            'credentials' => $user->deployedAgents()
                ->get()
                ->map(fn ($agent) => [
                    'id' => $agent->id,
                    'name' => $agent->agent_name,
                    'api_key' => $agent->api_key,
                    'webhook_url' => $agent->webhook_url,
                    'status' => $agent->status,
                ]),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'company_name' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'avatar_url' => ['nullable', 'url', 'max:255'],
            'whatsapp_alerts' => ['boolean'],
            'email_notifications' => ['boolean'],
        ]);

        $user->fill(collect($validated)->only([
            'full_name',
            'email',
            'company_name',
            'phone',
            'avatar_url',
        ])->all());

        $user->notification_preferences = [
            ...($user->notification_preferences ?? []),
            'whatsapp_alerts' => $request->boolean('whatsapp_alerts'),
            'email_notifications' => $request->boolean('email_notifications'),
        ];

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }

        $user->save();

        return back()->with('success', 'Settings updated.');
    }

    public function rotateApiKey(Request $request, int $agentId): RedirectResponse
    {
        $agent = $request->user()->deployedAgents()->findOrFail($agentId);

        $agent->forceFill([
            'api_key' => 'sn_live_'.Str::random(32),
        ])->save();

        return back()->with('success', "API key rotated for {$agent->agent_name}.");
    }
}
