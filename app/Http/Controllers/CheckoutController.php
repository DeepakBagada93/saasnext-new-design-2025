<?php

namespace App\Http\Controllers;

use App\Mail\StorePurchaseConfirmation;
use App\Models\AiProduct;
use App\Models\Invoice;
use App\Models\Order;
use App\Models\User;
use App\Models\UserLibrary;
use App\Services\RazorpayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Razorpay\Api\Errors\SignatureVerificationError;

class CheckoutController extends Controller
{
    public function __construct(private readonly RazorpayService $razorpay) {}

    public function createStoreOrder(Request $request, AiProduct $product): JsonResponse
    {
        $user = $request->user();

        $rules = [
            'currency' => ['required', 'string', 'in:INR,USD,inr,usd'],
        ];

        if (! $user) {
            $rules['name'] = ['required', 'string', 'max:255'];
            $rules['email'] = ['required', 'email', 'max:255'];
        }

        $validated = $request->validate($rules);
        $currency = $this->razorpay->normalizeCurrency($validated['currency']);

        if (! $user) {
            $user = User::query()->firstOrCreate(
                ['email' => strtolower(trim((string) $validated['email']))],
                [
                    'name' => trim((string) $validated['name']),
                    'full_name' => trim((string) $validated['name']),
                    'password' => Hash::make(Str::random(32)),
                    'role' => 'client',
                    'email_verified_at' => now(),
                ],
            );
        }

        $unitPrice = $currency === 'USD'
            ? (float) $product->price_usd
            : (float) $product->price_inr;

        if ($unitPrice <= 0) {
            $order = $this->fulfillFreeProduct($user, $product, $currency);

            if (! Auth::check()) {
                Auth::login($user);
            }

            return response()->json([
                'free' => true,
                'order_number' => $order->order_number,
                'license_key' => $order->license_key,
                'download_url' => $product->download_file_path
                    ? Storage::disk('public')->url($product->download_file_path)
                    : null,
                'redirect_url' => route('client.library'),
            ]);
        }

        $amountSmallest = (int) round($unitPrice * 100);
        $orderNumber = Order::nextNumber();

        $rpOrder = $this->razorpay->createOrder(
            amountInSmallestUnit: $amountSmallest,
            currency: $currency,
            receipt: $orderNumber,
            notes: [
                'type' => 'store_product',
                'product_slug' => $product->slug,
                'user_id' => (string) $user->id,
                'order_number' => $orderNumber,
            ],
        );

        $order = Order::query()->create([
            'order_number' => $orderNumber,
            'user_id' => $user->id,
            'ai_product_id' => $product->id,
            'amount' => $unitPrice,
            'currency' => $currency,
            'payment_status' => 'pending',
            'razorpay_order_id' => $rpOrder['id'],
            'license_key' => 'SN-LIC-'.strtoupper(Str::random(12)),
        ]);

        return response()->json([
            'free' => false,
            'key' => config('services.razorpay.key'),
            'order_id' => $order->id,
            'order_number' => $order->order_number,
            'razorpay_order_id' => $rpOrder['id'],
            'amount' => $amountSmallest,
            'currency' => $currency,
            'name' => config('app.name', 'SaaSNext'),
            'description' => $product->title,
            'prefill' => [
                'name' => $user->full_name ?: $user->name,
                'email' => $user->email,
                'contact' => $user->phone ?: '',
            ],
        ]);
    }

    public function createInvoiceOrder(Request $request, Invoice $invoice): JsonResponse
    {
        $user = $request->user();

        if (! $user || ($invoice->user_id !== $user->id && ! $user->isAdmin())) {
            abort(403);
        }

        if ($invoice->status === 'paid') {
            return response()->json(['message' => 'Invoice is already paid.'], 422);
        }

        $currency = $this->razorpay->normalizeCurrency(
            in_array(strtoupper((string) $invoice->currency), RazorpayService::ALLOWED_CURRENCIES, true)
                ? (string) $invoice->currency
                : 'INR',
        );

        $amountSmallest = (int) round(((float) $invoice->amount) * 100);

        $rpOrder = $this->razorpay->createOrder(
            amountInSmallestUnit: $amountSmallest,
            currency: $currency,
            receipt: $invoice->invoice_number,
            notes: [
                'type' => 'invoice',
                'invoice_id' => (string) $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'user_id' => (string) $user->id,
            ],
        );

        $invoice->update([
            'razorpay_order_id' => $rpOrder['id'],
        ]);

        return response()->json([
            'key' => config('services.razorpay.key'),
            'invoice_id' => $invoice->id,
            'invoice_number' => $invoice->invoice_number,
            'razorpay_order_id' => $rpOrder['id'],
            'amount' => $amountSmallest,
            'currency' => $currency,
            'name' => config('app.name', 'SaaSNext'),
            'description' => "Invoice {$invoice->invoice_number}",
            'prefill' => [
                'name' => $user->full_name ?: $user->name,
                'email' => $user->email,
                'contact' => $user->phone ?: '',
            ],
        ]);
    }

