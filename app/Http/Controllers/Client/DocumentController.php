<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DocumentController extends Controller
{
    public function index(Request $request): Response
    {
        $projects = $request->user()
            ->projects()
            ->with('milestones')
            ->latest()
            ->get();

        $documents = $projects->flatMap(function ($project) {
            $deliverables = $project->deliverables ?? [];
            $projectDocs = [];

            if (filled($deliverables['blueprint_url'] ?? null)) {
                $projectDocs[] = [
                    'id' => "blueprint-{$project->id}",
                    'category' => 'Architecture',
                    'title' => "{$project->title} — Architecture Blueprint",
                    'description' => 'System architecture, agent topology and data flow.',
                    'format' => 'SVG',
                    'url' => $deliverables['blueprint_url'],
                    'updated_at' => $project->updated_at->format('d M Y'),
                ];
            }

            if (filled($deliverables['staging_url'] ?? null)) {
                $projectDocs[] = [
                    'id' => "staging-{$project->id}",
                    'category' => 'Deliverable',
                    'title' => "{$project->title} — Staging Preview",
                    'description' => 'Live staging environment for review and QA.',
                    'format' => 'URL',
                    'url' => $deliverables['staging_url'],
                    'updated_at' => $project->updated_at->format('d M Y'),
                ];
            }

            if (filled($deliverables['github_url'] ?? null)) {
                $projectDocs[] = [
                    'id' => "repo-{$project->id}",
                    'category' => 'Repository',
                    'title' => "{$project->title} — Source Repository",
                    'description' => 'Private GitHub repository containing the delivered source.',
                    'format' => 'GitHub',
                    'url' => $deliverables['github_url'],
                    'updated_at' => $project->updated_at->format('d M Y'),
                ];
            }

            $projectDocs[] = [
                'id' => "scope-{$project->id}",
                'category' => 'Scope',
                'title' => "{$project->title} — Project Scope & Milestones",
                'description' => $project->milestones->pluck('title')->take(4)->join(' · ') ?: 'Scope document pending.',
                'format' => 'Scope',
                'url' => null,
                'updated_at' => $project->updated_at->format('d M Y'),
            ];

            return $projectDocs;
        });

        $standingDocuments = collect([
            [
                'id' => 'nda-template',
                'category' => 'Legal',
                'title' => 'Mutual Non-Disclosure Agreement (NDA)',
                'description' => 'Signed NDA covering all project discussions and delivered IP.',
                'format' => 'NDA',
                'url' => null,
                'updated_at' => 'On file',
            ],
            [
                'id' => 'msa-template',
                'category' => 'Legal',
                'title' => 'Master Service Agreement (MSA)',
                'description' => 'Engagement terms, IP transfer and payment schedule.',
                'format' => 'MSA',
                'url' => null,
                'updated_at' => 'On file',
            ],
            [
                'id' => 'api-spec',
                'category' => 'API',
                'title' => 'SaaSNext Agent API Specification',
                'description' => 'OpenAPI schema for agent webhooks, executions and catalog.',
                'format' => 'OpenAPI',
                'url' => null,
                'updated_at' => 'On file',
            ],
        ]);

        $all = $standingDocuments->merge($documents)->values();

        return Inertia::render('Client/Documents', [
            'documents' => $all,
            'categories' => $all->pluck('category')->unique()->values(),
            'summary' => [
                'total' => $all->count(),
                'projects' => $projects->count(),
                'legal' => $all->where('category', 'Legal')->count(),
            ],
        ]);
    }
}
