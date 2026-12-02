<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\MeetingRequest;
use App\Models\Project;
use App\Models\ServiceRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ClientController extends Controller
{
    public function index(): Response
    {
        $clients = User::query()
            ->where('role', User::ROLE_CLIENT)
            ->withCount(['projects', 'serviceRequests', 'invoices', 'meetingRequests'])
            ->latest()
            ->get()
            ->map(fn (User $client): array => [
                'id' => $client->id,
                'full_name' => $client->full_name,
                'company_name' => $client->company_name,
                'email' => $client->email,
                'phone' => $client->phone,
                'onboarding_status' => $client->onboarding_status,
                'projects_count' => $client->projects_count,
                'requests_count' => $client->service_requests_count,
                'invoices_count' => $client->invoices_count,
                'meetings_count' => $client->meeting_requests_count,
                'joined' => $client->created_at->format('d M Y'),
            ]);

        return Inertia::render('Admin/Clients/Index', [
            'clients' => $clients,
        ]);
    }

    public function show(User $client): Response
    {
        abort_unless($client->isClient(), 404);

        $client->load([
            'projects.milestones',
            'serviceRequests',
            'meetingRequests',
            'invoices',
        ]);

        return Inertia::render('Admin/Clients/Show', [
            'client' => [
                'id' => $client->id,
                'full_name' => $client->full_name,
                'company_name' => $client->company_name,
                'email' => $client->email,
                'phone' => $client->phone,
                'onboarding_status' => $client->onboarding_status,
                'joined' => $client->created_at->format('d M Y'),
            ],
            'projects' => $client->projects->map(fn (Project $project): array => [
                'id' => $project->id,
                'title' => $project->title,
                'type' => $project->project_type,
                'description' => $project->description,
                'status' => $project->statusLabel(),
                'progress' => $project->completion(),
                'milestones_done' => $project->milestones->where('status', 'completed')->count(),
                'milestones_total' => $project->milestones->count(),
            ]),
            'requests' => $client->serviceRequests->map(fn (ServiceRequest $request): array => [
                'id' => $request->id,
                'service' => $request->serviceTypeLabel(),
                'description' => $request->description,
                'budget_range' => $request->budget_range,
                'status' => $request->statusLabel(),
                'created_at' => $request->created_at->format('d M Y'),
            ]),
            'meetings' => $client->meetingRequests->map(fn (MeetingRequest $meeting): array => [
                'id' => $meeting->id,
                'booking_id' => $meeting->booking_id,
                'service' => $meeting->service,
                'date' => $meeting->date->format('d M Y'),
                'time_slot' => $meeting->time_slot,
                'status' => ucfirst($meeting->status),
            ]),
            'invoices' => $client->invoices->map(fn (Invoice $invoice): array => [
                'id' => $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'amount' => (float) $invoice->amount,
                'currency' => $invoice->currency,
                'status' => $invoice->statusLabel(),
                'due_date' => optional($invoice->due_date)->format('d M Y'),
                'created_at' => $invoice->created_at->format('d M Y'),
            ]),
        ]);
    }

    public function destroy(User $client): RedirectResponse
    {
        abort_unless($client->isClient(), 404);

        $client->delete();

        return back()->with('success', 'Client and all related records have been deleted.');
    }
}
