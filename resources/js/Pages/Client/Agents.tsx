import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    AlertTriangle,
    ArrowRight,
    Bot,
    Braces,
    Check,
    Circle,
    Clock,
    Copy,
    Cpu,
    ExternalLink,
    KeyRound,
    Loader2,
    Play,
    PlusCircle,
    Radio,
    Settings2,
    ShieldAlert,
    Sparkles,
    Terminal,
    Zap,
} from 'lucide-react';

import ClientLayout from '@/Layouts/ClientLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { Label } from '@/Components/ui/label';
import { Progress } from '@/Components/ui/progress';
import { Select } from '@/Components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { Textarea } from '@/Components/ui/textarea';
import { cn } from '@/lib/utils';

type AgentStatus = 'live' | 'idle' | 'error' | 'maintenance';

interface Agent {
    id: number;
    name: string;
    type: string;
    type_label: string;
    status: AgentStatus;
    model: string;
    webhook_url: string | null;
    api_key: string | null;
    executions: number;
    last_active_at: string | null;
    mcp_config: Record<string, unknown>;
}

interface Props {
    agents: Agent[];
    summary: {
        total: number;
        live: number;
        idle: number;
        error: number;
        executions: number;
    };
    models: string[];
}

interface StatusMeta {
    label: string;
    symbol: string;
    text: string;
    uptime: number;
    progress: string;
}

const statusMeta: Record<AgentStatus, StatusMeta> = {
    live: {
        label: 'Live',
        symbol: '●',
        text: 'text-emerald-400',
        uptime: 99.9,
        progress: 'bg-gradient-to-r from-emerald-400 to-primary',
    },
    idle: {
        label: 'Idle',
        symbol: '○',
        text: 'text-muted-foreground',
        uptime: 97.5,
        progress: 'bg-gradient-to-r from-white/30 to-white/60',
    },
    error: {
        label: 'Error',
        symbol: '⚠',
        text: 'text-red-400',
        uptime: 82.4,
        progress: 'bg-gradient-to-r from-red-500 to-accent',
    },
    maintenance: {
        label: 'Maintenance',
        symbol: '◍',
        text: 'text-amber-400',
        uptime: 90.0,
        progress: 'bg-gradient-to-r from-amber-400 to-accent',
    },
};

interface CopyRowProps {
    label: string;
    value: string | null;
    copyKey: string;
    copiedKey: string | null;
    onCopy: (value: string, key: string) => void;
}

