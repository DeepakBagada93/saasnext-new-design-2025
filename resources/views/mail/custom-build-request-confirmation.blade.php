@component('mail::message')
# Your build brief is in

Hi{{ $serviceRequest->metadata['contact_name'] ?? '' ? ' '.$serviceRequest->metadata['contact_name'] : '' }},

We received your custom build brief. A solutions engineer will review the requirements and send a scoped proposal within one business day.

**Reference:** SR-{{ str_pad((string) $serviceRequest->id, 5, '0', STR_PAD_LEFT) }}
**Project type:** {{ $serviceRequest->serviceTypeLabel() }}
**Budget range:** {{ $serviceRequest->budget_range }}
**Timeline:** {{ $serviceRequest->metadata['timeline'] ?? '—' }}

## Your requirements

{{ $serviceRequest->description }}

If anything changed, reply to this email and we will update the brief.

@component('mail::button', ['url' => config('app.url').'/client/requests'])
Track this request
@endcomponent

Thanks,<br>
SaaSNext
@endcomponent
