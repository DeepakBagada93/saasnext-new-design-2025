import { useForm } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import {
    ArrowLeft,
    ArrowRight,
    Blocks,
    Bot,
    Building2,
    Check,
    Clock3,
    Globe,
    Layers3,
    Loader2,
    Plug,
    Server,
    Sparkles,
    Target,
    Workflow,
} from 'lucide-react';

import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Checkbox } from '@/Components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Progress } from '@/Components/ui/progress';
import { Textarea } from '@/Components/ui/textarea';
import { cn, formatCurrency } from '@/lib/utils';

export interface ServiceTypeOption {
    value: string;
    label: string;
}

export interface IntegrationOption {
    name: string;
    price: number;
}

export interface TimelineOption {
    value: string;
    label: string;
    multiplier: number;
}

type TimelineValue = 'rush' | 'standard' | 'extended';

interface CommissionFormData {
    service_type: string;
    description: string;
    integrations: string[];
    timeline: TimelineValue;
    budget_range: string;
}

interface ServiceRequestDrawerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    serviceTypes: ServiceTypeOption[];
    integrations: IntegrationOption[];
    timelines: TimelineOption[];
    baselines: Record<string, number>;
}

const TIMELINE_VALUES: readonly TimelineValue[] = ['rush', 'standard', 'extended'];

const isTimelineValue = (value: string): value is TimelineValue =>
    (TIMELINE_VALUES as readonly string[]).includes(value);

const STEPS = [
    { key: 'category', label: 'Category', icon: Layers3 },
    { key: 'goal', label: 'Goal', icon: Target },
    { key: 'integrations', label: 'Integrations', icon: Plug },
    { key: 'timeline', label: 'Timeline', icon: Clock3 },
] as const;

const SERVICE_ICONS: Record<string, typeof Bot> = {
    ai_agent: Bot,
    agentic_website: Globe,
    mcp_development: Server,
    custom_api: Workflow,
    enterprise_ai_os: Building2,
};

const MIN_DESCRIPTION_LENGTH = 20;

