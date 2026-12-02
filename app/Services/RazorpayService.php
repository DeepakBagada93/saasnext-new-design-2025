<?php

namespace App\Services;

use InvalidArgumentException;
use Razorpay\Api\Api;

class RazorpayService
{
    public const ALLOWED_CURRENCIES = ['INR', 'USD'];

    private Api $api;

    public function __construct(?Api $api = null)
    {
        $this->api = $api ?? new Api(
            (string) config('services.razorpay.key'),
            (string) config('services.razorpay.secret'),
        );
    }

    public function normalizeCurrency(?string $currency): string
    {
        $normalized = strtoupper(trim((string) ($currency ?: 'INR')));

        if (! in_array($normalized, self::ALLOWED_CURRENCIES, true)) {
            throw new InvalidArgumentException("Unsupported currency [{$normalized}]. Only INR and USD are supported.");
        }

        return $normalized;
    }

    /**
     * @param  array<string, scalar>  $notes
     * @return array<string, mixed>
     */
    public function createOrder(int $amountInSmallestUnit, string $currency, string $receipt, array $notes = []): array
    {
        $currency = $this->normalizeCurrency($currency);

        if ($amountInSmallestUnit < 100) {
            throw new InvalidArgumentException('Order amount must be at least 100 paise/cents.');
        }

        $order = $this->api->order->create([
            'receipt' => $receipt,
            'amount' => $amountInSmallestUnit,
            'currency' => $currency,
            'payment_capture' => 1,
            'notes' => $notes,
        ]);

        return $order->toArray();
    }

    public function verifyPaymentSignature(
        string $razorpayOrderId,
        string $razorpayPaymentId,
        string $razorpaySignature,
    ): void {
        $this->api->utility->verifyPaymentSignature([
            'razorpay_order_id' => $razorpayOrderId,
            'razorpay_payment_id' => $razorpayPaymentId,
            'razorpay_signature' => $razorpaySignature,
        ]);
    }

    public function verifyWebhookSignature(string $rawPayload, string $signature): void
    {
        $secret = (string) config('services.razorpay.webhook_secret');

        $this->api->utility->verifyWebhookSignature($rawPayload, $signature, $secret);
    }

    /**
     * @return array<string, mixed>
     */
    public function fetchPayment(string $razorpayPaymentId): array
    {
        return $this->api->payment->fetch($razorpayPaymentId)->toArray();
    }
}
