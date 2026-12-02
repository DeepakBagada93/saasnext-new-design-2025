<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\MeetingRequest;
use App\Models\Package;
use App\Models\Project;
use App\Models\ServiceRequest;
use App\Models\User;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class AnalyticsController extends Controller
{
    public function index(): Response
    {
        $paidInvoices = Invoice::query()
            ->where('status', 'paid')
            ->get();

        $totalRevenue = (float) $paidInvoices->sum('amount');
        $outstanding = (float) Invoice::query()
            ->whereIn('status', ['unpaid', 'overdue'])
            ->sum('amount');
        $overdue = (float) Invoice::query()
            ->where('status', 'overdue')
            ->sum('amount');

        $revenueTrend = collect(range(5, 0))->map(function (int $monthsAgo) use ($paidInvoices): array {
            $month = now()->subMonths($monthsAgo);
            $total = $paidInvoices
                ->filter(fn (Invoice $invoice): bool => $invoice->created_at->format('Y-m') === $month->format('Y-m'))
                ->sum('amount');

            return [
                'month' => $month->format('M Y'),
                'total' => (float) $total,
            ];
        })->values();

        return Inertia::render('Admin/Analytics', [
            'stats' => [
                'total_revenue' => $totalRevenue,
                'outstanding' => $outstanding,
                'overdue' => $overdue,
                'clients' => User::query()->where('role', User::ROLE_CLIENT)->count(),
                'active_projects' => Project::query()->where('status', 'active')->count(),
                'pending_requests' => ServiceRequest::query()
                    ->whereIn('status', ['pending', 'in_review'])
                    ->count(),
                'upcoming_bookings' => MeetingRequest::query()
                    ->where('status', 'confirmed')
                    ->whereDate('date', '>=', now()->toDateString())
                    ->count(),
                'packages' => Package::query()->count(),
            ],
            'revenueTrend' => $revenueTrend,
            'recentClients' => User::query()
                ->where('role', User::ROLE_CLIENT)
                ->latest()
                ->take(5)
                ->get()
                ->map(fn (User $client): array => [
                    'id' => $client->id,
                    'name' => $client->full_name,
                    'company' => $client->company_name,
                    'email' => $client->email,
                    'joined' => $client->created_at->format('d M Y'),
                ]),
            'recentInvoices' => Invoice::query()
                ->with('user')
                ->latest()
                ->take(5)
                ->get()
                ->map(fn (Invoice $invoice): array => [
                    'id' => $invoice->id,
                    'invoice_number' => $invoice->invoice_number,
                    'client' => $invoice->user?->full_name ?? 'Deleted client',
                    'amount' => (float) $invoice->amount,
                    'currency' => $invoice->currency,
                    'status' => $invoice->statusLabel(),
                    'due_date' => optional($invoice->due_date)->format('d M Y'),
                ]),
            'recentRequests' => ServiceRequest::query()
                ->with('user')
                ->latest()
                ->take(5)
                ->get()
                ->map(fn (ServiceRequest $request): array => [
                    'id' => $request->id,
                    'client' => $request->user?->full_name ?? 'Deleted client',
                    'service' => $request->serviceTypeLabel(),
                    'status' => $request->statusLabel(),
                    'created_at' => $request->created_at->format('d M Y'),
                ]),
            'upcomingMeetings' => MeetingRequest::query()
                ->where('status', 'confirmed')
                ->whereDate('date', '>=', now()->toDateString())
                ->orderBy('date')
                ->take(5)
                ->get()
                ->map(fn (MeetingRequest $meeting): array => [
                    'id' => $meeting->id,
                    'booking_id' => $meeting->booking_id,
                    'client' => $meeting->client_name,
                    'service' => $meeting->service,
                    'date' => Carbon::parse($meeting->date)->format('d M Y'),
                    'time_slot' => $meeting->time_slot,
                ]),
        ]);
    }
}
