<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $projects = $user->projects()
            ->with('milestones')
            ->latest()
            ->get()
            ->map(fn ($project) => [
                'id' => $project->id,
                'title' => $project->title,
                'type' => $project->project_type,
                'status' => $project->status,
                'status_label' => $project->statusLabel(),
                'progress' => $project->completion(),
                'start_date' => optional($project->start_date)->toDateString(),
                'end_date' => optional($project->end_date)->toDateString(),
                'milestones_total' => $project->milestones->count(),
                'milestones_done' => $project->milestones->where('status', 'completed')->count(),
            ]);

        $agents = $user->deployedAgents()->get();
        $invoices = $user->invoices()->get();
        $unpaidInvoices = $invoices->whereIn('status', ['unpaid', 'overdue']);

        $libraryCount = $user->library()->count();
        $requestCount = $user->serviceRequests()->count();

        $onboardingSteps = [
            [
                'key' => 'profile',
                'label' => 'Complete company profile & target audience',
                'description' => 'Add your company name, website and brand details so we can tailor your AI systems.',
                'completed' => filled($user->company_name),
                'action' => 'settings',
            ],
            [
                'key' => 'first_purchase',
                'label' => 'Commission your first AI agent or order a prebuilt workflow',
                'description' => 'Submit a goal or grab a ready-to-deploy agent, MCP server or skill pack.',
                'completed' => $requestCount > 0 || $libraryCount > 0 || $agents->isNotEmpty(),
                'action' => 'requests',
            ],
            [
                'key' => 'strategy_call',
                'label' => 'Book a 30-min strategy & architecture sync',
                'description' => 'Meet the tech lead and lock the architecture before we build.',
                'completed' => $user->meetingRequests()->exists(),
                'action' => 'book',
            ],
            [
                'key' => 'notifications',
                'label' => 'Configure WhatsApp / webhook notification preferences',
                'description' => 'Get instant agent alerts and milestone updates on WhatsApp.',
                'completed' => filled($user->phone),
                'action' => 'settings',
            ],
        ];

        $allComplete = collect($onboardingSteps)->every(fn ($step) => $step['completed']);

        if ($allComplete && $user->onboarding_status !== 'completed') {
            $user->forceFill(['onboarding_status' => 'completed'])->save();
        }

        $meeting = $user->nextConsultation();

        return Inertia::render('Client/Home', [
            'client' => [
                'full_name' => $user->full_name,
                'first_name' => str($user->full_name)->before(' ')->toString(),
                'company_name' => $user->company_name,
                'avatar_url' => $user->avatar_url,
                'email' => $user->email,
                'onboarding_status' => $user->onboarding_status,
            ],
            'stats' => [
                'active_projects' => $projects->whereIn('status', ['active', 'on_hold'])->count(),
                'deployed_agents' => $agents->where('status', 'live')->count(),
                'total_agents' => $agents->count(),
                'executions' => (int) $agents->sum('executions_count'),
                'unpaid_invoices' => $unpaidInvoices->count(),
                'unpaid_amount' => (float) $unpaidInvoices->sum('amount'),
                'unpaid_currency' => $unpaidInvoices->first()->currency ?? 'INR',
            ],
            'onboarding' => [
                'steps' => $onboardingSteps,
                'all_complete' => $allComplete,
            ],
            'projects' => $projects->take(3)->values(),
            'next_consultation' => $meeting ? [
                'booking_id' => $meeting->booking_id,
                'date' => $meeting->date->format('D, d M Y'),
                'time_slot' => $meeting->time_slot,
                'service' => $meeting->service,
                'meeting_link' => 'https://meet.google.com/'.strtolower($meeting->booking_id),
            ] : null,
            'recent_requests' => $user->serviceRequests()
                ->latest()
                ->take(3)
                ->get()
                ->map(fn ($r) => [
                    'id' => $r->id,
                    'type' => $r->serviceTypeLabel(),
                    'status' => $r->status,
                    'status_label' => $r->statusLabel(),
                    'created_at' => $r->created_at->diffForHumans(),
                ]),
        ]);
    }
}