    public function verifyPayment(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'razorpay_order_id' => ['required', 'string', 'max:255'],
            'razorpay_payment_id' => ['required', 'string', 'max:255'],
            'razorpay_signature' => ['required', 'string', 'max:512'],
        ]);

        try {
            $this->razorpay->verifyPaymentSignature(
                $validated['razorpay_order_id'],
                $validated['razorpay_payment_id'],
                $validated['razorpay_signature'],
            );
        } catch (SignatureVerificationError $e) {
            return response()->json([
                'message' => 'Payment signature verification failed.',
            ], 422);
        }

        $order = Order::query()
            ->with(['user', 'aiProduct'])
            ->where('razorpay_order_id', $validated['razorpay_order_id'])
            ->first();

        if ($order) {
            $this->markOrderPaid(
                $order,
                $validated['razorpay_payment_id'],
                $validated['razorpay_signature'],
            );

            if (! Auth::check() && $order->user) {
                Auth::login($order->user);
            }

            return response()->json([
                'status' => 'ok',
                'type' => 'order',
                'order_number' => $order->order_number,
                'license_key' => $order->license_key,
                'download_url' => $order->aiProduct?->download_file_path
                    ? Storage::disk('public')->url($order->aiProduct->download_file_path)
                    : null,
                'redirect_url' => route('client.library'),
            ]);
        }

        $invoice = Invoice::query()
            ->where('razorpay_order_id', $validated['razorpay_order_id'])
            ->first();

        if ($invoice) {
            $invoice->update([
                'status' => 'paid',
                'razorpay_payment_id' => $validated['razorpay_payment_id'],
                'paid_at' => now(),
            ]);

            return response()->json([
                'status' => 'ok',
                'type' => 'invoice',
                'invoice_number' => $invoice->invoice_number,
                'redirect_url' => route('client.billing'),
            ]);
        }

        return response()->json([
            'message' => 'Matching order or invoice not found.',
        ], 404);
    }

    private function fulfillFreeProduct(User $user, AiProduct $product, string $currency): Order
    {
        $licenseKey = 'SN-LIC-'.strtoupper(Str::random(12));

        $order = DB::transaction(function () use ($user, $product, $currency, $licenseKey): Order {
            $order = Order::query()->create([
                'order_number' => Order::nextNumber(),
                'user_id' => $user->id,
                'ai_product_id' => $product->id,
                'amount' => 0,
                'currency' => $currency,
                'payment_status' => 'completed',
                'paid_at' => now(),
                'license_key' => $licenseKey,
            ]);

            UserLibrary::query()->firstOrCreate(
                [
                    'user_id' => $user->id,
                    'ai_product_id' => $product->id,
                ],
                [
                    'order_id' => $order->id,
                    'license_key' => $licenseKey,
                    'download_count' => 0,
                ],
            );

            return $order;
        });

        $this->sendPurchaseEmail($order, $user);

        return $order;
    }

    private function markOrderPaid(Order $order, string $paymentId, string $signature): void
    {
        if ($order->payment_status === 'completed') {
            return;
        }

        DB::transaction(function () use ($order, $paymentId, $signature): void {
            $order->update([
                'payment_status' => 'completed',
                'razorpay_payment_id' => $paymentId,
                'razorpay_signature' => $signature,
                'paid_at' => now(),
            ]);

            if ($order->aiProduct) {
                Invoice::query()->create([
                    'invoice_number' => Invoice::nextNumber(),
                    'user_id' => $order->user_id,
                    'project_id' => null,
                    'amount' => $order->amount,
                    'currency' => $order->currency,
                    'status' => 'paid',
                    'razorpay_order_id' => $order->razorpay_order_id,
                    'razorpay_payment_id' => $paymentId,
                    'paid_at' => now(),
                    'due_date' => now()->toDateString(),
                    'items' => [[
                        'description' => $order->aiProduct->title.' ('.$order->aiProduct->categoryLabel().')',
                        'qty' => 1,
                        'unit_price' => (float) $order->amount,
                        'amount' => (float) $order->amount,
                    ]],
                ]);

                UserLibrary::query()->firstOrCreate(
                    [
                        'user_id' => $order->user_id,
                        'ai_product_id' => $order->ai_product_id,
                    ],
                    [
                        'order_id' => $order->id,
                        'license_key' => $order->license_key,
                        'download_count' => 0,
                    ],
                );
            }
        });

        if ($order->user) {
            $this->sendPurchaseEmail($order, $order->user);
        }
    }

    private function sendPurchaseEmail(Order $order, User $user): void
    {
        try {
            Mail::to($user->email)->send(new StorePurchaseConfirmation($order->loadMissing('user', 'aiProduct')));
        } catch (\Throwable $e) {
            report($e);
        }
    }
}