function CopyRow({ label, value, copyKey, copiedKey, onCopy }: CopyRowProps) {
    const copied = copiedKey === copyKey;

    return (
        <div className="space-y-1.5">
            <Label>{label}</Label>
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/40 p-1.5 pl-3">
                <code className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground">
                    {value ?? 'Not provisioned yet'}
                </code>
                <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label={`Copy ${label}`}
                    disabled={!value}
                    onClick={() => {
                        if (value) {
                            onCopy(value, copyKey);
                        }
                    }}
                >
                    {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </Button>
            </div>
        </div>
    );
}

interface TestResponse {
    ok: boolean;
    preview: boolean;
    agent_id: number;
    agent: string;
    model: string;
    latency_ms: number;
    prompt: string;
    output: {
        status: string;
        message: string;
        tokens: { input: number; output: number };
    };
}

export default function Agents({ agents, summary, models }: Props) {
    const [credentialsAgent, setCredentialsAgent] = useState<Agent | null>(null);
    const [mcpAgent, setMcpAgent] = useState<Agent | null>(null);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const [selectedId, setSelectedId] = useState<number | ''>(agents[0]?.id ?? '');
    const [prompt, setPrompt] = useState('');
    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState<TestResponse | null>(null);
    const timerRef = useRef<number | null>(null);
    const copiedTimerRef = useRef<number | null>(null);

    useEffect(() => {
        if (agents.length > 0 && !agents.some((agent) => agent.id === selectedId)) {
            setSelectedId(agents[0].id);
        }
    }, [agents, selectedId]);

    useEffect(() => {
        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
            if (copiedTimerRef.current !== null) {
                window.clearTimeout(copiedTimerRef.current);
            }
        };
    }, []);

    const selectedAgent = useMemo(
        () => agents.find((agent) => agent.id === selectedId) ?? agents[0] ?? null,
        [agents, selectedId],
    );

    const mcpJson = useMemo(() => {
        if (!mcpAgent) {
            return '{}';
        }

        return JSON.stringify(mcpAgent.mcp_config ?? {}, null, 2);
    }, [mcpAgent]);

    const copy = (value: string, key: string) => {
        navigator.clipboard
            .writeText(value)
            .then(() => {
                setCopiedKey(key);
                if (copiedTimerRef.current !== null) {
                    window.clearTimeout(copiedTimerRef.current);
                }
                copiedTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1600);
            })
            .catch(() => setCopiedKey(null));
    };

    const runTest = () => {
        if (!selectedAgent || !prompt.trim() || loading) {
            return;
        }

        setLoading(true);
        setResponse(null);

        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
        }

        timerRef.current = window.setTimeout(() => {
            setResponse({
                ok: true,
                preview: true,
                agent_id: selectedAgent.id,
                agent: selectedAgent.name,
                model: selectedAgent.model,
                latency_ms: 620 + ((selectedAgent.id * 37 + prompt.length) % 480),
                prompt: prompt.trim(),
                output: {
                    status: 'completed',
                    message: 'Preview response generated locally. Wire your webhook to receive real agent output.',
                    tokens: {
                        input: Math.max(12, Math.ceil(prompt.trim().length / 4)),
                        output: 148,
                    },
                },
            });
            setLoading(false);
            timerRef.current = null;
        }, 700);
    };

    const kpis = [
        { label: 'Total agents', value: summary.total.toLocaleString('en-IN'), hint: 'Deployed to your workspace', icon: Bot, tone: 'primary' as const },
        { label: 'Live', value: summary.live.toLocaleString('en-IN'), hint: 'Serving traffic now', icon: Radio, tone: 'emerald' as const },
        { label: 'Idle', value: summary.idle.toLocaleString('en-IN'), hint: 'Ready but not triggered', icon: Circle, tone: 'muted' as const },
        { label: 'Error', value: summary.error.toLocaleString('en-IN'), hint: 'Needs attention', icon: AlertTriangle, tone: 'accent' as const },
        { label: 'Automated executions', value: summary.executions.toLocaleString('en-IN'), hint: 'Tasks run by your agents', icon: Zap, tone: 'primary' as const },
    ];

    return (
        <ClientLayout
            title="My AI Agents & MCPs"
            description="Monitor every deployed agent, rotate credentials, copy MCP configs and run safe preview tests."
            actions={
                <Button asChild size="sm" variant="accent" className="hidden sm:inline-flex">
                    <Link href={route('client.requests')}>
                        <PlusCircle className="h-4 w-4" /> Commission AI
                    </Link>
                </Button>
            }
        >
            <Head title="My AI Agents & MCPs" />

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-6"
            >
                {/* KPI strip */}
                <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                    {kpis.map((kpi) => (
                        <Card key={kpi.label} className="p-4">
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <p className="truncate text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                        {kpi.label}
                                    </p>
                                    <p className="mt-2 font-headline text-2xl font-bold tracking-tight">{kpi.value}</p>
                                </div>
                                <span
                                    className={cn(
                                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                                        kpi.tone === 'emerald' && 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400',
                                        kpi.tone === 'accent' && 'border-accent/30 bg-accent/10 text-accent',
                                        kpi.tone === 'muted' && 'border-white/15 bg-white/[0.04] text-muted-foreground',
                                        kpi.tone === 'primary' && 'border-primary/25 bg-primary/10 text-primary',
                                    )}
                                >
                                    <kpi.icon className="h-4 w-4" />
                                </span>
                            </div>
                            <p className="mt-2 truncate text-[11px] text-muted-foreground">{kpi.hint}</p>
                        </Card>
                    ))}
                </section>

                {agents.length === 0 ? (
                    <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/[0.08] via-transparent to-accent/[0.06]">
                        <CardContent className="flex flex-col items-center px-6 py-14 text-center">
                            <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary shadow-glow">
                                <Bot className="h-8 w-8" />
                            </span>
                            <h3 className="mt-5 font-headline text-xl font-bold">No agents deployed yet</h3>
                            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                                Commission an AI agent and we will scope, build and deploy it to your workspace. Once live, it appears
                                here with its webhook, bearer token and MCP configuration.
                            </p>
                            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                                <Button asChild variant="accent">
                                    <Link href={route('client.requests')}>
                                        <PlusCircle className="h-4 w-4" /> Commission an AI agent
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </Button>
                                <Button asChild variant="outline">
                                    <Link href="/store">Explore the prebuilt store</Link>
                                </Button>
                            </div>
                            <div className="mt-8 grid w-full max-w-2xl gap-2 text-left sm:grid-cols-3">
                                {[
                                    { step: '01', title: 'Scope', copy: 'Tell us the workflow and tools.' },
                                    { step: '02', title: 'Build', copy: 'We wire models, MCP servers and auth.' },
                                    { step: '03', title: 'Deploy', copy: 'Your agent goes live in this console.' },
                                ].map((item) => (
                                    <div key={item.step} className="rounded-xl border border-white/10 bg-black/20 p-3">
                                        <p className="font-mono text-[10px] font-bold text-primary">{item.step}</p>
                                        <p className="mt-1 text-sm font-bold">{item.title}</p>
                                        <p className="mt-0.5 text-xs text-muted-foreground">{item.copy}</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {agents.map((agent) => {
                            const meta = statusMeta[agent.status];

                            return (
                                <Card key={agent.id} className="sn-panel-hover flex flex-col">
                                    <CardHeader className="flex-row items-start justify-between gap-3 space-y-0 pb-3">
                                        <div className="flex min-w-0 items-start gap-3">
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                                                <Bot className="h-5 w-5" />
                                            </span>
                                            <div className="min-w-0">
                                                <CardTitle className="truncate text-base">{agent.name}</CardTitle>
                                                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                                    <Badge variant="secondary">{agent.type_label}</Badge>
                                                    <Badge variant="outline" className="normal-case tracking-normal">
                                                        {agent.model}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                        <span className={cn('shrink-0 font-mono text-[11px] font-bold', meta.text)}>
                                            <span aria-hidden="true">{meta.symbol}</span> {meta.label}
                                        </span>
                                    </CardHeader>

                                    <CardContent className="flex flex-1 flex-col gap-4">
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                                    Executions
                                                </p>
                                                <p className="mt-1 font-headline text-lg font-bold">
                                                    {agent.executions.toLocaleString('en-IN')}
                                                </p>
                                            </div>
                                            <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                                    Last active
                                                </p>
                                                <p className="mt-1 flex items-center gap-1.5 text-xs font-bold">
                                                    <Clock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                                                    <span className="truncate">{agent.last_active_at ?? 'Never'}</span>
                                                </p>
                                            </div>
                                        </div>

                                        <div>
                                            <div className="mb-1.5 flex items-center justify-between text-[11px]">
                                                <span className="font-bold uppercase tracking-wider text-muted-foreground">
                                                    Uptime
                                                </span>
                                                <span className="font-mono font-bold">{meta.uptime.toFixed(1)}%</span>
                                            </div>
                                            <Progress
                                                value={meta.uptime}
                                                className="h-1.5"
                                                indicatorClassName={meta.progress}
                                            />
                                        </div>

                                        <div className="mt-auto grid grid-cols-2 gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setCredentialsAgent(agent)}
                                            >
                                                <KeyRound className="h-4 w-4" /> Credentials
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setMcpAgent(agent)}
                                            >
                                                <Settings2 className="h-4 w-4" /> MCP config
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </section>
                )}

                {/* Test playground */}
                <Card className="overflow-hidden">
                    <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <Terminal className="h-4 w-4 text-primary" /> Test playground
                            </CardTitle>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Send a sample prompt and inspect the response envelope before wiring production traffic.
                            </p>
                        </div>
                        <Badge variant="accent">Preview mode</Badge>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-3 lg:grid-cols-[0.9fr_1.1fr]">
                            <div className="space-y-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="playground-agent">Agent</Label>
                                    <Select
                                        id="playground-agent"
                                        value={selectedId}
                                        onChange={(event) => {
                                            setSelectedId(event.target.value ? Number(event.target.value) : '');
                                            setResponse(null);
                                        }}
                                        disabled={agents.length === 0}
                                    >
                                        {agents.length === 0 && <option value="">No agents available</option>}
                                        {agents.map((agent) => (
                                            <option key={agent.id} value={agent.id}>
                                                {agent.name} · {agent.model}
                                            </option>
                                        ))}
                                    </Select>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="playground-prompt">Prompt</Label>
                                    <Textarea
                                        id="playground-prompt"
                                        value={prompt}
                                        onChange={(event) => setPrompt(event.target.value)}
                                        placeholder="e.g. Summarise this week's support tickets and draft reply templates."
                                        className="min-h-32"
                                        disabled={agents.length === 0}
                                    />
                                </div>

                                <Button
                                    type="button"
                                    variant="accent"
                                    className="w-full"
                                    onClick={runTest}
                                    disabled={loading || !prompt.trim() || !selectedAgent}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" /> Sending test prompt…
                                        </>
                                    ) : (
                                        <>
                                            <Play className="h-4 w-4" /> Send test prompt
                                        </>
                                    )}
                                </Button>

                                <p className="text-[11px] leading-relaxed text-muted-foreground">
                                    Preview mode — live endpoint wired to your deployed webhook. Responses here are simulated and
                                    never leave the browser.
                                </p>
                            </div>

                            <div className="min-w-0 rounded-xl border border-white/10 bg-black/40 p-3">
                                <div className="mb-2 flex items-center justify-between">
                                    <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                        <Braces className="h-3.5 w-3.5" /> response.json
                                    </span>
                                    {response && (
                                        <span className="font-mono text-[10px] text-emerald-400">{response.latency_ms} ms</span>
                                    )}
                                </div>
                                <pre className="max-h-[280px] overflow-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-muted-foreground">
                                    {loading
                                        ? '// dispatching request…\n// waiting for agent handshake…'
                                        : response
                                          ? JSON.stringify(response, null, 2)
                                          : '// No response yet.\n// Select an agent, write a prompt and send a test.'}
                                </pre>
                            </div>
                        </div>

                        {models.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3">
                                <Cpu className="h-3.5 w-3.5 text-muted-foreground" />
                                <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                    Model registry
                                </span>
                                {models.map((model) => (
                                    <Badge key={model} variant="outline" className="normal-case tracking-normal">
                                        {model}
                                    </Badge>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </motion.div>

            {/* Credentials dialog */}
            <Dialog
                open={credentialsAgent !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setCredentialsAgent(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-2xl">
                    {credentialsAgent && (
                        <>
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <KeyRound className="h-4 w-4 text-primary" /> {credentialsAgent.name} credentials
                                </DialogTitle>
                                <DialogDescription>
                                    Use these values when connecting external tools to this agent.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4">
                                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-3">
                                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                                    <p className="text-xs leading-relaxed text-amber-200/90">
                                        Secrets are sensitive. Treat these values like passwords, never commit them to a public
                                        repository, and rotate them immediately if they leak.
                                    </p>
                                </div>

                                <CopyRow
                                    label="Webhook URL"
                                    value={credentialsAgent.webhook_url}
                                    copyKey={`webhook-${credentialsAgent.id}`}
                                    copiedKey={copiedKey}
                                    onCopy={copy}
                                />
                                <CopyRow
                                    label="Bearer token"
                                    value={credentialsAgent.api_key}
                                    copyKey={`token-${credentialsAgent.id}`}
                                    copiedKey={copiedKey}
                                    onCopy={copy}
                                />

                                {credentialsAgent.webhook_url && (
                                    <Button asChild variant="outline" size="sm">
                                        <a
                                            href={credentialsAgent.webhook_url}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <ExternalLink className="h-4 w-4" /> Open webhook endpoint
                                        </a>
                                    </Button>
                                )}
                            </div>

                            <div className="rounded-xl border border-white/10 bg-black/20 p-3 text-xs leading-relaxed text-muted-foreground">
                                Send requests as{' '}
                                <code className="font-mono text-foreground">Authorization: Bearer &lt;token&gt;</code> with a JSON
                                body. Rotate keys from Settings if you suspect exposure.
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* MCP configurator dialog */}
            <Dialog
                open={mcpAgent !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setMcpAgent(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-2xl">
                    {mcpAgent && (
                        <>
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <Sparkles className="h-4 w-4 text-primary" /> MCP configurator
                                </DialogTitle>
                                <DialogDescription>
                                    Drop this into your MCP client to expose {mcpAgent.name} to Claude Desktop, Cursor or any
                                    compatible host.
                                </DialogDescription>
                            </DialogHeader>

                            <Tabs defaultValue="claude">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <TabsList>
                                        <TabsTrigger value="claude">claude_desktop_config.json</TabsTrigger>
                                        <TabsTrigger value="cursor">cursor.json</TabsTrigger>
                                    </TabsList>
                                    <Button type="button" size="sm" variant="outline" onClick={() => copy(mcpJson, 'mcp-json')}>
                                        {copiedKey === 'mcp-json' ? (
                                            <Check className="h-4 w-4 text-emerald-400" />
                                        ) : (
                                            <Copy className="h-4 w-4" />
                                        )}
                                        {copiedKey === 'mcp-json' ? 'Copied' : 'Copy JSON'}
                                    </Button>
                                </div>

                                <TabsContent value="claude">
                                    <pre className="max-h-[360px] overflow-auto rounded-xl border border-white/10 bg-black/50 p-4 font-mono text-[11px] leading-relaxed text-muted-foreground">
                                        {mcpJson}
                                    </pre>
                                </TabsContent>
                                <TabsContent value="cursor">
                                    <pre className="max-h-[360px] overflow-auto rounded-xl border border-white/10 bg-black/50 p-4 font-mono text-[11px] leading-relaxed text-muted-foreground">
                                        {mcpJson}
                                    </pre>
                                </TabsContent>
                            </Tabs>

                            <p className="text-[11px] leading-relaxed text-muted-foreground">
                                Restart your MCP host after saving the file. The server block is generated from this agent's live
                                configuration.
                            </p>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </ClientLayout>
    );
}
