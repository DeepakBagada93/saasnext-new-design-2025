@component('mail::message')
# New AI commission request

**Client:** {{ $serviceRequest->user->full_name }} ({{ $serviceRequest->user->email }})
**Contact email:** {{ $serviceRequest->metadata['contact_email'] ?? $serviceRequest->user->email }}
**Company:** {{ ($serviceRequest->metadata['company'] ?? $serviceRequest->user->company_name) ?: '—' }}
**Type:** {{ $serviceRequest->serviceTypeLabel() }}
**Timeline:** {{ $serviceRequest->metadata['timeline'] ?? '—' }}
**Integrations:** {{ implode(', ', $serviceRequest->metadata['integrations'] ?? []) ?: 'None selected' }}
**Estimated budget:** ₹{{ number_format($serviceRequest->metadata['estimate'] ?? 0) }}

## Operational goal

{{ $serviceRequest->description }}

@component('mail::button', ['url' => config('app.url').'/admin/requests'])
Open request in admin
@endcomponent

Thanks,<br>
{{ config('app.name') }}
@endcomponent
