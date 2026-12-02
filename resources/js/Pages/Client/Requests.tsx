import { Head } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import {
    ArrowRight,
    Check,
    CircleDollarSign,
    ClipboardList,
    Clock3,
    Layers3,
    PlusCircle,
    Sparkles,
    Target,
    Wallet,
} from 'lucide-react';

import ClientLayout from '@/Layouts/ClientLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { cn, formatCurrency } from '@/lib/utils';
import ServiceRequestDrawer from './Partials/ServiceRequestDrawer';
import type { IntegrationOption, ServiceTypeOption, TimelineOption } from './Partials/ServiceRequestDrawer';

type RequestStatus = 'pending' | 'in_review' | 'in_progress' | 'completed';

interface ServiceRequestItem {
    id: number;
    service_type: string;
    type_label: string;
    description: string | null;
    budget_range: string | null;
    status: RequestStatus;
    status_label: string;
    integrations: string[];
    timeline: string | null;
    estimate: number | null;
    created_at: string;
}

interface PipelineStage {
    value: string;
    label: string;
}

interface Props {
    requests: ServiceRequestItem[];
    serviceTypes: ServiceTypeOption[];
    integrations: IntegrationOption[];
    timelines: TimelineOption[];
    baselines: Record<string, number>;
    pipeline: PipelineStage[];
}

const STATUS_INDEX: Record<RequestStatus, number> = {
    pending: 0,
    in_review: 1,
    in_progress: 2,
    completed: 3,
};

const STATUS_BADGE: Record<RequestStatus, 'secondary' | 'warning' | 'accent' | 'success'> = {
    pending: 'secondary',
    in_review: 'warning',
    in_progress: 'accent',
    completed: 'success',
};

const STATUS_HINT: Record<RequestStatus, string> = {
    pending: 'Queued for the solutions team',
    in_review: 'Architecture being scoped',
    in_progress: 'Proposal is on its way',
    completed: 'Converted into a live project',
};

const PIPELINE_HINTS = [
    'Request received',
    'We scope the architecture',
    'Pricing & proposal shared',
    'Project kickoff scheduled',
];

