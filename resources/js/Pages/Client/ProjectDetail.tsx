import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { formatDistanceToNow, isValid, parse } from 'date-fns';
import {
    Activity,
    ArrowLeft,
    ArrowUpRight,
    Check,
    ExternalLink,
    GitBranch,
    Globe,
    Layers,
    ListChecks,
    Network,
    ReceiptText,
    Rocket,
    Webhook,
} from 'lucide-react';

import ClientLayout from '@/Layouts/ClientLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Progress } from '@/Components/ui/progress';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/Components/ui/table';
import { cn, formatCurrency } from '@/lib/utils';

type ProjectStatus = 'active' | 'completed' | 'on_hold';
type MilestoneStatus = 'pending' | 'in_progress' | 'completed';

interface Milestone {
    id: number;
    title: string;
    description: string | null;
    status: MilestoneStatus;
    sort_order: number;
    completed_at: string | null;
}

interface Deliverables {
    staging_url: string | null;
    github_url: string | null;
    blueprint_url: string | null;
    webhook_url: string | null;
    notes: string | null;
}

interface Invoice {
    id: number;
    invoice_number: string;
    amount: number;
    currency: string;
    status: string;
    status_label: string;
    due_date: string | null;
}

interface ActivityItem {
    id: number;
    title: string;
    status: string;
    at: string;
}

interface Props {
    project: {
        id: number;
        title: string;
        type: string | null;
        description: string | null;
        status: ProjectStatus;
        status_label: string;
        progress: number;
        start_date: string | null;
        end_date: string | null;
        milestones: Milestone[];
        deliverables: Deliverables;
        invoices: Invoice[];
    };
    activity: ActivityItem[];
}

interface DeliverableItem {
    key: string;
    label: string;
    hint: string;
    href: string;
    icon: typeof Globe;
}

const projectStatusVariants: Record<ProjectStatus, 'default' | 'success' | 'warning'> = {
    active: 'default',
    completed: 'success',
    on_hold: 'warning',
};

const milestoneStatusVariants: Record<MilestoneStatus, 'default' | 'success' | 'secondary'> = {
    completed: 'success',
    in_progress: 'default',
    pending: 'secondary',
};

const milestoneStatusLabels: Record<MilestoneStatus, string> = {
    completed: 'Completed',
    in_progress: 'In progress',
    pending: 'Pending',
};

function invoiceVariant(status: string, statusLabel: string): 'success' | 'warning' | 'destructive' | 'secondary' {
    if (status === 'paid') {
        return 'success';
    }

    if (statusLabel.toLowerCase() === 'overdue') {
        return 'destructive';
    }

    if (status === 'unpaid') {
        return 'warning';
    }

    return 'secondary';
}

function activityStatusLabel(status: string): string {
    switch (status) {
        case 'completed':
            return 'Completed';
        case 'in_progress':
            return 'In progress';
        case 'pending':
            return 'Pending';
        default:
            return status.replace(/_/g, ' ');
    }
}

function relativeDate(value: string): string {
    const parsed = parse(value, 'd MMM yyyy', new Date());

    if (!isValid(parsed)) {
        return value;
    }

    return formatDistanceToNow(parsed, { addSuffix: true });
}

