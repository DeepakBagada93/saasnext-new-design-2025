<?php

return [
    'ai-agents' => [
        'slug' => 'ai-agents',
        'eyebrow' => 'Autonomous workforce',
        'title' => 'AI Agents & Automation',
        'headline' => 'Agents that run the busywork.',
        'description' => 'We design, build and deploy production-grade AI agents that handle support, sales, operations and research — wired directly into the tools your team already uses.',
        'icon' => 'Bot',
        'outcomes' => [
            'Resolve up to 80% of repetitive customer conversations without human handoff.',
            'Qualify leads and book meetings 24/7 across WhatsApp, email and web chat.',
            'Connect agents to your CRM, database and internal APIs with safe guardrails.',
        ],
        'capabilities' => [
            [
                'title' => 'Customer support agents',
                'description' => 'Intent routing, FAQ resolution, escalation rules and CRM write-backs across every channel.',
            ],
            [
                'title' => 'Sales & lead agents',
                'description' => 'Inbound qualification, proposal follow-ups and calendar booking with human approval checkpoints.',
            ],
            [
                'title' => 'Operations agents',
                'description' => 'Document processing, invoice reconciliation and internal ticket triage with audit logs.',
            ],
            [
                'title' => 'Research agents',
                'description' => 'Scheduled market monitoring, competitor tracking and structured briefings delivered to your inbox.',
            ],
        ],
        'process' => [
            ['title' => 'Workflow audit', 'description' => 'We map the repetitive work, data sources and decision points worth automating.'],
            ['title' => 'Agent architecture', 'description' => 'Model selection, tool wiring, memory, guardrails and fallback paths are designed before code.'],
            ['title' => 'Build & evaluate', 'description' => 'We build against real transcripts and test sets, then measure accuracy before launch.'],
            ['title' => 'Deploy & monitor', 'description' => 'Production deployment with logging, cost limits and a human-in-the-loop escalation path.'],
        ],
        'faqs' => [
            [
                'question' => 'Which models do you build on?',
                'answer' => 'We are model-agnostic and routinely deploy Claude, GPT and Gemini models, choosing the cheapest model that reliably clears your accuracy bar.',
            ],
            [
                'question' => 'Can an agent use our internal systems?',
                'answer' => 'Yes. We connect agents to CRMs, databases and internal APIs through scoped tools with explicit permissions and audit logs.',
            ],
            [
                'question' => 'How long does a typical agent take?',
                'answer' => 'Focused support or lead agents usually ship in 2–4 weeks. Complex multi-agent operations roll out in phases so value lands early.',
            ],
        ],
    ],

    'agentic-websites' => [
        'slug' => 'agentic-websites',
        'eyebrow' => 'Websites that act',
        'title' => 'Agentic Websites',
        'headline' => 'A website that sells while you sleep.',
        'description' => 'We build high-performance websites with an AI layer baked in — concierge chat, instant qualification, dynamic content and conversion tracking that feeds your pipeline.',
        'icon' => 'Globe',
        'outcomes' => [
            'Turn anonymous visitors into qualified, booked conversations.',
            'Answer product and pricing questions instantly with a brand-trained concierge.',
            'Ship pages that are fast, accessible and optimised for Google AI Overviews.',
        ],
        'capabilities' => [
            [
                'title' => 'AI concierge',
                'description' => 'A site-trained assistant that answers questions, recommends services and captures contact details.',
            ],
            [
                'title' => 'Instant lead qualification',
                'description' => 'Budget, timeline and fit questions scored automatically before a human ever replies.',
            ],
            [
                'title' => 'Dynamic content',
                'description' => 'Personalised hero copy, case studies and offers based on traffic source and intent.',
            ],
            [
                'title' => 'GEO & AEO foundations',
                'description' => 'Structured data, direct answers and citation-ready content for AI search engines.',
            ],
        ],
        'process' => [
            ['title' => 'Positioning & sitemap', 'description' => 'We define the offer, audience and page architecture before any design work.'],
            ['title' => 'Design system', 'description' => 'A reusable component library keeps the experience consistent and fast to extend.'],
            ['title' => 'Build & integrate', 'description' => 'Next-generation frontend, CMS, CRM and AI services connected end to end.'],
            ['title' => 'Launch & optimise', 'description' => 'Analytics, A/B tests and AI-search monitoring after launch, not just at handoff.'],
        ],
        'faqs' => [
            [
                'question' => 'Do you rebuild our existing site or improve it?',
                'answer' => 'Both are possible. If the current stack is sound we add the AI layer; if performance is the bottleneck we rebuild on a modern stack.',
            ],
            [
                'question' => 'Will the AI concierge sound like our brand?',
                'answer' => 'Yes. We train the assistant on your approved content and tone, and it escalates to a human whenever confidence is low.',
            ],
            [
                'question' => 'Is this good for SEO?',
                'answer' => 'The sites ship with clean semantic markup, fast Core Web Vitals and Schema.org data, plus content structured for AI Overviews and citations.',
            ],
        ],
    ],

    'mcp-development' => [
        'slug' => 'mcp-development',
        'eyebrow' => 'Model Context Protocol',
        'title' => 'MCP Server Development',
        'headline' => 'Give your AI safe access to real systems.',
        'description' => 'We build custom Model Context Protocol servers that expose your data and tools to Claude, Cursor, VS Code and any MCP-compatible client — with authentication and guardrails built in.',
        'icon' => 'Cpu',
        'outcomes' => [
            'Connect AI assistants to your database, CRM or internal APIs without ad-hoc scripts.',
            'Standardise tool access across every AI client your team uses.',
            'Ship with scoped permissions, rate limits and audit logging from day one.',
        ],
        'capabilities' => [
            [
                'title' => 'Custom MCP servers',
                'description' => 'Typed tools, resources and prompts tailored to your domain, packaged for easy installation.',
            ],
            [
                'title' => 'Secure authentication',
                'description' => 'OAuth or token-based access, per-user scopes and secrets handled outside the model context.',
            ],
            [
                'title' => 'Legacy system bridges',
                'description' => 'Expose SOAP, REST or database-backed systems through a clean MCP interface.',
            ],
            [
                'title' => 'Observability',
                'description' => 'Structured logs, request tracing and cost controls so you know exactly what the model called.',
            ],
        ],
        'process' => [
            ['title' => 'Tool inventory', 'description' => 'We decide which systems and actions are safe and valuable to expose.'],
            ['title' => 'Contract design', 'description' => 'Tool names, inputs, outputs and error semantics are specified before implementation.'],
            ['title' => 'Implementation', 'description' => 'A typed, tested server with local and remote transport options and Docker packaging.'],
            ['title' => 'Rollout', 'description' => 'Client configuration, documentation and monitoring so your team can adopt it confidently.'],
        ],
        'faqs' => [
            [
                'question' => 'What is MCP?',
                'answer' => 'The Model Context Protocol is an open standard that lets AI assistants call tools and read resources in a consistent, permissioned way.',
            ],
            [
                'question' => 'Which clients support MCP?',
                'answer' => 'Claude Desktop, Cursor, VS Code, Zed and many other AI tools support MCP servers today, with more shipping every quarter.',
            ],
            [
                'question' => 'Can you host the server for us?',
                'answer' => 'Yes. We can ship a container you host yourself, or run and monitor it for you with a managed deployment.',
            ],
        ],
    ],

    'ai-automation' => [
        'slug' => 'ai-automation',
        'eyebrow' => 'AI Automation Agency',
        'title' => 'AI Automation Services',
        'headline' => 'Eliminate repetitive ops with production AI workflows.',
        'description' => 'Hire an AI automation agency that connects your CRM, WhatsApp, email, billing, and internal APIs with deterministic guardrails — fixed scope, fixed price, and full code ownership.',
        'icon' => 'Zap',
        'outcomes' => [
            'Cut manual data entry, lead follow-ups, and ticket triage by 70%+.',
            'Connect n8n, Make, Laravel queues, and custom LLM pipelines with human approval checkpoints.',
            'Full observability, retry logic, and cost caps so automations never fail silently.',
        ],
        'capabilities' => [
            [
                'title' => 'B2B Lead & CRM Automation',
                'description' => 'Inbound lead enrichment, instant WhatsApp/email qualification, and automatic HubSpot/Pipedrive sync.',
            ],
            [
                'title' => 'Document & Invoice Ops',
                'description' => 'Extract structured data from PDFs, invoices, and contracts directly into your ERP or accounting stack.',
            ],
            [
                'title' => 'n8n, Make & Custom APIs',
                'description' => 'We build in n8n/Make for speed or custom Python/Laravel workers when reliability and scale matter.',
            ],
            [
                'title' => 'Human-in-the-Loop Approvals',
                'description' => 'High-stakes actions route to Slack, WhatsApp, or your dashboard for one-click approval before execution.',
            ],
        ],
        'process' => [
            ['title' => 'Workflow mapping', 'description' => 'We audit your current manual bottlenecks and calculate exact time and cost ROI.'],
            ['title' => 'Pipeline architecture', 'description' => 'Triggers, LLM extraction, deterministic fallbacks, and error alerts are mapped upfront.'],
            ['title' => 'Build & stress-test', 'description' => 'Tested against real edge cases, rate limits, and malformed inputs before going live.'],
            ['title' => 'Handover & care', 'description' => 'You own the workflows, prompts, and runbooks — with optional monthly monitoring.'],
        ],
        'faqs' => [
            [
                'question' => 'Should we use n8n/Zapier or custom code for AI automation?',
                'answer' => 'We use n8n for rapid multi-app orchestration and custom Laravel/Python workers when you need strict typing, high throughput, or zero per-task SaaS fees.',
            ],
            [
                'question' => 'How long does an AI automation build take?',
                'answer' => 'Most single-workflow automations ship in 1–2 weeks. Multi-department operational pipelines roll out in 3–5 weeks.',
            ],
            [
                'question' => 'Do we keep ownership of the workflows?',
                'answer' => 'Yes. 100% of the code, workflow JSONs, prompts, and schemas belong to you with zero vendor lock-in.',
            ],
        ],
    ],

    'ai-consultant' => [
        'slug' => 'ai-consultant',
        'eyebrow' => 'AI Strategy & Advisory',
        'title' => 'AI Consultant & Fractional CAIO',
        'headline' => 'Clear AI architecture before you spend a rupee.',
        'description' => 'Work directly with a technical AI consultant and Fractional Chief AI Officer to audit your workflows, design your LLM & RAG architecture, and ship high-ROI AI systems without hype.',
        'icon' => 'ShieldCheck',
        'outcomes' => [
            'AI Opportunity Audit: ranked roadmap of what to automate first and what NOT to build.',
            'Vendor-neutral LLM, vector database, and MCP architecture tailored to your budget.',
            'Security, data privacy, and hallucination guardrails designed for enterprise compliance.',
        ],
        'capabilities' => [
            [
                'title' => 'AI Opportunity & ROI Audit',
                'description' => 'A deep-dive technical and operational assessment delivering a 90-day implementation blueprint.',
            ],
            [
                'title' => 'LLM & RAG Architecture',
                'description' => 'Model selection (Claude, Gemini, GPT, open-weights), chunking, eval sets, and latency/cost optimization.',
            ],
            [
                'title' => 'Fractional AI Officer (CAIO)',
                'description' => 'Ongoing weekly advisory, vendor evaluation, and engineering code/prompt reviews for growing teams.',
            ],
            [
                'title' => 'AI Governance & Guardrails',
                'description' => 'PII redaction, scoped tool permissions, audit logging, and eval benchmarks before production launch.',
            ],
        ],
        'process' => [
            ['title' => 'Discovery & stack review', 'description' => 'We review your current software, data silos, team workflows, and business goals.'],
            ['title' => 'Feasibility & ROI scoring', 'description' => 'Every candidate use case is scored by implementation cost, accuracy bar, and payback period.'],
            ['title' => 'Architecture blueprint', 'description' => 'You receive a concrete technical spec, stack recommendation, and fixed-price build estimate.'],
            ['title' => 'Execution support', 'description' => 'Build with your internal team or hand off to SaaSNext engineering to ship in weeks.'],
        ],
        'faqs' => [
            [
                'question' => 'Who should hire an AI consultant before building?',
                'answer' => 'Founders and CTOs who want to avoid expensive dead-end PoCs and need a clear, costed roadmap before committing engineering budget.',
            ],
            [
                'question' => 'Can the AI Opportunity Audit fee be credited toward a build?',
                'answer' => 'Yes. If you engage SaaSNext to build the recommended system within 30 days, 100% of the audit fee is credited toward your project.',
            ],
            [
                'question' => 'Do you consult for both Indian and international companies?',
                'answer' => 'Yes. We advise startups and mid-market companies across India, the US, UK, UAE, and Singapore, with billing in INR or USD.',
            ],
        ],
    ],
];