export default function Requests({
    requests,
    serviceTypes,
    integrations,
    timelines,
    baselines,
    pipeline,
}: Props) {
    const [drawerOpen, setDrawerOpen] = useState(false);

    const activeRequests = requests.filter((request) => request.status !== 'completed').length;
    const pipelineValue = requests.reduce((total, request) => {
        if (request.estimate !== null) {
            return total + request.estimate;
        }

        return total;
    }, 0);

    const timelineLabel = (value: string | null) =>
        timelines.find((timeline) => timeline.value === value)?.label ?? null;

    return (
        <ClientLayout
            title="Service Requests"
            description="Commission autonomous agents, MCP servers and AI systems — track every proposal in one pipeline."
            actions={
                <Button size="sm" variant="accent" className="hidden sm:inline-flex" onClick={() => setDrawerOpen(true)}>
                    <PlusCircle className="h-4 w-4" /> Commission AI System
                </Button>
            }
        >
            <Head title="Service Requests" />

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-6"
            >
                {/* Page header */}
                <section className="overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/[0.08] via-transparent to-accent/[0.05] p-5 sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div className="max-w-2xl">
                            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-primary">
                                <Sparkles className="h-3.5 w-3.5" /> Commission desk
                            </p>
                            <h2 className="mt-1.5 font-headline text-2xl font-bold tracking-tight sm:text-3xl">
                                Bring your next AI system to life
                            </h2>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                                Tell us the operational outcome. We respond with an architecture, a timeline and a fixed proposal.
                            </p>
                        </div>
                        <Button variant="accent" size="lg" className="w-full sm:w-auto" onClick={() => setDrawerOpen(true)}>
                            <PlusCircle className="h-4 w-4" /> Commission AI System
                        </Button>
                    </div>

                    <div className="mt-5 grid gap-2 sm:grid-cols-3">
                        <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-black/20 px-3 py-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <ClipboardList className="h-4 w-4" />
                            </span>
                            <span>
                                <span className="block font-headline text-lg font-bold leading-none">{activeRequests}</span>
                                <span className="text-[11px] text-muted-foreground">Open requests</span>
                            </span>
                        </div>
                        <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-black/20 px-3 py-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
                                <Wallet className="h-4 w-4" />
                            </span>
                            <span>
                                <span className="block font-headline text-lg font-bold leading-none">
                                    {formatCurrency(pipelineValue)}
                                </span>
                                <span className="text-[11px] text-muted-foreground">Pipeline value</span>
                            </span>
                        </div>
                        <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-black/20 px-3 py-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <Layers3 className="h-4 w-4" />
                            </span>
                            <span>
                                <span className="block font-headline text-lg font-bold leading-none">{requests.length}</span>
                                <span className="text-[11px] text-muted-foreground">Total commissions</span>
                            </span>
                        </div>
                    </div>
                </section>

                {/* Pipeline board */}
                <Card>
                    <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
                        <div>
                            <CardTitle>Request pipeline</CardTitle>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Every commission moves through four stages — you always know where it stands.
                            </p>
                        </div>
                        <Badge variant="default">Live</Badge>
                    </CardHeader>
                    <CardContent>
                        <ol className="flex gap-3 overflow-x-auto pb-1">
                            {pipeline.map((stage, index) => {
                                const count = requests.filter((request) => request.status === stage.value).length;

                                return (
                                    <li key={stage.value} className="relative min-w-[150px] flex-1">
                                        <div className="flex items-center">
                                            <span
                                                className={cn(
                                                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold',
                                                    count > 0
                                                        ? 'border-primary/50 bg-primary/15 text-primary'
                                                        : 'border-white/15 bg-black/30 text-muted-foreground',
                                                )}
                                            >
                                                {index + 1}
                                            </span>
                                            {index < pipeline.length - 1 && (
                                                <span className="ml-2 h-px flex-1 bg-gradient-to-r from-primary/40 to-white/10" />
                                            )}
                                        </div>
                                        <p className="mt-2 text-xs font-bold leading-tight">{stage.label}</p>
                                        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                                            {PIPELINE_HINTS[index] ?? STATUS_HINT.pending}
                                        </p>
                                        {count > 0 && (
                                            <p className="mt-1 text-[11px] font-bold text-primary">
                                                {count} request{count === 1 ? '' : 's'}
                                            </p>
                                        )}
                                    </li>
                                );
                            })}
                        </ol>
                    </CardContent>
                </Card>

                {/* Requests list */}
                <section className="space-y-3">
                    <div className="flex items-end justify-between gap-3">
                        <div>
                            <h2 className="font-headline text-lg font-bold tracking-tight">Your commissions</h2>
                            <p className="text-sm text-muted-foreground">
                                {requests.length === 0
                                    ? 'Nothing submitted yet.'
                                    : `Newest first · ${requests.length} total`}
                            </p>
                        </div>
                    </div>

                    {requests.length === 0 ? (
                        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-14 text-center">
                            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
                                <Target className="h-6 w-6" />
                            </span>
                            <div className="max-w-md">
                                <p className="font-headline text-lg font-bold">No AI systems commissioned yet</p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Start with an autonomous agent, an MCP server or a full enterprise AI OS. You get a live estimate
                                    before you submit.
                                </p>
                            </div>
                            <Button variant="accent" onClick={() => setDrawerOpen(true)}>
                                <PlusCircle className="h-4 w-4" /> Commission AI System
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {requests.map((request) => {
                                const stageIndex = STATUS_INDEX[request.status];
                                const resolvedTimeline = timelineLabel(request.timeline);

                                return (
                                    <Card key={request.id} className="sn-panel-hover">
                                        <CardContent className="p-5">
                                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                                                <div className="min-w-0 flex-1 space-y-3">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <Badge variant={STATUS_BADGE[request.status]}>
                                                            {request.status_label}
                                                        </Badge>
                                                        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                                            #{request.id} · {request.created_at}
                                                        </span>
                                                    </div>

                                                    <div>
                                                        <h3 className="font-headline text-base font-bold leading-tight">
                                                            {request.type_label}
                                                        </h3>
                                                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                                                            {request.description ?? 'No description provided.'}
                                                        </p>
                                                    </div>

                                                    {request.integrations.length > 0 && (
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {request.integrations.map((integration) => (
                                                                <Badge key={integration} variant="secondary" className="normal-case tracking-normal">
                                                                    {integration}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Compact pipeline progress */}
                                                    <div className="space-y-1.5">
                                                        <div className="flex items-center gap-1">
                                                            {pipeline.map((stage, index) => (
                                                                <span
                                                                    key={stage.value}
                                                                    title={stage.label}
                                                                    className={cn(
                                                                        'h-1.5 flex-1 rounded-full transition-colors',
                                                                        index <= stageIndex
                                                                            ? 'bg-gradient-to-r from-primary to-accent'
                                                                            : 'bg-white/10',
                                                                    )}
                                                                />
                                                            ))}
                                                        </div>
                                                        <div className="flex items-center justify-between gap-2 text-[11px]">
                                                            <span className="font-semibold text-muted-foreground">
                                                                Stage {stageIndex + 1} of {pipeline.length} · {STATUS_HINT[request.status]}
                                                            </span>
                                                            {stageIndex === pipeline.length - 1 && (
                                                                <span className="flex items-center gap-1 font-bold text-emerald-400">
                                                                    <Check className="h-3 w-3" strokeWidth={3} /> Complete
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex shrink-0 flex-row items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/20 px-4 py-3 lg:w-52 lg:flex-col lg:items-start">
                                                    <div>
                                                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                                            Estimate
                                                        </p>
                                                        <p className="mt-0.5 flex items-center gap-1 font-headline text-lg font-bold text-primary">
                                                            <CircleDollarSign className="h-4 w-4" />
                                                            {request.estimate !== null ? formatCurrency(request.estimate) : 'TBD'}
                                                        </p>
                                                    </div>
                                                    <div className="text-right lg:text-left">
                                                        <p className="flex items-center justify-end gap-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground lg:justify-start">
                                                            <Clock3 className="h-3 w-3" /> Timeline
                                                        </p>
                                                        <p className="mt-0.5 text-xs font-semibold">
                                                            {resolvedTimeline ?? 'To be scoped'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })}

                            <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 sm:flex-row">
                                <p className="text-sm text-muted-foreground">
                                    Need another system built? Most clients commission 2–3 workflows in the first quarter.
                                </p>
                                <Button variant="outline" onClick={() => setDrawerOpen(true)}>
                                    New request <ArrowRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    )}
                </section>
            </motion.div>

            <ServiceRequestDrawer
                open={drawerOpen}
                onOpenChange={setDrawerOpen}
                serviceTypes={serviceTypes}
                integrations={integrations}
                timelines={timelines}
                baselines={baselines}
            />
        </ClientLayout>
    );
}