export default function ProjectDetail({ project, activity }: Props) {
    const milestones = project.milestones;
    const completedMilestones = milestones.filter((milestone) => milestone.status === 'completed').length;
    const remainingMilestones = Math.max(0, milestones.length - completedMilestones);
    const nextMilestone = milestones.find((milestone) => milestone.status !== 'completed');

    const deliverables: DeliverableItem[] = [];

    if (project.deliverables.staging_url) {
        deliverables.push({
            key: 'staging',
            label: 'Live staging',
            hint: 'Review the deployed preview',
            href: project.deliverables.staging_url,
            icon: Globe,
        });
    }

    if (project.deliverables.github_url) {
        deliverables.push({
            key: 'github',
            label: 'GitHub repository',
            hint: 'Source code & deployment history',
            href: project.deliverables.github_url,
            icon: GitBranch,
        });
    }

    if (project.deliverables.blueprint_url) {
        deliverables.push({
            key: 'blueprint',
            label: 'Architecture blueprint',
            hint: 'System design reference',
            href: project.deliverables.blueprint_url,
            icon: Network,
        });
    }

    if (project.deliverables.webhook_url) {
        deliverables.push({
            key: 'webhook',
            label: 'Agent webhook',
            hint: 'Live event endpoint',
            href: project.deliverables.webhook_url,
            icon: Webhook,
        });
    }

    return (
        <ClientLayout
            title={project.title}
            description={project.type ?? 'AI build sprint'}
            actions={
                <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
                    <Link href={route('client.projects')}>
                        <ArrowLeft className="h-4 w-4" /> All projects
                    </Link>
                </Button>
            }
        >
            <Head title={project.title} />

            <div className="space-y-6">
                <Link
                    href={route('client.projects')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground transition-colors hover:text-primary"
                >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to projects
                </Link>

                {/* Hero */}
                <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/[0.08] via-transparent to-accent/[0.05]">
                    <CardContent className="p-5 sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/30 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                                        <Layers className="h-3 w-3" />
                                        {project.type ?? 'AI build'}
                                    </span>
                                    <Badge variant={projectStatusVariants[project.status]}>{project.status_label}</Badge>
                                </div>
                                <h2 className="mt-3 font-headline text-2xl font-bold tracking-tight sm:text-3xl">
                                    {project.title}
                                </h2>
                                {project.description && (
                                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                                        {project.description}
                                    </p>
                                )}
                            </div>

                            <div className="rounded-xl border border-primary/25 bg-primary/10 px-5 py-3 text-center">
                                <p className="font-headline text-2xl font-bold text-primary">{project.progress}%</p>
                                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-primary/80">
                                    Complete
                                </p>
                            </div>
                        </div>

                        <div className="mt-5">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                                <span className="inline-flex items-center gap-1.5">
                                    <ListChecks className="h-3.5 w-3.5" />
                                    {completedMilestones}/{milestones.length} milestones complete
                                </span>
                                <span>
                                    {remainingMilestones === 0
                                        ? 'All phases shipped'
                                        : `${remainingMilestones} phase${remainingMilestones === 1 ? '' : 's'} remaining`}
                                </span>
                            </div>
                            <Progress value={project.progress} className="mt-2" />
                        </div>

                        <dl className="mt-5 grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-3">
                            <div>
                                <dt className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                    Kickoff
                                </dt>
                                <dd className="mt-1 text-sm font-semibold">{project.start_date ?? 'TBC'}</dd>
                            </div>
                            <div>
                                <dt className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                    Estimated launch
                                </dt>
                                <dd className="mt-1 text-sm font-semibold text-accent">{project.end_date ?? 'TBC'}</dd>
                            </div>
                            <div className="sm:text-right">
                                <dt className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                    Next up
                                </dt>
                                <dd className="mt-1 truncate text-sm font-semibold">
                                    {nextMilestone ? nextMilestone.title : 'Handover & archive'}
                                </dd>
                            </div>
                        </dl>
                    </CardContent>
                </Card>

                <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">
                    {/* Main column */}
                    <div className="space-y-4">
                        <Card>
                            <CardHeader className="flex-row items-center justify-between space-y-0">
                                <div>
                                    <CardTitle className="flex items-center gap-2">
                                        <ListChecks className="h-4 w-4 text-primary" /> Delivery timeline
                                    </CardTitle>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Phases unlock as work is reviewed and approved.
                                    </p>
                                </div>
                                <Badge variant="secondary">
                                    {completedMilestones}/{milestones.length}
                                </Badge>
                            </CardHeader>
                            <CardContent>
                                {milestones.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-white/10 p-8 text-center">
                                        <ListChecks className="mx-auto h-6 w-6 text-muted-foreground" />
                                        <p className="mt-3 text-sm font-bold">Timeline is being scoped</p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Your delivery phases will appear here once the sprint is kicked off.
                                        </p>
                                    </div>
                                ) : (
                                    <ol className="relative">
                                        {milestones.map((milestone, index) => {
                                            const isLast = index === milestones.length - 1;
                                            const isCompleted = milestone.status === 'completed';
                                            const isInProgress = milestone.status === 'in_progress';

                                            return (
                                                <motion.li
                                                    key={milestone.id}
                                                    initial={{ opacity: 0, x: -8 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ duration: 0.35, delay: index * 0.06 }}
                                                    className="relative pb-8 pl-12 last:pb-0"
                                                >
                                                    {!isLast && (
                                                        <span
                                                            aria-hidden="true"
                                                            className="absolute left-[15px] top-8 h-[calc(100%-2rem)] w-px bg-white/10"
                                                        />
                                                    )}

                                                    <span
                                                        className={cn(
                                                            'absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold',
                                                            isCompleted && 'border-emerald-400/60 bg-emerald-400 text-black',
                                                            isInProgress && 'border-primary bg-primary/15 text-primary',
                                                            !isCompleted &&
                                                                !isInProgress &&
                                                                'border-white/15 bg-white/[0.03] text-muted-foreground',
                                                        )}
                                                    >
                                                        {isCompleted ? <Check className="h-4 w-4" strokeWidth={3} /> : index + 1}
                                                        {isInProgress && (
                                                            <span
                                                                aria-hidden="true"
                                                                className="absolute -inset-1 animate-pulse rounded-full border border-primary/50"
                                                            />
                                                        )}
                                                    </span>

                                                    <div className="rounded-xl border border-white/10 bg-black/20 p-4 transition-colors hover:border-primary/30">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <h3 className="text-sm font-bold">{milestone.title}</h3>
                                                            <Badge variant={milestoneStatusVariants[milestone.status]}>
                                                                {milestoneStatusLabels[milestone.status]}
                                                            </Badge>
                                                        </div>
                                                        {milestone.description && (
                                                            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                                                                {milestone.description}
                                                            </p>
                                                        )}
                                                        {milestone.completed_at && (
                                                            <p className="mt-2 text-xs font-semibold text-emerald-400/80">
                                                                Completed {milestone.completed_at}
                                                            </p>
                                                        )}
                                                    </div>
                                                </motion.li>
                                            );
                                        })}
                                    </ol>
                                )}
                            </CardContent>
                        </Card>

                        {/* Activity stream */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="h-4 w-4 text-accent" /> Activity
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {activity.length === 0 ? (
                                    <p className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-muted-foreground">
                                        No activity recorded yet.
                                    </p>
                                ) : (
                                    <ol className="space-y-4">
                                        {activity.map((item) => (
                                            <li key={item.id} className="flex gap-3">
                                                <span
                                                    aria-hidden="true"
                                                    className={cn(
                                                        'mt-1 h-2 w-2 shrink-0 rounded-full',
                                                        item.status === 'completed'
                                                            ? 'bg-emerald-400'
                                                            : item.status === 'in_progress'
                                                              ? 'bg-primary'
                                                              : 'bg-white/30',
                                                    )}
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-semibold">{item.title}</p>
                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        {relativeDate(item.at)}
                                                        <span className="mx-1.5">·</span>
                                                        <span
                                                            className={cn(
                                                                'font-bold',
                                                                item.status === 'completed'
                                                                    ? 'text-emerald-400'
                                                                    : item.status === 'in_progress'
                                                                      ? 'text-primary'
                                                                      : 'text-muted-foreground',
                                                            )}
                                                        >
                                                            {activityStatusLabel(item.status)}
                                                        </span>
                                                    </p>
                                                </div>
                                            </li>
                                        ))}
                                    </ol>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Rocket className="h-4 w-4 text-accent" /> Deliverables
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {deliverables.length === 0 ? (
                                    <p className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-muted-foreground">
                                        Deliverables unlock as the sprint ships.
                                    </p>
                                ) : (
                                    deliverables.map((deliverable) => {
                                        const Icon = deliverable.icon;

                                        return (
                                            <a
                                                key={deliverable.key}
                                                href={deliverable.href}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="group flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3 transition-colors hover:border-accent/40 hover:bg-accent/[0.05]"
                                            >
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                                                    <Icon className="h-4 w-4" />
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-sm font-bold">{deliverable.label}</span>
                                                    <span className="block truncate text-xs text-muted-foreground">
                                                        {deliverable.hint}
                                                    </span>
                                                </span>
                                                <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-accent" />
                                            </a>
                                        );
                                    })
                                )}

                                {project.deliverables.notes && (
                                    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-foreground/80">
                                            Handover notes
                                        </p>
                                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                            {project.deliverables.notes}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex-row items-center justify-between space-y-0">
                                <CardTitle className="flex items-center gap-2">
                                    <ReceiptText className="h-4 w-4 text-primary" /> Invoices
                                </CardTitle>
                                <Link
                                    href={route('client.billing')}
                                    className="text-xs font-bold text-primary hover:underline"
                                >
                                    All
                                </Link>
                            </CardHeader>
                            <CardContent className="px-2 pb-2 sm:px-2 sm:pb-2">
                                {project.invoices.length === 0 ? (
                                    <p className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-muted-foreground">
                                        No invoices attached to this sprint yet.
                                    </p>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="px-2">Invoice</TableHead>
                                                <TableHead className="px-2">Amount</TableHead>
                                                <TableHead className="px-2">Status</TableHead>
                                                <TableHead className="px-2 text-right">Due</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {project.invoices.map((invoice) => (
                                                <TableRow key={invoice.id}>
                                                    <TableCell className="px-2 py-3">
                                                        <Link
                                                            href={route('client.billing.show', invoice.id)}
                                                            className="text-xs font-bold transition-colors hover:text-primary"
                                                        >
                                                            {invoice.invoice_number}
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell className="whitespace-nowrap px-2 py-3 font-mono text-xs">
                                                        {formatCurrency(invoice.amount, invoice.currency)}
                                                    </TableCell>
                                                    <TableCell className="px-2 py-3">
                                                        <Badge
                                                            variant={invoiceVariant(invoice.status, invoice.status_label)}
                                                            className="px-1.5 text-[9px]"
                                                        >
                                                            {invoice.status_label}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="whitespace-nowrap px-2 py-3 text-right text-xs text-muted-foreground">
                                                        <span className="inline-flex items-center gap-1">
                                                            {invoice.due_date ?? '—'}
                                                            <Link
                                                                href={route('client.billing.show', invoice.id)}
                                                                aria-label={`Open invoice ${invoice.invoice_number}`}
                                                                className="text-muted-foreground transition-colors hover:text-primary"
                                                            >
                                                                <ArrowUpRight className="h-3.5 w-3.5" />
                                                            </Link>
                                                        </span>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                )}
                            </CardContent>
                        </Card>
                    </aside>
                </div>
            </div>
        </ClientLayout>
    );
}
