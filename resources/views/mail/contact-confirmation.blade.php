@component('mail::message')
# We received your project brief

Hi {{ $name }},

Thanks for reaching out to **SaaSNext** regarding **{{ $service }}**.

Our engineering team is reviewing your brief and will reply within **1 business day** with next steps or a calendar link.

@component('mail::button', ['url' => config('app.url').'/book'])
Book a 30-min Fit Call
@endcomponent

Thanks,<br>
SaaSNext
@endcomponent
