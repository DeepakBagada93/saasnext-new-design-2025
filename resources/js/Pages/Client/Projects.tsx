import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    Clock,
    FolderKanban,
    Layers,
    ListChecks,
    PlusCircle,
    Rocket,
} from 'lucide-react';

import ClientLayout from '@/Layouts/ClientLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import { Progress } from '@/Components/ui/progress';
import { cn } from '@/lib/utils';

type ProjectStatus = 'active' | 'completed' | 'on_hold';
type ProjectFilter = 'all' | ProjectStatus;

interface ProjectSummary {
    total: number;
    active: number;
    completed: number;
    on_hold: number;
}

interface ProjectListItem {
    id: number;
    title: string;
    type: string | null;
    status: ProjectStatus;
    status_label: string;
    progress: number;
    start_date: string | null;
    end_date: string | null;
    milestones_done: number;
    milestones_total: number;
}

interface Props {
    projects: ProjectListItem[];
    activeFilter: ProjectFilter;
    summary: ProjectSummary;
}

interface SummaryCard {
    key: keyof ProjectSummary;
    label: string;
    hint: string;
    icon: typeof Rocket;
}

const statusVariants: Record<ProjectStatus, 'default' | 'success' | 'warning'> = {
    active: 'default',
    completed: 'success',
    on_hold: 'warning',
};

const summaryCards: SummaryCard[] = [
    { key: 'active', label: 'Active', hint: 'In build right now', icon: Rocket },
    { key: 'on_hold', label: 'Under review', hint: 'Awaiting sign-off', icon: Clock },
    { key: 'completed', label: 'Completed', hint: 'Shipped & handed over', icon: CheckCircle2 },
    { key: 'total', label: 'All sprints', hint: 'Every engagement', icon: FolderKanban },
];

const emptyCopy: Record<ProjectFilter, { title: string; description: string }> = {
    all: {
        title: 'No builds commissioned yet',
        description:
            'Your sprint board is empty. Commission an AI agent, automation or full build and we will scope the phases, timeline and launch date for you.',
    },
    active: {
        title: 'No active sprints',
        description:
            'Nothing is in build right now. Commission a new AI system to start a fresh sprint with a dedicated delivery timeline.',
    },
    on_hold: {
        title: 'Nothing under review',
        description:
            'No sprints are waiting on your sign-off. When a phase needs feedback it will appear here.',
    },
    completed: {
        title: 'No completed builds yet',
        description:
            'Once your first sprint ships, the full delivery trail will be archived here for reference.',
    },
};

