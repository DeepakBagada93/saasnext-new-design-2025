<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ServiceRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RequestController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Requests/Index', [
            'requests' => ServiceRequest::query()
                ->with('user')
                ->latest()
                ->get()
                ->map(fn (ServiceRequest $serviceRequest): array => $this->toArray($serviceRequest)),
            'statuses' => collect(ServiceRequest::STATUSES)
                ->map(fn (string $label, string $value): array => [
                    'value' => $value,
                    'label' => $label,
                ])
                ->values(),
            'serviceTypes' => collect(ServiceRequest::SERVICE_TYPES)
                ->map(fn (string $label, string $value): array => [
                    'value' => $value,
                    'label' => $label,
                ])
                ->values(),
        ]);
    }

    public function update(Request $request, ServiceRequest $serviceRequest): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(array_keys(ServiceRequest::STATUSES))],
            'quote_amount' => ['nullable', 'numeric', 'min:0'],
            'quote_currency' => ['nullable', 'string', Rule::in(['INR', 'USD'])],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $metadata = $serviceRequest->metadata ?? [];
        $metadata['quote_amount'] = filled($validated['quote_amount'] ?? null)
            ? (float) $validated['quote_amount']
            : null;
        $metadata['quote_currency'] = $validated['quote_currency'] ?? 'INR';
        $metadata['admin_notes'] = $validated['admin_notes'] ?? null;
        $metadata['triaged_at'] = now()->toIso8601String();

        $serviceRequest->update([
            'status' => $validated['status'],
            'metadata' => $metadata,
        ]);

        return back()->with('success', 'Service request updated.');
    }

    /**
     * @return array<string, mixed>
     */
    private function toArray(ServiceRequest $serviceRequest): array
    {
        $metadata = $serviceRequest->metadata ?? [];

        return [
            'id' => $serviceRequest->id,
            'client' => $serviceRequest->user?->full_name ?? 'Deleted client',
            'company' => $serviceRequest->user?->company_name,
            'email' => $serviceRequest->user?->email,
            'service_type' => $serviceRequest->service_type,
            'service' => $serviceRequest->serviceTypeLabel(),
            'description' => $serviceRequest->description,
            'budget_range' => $serviceRequest->budget_range,
            'status' => $serviceRequest->status,
            'status_label' => $serviceRequest->statusLabel(),
            'integrations' => $metadata['integrations'] ?? [],
            'timeline' => $metadata['timeline'] ?? null,
            'estimate' => isset($metadata['estimate']) ? (float) $metadata['estimate'] : null,
            'quote_amount' => isset($metadata['quote_amount']) ? (float) $metadata['quote_amount'] : null,
            'quote_currency' => $metadata['quote_currency'] ?? 'INR',
            'admin_notes' => $metadata['admin_notes'] ?? null,
            'created_at' => $serviceRequest->created_at->format('d M Y'),
        ];
    }
}
