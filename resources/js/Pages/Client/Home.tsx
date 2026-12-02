import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import {
    ArrowRight,
    ArrowUpRight,
    Bot,
    CalendarClock,
    Check,
    CheckCircle2,
    CreditCard,
    ExternalLink,
    FolderKanban,
    Package,
    PlusCircle,
    Sparkles,
    Video,
    X,
    Zap,
} from 'lucide-react';

import ClientLayout from '@/Layouts/ClientLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Progress } from '@/Components/ui/progress';
import { cn, formatCurrency } from '@/lib/utils';

interface OnboardingStep {
    key: string;
    label: string;
    description: string;
    completed: boolean;
    action: string;
}

interface Props {
    client: {
        full_name: string;
        first_name: string;
        company_name: string | null;
        avatar_url: string | null;
        email: string;
        onboarding_status: string;
    };
    stats: {
        active_projects: number;
        deployed_agents: number;
        total_agents: number;
        executions: number;
        unpaid_invoices: number;
        unpaid_amount: number;
        unpaid_currency: string;
    };
    onboarding: {
        steps: OnboardingStep[];
        all_complete: boolean;
    };
    projects: Array<{
        id: number;
        title: string;
        type: string | null;
        status: string;
        status_label: string;
        progress: number;
        start_date: string | null;
        end_date: string | null;
        milestones_total: number;
        milestones_done: number;
    }>;
    next_consultation: {
        booking_id: string;
        date: string;
        time_slot: string;
        service: string;
        meeting_link: string;
    } | null;
    recent_requests: Array<{
        id: number;
        type: string;
        status: string;
        status_label: string;
        created_at: string;
    }>;
}

const statIcons = [FolderKanban, Bot, Zap, CreditCard];

