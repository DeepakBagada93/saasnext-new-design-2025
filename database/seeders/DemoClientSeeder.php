<?php

namespace Database\Seeders;

use App\Models\AiProduct;
use App\Models\DeployedAgent;
use App\Models\Invoice;
use App\Models\MeetingRequest;
use App\Models\Order;
use App\Models\Project;
use App\Models\ServiceRequest;
use App\Models\User;
use App\Models\UserLibrary;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoClientSeeder extends Seeder
{
    public function run(): void
    {
        $client = User::updateOrCreate(
            ['email' => 'client@saasnext.in'],
            [
                'full_name' => 'Aarav Mehta',
                'username' => 'client',
                'password' => Hash::make('client12345'),
                'company_name' => 'Nimbus Labs',
                'phone' => '+91 9000000001',
                'role' => 'client',
                'onboarding_status' => 'pending',
                'email_verified_at' => now(),
            ],
        );

        $supportAgent = DeployedAgent::updateOrCreate(
            ['user_id' => $client->id, 'agent_name' => 'Nimbus Support Concierge'],
            [
                'agent_type' => 'customer_support',
                'status' => 'live',
                'model_name' => 'Claude 3.5 Sonnet',
                'webhook_url' => 'https://api.saasnext.in/agents/support-concierge',
                'api_key' => 'sn_live_demo_support_9f2a7c41',
                'executions_count' => 18420,
                'last_active_at' => now()->subMinutes(4),
                'config_json' => ['channels' => ['whatsapp', 'email', 'web'], 'escalation' => true],
            ],
        );

        DeployedAgent::updateOrCreate(
            ['user_id' => $client->id, 'agent_name' => 'Pipeline Scout'],
            [
                'agent_type' => 'lead_gen',
                'status' => 'idle',
                'model_name' => 'GPT-4o',
                'webhook_url' => 'https://api.saasnext.in/agents/pipeline-scout',
                'api_key' => 'sn_live_demo_leads_41bd88e0',
                'executions_count' => 6320,
                'last_active_at' => now()->subHours(3),
                'config_json' => ['sources' => ['linkedin', 'website'], 'scoring' => 'BANT'],
            ],
        );

        DeployedAgent::updateOrCreate(
            ['user_id' => $client->id, 'agent_name' => 'Research Analyst'],
            [
                'agent_type' => 'researcher',
                'status' => 'error',
                'model_name' => 'Llama 3.1 70B',
                'webhook_url' => 'https://api.saasnext.in/agents/research-analyst',
                'api_key' => 'sn_live_demo_research_07c3a2df',
                'executions_count' => 1480,
                'last_active_at' => now()->subDay(),
                'config_json' => ['error' => 'Upstream rate limit'],
            ],
        );

        $supportProject = Project::updateOrCreate(
            ['user_id' => $client->id, 'title' => 'Customer Support Agent Suite'],
            [
                'project_type' => 'Autonomous AI Agent',
                'description' => 'Multi-channel support agent with WhatsApp, email and web concierge routing plus CRM escalation hooks.',
                'status' => 'active',
                'progress' => 55,
                'start_date' => now()->subWeeks(3)->toDateString(),
                'end_date' => now()->addWeeks(2)->toDateString(),
                'deliverables' => [
                    'staging_url' => 'https://staging.saasnext.in/nimbus-support',
                    'github_url' => 'https://github.com/saasnext/nimbus-support-agent',
                    'blueprint_url' => 'https://docs.saasnext.in/nimbus/architecture.svg',
                    'webhook_url' => 'https://api.saasnext.in/agents/support-concierge',
                    'notes' => 'Phase 3 concierge handoff is under review.',
                ],
            ],
        );

        $milestones = [
            ['title' => 'Architecture & Scope Definition', 'status' => 'completed', 'sort_order' => 1, 'completed_at' => now()->subWeeks(2)],
            ['title' => 'Agent Tooling & Backend Integration', 'status' => 'completed', 'sort_order' => 2, 'completed_at' => now()->subWeek()],
            ['title' => 'Web Interface & Concierge Integration', 'status' => 'in_progress', 'sort_order' => 3, 'completed_at' => null],
            ['title' => 'Production Deployment & QA', 'status' => 'pending', 'sort_order' => 4, 'completed_at' => null],
        ];

        foreach ($milestones as $milestone) {
            $supportProject->milestones()->updateOrCreate(
                ['title' => $milestone['title']],
                [...$milestone, 'description' => null],
            );
        }

        $contentProject = Project::updateOrCreate(
            ['user_id' => $client->id, 'title' => 'AEO Content Dispatcher'],
            [
                'project_type' => 'Custom AI API Workflow',
                'description' => 'Autonomous research, drafting and publishing pipeline optimized for AI search citations.',
                'status' => 'active',
                'progress' => 25,
                'start_date' => now()->subWeek()->toDateString(),
                'end_date' => now()->addWeeks(4)->toDateString(),
                'deliverables' => [
                    'staging_url' => null,
                    'github_url' => null,
                    'blueprint_url' => null,
                    'webhook_url' => null,
                    'notes' => 'Scope locked. Research engine kickoff next.',
                ],
            ],
        );

        foreach ([
            ['title' => 'Research Engine & Topic Memory', 'status' => 'in_progress', 'sort_order' => 1, 'completed_at' => null],
            ['title' => 'AEO Writing Pipeline', 'status' => 'pending', 'sort_order' => 2, 'completed_at' => null],
            ['title' => 'CMS Publishing & Scheduling', 'status' => 'pending', 'sort_order' => 3, 'completed_at' => null],
        ] as $milestone) {
            $contentProject->milestones()->updateOrCreate(
                ['title' => $milestone['title']],
                [...$milestone, 'description' => null],
            );
        }

        Invoice::updateOrCreate(
            ['invoice_number' => 'SN-INV-10001'],
            [
                'user_id' => $client->id,
                'project_id' => $supportProject->id,
                'amount' => 65000,
                'currency' => 'INR',
                'status' => 'paid',
                'due_date' => now()->subWeeks(2)->toDateString(),
                'items' => [
                    ['description' => 'Agent architecture & tooling sprint', 'quantity' => 1, 'rate' => 40000, 'amount' => 40000],
                    ['description' => 'WhatsApp channel integration', 'quantity' => 1, 'rate' => 25000, 'amount' => 25000],
                ],
            ],
        );

        Invoice::updateOrCreate(
            ['invoice_number' => 'SN-INV-10002'],
            [
                'user_id' => $client->id,
                'project_id' => $supportProject->id,
                'amount' => 45000,
                'currency' => 'INR',
                'status' => 'unpaid',
                'due_date' => now()->addDays(6)->toDateString(),
                'items' => [
                    ['description' => 'Concierge web interface sprint', 'quantity' => 1, 'rate' => 45000, 'amount' => 45000],
                ],
            ],
        );

        Invoice::updateOrCreate(
            ['invoice_number' => 'SN-INV-10003'],
            [
                'user_id' => $client->id,
                'project_id' => $contentProject->id,
                'amount' => 30000,
                'currency' => 'INR',
                'status' => 'unpaid',
                'due_date' => now()->subDays(4)->toDateString(),
                'items' => [
                    ['description' => 'Research engine milestone', 'quantity' => 1, 'rate' => 30000, 'amount' => 30000],
                ],
            ],
        );

        $products = AiProduct::query()->orderBy('sort_order')->take(2)->get();

        foreach ($products as $index => $product) {
            $order = Order::updateOrCreate(
                ['order_number' => 'SN-ORD-'.(10001 + $index)],
                [
                    'user_id' => $client->id,
                    'ai_product_id' => $product->id,
                    'amount' => $product->price_inr,
                    'currency' => 'INR',
                    'payment_status' => 'completed',
                    'license_key' => 'SN-LIC-'.strtoupper(substr(md5($product->slug), 0, 12)),
                ],
            );

            UserLibrary::updateOrCreate(
                ['user_id' => $client->id, 'ai_product_id' => $product->id],
                [
                    'order_id' => $order->id,
                    'license_key' => $order->license_key,
                    'download_count' => 3 + $index,
                ],
            );
        }

        MeetingRequest::updateOrCreate(
            ['booking_id' => 'SN-BK-DEMO01'],
            [
                'user_id' => $client->id,
                'client_name' => $client->full_name,
                'client_email' => $client->email,
                'whatsapp' => $client->phone,
                'company_name' => $client->company_name,
                'service' => 'Agent architecture review',
                'date' => now()->addDays(3)->toDateString(),
                'time_slot' => '15:00 – 15:30',
                'description' => 'Review Phase 3 concierge handoff and deployment checklist.',
                'status' => 'confirmed',
            ],
        );

        ServiceRequest::updateOrCreate(
            ['user_id' => $client->id, 'description' => 'Need an outbound lead qualification agent connected to HubSpot and WhatsApp.'],
            [
                'service_type' => 'ai_agent',
                'budget_range' => '₹45,000 – ₹75,000',
                'status' => 'in_review',
                'metadata' => [
                    'integrations' => ['HubSpot', 'WhatsApp'],
                    'timeline' => 'standard',
                    'estimate' => 62000,
                ],
            ],
        );

        $client->forceFill(['onboarding_status' => 'pending'])->save();

        $this->command?->info("Demo client ready: client@saasnext.in / client12345 (agent {$supportAgent->agent_name})");
    }
}
