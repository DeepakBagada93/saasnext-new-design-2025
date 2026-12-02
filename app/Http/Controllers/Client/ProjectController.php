<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString();
        $allowed = ['active', 'completed', 'on_hold'];

        $query = $request->user()->projects()->with('milestones')->latest();

        if (in_array($status, $allowed, true)) {
            $query->where('status', $status);
        }

        $projects = $query->get()->map(fn ($project) => [
            'id' => $project->id,
            'title' => $project->title,
            'type' => $project->project_type,
            'status' => $project->status,
            'status_label' => $project->statusLabel(),
            'progress' => $project->completion(),
            'start_date' => optional($project->start_date)->format('d M Y'),
            'end_date' => optional($project->end_date)->format('d M Y'),
            'milestones_done' => $project->milestones->where('status', 'completed')->count(),
            'milestones_total' => $project->milestones->count(),
        ]);

        return Inertia::render('Client/Projects', [
            'projects' => $projects,
            'activeFilter' => in_array($status, $allowed, true) ? $status : 'all',
            'summary' => [
                'total' => $projects->count(),
                'active' => $projects->where('status', 'active')->count(),
                'completed' => $projects->where('status', 'completed')->count(),
                'on_hold' => $projects->where('status', 'on_hold')->count(),
            ],
        ]);
    }

    public function show(Request $request, int $id): Response
    {
        $project = $request->user()
            ->projects()
            ->with(['milestones', 'invoices'])
            ->findOrFail($id);

        $deliverables = $project->deliverables ?? [];

        return Inertia::render('Client/ProjectDetail', [
            'project' => [
                'id' => $project->id,
                'title' => $project->title,
                'type' => $project->project_type,
                'description' => $project->description,
                'status' => $project->status,
                'status_label' => $project->statusLabel(),
                'progress' => $project->completion(),
                'start_date' => optional($project->start_date)->format('d M Y'),
                'end_date' => optional($project->end_date)->format('d M Y'),
                'milestones' => $project->milestones->map(fn ($milestone) => [
                    'id' => $milestone->id,
                    'title' => $milestone->title,
                    'description' => $milestone->description,
                    'status' => $milestone->status,
                    'sort_order' => $milestone->sort_order,
                    'completed_at' => optional($milestone->completed_at)->format('d M Y'),
                ]),
                'deliverables' => [
                    'staging_url' => $deliverables['staging_url'] ?? null,
                    'github_url' => $deliverables['github_url'] ?? null,
                    'blueprint_url' => $deliverables['blueprint_url'] ?? null,
                    'webhook_url' => $deliverables['webhook_url'] ?? null,
                    'notes' => $deliverables['notes'] ?? null,
                ],
                'invoices' => $project->invoices->map(fn ($invoice) => [
                    'id' => $invoice->id,
                    'invoice_number' => $invoice->invoice_number,
                    'amount' => (float) $invoice->amount,
                    'currency' => $invoice->currency,
                    'status' => $invoice->status,
                    'status_label' => $invoice->statusLabel(),
                    'due_date' => optional($invoice->due_date)->format('d M Y'),
                ]),
            ],
            'activity' => $project->milestones
                ->sortByDesc(fn ($milestone) => $milestone->completed_at ?? $milestone->updated_at)
                ->map(fn ($milestone) => [
                    'id' => $milestone->id,
                    'title' => $milestone->title,
                    'status' => $milestone->status,
                    'at' => ($milestone->completed_at ?? $milestone->updated_at)->format('d M Y'),
                ])
                ->values(),
        ]);
    }
}