export default function ServiceRequestDrawer({
    open,
    onOpenChange,
    serviceTypes,
    integrations,
    timelines,
    baselines,
}: ServiceRequestDrawerProps) {
    const [step, setStep] = useState(0);

    const form = useForm<CommissionFormData>({
        service_type: '',
        description: '',
        integrations: [],
        timeline: 'standard',
        budget_range: '',
    });

    useEffect(() => {
        if (open) {
            form.clearErrors();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    const baseline = baselines[form.data.service_type] ?? 0;
    const selectedIntegrationPrice = integrations
        .filter((integration) => form.data.integrations.includes(integration.name))
        .reduce((total, integration) => total + integration.price, 0);
    const multiplier = timelines.find((timeline) => timeline.value === form.data.timeline)?.multiplier ?? 1;
    const estimate = Math.round((baseline + selectedIntegrationPrice) * multiplier);

    const descriptionLength = form.data.description.trim().length;
    const descriptionValid = descriptionLength >= MIN_DESCRIPTION_LENGTH;
    const categoryValid = form.data.service_type !== '';

    const canAdvance = step === 0 ? categoryValid : step === 1 ? descriptionValid : true;

    const toggleIntegration = (name: string) => {
        const isSelected = form.data.integrations.includes(name);

        form.setData(
            'integrations',
            isSelected
                ? form.data.integrations.filter((value) => value !== name)
                : [...form.data.integrations, name],
        );
    };

    const goNext = () => {
        if (!canAdvance) {
            return;
        }

        if (step === 0) {
            form.clearErrors('service_type');
        }

        if (step === 1 && !descriptionValid) {
            form.setError('description', `Describe the goal in at least ${MIN_DESCRIPTION_LENGTH} characters.`);
            return;
        }

        setStep((current) => Math.min(STEPS.length - 1, current + 1));
    };

    const goBack = () => {
        setStep((current) => Math.max(0, current - 1));
    };

    const submit = () => {
        if (!categoryValid) {
            setStep(0);
            return;
        }

        if (!descriptionValid) {
            setStep(1);
            form.setError('description', `Describe the goal in at least ${MIN_DESCRIPTION_LENGTH} characters.`);
            return;
        }

        form.post(route('client.requests.store'), {
            preserveScroll: true,
            onSuccess: () => {
                setStep(0);
                form.reset();
                onOpenChange(false);
            },
            onError: (errors) => {
                if (errors.description) {
                    setStep(1);
                } else if (errors.service_type) {
                    setStep(0);
                } else if (errors.timeline) {
                    setStep(3);
                }
            },
        });
    };

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen && form.processing) {
            return;
        }

        onOpenChange(nextOpen);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="flex max-h-[92vh] w-[calc(100%-1.5rem)] max-w-2xl flex-col gap-0 overflow-hidden p-0">
                <DialogHeader className="shrink-0 border-b border-white/10 bg-gradient-to-br from-primary/[0.08] via-transparent to-accent/[0.05] p-5 pr-12 sm:p-6 sm:pr-14">
                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-primary">
                        <Sparkles className="h-3.5 w-3.5" /> Commission AI System
                    </div>
                    <DialogTitle className="mt-1 font-headline text-xl font-bold">
                        Scope your build
                    </DialogTitle>
                    <DialogDescription>
                        Four quick steps. You will see a live estimate before you submit — no payment required.
                    </DialogDescription>

                    <div className="mt-4 space-y-2">
                        <Progress value={((step + 1) / STEPS.length) * 100} className="h-1.5" />
                        <ol className="flex items-center justify-between gap-1">
                            {STEPS.map((item, index) => {
                                const Icon = item.icon;
                                const complete = index < step;
                                const active = index === step;

                                return (
                                    <li key={item.key} className="flex min-w-0 items-center gap-1.5">
                                        <span
                                            className={cn(
                                                'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold transition-colors',
                                                complete && 'border-primary bg-primary text-primary-foreground',
                                                active && 'border-primary/60 bg-primary/15 text-primary',
                                                !complete && !active && 'border-white/15 bg-black/30 text-muted-foreground',
                                            )}
                                        >
                                            {complete ? <Check className="h-3 w-3" strokeWidth={3} /> : <Icon className="h-3 w-3" />}
                                        </span>
                                        <span
                                            className={cn(
                                                'hidden truncate text-[11px] font-bold sm:block',
                                                active ? 'text-foreground' : 'text-muted-foreground',
                                            )}
                                        >
                                            {item.label}
                                        </span>
                                    </li>
                                );
                            })}
                        </ol>
                    </div>
                </DialogHeader>

                <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={step}
                            initial={{ opacity: 0, x: 12 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -12 }}
                            transition={{ duration: 0.18 }}
                            className="space-y-4"
                        >
                            {step === 0 && (
                                <div className="space-y-3">
                                    <div>
                                        <p className="font-headline text-base font-bold">What are we building?</p>
                                        <p className="text-xs text-muted-foreground">
                                            Pick the system that best matches the outcome you want.
                                        </p>
                                    </div>

                                    <div className="grid gap-2 sm:grid-cols-2">
                                        {serviceTypes.map((serviceType) => {
                                            const Icon = SERVICE_ICONS[serviceType.value] ?? Layers3;
                                            const selected = form.data.service_type === serviceType.value;

                                            return (
                                                <button
                                                    key={serviceType.value}
                                                    type="button"
                                                    aria-pressed={selected}
                                                    onClick={() => form.setData('service_type', serviceType.value)}
                                                    className={cn(
                                                        'group flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors',
                                                        selected
                                                            ? 'border-primary/60 bg-primary/[0.08] shadow-[0_0_28px_-16px_hsl(var(--primary))]'
                                                            : 'border-white/10 bg-black/20 hover:border-primary/30 hover:bg-white/[0.04]',
                                                    )}
                                                >
                                                    <span
                                                        className={cn(
                                                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors',
                                                            selected
                                                                ? 'border-primary/40 bg-primary/15 text-primary'
                                                                : 'border-white/10 bg-white/[0.03] text-muted-foreground group-hover:text-foreground',
                                                        )}
                                                    >
                                                        <Icon className="h-4 w-4" />
                                                    </span>
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block text-sm font-bold leading-tight">
                                                            {serviceType.label}
                                                        </span>
                                                        <span className="mt-0.5 block text-[11px] text-muted-foreground">
                                                            Baseline {formatCurrency(baselines[serviceType.value] ?? 0)}
                                                        </span>
                                                    </span>
                                                    {selected && <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={3} />}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {form.errors.service_type && (
                                        <p className="text-xs font-semibold text-destructive">{form.errors.service_type}</p>
                                    )}
                                </div>
                            )}

                            {step === 1 && (
                                <div className="space-y-3">
                                    <div>
                                        <p className="font-headline text-base font-bold">Operational goal</p>
                                        <p className="text-xs text-muted-foreground">
                                            Describe the workflow, the manual work it replaces, and what success looks like.
                                        </p>
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="commission-description">Goal description</Label>
                                        <Textarea
                                            id="commission-description"
                                            value={form.data.description}
                                            onChange={(event) => {
                                                form.setData('description', event.target.value);
                                                if (form.errors.description) {
                                                    form.clearErrors('description');
                                                }
                                            }}
                                            placeholder="Example: Automate inbound WhatsApp leads — qualify them with an AI agent, log everything to HubSpot, and book calls on our team calendar without manual follow-up."
                                            className={cn(
                                                'min-h-32',
                                                form.errors.description && 'border-destructive/60 focus:border-destructive',
                                            )}
                                            maxLength={5000}
                                        />
                                        <div className="flex items-center justify-between gap-2">
                                            <span
                                                className={cn(
                                                    'text-[11px] font-semibold',
                                                    descriptionValid ? 'text-emerald-400' : 'text-muted-foreground',
                                                )}
                                            >
                                                {descriptionLength}/{MIN_DESCRIPTION_LENGTH} characters minimum
                                            </span>
                                            <span className="text-[11px] text-muted-foreground">{form.data.description.length}/5000</span>
                                        </div>
                                        {form.errors.description && (
                                            <p className="text-xs font-semibold text-destructive">{form.errors.description}</p>
                                        )}
                                    </div>

                                    <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                                        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-primary">
                                            <Sparkles className="h-3 w-3" /> Scoping tip
                                        </p>
                                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                            Name the tools, the trigger, and the output. &ldquo;When a lead fills the form, enrich
                                            with Apollo, score with AI, then create a Notion task&rdquo; is a perfect brief.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="space-y-3">
                                    <div>
                                        <p className="font-headline text-base font-bold">Integrations</p>
                                        <p className="text-xs text-muted-foreground">
                                            Optional. Each integration adds to the build estimate.
                                        </p>
                                    </div>

                                    <div className="grid gap-2 sm:grid-cols-2">
                                        {integrations.map((integration) => {
                                            const selected = form.data.integrations.includes(integration.name);

                                            return (
                                                <label
                                                    key={integration.name}
                                                    className={cn(
                                                        'flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors',
                                                        selected
                                                            ? 'border-accent/50 bg-accent/[0.06]'
                                                            : 'border-white/10 bg-black/20 hover:border-accent/30 hover:bg-white/[0.04]',
                                                    )}
                                                >
                                                    <Checkbox
                                                        checked={selected}
                                                        onCheckedChange={() => toggleIntegration(integration.name)}
                                                        aria-label={integration.name}
                                                    />
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block truncate text-sm font-bold">{integration.name}</span>
                                                        <span className="block text-[11px] text-muted-foreground">
                                                            +{formatCurrency(integration.price)}
                                                        </span>
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>

                                    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-3 py-2">
                                        <span className="text-xs font-semibold text-muted-foreground">
                                            {form.data.integrations.length} selected
                                        </span>
                                        <Badge variant="secondary">
                                            +{formatCurrency(selectedIntegrationPrice)}
                                        </Badge>
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="space-y-4">
                                    <div>
                                        <p className="font-headline text-base font-bold">Timeline &amp; budget</p>
                                        <p className="text-xs text-muted-foreground">
                                            Rush delivery carries a premium; extended timelines reduce the total.
                                        </p>
                                    </div>

                                    <div className="grid gap-2 sm:grid-cols-3">
                                        {timelines.map((timeline) => {
                                            const timelineValue = timeline.value;

                                            if (!isTimelineValue(timelineValue)) {
                                                return null;
                                            }

                                            const selected = form.data.timeline === timelineValue;

                                            return (
                                                <button
                                                    key={timelineValue}
                                                    type="button"
                                                    aria-pressed={selected}
                                                    onClick={() => form.setData('timeline', timelineValue)}
                                                    className={cn(
                                                        'rounded-xl border p-3 text-left transition-colors',
                                                        selected
                                                            ? 'border-primary/60 bg-primary/[0.08]'
                                                            : 'border-white/10 bg-black/20 hover:border-primary/30 hover:bg-white/[0.04]',
                                                    )}
                                                >
                                                    <span className="flex items-center justify-between gap-2">
                                                        <Clock3 className={cn('h-4 w-4', selected ? 'text-primary' : 'text-muted-foreground')} />
                                                        {selected && <Check className="h-3.5 w-3.5 text-primary" strokeWidth={3} />}
                                                    </span>
                                                    <span className="mt-2 block text-sm font-bold leading-tight">{timeline.label}</span>
                                                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                                                        ×{timeline.multiplier.toFixed(2)} estimate
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <div className="rounded-xl border border-primary/25 bg-gradient-to-br from-primary/[0.08] to-accent/[0.04] p-4">
                                        <div className="flex flex-wrap items-end justify-between gap-2">
                                            <div>
                                                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-primary">
                                                    <Blocks className="h-3 w-3" /> Live estimate
                                                </p>
                                                <p className="mt-1 font-headline text-3xl font-bold tracking-tight">
                                                    {formatCurrency(estimate)}
                                                </p>
                                            </div>
                                            <Badge variant="accent">Indicative only</Badge>
                                        </div>

                                        <dl className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-xs">
                                            <div className="flex items-center justify-between gap-2">
                                                <dt className="text-muted-foreground">Base build</dt>
                                                <dd className="font-semibold">{formatCurrency(baseline)}</dd>
                                            </div>
                                            <div className="flex items-center justify-between gap-2">
                                                <dt className="text-muted-foreground">
                                                    Integrations ({form.data.integrations.length})
                                                </dt>
                                                <dd className="font-semibold">+{formatCurrency(selectedIntegrationPrice)}</dd>
                                            </div>
                                            <div className="flex items-center justify-between gap-2">
                                                <dt className="text-muted-foreground">
                                                    Timeline multiplier
                                                </dt>
                                                <dd className="font-semibold">×{multiplier.toFixed(2)}</dd>
                                            </div>
                                            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-1.5 text-sm">
                                                <dt className="font-bold">Projected investment</dt>
                                                <dd className="font-headline font-bold text-primary">{formatCurrency(estimate)}</dd>
                                            </div>
                                        </dl>
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="commission-budget">Budget range (optional)</Label>
                                        <Input
                                            id="commission-budget"
                                            value={form.data.budget_range}
                                            onChange={(event) => form.setData('budget_range', event.target.value)}
                                            placeholder="e.g. ₹80,000 – ₹1,20,000"
                                            maxLength={100}
                                        />
                                        <p className="text-[11px] text-muted-foreground">
                                            Leave blank and we will propose a range based on the estimate.
                                        </p>
                                        {form.errors.budget_range && (
                                            <p className="text-xs font-semibold text-destructive">{form.errors.budget_range}</p>
                                        )}
                                    </div>

                                    <div className="rounded-xl border border-white/10 bg-black/20 p-3 text-xs text-muted-foreground">
                                        <p className="font-bold text-foreground">
                                            {serviceTypes.find((item) => item.value === form.data.service_type)?.label ?? 'Your AI system'}
                                        </p>
                                        <p className="mt-1 line-clamp-2">{form.data.description}</p>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/10 bg-black/20 p-4 sm:px-6">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={goBack}
                        disabled={step === 0 || form.processing}
                        className={cn(step === 0 && 'invisible')}
                    >
                        <ArrowLeft className="h-4 w-4" /> Back
                    </Button>

                    <div className="flex items-center gap-2">
                        <span className="hidden text-[11px] font-semibold text-muted-foreground sm:block">
                            Step {step + 1} of {STEPS.length}
                        </span>
                        {step < STEPS.length - 1 ? (
                            <Button type="button" onClick={goNext} disabled={!canAdvance}>
                                Next <ArrowRight className="h-4 w-4" />
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                variant="accent"
                                onClick={submit}
                                disabled={form.processing || !categoryValid || !descriptionValid}
                            >
                                {form.processing ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="h-4 w-4" /> Submit request
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