export default function Projects({ projects, activeFilter, summary }: Props) {
    const filterOptions: Array<{ value: ProjectFilter; label: string; href: string }> = [
        { value: 'all', label: 'All', href: route('client.projects') },
        { value: 'active', label: 'Active', href: route('client.projects', { status: 'active' }) },
        { value: 'on_hold', label: 'Under review', href: route('client.projects', { status: 'on_hold' }) },
        { value: 'completed', label: 'Completed', href: route('client.projects', { status: 'completed' }) },
    ];

    const empty = emptyCopy[activeFilter];

    return (
        <ClientLayout
            title="Projects & Sprints"
            description="Track every build phase, milestone and launch date in one delivery board."
            actions={
                <Button asChild size="sm" variant="accent" className="hidden sm:inline-flex">
                    <Link href={route('client.requests')}>
                        <PlusCircle className="h-4 w-4" /> Commission a build
                    </Link>
                </Button>
            }
        >
            <Head title="Projects & Sprints" />

            <div className="space-y-6">
                {/* Summary counts */}
                <section aria-label="Sprint summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {summaryCards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <Card key={card.key} className="p-4 sm:p-5">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                            {card.label}
                                        </p>
                                        <p className="mt-2 font-headline text-2xl font-bold tracking-tight">
                                            {summary[card.key]}
                                        </p>
                                    </div>
                                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                                        <Icon className="h-4 w-4" />
                                    </span>
                                </div>
                                <p className="mt-3 text-xs text-muted-foreground">{card.hint}</p>
                            </Card>
                        );
                    })}
                </section>

                {/* Status filters */}
                <nav aria-label="Filter projects by status" className="flex flex-wrap items-center gap-2">
                    {filterOptions.map((option) => {
                        const active = activeFilter === option.value;

                        return (
                            <Link
                                key={option.value}
                                href={option.href}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors',
                                    active
                                        ? 'border-primary/40 bg-primary/10 text-primary'
                                        : 'border-white/10 bg-white/[0.03] text-muted-foreground hover:border-white/20 hover:text-foreground',
                                )}
                            >
                                {option.label}
                            </Link>
                        );
                    })}
                    <span className="ml-auto text-xs text-muted-foreground">
                        {projects.length} {projects.length === 1 ? 'sprint' : 'sprints'} in this view
                    </span>
                </nav>

                {/* Project cards */}
                {projects.length === 0 ? (
                    <Card className="overflow-hidden border-dashed border-white/15 bg-white/[0.02] p-8 text-center sm:p-12">
                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
                            <Rocket className="h-6 w-6" />
                        </span>
                        <h2 className="mt-4 font-headline text-xl font-bold">{empty.title}</h2>
                        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                            {empty.description}
                        </p>
                        <div className="mt-6 flex flex-col items-center justify-center gap-2 sm:flex-row">
                            <Button asChild variant="accent">
                                <Link href={route('client.requests')}>
                                    <PlusCircle className="h-4 w-4" /> Commission a build
                                </Link>
                            </Button>
                            <Button asChild variant="outline">
                                <Link href={route('client.projects')}>View all sprints</Link>
                            </Button>
                        </div>
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {projects.map((project, index) => (
                            <motion.article
                                key={project.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.35, delay: index * 0.04 }}
                                className="h-full"
                            >
                                <Card className="sn-panel-hover group flex h-full flex-col p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                                <Layers className="h-3 w-3" />
                                                {project.type ?? 'AI build'}
                                            </p>
                                            <h2 className="mt-1.5 font-headline text-lg font-bold leading-snug tracking-tight">
                                                <Link
                                                    href={route('client.projects.show', project.id)}
                                                    className="transition-colors hover:text-primary"
                                                >
                                                    {project.title}
                                                </Link>
                                            </h2>
                                        </div>
                                        <Badge variant={statusVariants[project.status]}>{project.status_label}</Badge>
                                    </div>

                                    <div className="mt-5">
                                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                                            <span className="flex items-center gap-1.5">
                                                <ListChecks className="h-3.5 w-3.5" />
                                                {project.milestones_done}/{project.milestones_total} milestones
                                            </span>
                                            <span className="font-bold text-foreground">{project.progress}%</span>
                                        </div>
                                        <Progress value={project.progress} className="mt-2 h-1.5" />
                                    </div>

                                    <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
                                        <div>
                                            <dt className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                                Kickoff
                                            </dt>
                                            <dd className="mt-1 flex items-center gap-1.5 font-semibold">
                                                <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                                                {project.start_date ?? 'TBC'}
                                            </dd>
                                        </div>
                                        <div className="text-right">
                                            <dt className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                                Est. launch
                                            </dt>
                                            <dd className="mt-1 flex items-center justify-end gap-1.5 font-semibold text-accent">
                                                <Rocket className="h-3.5 w-3.5" />
                                                {project.end_date ?? 'TBD'}
                                            </dd>
                                        </div>
                                    </dl>

                                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                                        <span className="text-[11px] text-muted-foreground">
                                            {project.start_date ?? 'TBC'} — {project.end_date ?? 'TBC'}
                                        </span>
                                        <Link
                                            href={route('client.projects.show', project.id)}
                                            className="inline-flex items-center gap-1 text-xs font-bold text-primary transition-colors hover:text-primary/80"
                                        >
                                            Open sprint
                                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                                        </Link>
                                    </div>
                                </Card>
                            </motion.article>
                        ))}
                    </div>
                )}

                {/* Commission prompt */}
                <Card className="flex flex-col items-start justify-between gap-4 border-primary/20 bg-gradient-to-br from-primary/[0.07] via-transparent to-accent/[0.05] p-5 sm:flex-row sm:items-center sm:p-6">
                    <div>
                        <h2 className="font-headline text-base font-bold">Need another build in the queue?</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Scope a new agent, automation or full product sprint — we map the phases before any code is written.
                        </p>
                    </div>
                    <Button asChild variant="outline" className="shrink-0">
                        <Link href={route('client.requests')}>
                            <PlusCircle className="h-4 w-4" /> New service request
                        </Link>
                    </Button>
                </Card>
            </div>
        </ClientLayout>
    );
}
