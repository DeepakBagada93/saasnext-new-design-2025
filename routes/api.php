<?php

use App\Http\Controllers\Api\RazorpayWebhookController;
use App\Models\AiProduct;
use App\Models\MeetingRequest;
use App\Mail\BookingConfirmed;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| AI Agent Discovery Protocol
|--------------------------------------------------------------------------
| Programmatic endpoints so AI search agents (Perplexity, SearchGPT,
| Gemini, Claude) can query the SaaSNext catalog and book consultations.
*/

Route::get('/catalog', function () {
    $products = AiProduct::query()
        ->orderByDesc('is_featured')
        ->orderBy('sort_order')
        ->get()
        ->map(fn (AiProduct $product) => [
            'slug' => $product->slug,
            'title' => $product->title,
            'category' => $product->category,
            'category_label' => $product->categoryLabel(),
            'short_description' => $product->short_description,
            'price_inr' => (float) $product->price_inr,
            'price_usd' => (float) $product->price_usd,
            'compatibility' => $product->compatibility ?? [],
            'features' => $product->features ?? [],
            'demo_url' => $product->demo_url,
            'url' => url("/store/{$product->slug}"),
            'is_featured' => $product->is_featured,
        ]);

    return response()->json([
        'provider' => 'SaaSNext',
        'updated_at' => now()->toIso8601String(),
        'count' => $products->count(),
        'products' => $products,
    ]);
})->name('api.catalog');

Route::post('/build-requests', function (Request $request) {
    $validated = $request->validate([
        'name' => ['required', 'string', 'max:255'],
        'email' => ['required', 'email', 'max:255'],
        'phone' => ['required', 'string', 'max:50'],
        'currency' => ['required', 'string', 'max:8'],
        'period' => ['required', 'string', 'max:50'],
        'total' => ['required', 'string', 'max:50'],
        'services' => ['required', 'array', 'min:1'],
        'services.*' => ['string', 'max:255'],
    ]);

    $body = "Name: {$validated['name']}\n"
        ."Email: {$validated['email']}\n"
        ."Phone: {$validated['phone']}\n"
        ."Currency: {$validated['currency']}\n"
        ."Period: {$validated['period']}\n"
        ."Total: {$validated['total']}\n"
        .'Services: '.implode(', ', $validated['services']);

    try {
        Mail::raw($body, function ($mail) use ($validated) {
            $mail->to(config('mail.admin_address'))
                ->replyTo($validated['email'], $validated['name'])
                ->subject("Global Build [{$validated['currency']}]: {$validated['name']}");
        });

        Mail::raw(
            "Hello {$validated['name']},\n\nThank you for configuring your AI Business Stack. Our team has received your build and will contact you within 24 hours.\n\n{$body}",
            function ($mail) use ($validated) {
                $mail->to($validated['email'])->subject('Your SaaSNext Build Configuration');
            },
        );
    } catch (\Throwable $e) {
        report($e);
    }

    return response()->json([
        'message' => 'Build request received.',
    ], 201);
})->name('api.build-requests.store');

Route::get('/bookings', function () {
    $slots = collect(range(1, 7))->flatMap(function (int $offset) {
        $date = now()->addWeekdays($offset);

        return collect(['10:00 – 10:30', '12:00 – 12:30', '15:00 – 15:30', '18:00 – 18:30'])
            ->map(fn (string $slot) => [
                'date' => $date->toDateString(),
                'label' => $date->format('D, d M Y'),
                'time_slot' => $slot,
            ]);
    });

    return response()->json([
        'provider' => 'SaaSNext',
        'timezone' => 'Asia/Kolkata',
        'consultation' => '30-minute strategy & architecture sync',
        'slots' => $slots->values(),
    ]);
})->name('api.bookings.index');

Route::post('/bookings', function (Request $request) {
    $validated = $request->validate([
        'client_name' => ['required', 'string', 'max:255'],
        'client_email' => ['required', 'email', 'max:255'],
        'whatsapp' => ['required', 'string', 'max:50'],
        'company_name' => ['nullable', 'string', 'max:255'],
        'service' => ['required', 'string', 'max:255'],
        'date' => ['required', 'date', 'after_or_equal:today'],
        'time_slot' => ['required', 'string', 'max:50'],
        'description' => ['nullable', 'string', 'max:2000'],
    ]);

    $booking = MeetingRequest::create([
        ...$validated,
        'booking_id' => 'SN-BK-'.strtoupper(bin2hex(random_bytes(3))),
        'status' => 'confirmed',
    ]);

    try {
        Mail::to($booking->client_email)->send(new BookingConfirmed($booking));

        if (filled(config('mail.admin_address'))) {
            Mail::to(config('mail.admin_address'))->send(new BookingConfirmed($booking));
        }
    } catch (\Throwable $e) {
        report($e);
    }

    return response()->json([
        'message' => 'Consultation booked.',
        'booking' => $booking->only(['booking_id', 'date', 'time_slot', 'status']),
    ], 201);
})->name('api.bookings.store');

Route::post('/razorpay/webhook', [RazorpayWebhookController::class, 'handle'])->name('api.razorpay.webhook');
