<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\StorePurchaseConfirmation;
use App\Models\Invoice;
use App\Models\Order;
use App\Models\RazorpayWebhookEvent;
use App\Models\UserLibrary;
use App\Services\RazorpayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Razorpay\Api\Errors\SignatureVerificationError;

class RazorpayWebhookController extends Controller
{
    public function __construct(private readonly RazorpayService $razorpay) {}

    public function handle(Request $request): JsonResponse
    {
        $signature = (string) $request->header('X-Razorpay-Signature', '');
        $rawPayload = $request->getContent();

        if ($signature === '' || $rawPayload === '') {
            return response()->json(['status' => 'missing_signature'], 400);
        }

        try {
            $this->razorpay->verifyWebhookSignature($rawPayload, $signature);
        } catch (SignatureVerificationError $e) {
            Log::warning('Razorpay webhook signature verification failed.', [
                'error' => $e->getMessage(),
            ]);

            return response()->json(['status' => 'invalid_signature'], 400);
        }

        $event = json_decode($rawPayload, true);

        if (! is_array($event) || empty($event['event'])) {
            return response()->json(['status' => 'invalid_payload'], 400);
        }

        $eventId = (string) $request->header('X-Razorpay-Event-Id', '');
        $eventType = (string) $event['event'];

        if ($eventId !== '' && RazorpayWebhookEvent::query()->where('event_id', $eventId)->exists()) {
            return response()->json(['status' => 'already_processed']);
        }

        match ($eventType) {
            'payment.captured' => $this->handlePaymentCaptured($event['payload']['payment']['entity'] ?? []),
            'payment.failed' => $this->handlePaymentFailed($event['payload']['payment']['entity'] ?? []),
            'refund.processed' => $this->handleRefundProcessed($event['payload']['refund']['entity'] ?? []),
            default => Log::info("Unhandled Razorpay webhook event: {$eventType}"),
        };

        if ($eventId !== '') {
            RazorpayWebhookEvent::query()->create([
                'event_id' => $eventId,
                'event_type' => $eventType,
                'payload_hash' => hash('sha256', $rawPayload),
                'processed_at' => now(),
            ]);
        }

        return response()->json(['status' => 'success']);
    }

    /**
     * @param  array<string, mixed>  $payment
     */
    private function handlePaymentCaptured(array $payment): void
    {
        $razorpayOrderId = (string) ($payment['order_id'] ?? '');
        $paymentId = (string) ($payment['id'] ?? '');

        if ($razorpayOrderId === '') {
            return;
        }

        $order = Order::query()
            ->with(['user', 'aiProduct'])
            ->where('razorpay_order_id', $razorpayOrderId)
            ->first();

        if ($order) {
            $wasPending = $order->payment_status !== 'completed';

            DB::transaction(function () use ($order, $payment, $paymentId, $wasPending): void {
                $order->update([
                    'payment_status' => 'completed',
                    'razorpay_payment_id' => $paymentId ?: $order->razorpay_payment_id,
                    'payment_method' => $payment['method'] ?? $order->payment_method,
                    'is_international' => (bool) ($payment['international'] ?? false),
                    'paid_at' => $order->paid_at ?? now(),
                ]);

                if ($wasPending && $order->aiProduct) {
                    Invoice::query()->firstOrCreate(
                        ['razorpay_order_id' => $order->razorpay_order_id],
                        [
                            'invoice_number' => Invoice::nextNumber(),
                            'user_id' => $order->user_id,
                            'project_id' => null,
                            'amount' => $order->amount,
                            'currency' => $order->currency,
                            'status' => 'paid',
                            'razorpay_payment_id' => $paymentId,
                            'paid_at' => now(),
                            'due_date' => now()->toDateString(),
                            'items' => [[
                                'description' => $order->aiProduct->title.' ('.$order->aiProduct->categoryLabel().')',
                                'qty' => 1,
                                'unit_price' => (float) $order->amount,
                                'amount' => (float) $order->amount,
                            ]],
                        ],
                    );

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

            if ($wasPending && $order->user) {
                try {
                    Mail::to($order->user->email)->send(new StorePurchaseConfirmation($order->loadMissing('user', 'aiProduct')));
                } catch (\Throwable $e) {
                    report($e);
                }
            }

            return;
        }

        $invoice = Invoice::query()
            ->where('razorpay_order_id', $razorpayOrderId)
            ->first();

        if ($invoice && $invoice->status !== 'paid') {
            $invoice->update([
                'status' => 'paid',
                'razorpay_payment_id' => $paymentId ?: $invoice->razorpay_payment_id,
                'paid_at' => now(),
            ]);
        }
    }

    /**
     * @param  array<string, mixed>  $payment
     */
    private function handlePaymentFailed(array $payment): void
    {
        $razorpayOrderId = (string) ($payment['order_id'] ?? '');

        if ($razorpayOrderId === '') {
            return;
        }

        Order::query()
            ->where('razorpay_order_id', $razorpayOrderId)
            ->where('payment_status', 'pending')
            ->update(['payment_status' => 'failed']);
    }

    /**
     * @param  array<string, mixed>  $refund
     */
    private function handleRefundProcessed(array $refund): void
    {
        $paymentId = (string) ($refund['payment_id'] ?? '');

        if ($paymentId === '') {
            return;
        }

        $order = Order::query()
            ->where('razorpay_payment_id', $paymentId)
            ->first();

        if ($order) {
            DB::transaction(function () use ($order): void {
                $order->update(['payment_status' => 'refunded']);
                UserLibrary::query()->where('order_id', $order->id)->delete();
            });
        }
    }
}
