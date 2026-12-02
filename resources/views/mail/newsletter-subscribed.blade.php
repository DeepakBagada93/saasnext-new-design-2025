@component('mail::message')
# You're on the list

Hi{{ $subscriber->name ? ' '.$subscriber->name : '' }},

Thanks for subscribing to **SaaSNext**. You'll receive practical dispatches on:

- **Agentic Websites** that qualify and convert leads 24/7
- **Production AI Agents & Workflows** (without vendor lock-in)
- **New AI Skill Packs (`SKILL.md`)** for Claude Code, Cursor & Antigravity

@component('mail::button', ['url' => config('app.url').'/store'])
Explore the AI Skills Store
@endcomponent

Thanks,<br>
Deepak Bagada · SaaSNext
@endcomponent
