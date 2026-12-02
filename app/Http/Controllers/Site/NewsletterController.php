<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Mail\NewsletterSubscribed;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class NewsletterController extends Controller
{
    public function subscribe(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'name' => ['nullable', 'string', 'max:255'],
            'source' => ['nullable', 'string', 'max:64'],
        ]);

        $email = strtolower(trim((string) $validated['email']));
        $existing = NewsletterSubscriber::query()->where('email', $email)->first();

        $subscriber = NewsletterSubscriber::query()->updateOrCreate(
            ['email' => $email],
            [
                'name' => $validated['name'] ?? $existing?->name,
                'source' => $validated['source'] ?? 'footer',
                'status' => 'subscribed',
                'subscribed_at' => $existing?->subscribed_at ?? now(),
            ],
        );

        try {
            Mail::to($subscriber->email)->send(new NewsletterSubscribed($subscriber));
        } catch (\Throwable $e) {
            report($e);
        }

        return response()->json([
            'status' => 'subscribed',
            'message' => 'Subscribed! Check your inbox for your welcome dispatch.',
        ]);
    }
}
