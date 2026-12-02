<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BillingController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $invoices = $user->invoices()
            ->with('project')
            ->latest()
            ->get()
            ->map(fn ($invoice) => [
                'id' => $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'project' => optional($invoice->project)->title,
                'amount' => (float) $invoice->amount,
                'currency' => $invoice->currency,
                'status' => $invoice->isOverdue() ? 'overdue' : $invoice->status,
                'status_label' => $invoice->statusLabel(),
                'due_date' => optional($invoice->due_date)->format('d M Y'),
                'created_at' => $invoice->created_at->format('d M Y'),
            ]);

        $orders = $user->orders()
            ->with('aiProduct')
            ->latest()
            ->get()
            ->map(fn ($order) => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'product' => optional($order->aiProduct)->title,
                'category' => optional($order->aiProduct)->categoryLabel(),
                'amount' => (float) $order->amount,
                'currency' => $order->currency,
                'payment_status' => $order->payment_status,
                'license_key' => $order->license_key,
                'created_at' => $order->created_at->format('d M Y'),
            ]);

        return Inertia::render('Client/Billing', [
            'invoices' => $invoices,
            'orders' => $orders,
            'summary' => [
                'paid' => (float) $invoices->where('status', 'paid')->sum('amount'),
                'unpaid' => (float) $invoices->whereIn('status', ['unpaid', 'overdue'])->sum('amount'),
                'overdue' => $invoices->where('status', 'overdue')->count(),
                'currency' => $invoices->first()['currency'] ?? 'INR',
            ],
        ]);
    }

    public function show(Request $request, int $id): Response
    {
        $invoice = $request->user()->invoices()->with('project', 'user')->findOrFail($id);

        $items = $invoice->items ?? [
            [
                'description' => optional($invoice->project)->title ?? 'AI engineering services',
                'quantity' => 1,
                'rate' => (float) $invoice->amount,
                'amount' => (float) $invoice->amount,
            ],
        ];

        return Inertia::render('Client/InvoiceDetail', [
            'invoice' => [
                'id' => $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'amount' => (float) $invoice->amount,
                'currency' => $invoice->currency,
                'status' => $invoice->isOverdue() ? 'overdue' : $invoice->status,
                'status_label' => $invoice->statusLabel(),
                'due_date' => optional($invoice->due_date)->format('d M Y'),
                'created_at' => $invoice->created_at->format('d M Y'),
                'project' => optional($invoice->project)->title,
                'items' => array_map(fn ($item) => [
                    'description' => $item['description'] ?? 'Service',
                    'quantity' => $item['quantity'] ?? 1,
                    'rate' => (float) ($item['rate'] ?? $item['amount'] ?? 0),
                    'amount' => (float) ($item['amount'] ?? 0),
                ], $items),
            ],
            'billing' => [
                'name' => $invoice->user->company_name ?: $invoice->user->full_name,
                'contact' => $invoice->user->full_name,
                'email' => $invoice->user->email,
                'phone' => $invoice->user->phone,
                'address' => config('saasnext.address'),
                'gstin' => config('saasnext.gstin'),
            ],
            'seller' => [
                'name' => 'SaaSNext',
                'email' => config('mail.admin_address', 'ceo@saasnext.in'),
                'phone' => '+91 7016179234',
                'address' => config('saasnext.address'),
                'gstin' => config('saasnext.gstin'),
            ],
        ]);
    }
}