export default function Home({
    client,
    stats,
    onboarding,
    projects,
    next_consultation,
    recent_requests,
}: Props) {
    const [dismissed, setDismissed] = useState(true);

    useEffect(() => {
        setDismissed(window.localStorage.getItem('sn-onboarding-dismissed') === '1');
    }, []);

    const completedSteps = onboarding.steps.filter((step) => step.completed).length;
    const onboardingProgress = Math.round((completedSteps / onboarding.steps.length) * 100);
    const showOnboarding = !dismissed || !onboarding.all_complete;

    const statCards = [
        {
            label: 'Active Projects',
            value: stats.active_projects,
            hint: `${stats.active_projects} sprint${stats.active_projects === 1 ? '' : 's'} in flight`,
            href: route('client.projects'),
        },
        {
            label: 'Deployed Agents',
            value: `${stats.deployed_agents}/${stats.total_agents}`,
            hint: 'Live autonomous agents',
            href: route('client.agents'),
        },
        {
            label: 'Automated Executions',
            value: stats.executions.toLocaleString('en-IN'),
            hint: 'Tasks automated this month',
            href: route('client.agents'),
        },
        {
            label: 'Unpaid Invoices',
            value: formatCurrency(stats.unpaid_amount, stats.unpaid_currency),
            hint: `${stats.unpaid_invoices} pending payment${stats.unpaid_invoices === 1 ? '' : 's'}`,
            href: route('client.billing'),
            alert: stats.unpaid_invoices > 0,
        },
    ];

    const actionForStep = (action: string) => {
        switch (action) {
            case 'settings':
                return route('client.settings');
            case 'requests':
                return route('client.requests');
            case 'book':
                return '/book';
            default:
                return route('client.dashboard');
        }
    };

    return (
        <ClientLayout
            title={`Welcome back, ${client.first_name}`}
            description="Your AI business command center — agents, sprints, billing and delivery in one place."
            actions={
                <Button asChild size="sm" className="hidden sm:inline-flex" variant="accent">
                    <Link href={route('client.requests')}>
                        <PlusCircle className="h-4 w-4" /> Commission AI
                    </Link>
                </Button>
            }
        >
            <Head title="Command Center" />

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-6"
            >
                {/* KPI cards */}
                <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {statCards.map((card, index) => {
                        const Icon = statIcons[index];

                        return (
                            <Link key={card.label} href={card.href} className="group">
                                <Card className="sn-panel-hover h-full p-5">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                                {card.label}
                                            </p>
                                            <p className="mt-2 font-headline text-2xl font-bold tracking-tight">
                                                {card.value}
                                            </p>
                                        </div>
                                        <span
                                            className={cn(
                                                'flex h-9 w-9 items-center justify-center rounded-xl border',
                                                card.alert
                                                    ? 'border-accent/30 bg-accent/10 text-accent'
                                                    : 'border-primary/25 bg-primary/10 text-primary',
                                            )}
                                        >
                                            <Icon className="h-4 w-4" />
                                        </span>
                                    </div>
                                    <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                                        {card.hint}
                                        <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                                    </p>
                                </Card>
                            </Link>
                        );
                    })}
                </section>

                {/* Onboarding checklist */}
                {showOnboarding && (
                    <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/[0.07] via-transparent to-accent/[0.05]">
                        <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
                            <div>
                                <CardTitle className="flex items-center gap-2">
                                    <Sparkles className="h-4 w-4 text-primary" /> Get your AI OS running
                                </CardTitle>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {completedSteps} of {onboarding.steps.length} steps complete — finish setup to unlock priority delivery.
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge variant={onboarding.all_complete ? 'success' : 'default'}>
                                    {onboarding.all_complete ? 'Complete' : `${onboardingProgress}%`}
                                </Badge>
                                <button
                                    type="button"
                                    aria-label="Dismiss checklist"
                                    onClick={() => {
                                        window.localStorage.setItem('sn-onboarding-dismissed', '1');
                                        setDismissed(true);
                                    }}
                                    className="rounded-md p-1 text-muted-foreground hover:bg-white/5 hover:text-foreground"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Progress value={onboardingProgress} />
                            <div className="grid gap-2 md:grid-cols-2">
                                {onboarding.steps.map((step) => (
                                    <Link
                                        key={step.key}
                                        href={actionForStep(step.action)}
                                        className={cn(
                                            'flex items-start gap-3 rounded-xl border p-3 transition-colors',
                                            step.completed
                                                ? 'border-emerald-500/20 bg-emerald-500/[0.04]'
                                                : 'border-white/10 bg-black/20 hover:border-primary/30',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                                                step.completed
                                                    ? 'border-emerald-400 bg-emerald-400 text-black'
                                                    : 'border-white/25 text-transparent',
                                            )}
                                        >
                                            <Check className="h-3 w-3" strokeWidth={3} />
                                        </span>
                                        <span className="min-w-0">
                                            <span
                                                className={cn(
                                                    'block text-sm font-bold',
                                                    step.completed && 'text-muted-foreground line-through',
                                                )}
                                            >
                                                {step.label}
                                            </span>
                                            <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                                                {step.description}
                                            </span>
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Quick actions + consultation */}
                <section className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Quick actions</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-2 sm:grid-cols-2">
                            {[
                                {
                                    label: 'Commission AI Agent',
                                    hint: 'Scope a custom agent or MCP',
                                    href: route('client.requests'),
                                    icon: PlusCircle,
                                },
                                {
                                    label: 'Explore AI Store',
                                    hint: 'Agents, plugins, automations & skills',
                                    href: route('client.store'),
                                    icon: Package,
                                },
                                {
                                    label: 'Book Strategy Call',
                                    hint: '30-min architecture sync',
                                    href: '/book',
                                    icon: CalendarClock,
                                },
                                {
                                    label: 'View Latest Invoice',
                                    hint: 'Pay or download A4 PDF',
                                    href: route('client.billing'),
                                    icon: CreditCard,
                                },
                            ].map((action) => (
                                <Link
                                    key={action.label}
                                    href={action.href}
                                    className="group flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3.5 transition-colors hover:border-accent/40 hover:bg-accent/[0.05]"
                                >
                                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 text-accent">
                                        <action.icon className="h-4 w-4" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-bold">{action.label}</span>
                                        <span className="block truncate text-xs text-muted-foreground">{action.hint}</span>
                                    </span>
                                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                                </Link>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="border-primary/20 bg-gradient-to-br from-primary/[0.08] to-transparent">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Video className="h-4 w-4 text-primary" /> Next consultation
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {next_consultation ? (
                                <div className="space-y-4">
                                    <div>
                                        <p className="font-headline text-lg font-bold">{next_consultation.date}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {next_consultation.time_slot} · {next_consultation.service}
                                        </p>
                                    </div>
                                    <div className="rounded-lg border border-white/10 bg-black/30 p-3 font-mono text-xs text-muted-foreground">
                                        Booking · {next_consultation.booking_id}
                                    </div>
                                    <Button asChild className="w-full" variant="accent">
                                        <a href={next_consultation.meeting_link} target="_blank" rel="noreferrer">
                                            <ExternalLink className="h-4 w-4" /> Join Google Meet
                                        </a>
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <p className="text-sm text-muted-foreground">
                                        No call booked yet. Lock the architecture with a 30-minute strategy sync before we start building.
                                    </p>
                                    <Button asChild className="w-full" variant="outline">
                                        <Link href="/book">Book a strategy call</Link>
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </section>

                {/* Projects + pipeline */}
                <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                    <Card>
                        <CardHeader className="flex-row items-center justify-between space-y-0">
                            <CardTitle>Active projects</CardTitle>
                            <Link
                                href={route('client.projects')}
                                className="text-xs font-bold text-primary hover:underline"
                            >
                                View all
                            </Link>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {projects.length === 0 && (
                                <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-muted-foreground">
                                    No active sprints yet. Commission your first AI system to get started.
                                </div>
                            )}
                            {projects.map((project) => (
                                <Link
                                    key={project.id}
                                    href={route('client.projects.show', project.id)}
                                    className="block rounded-xl border border-white/10 bg-black/20 p-4 transition-colors hover:border-primary/30"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate font-bold">{project.title}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {project.type ?? 'AI build'} · {project.milestones_done}/{project.milestones_total} milestones
                                            </p>
                                        </div>
                                        <Badge variant={project.status === 'completed' ? 'success' : project.status === 'on_hold' ? 'warning' : 'default'}>
                                            {project.status_label}
                                        </Badge>
                                    </div>
                                    <div className="mt-3 flex items-center gap-3">
                                        <Progress value={project.progress} className="h-1.5" />
                                        <span className="text-xs font-bold text-muted-foreground">{project.progress}%</span>
                                    </div>
                                </Link>
                            ))}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex-row items-center justify-between space-y-0">
                            <CardTitle>Request pipeline</CardTitle>
                            <Link href={route('client.requests')} className="text-xs font-bold text-primary hover:underline">
                                Open
                            </Link>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {recent_requests.length === 0 && (
                                <p className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-muted-foreground">
                                    No requests submitted yet.
                                </p>
                            )}
                            {recent_requests.map((request) => (
                                <div key={request.id} className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-3">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-bold">{request.type}</p>
                                        <p className="text-xs text-muted-foreground">{request.status_label} · {request.created_at}</p>
                                    </div>
                                </div>
                            ))}
                            <Button asChild variant="outline" className="w-full">
                                <Link href={route('client.requests')}>
                                    <PlusCircle className="h-4 w-4" /> New service request
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </section>
            </motion.div>
        </ClientLayout>
    );
}
