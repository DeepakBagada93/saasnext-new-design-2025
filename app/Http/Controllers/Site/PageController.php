<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Mail\ContactConfirmation;
use App\Support\SeoManager;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function about(): Response
    {
        return Inertia::render('About');
    }

    public function services(): Response
    {
        return Inertia::render('Services', [
            'offers' => config('offers'),
        ]);
    }

    public function portfolio(): Response
    {
        return Inertia::render('Portfolio');
    }

    public function portfolioItem(Request $request, string $id): Response
    {
        SeoManager::set($request, [
            'title' => "Case Study {$id} — SaaSNext Portfolio",
            'description' => 'Explore how SaaSNext engineered high-converting web systems, AI agents, and measurable growth for client projects.',
        ]);

        return Inertia::render('PortfolioDetail', [
            'id' => $id,
        ]);
    }

    public function contact(): Response
    {
        return Inertia::render('Contact');
    }

    public function contactSubmit(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'company' => ['nullable', 'string', 'max:255'],
            'service' => ['nullable', 'string', 'max:100'],
            'budget' => ['nullable', 'string', 'max:100'],
            'timeline' => ['nullable', 'string', 'max:100'],
            'message' => ['required', 'string', 'max:5000'],
        ]);

        $body = collect([
            'Name' => $validated['name'],
            'Email' => $validated['email'],
            'Company' => $validated['company'] ?? '—',
            'Service' => $validated['service'] ?? '—',
            'Budget' => $validated['budget'] ?? '—',
            'Timeline' => $validated['timeline'] ?? '—',
        ])->map(fn (string $value, string $label): string => "{$label}: {$value}")
            ->implode("\n")."\n\nMessage:\n{$validated['message']}";

        try {
            Mail::raw(
                $body,
                function ($mail) use ($validated) {
                    $mail->to(config('mail.admin_address'))
                        ->replyTo($validated['email'], $validated['name'])
                        ->subject("New Project Brief from {$validated['name']}");
                },
            );

            Mail::to($validated['email'])->send(new ContactConfirmation(
                name: (string) $validated['name'],
                service: (string) ($validated['service'] ?? 'General Inquiry'),
            ));
        } catch (\Throwable $e) {
            report($e);

            return back()->with('error', 'Sorry, something went wrong. Please try again later.');
        }

        return back()->with('success', "Thank you for your message! We'll get back to you shortly.");
    }

    public function book(): Response
    {
        return Inertia::render('Book');
    }

    public function legal(Request $request, string $page): Response
    {
        $pages = config('legal.pages');
        abort_unless(isset($pages[$page]), 404);

        $content = $pages[$page];

        SeoManager::set($request, [
            'title' => "{$content['heading']} · SaaSNext",
            'description' => $content['intro'],
        ]);

        return Inertia::render('Legal', [
            'title' => $content['heading'],
            'heading' => $content['heading'],
            'lastUpdated' => now()->format('F j, Y'),
            'intro' => $content['intro'],
            'sections' => $content['sections'],
        ]);
    }
}
