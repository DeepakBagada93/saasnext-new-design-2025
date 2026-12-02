<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Http\Requests\ServiceCommissionRequest;
use App\Mail\ServiceRequestReceived;
use App\Models\ServiceRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class RequestController extends Controller
{
    /**
     * Budget baselines (INR) used by the live estimate in the commission drawer.
     */
    private const BASELINES = [
        'ai_agent' => 45000,
        'agentic_website' => 85000,
        'mcp_development' => 35000,
        'custom_api' => 30000,
        'enterprise_ai_os' => 250000,
    ];

    private const INTEGRATION_PRICES = [
        'Supabase' => 6000,
        'PostgreSQL' => 6000,
        'HubSpot' => 9000,
        'WhatsApp' => 8000,
        'Stripe' => 7000,
        'Google Sheets' => 4000,
        'Custom API' => 10000,
    ];

    private const TIMELINE_MULTIPLIERS = [
        'rush' => 1.35,
        'standard' => 1.0,
        'extended' => 0.92,
    ];

    public function index(Request $request): Response
    {
        $requests = $request->user()
            ->serviceRequests()
            ->latest()
            ->get()
            ->map(fn ($serviceRequest) => [
                'id' => $serviceRequest->id,
                'service_type' => $serviceRequest->service_type,
                'type_label' => $serviceRequest->serviceTypeLabel(),
                'description' => $serviceRequest->description,
                'budget_range' => $serviceRequest->budget_range,
                'status' => $serviceRequest->status,
                'status_label' => $serviceRequest->statusLabel(),
                'integrations' => $serviceRequest->metadata['integrations'] ?? [],
                'timeline' => $serviceRequest->metadata['timeline'] ?? null,
                'estimate' => $serviceRequest->metadata['estimate'] ?? null,
                'created_at' => $serviceRequest->created_at->format('d M Y'),
            ]);

        return Inertia::render('Client/Requests', [
            'requests' => $requests,
            'serviceTypes' => collect(ServiceRequest::SERVICE_TYPES)
                ->map(fn ($label, $value) => ['value' => $value, 'label' => $label])
                ->values(),
            'integrations' => collect(self::INTEGRATION_PRICES)
                ->map(fn ($price, $name) => ['name' => $name, 'price' => $price])
                ->values(),
            'timelines' => [
                ['value' => 'rush', 'label' => '3–5 Days (Rush)', 'multiplier' => 1.35],
                ['value' => 'standard', 'label' => '2–3 Weeks', 'multiplier' => 1.0],
                ['value' => 'extended', 'label' => '4–6 Weeks', 'multiplier' => 0.92],
            ],
            'baselines' => self::BASELINES,
            'pipeline' => collect(ServiceRequest::STATUSES)
                ->map(fn ($label, $value) => ['value' => $value, 'label' => $label])
                ->values(),
        ]);
    }

    public function store(ServiceCommissionRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        $baseline = self::BASELINES[$validated['service_type']] ?? 30000;
        $integrationCost = collect($validated['integrations'] ?? [])
            ->sum(fn ($name) => self::INTEGRATION_PRICES[$name] ?? 7500);
        $multiplier = self::TIMELINE_MULTIPLIERS[$validated['timeline']] ?? 1.0;
        $estimate = (int) round(($baseline + $integrationCost) * $multiplier);

        $serviceRequest = ServiceRequest::create([
            'user_id' => $user->id,
            'service_type' => $validated['service_type'],
            'description' => $validated['description'],
            'budget_range' => $validated['budget_range'] ?? '₹'.number_format($estimate / 100000, 1).'L – ₹'.number_format(($estimate * 1.35) / 100000, 1).'L',
            'status' => 'pending',
            'metadata' => [
                'integrations' => $validated['integrations'] ?? [],
                'timeline' => $validated['timeline'],
                'estimate' => $estimate,
                'submitted_from' => 'client_portal',
            ],
        ]);

        if (filled(config('mail.admin_address'))) {
            try {
                Mail::to(config('mail.admin_address'))->send(new ServiceRequestReceived($serviceRequest));
            } catch (\Throwable $e) {
                report($e);
            }
        }

        return back()->with('success', 'Request submitted. Our team will review it and send a proposal shortly.');
    }
}
