@component('mail::message')
# Your consultation is confirmed

Hi {{ $booking->client_name }},

Your 30-minute strategy & architecture sync with SaaSNext is booked.

**Booking ID:** {{ $booking->booking_id }}
**Date:** {{ $booking->date->format('D, d M Y') }}
**Time slot:** {{ $booking->time_slot }} (IST)
**Service:** {{ $booking->service }}

We will send the Google Meet link before the call. If you need to reschedule, reply to this email.

@component('mail::button', ['url' => config('app.url').'/client/dashboard'])
Open my dashboard
@endcomponent

Thanks,<br>
SaaSNext
@endcomponent
