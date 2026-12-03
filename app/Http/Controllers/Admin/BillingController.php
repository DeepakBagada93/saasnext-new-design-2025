<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BillingController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Billing/Index', [
            'invoices' => Invoice::query()
                ->with('user')
                ->latest()
                ->get()
                ->map(fn (Invoice $invoice): array => $this->toArray($invoice)),
            'clients' => User::query()
                ->where('role', User::ROLE_CLIENT)
                ->orderBy('full_name')
                ->get()
                ->map(fn (User $client): array => [
                    'id' => $client->id,
                    'name' => $client->full_name,
                    'company' => $client->company_name,
                    'email' => $client->email,
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'amount' => ['nullable', 'numeric', 'min:0'],
            'currency' => ['required', 'string', Rule::in(['INR', 'USD'])],
            'status' => ['required', Rule::in(['unpaid', 'paid', 'overdue'])],
            'due_date' => ['nullable', 'date'],
            'items' => ['nullable', 'array'],
            'items.*.description' => ['required_with:items', 'string', 'max:255'],
            'items.*.quantity' => ['required_with:items', 'numeric', 'min:0'],
            'items.*.price' => ['required_with:items', 'numeric', 'min:0'],
        ]);

        $items = collect($validated['items'] ?? [])
            ->map(fn (array $item): array => [
                'description' => $item['description'],
                'quantity' => (float) $item['quantity'],
                'price' => (float) $item['price'],
            ])
            ->values()
            ->all();

        $amount = collect($items)->sum(fn (array $item): float => $item['quantity'] * $item['price']);

        Invoice::query()->create([
            'invoice_number' => $this->nextInvoiceNumber(),
            'user_id' => $validated['user_id'],
            'amount' => $amount > 0 ? $amount : ($validated['amount'] ?? 0),
            'currency' => $validated['currency'],
            'status' => $validated['status'],
            'due_date' => $validated['due_date'] ?? null,
            'items' => $items,
        ]);

        return back()->with('success', 'Quotation created successfully.');
    }

    public function update(Request $request, Invoice $invoice): RedirectResponse
    {
        $validated = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'amount' => ['nullable', 'numeric', 'min:0'],
            'currency' => ['required', 'string', Rule::in(['INR', 'USD'])],
            'status' => ['required', Rule::in(['unpaid', 'paid', 'overdue'])],
            'due_date' => ['nullable', 'date'],
            'items' => ['nullable', 'array'],
            'items.*.description' => ['required_with:items', 'string', 'max:255'],
            'items.*.quantity' => ['required_with:items', 'numeric', 'min:0'],
            'items.*.price' => ['required_with:items', 'numeric', 'min:0'],
        ]);

        $items = collect($validated['items'] ?? [])
            ->map(fn (array $item): array => [
                'description' => $item['description'],
                'quantity' => (float) $item['quantity'],
                'price' => (float) $item['price'],
            ])
            ->values()
            ->all();

        $amount = collect($items)->sum(fn (array $item): float => $item['quantity'] * $item['price']);

        $invoice->update([
            'user_id' => $validated['user_id'],
            'amount' => $amount > 0 ? $amount : ($validated['amount'] ?? $invoice->amount),
            'currency' => $validated['currency'],
            'status' => $validated['status'],
            'due_date' => $validated['due_date'] ?? null,
            'items' => $items,
        ]);

        return back()->with('success', 'Quotation updated successfully.');
    }

    public function destroy(Invoice $invoice): RedirectResponse
    {
        $invoice->delete();

        return back()->with('success', 'Quotation deleted successfully.');
    }

    /**
     * @return array<string, mixed>
     */
    private function toArray(Invoice $invoice): array
    {
        return [
            'id' => $invoice->id,
            'invoice_number' => $invoice->invoice_number,
            'user_id' => $invoice->user_id,
            'client_name' => $invoice->user?->full_name ?? 'Deleted client',
            'client_email' => $invoice->user?->email,
            'amount' => (float) $invoice->amount,
            'currency' => $invoice->currency,
            'status' => $invoice->status,
            'status_label' => $invoice->statusLabel(),
            'due_date' => optional($invoice->due_date)->toDateString(),
            'items' => $invoice->items ?? [],
            'created_at' => $invoice->created_at->format('d M Y'),
        ];
    }

    private function nextInvoiceNumber(): string
    {
        $sequence = ((int) Invoice::query()->max('id')) + 10001;

        do {
            $number = 'SN-INV-'.$sequence;
            $sequence++;
        } while (Invoice::query()->where('invoice_number', $number)->exists());

        return $number;
    }
}
