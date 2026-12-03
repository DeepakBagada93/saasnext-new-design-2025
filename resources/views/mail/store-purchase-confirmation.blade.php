@component('mail::message')
# Order confirmed

Hi {{ $order->user->full_name }},

Thanks for your order. Your license and download are now live in the SaaSNext Digital Library.

**Order number:** {{ $order->order_number }}
**Product:** {{ optional($order->aiProduct)->title }}
**Amount:** {{ strtoupper((string) $order->currency) === 'USD' ? '$' : '₹' }}{{ number_format((float) $order->amount) }} {{ $order->currency }}
**License key:** {{ $order->license_key }}

An invoice is available in your billing page. You can download the product from your library and start deploying it right away.

@component('mail::button', ['url' => config('app.url').'/client/library'])
Open my digital library
@endcomponent

@if(optional($order->aiProduct)->slug !== 'all-access-skill-vault')
---
**Want all 14+ AI Skill Packs, MCP Servers & Automation Kits?**
Unlock the [All-Access AI Skill Vault]({{ config('app.url').'/store/all-access-skill-vault' }}) with 1 year of new drops and commercial client rights.
@endif

Need help with setup? Reply to this email and an engineer will jump in.

Thanks,<br>
SaaSNext
@endcomponent
