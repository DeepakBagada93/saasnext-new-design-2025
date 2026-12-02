<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\ProjectMilestone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Projects/Index', [
            'projects' => Project::query()
                ->with(['user', 'milestones'])
                ->latest()
                ->get()
                ->map(fn (Project $project): array => [
                    'id' => $project->id,
                    'title' => $project->title,
                    'type' => $project->project_type,
                    'description' => $project->description,
                    'status' => $project->status,
                    'status_label' => $project->statusLabel(),
                    'completion' => $project->completion(),
                    'client' => $project->user?->full_name ?? 'Deleted client',
                    'company' => $project->user?->company_name,
                    'start_date' => optional($project->start_date)->format('d M Y'),
                    'end_date' => optional($project->end_date)->format('d M Y'),
                    'milestones' => $project->milestones->map(fn (ProjectMilestone $milestone): array => [
                        'id' => $milestone->id,
                        'title' => $milestone->title,
                        'description' => $milestone->description,
                        'status' => $milestone->status,
                        'sort_order' => $milestone->sort_order,
                        'completed_at' => optional($milestone->completed_at)->format('d M Y'),
                    ]),
                ]),
            'statuses' => [
                ['value' => 'pending', 'label' => 'Pending'],
                ['value' => 'in_progress', 'label' => 'In Progress'],
                ['value' => 'completed', 'label' => 'Completed'],
            ],
            'projectStatuses' => [
                ['value' => 'active', 'label' => 'Active'],
                ['value' => 'completed', 'label' => 'Completed'],
                ['value' => 'on_hold', 'label' => 'On Hold'],
            ],
        ]);
    }

    public function updateStatus(Request $request, Project $project): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['active', 'completed', 'on_hold'])],
        ]);

        $project->update(['status' => $validated['status']]);

        return back()->with('success', 'Project status updated.');
    }

    public function storeMilestone(Request $request, Project $project): RedirectResponse
    {
        $validated = $this->validateMilestone($request);

        $project->milestones()->create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'status' => $validated['status'],
            'sort_order' => $validated['sort_order'] ?? ((int) $project->milestones()->max('sort_order')) + 1,
            'completed_at' => $validated['status'] === 'completed' ? now() : null,
        ]);

        return back()->with('success', 'Milestone added.');
    }

    public function updateMilestone(Request $request, ProjectMilestone $milestone): RedirectResponse
    {
        $validated = $this->validateMilestone($request);

        $milestone->update([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'status' => $validated['status'],
            'sort_order' => $validated['sort_order'] ?? $milestone->sort_order,
            'completed_at' => match ($validated['status']) {
                'completed' => $milestone->completed_at ?? now(),
                default => null,
            },
        ]);

        return back()->with('success', 'Milestone updated.');
    }

    public function destroyMilestone(ProjectMilestone $milestone): RedirectResponse
    {
        $milestone->delete();

        return back()->with('success', 'Milestone deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateMilestone(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'status' => ['required', Rule::in(['pending', 'in_progress', 'completed'])],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);
    }
}
