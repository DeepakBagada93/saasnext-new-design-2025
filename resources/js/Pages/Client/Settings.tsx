import { Head, Link, router, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { useState, type FormEvent } from 'react';
import {
    ArrowRight,
    Bell,
    Bot,
    Building2,
    Check,
    Copy,
    Eye,
    EyeOff,
    KeyRound,
    Mail,
    MessageCircle,
    RotateCw,
    ShieldCheck,
} from 'lucide-react';

import ClientLayout from '@/Layouts/ClientLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Switch } from '@/Components/ui/switch';
import { cn, initials } from '@/lib/utils';

interface Profile {
    full_name: string;
    email: string;
    company_name: string | null;
    phone: string | null;
    avatar_url: string | null;
    whatsapp_alerts: boolean;
    email_notifications: boolean;
}

interface Credential {
    id: number;
    name: string;
    api_key: string | null;
    webhook_url: string | null;
    status: string;
}

interface Props {
    profile: Profile;
    credentials: Credential[];
}

interface SettingsForm {
    full_name: string;
    email: string;
    company_name: string;
    phone: string;
    avatar_url: string;
    whatsapp_alerts: boolean;
    email_notifications: boolean;
}

const sections = [
    { id: 'profile', label: 'Company profile', icon: Building2 },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'credentials', label: 'API credentials', icon: KeyRound },
    { id: 'security', label: 'Security', icon: ShieldCheck },
] as const;

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return <p className="mt-1 text-xs font-semibold text-destructive">{message}</p>;
}

function statusVariant(status: string): 'success' | 'warning' | 'destructive' | 'secondary' {
    switch (status.toLowerCase()) {
        case 'active':
            return 'success';
        case 'pending':
        case 'paused':
            return 'warning';
        case 'error':
        case 'failed':
        case 'revoked':
            return 'destructive';
        default:
            return 'secondary';
    }
}

function maskKey(key: string): string {
    return `${key.slice(0, 10)}${'•'.repeat(10)}`;
}

export default function Settings({ profile, credentials }: Props) {
    const form = useForm<SettingsForm>({
        full_name: profile.full_name,
        email: profile.email,
        company_name: profile.company_name ?? '',
        phone: profile.phone ?? '',
        avatar_url: profile.avatar_url ?? '',
        whatsapp_alerts: profile.whatsapp_alerts,
        email_notifications: profile.email_notifications,
    });

    const [avatarBroken, setAvatarBroken] = useState(false);
    const [revealedId, setRevealedId] = useState<number | null>(null);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    const [rotatingId, setRotatingId] = useState<number | null>(null);

    const avatarUrl = form.data.avatar_url.trim();
    const showAvatarImage = avatarUrl.length > 0 && !avatarBroken;

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(route('client.settings.update'), { preserveScroll: true });
    };

    const copyValue = async (value: string, key: string) => {
        if (typeof navigator === 'undefined' || !navigator.clipboard) {
            return;
        }

        try {
            await navigator.clipboard.writeText(value);
            setCopiedKey(key);
            window.setTimeout(() => {
                setCopiedKey((current) => (current === key ? null : current));
            }, 1600);
        } catch {
            setCopiedKey(null);
        }
    };

    const rotateKey = (credential: Credential) => {
        const confirmed = window.confirm(
            `Rotate the API key for ${credential.name}? The current key stops working immediately.`,
        );

        if (!confirmed) {
            return;
        }

        router.post(
            route('client.settings.agents.rotate', { agent: credential.id }),
            {},
            {
                preserveScroll: true,
                onStart: () => setRotatingId(credential.id),
                onFinish: () => {
                    setRotatingId(null);
                    setRevealedId((current) => (current === credential.id ? null : current));
                },
            },
        );
    };

    return (
        <ClientLayout
            title="Account Settings"
            description="Manage your company profile, notification routing, agent credentials and account security."
        >
            <Head title="Settings" />

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-6"
            >
                {/* Section anchors */}
                <Card className="p-1.5">
                    <nav className="flex gap-1 overflow-x-auto">
                        {sections.map((section) => {
                            const Icon = section.icon;

                            return (
                                <a
                                    key={section.id}
                                    href={`#${section.id}`}
                                    className="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
                                >
                                    <Icon className="h-4 w-4" />
                                    {section.label}
                                </a>
                            );
                        })}
                    </nav>
                </Card>

                <form onSubmit={submit} className="space-y-6">
                    {/* 1. Company profile */}
                    <Card id="profile" className="scroll-mt-24">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Building2 className="h-4 w-4 text-primary" /> Company profile
                            </CardTitle>
                            <CardDescription>
                                This is how your name, company and avatar appear across projects and invoices.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <div className="flex flex-col gap-4 rounded-xl border border-white/10 bg-black/20 p-4 sm:flex-row sm:items-center">
                                <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-primary/80 to-accent/80 font-headline text-xl font-bold text-white">
                                    {showAvatarImage ? (
                                        <img
                                            src={avatarUrl}
                                            alt="Avatar preview"
                                            className="h-full w-full object-cover"
                                            onError={() => setAvatarBroken(true)}
                                        />
                                    ) : (
                                        initials(form.data.full_name)
                                    )}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-bold">{form.data.full_name || 'Your name'}</p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {form.data.company_name || 'Client account'}
                                        {form.data.phone ? ` · ${form.data.phone}` : ''}
                                    </p>
                                    <p className="mt-1 text-[11px] text-muted-foreground">
                                        Paste a public image URL below to replace your initials.
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <Label htmlFor="full_name">Full name</Label>
                                    <Input
                                        id="full_name"
                                        type="text"
                                        autoComplete="name"
                                        value={form.data.full_name}
                                        onChange={(event) => form.setData('full_name', event.target.value)}
                                        className="mt-1.5"
                                        aria-invalid={Boolean(form.errors.full_name)}
                                    />
                                    <FieldError message={form.errors.full_name} />
                                </div>

                                <div>
                                    <Label htmlFor="email">Email address</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        autoComplete="email"
                                        value={form.data.email}
                                        onChange={(event) => form.setData('email', event.target.value)}
                                        className="mt-1.5"
                                        aria-invalid={Boolean(form.errors.email)}
                                    />
                                    <FieldError message={form.errors.email} />
                                </div>

                                <div>
                                    <Label htmlFor="company_name">Company name</Label>
                                    <Input
                                        id="company_name"
                                        type="text"
                                        autoComplete="organization"
                                        value={form.data.company_name}
                                        onChange={(event) => form.setData('company_name', event.target.value)}
                                        className="mt-1.5"
                                        placeholder="Acme Labs Pvt Ltd"
                                        aria-invalid={Boolean(form.errors.company_name)}
                                    />
                                    <FieldError message={form.errors.company_name} />
                                </div>

                                <div>
                                    <Label htmlFor="phone">Phone (WhatsApp)</Label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        autoComplete="tel"
                                        value={form.data.phone}
                                        onChange={(event) => form.setData('phone', event.target.value)}
                                        className="mt-1.5"
                                        placeholder="+91 98765 43210"
                                        aria-invalid={Boolean(form.errors.phone)}
                                    />
                                    <FieldError message={form.errors.phone} />
                                </div>

                                <div className="sm:col-span-2">
                                    <Label htmlFor="avatar_url">Avatar image URL</Label>
                                    <Input
                                        id="avatar_url"
                                        type="url"
                                        value={form.data.avatar_url}
                                        onChange={(event) => {
                                            setAvatarBroken(false);
                                            form.setData('avatar_url', event.target.value);
                                        }}
                                        className="mt-1.5"
                                        placeholder="https://example.com/avatar.png"
                                        aria-invalid={Boolean(form.errors.avatar_url)}
                                    />
                                    <FieldError message={form.errors.avatar_url} />
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5 sm:pt-5">
                            <p className="text-xs text-muted-foreground">
                                {form.isDirty ? 'You have unsaved changes.' : 'Profile is up to date.'}
                            </p>
                            <div className="flex items-center gap-3">
                                {form.recentlySuccessful && (
                                    <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                                        <Check className="h-3.5 w-3.5" /> Saved
                                    </span>
                                )}
                                <Button type="submit" disabled={form.processing}>
                                    {form.processing ? 'Saving…' : 'Save changes'}
                                </Button>
                            </div>
                        </CardFooter>
                    </Card>

                    {/* 2. Notification routing */}
                    <Card id="notifications" className="scroll-mt-24">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Bell className="h-4 w-4 text-primary" /> Notification routing
                            </CardTitle>
                            <CardDescription>
                                Choose where delivery updates, invoices and agent alerts reach you.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                                            <MessageCircle className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <Label htmlFor="whatsapp_alerts" className="text-sm normal-case tracking-normal text-foreground">
                                                WhatsApp alerts
                                            </Label>
                                            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                                                Sent to {form.data.phone.trim() || 'the phone number in your company profile'}.
                                                Update the phone field above to change routing.
                                            </p>
                                        </div>
                                    </div>
                                    <Switch
                                        id="whatsapp_alerts"
                                        checked={form.data.whatsapp_alerts}
                                        onCheckedChange={(checked) => form.setData('whatsapp_alerts', checked)}
                                    />
                                </div>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                            <Mail className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <Label
                                                htmlFor="email_notifications"
                                                className="text-sm normal-case tracking-normal text-foreground"
                                            >
                                                Email notifications
                                            </Label>
                                            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                                                Project milestones, invoices and rotating credentials are sent to{' '}
                                                {form.data.email || 'your email address'}.
                                            </p>
                                        </div>
                                    </div>
                                    <Switch
                                        id="email_notifications"
                                        checked={form.data.email_notifications}
                                        onCheckedChange={(checked) => form.setData('email_notifications', checked)}
                                    />
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="flex items-center justify-end border-t border-white/5 pt-5 sm:pt-5">
                            <Button type="submit" variant="outline" disabled={form.processing}>
                                {form.processing ? 'Saving…' : 'Save notification preferences'}
                            </Button>
                        </CardFooter>
                    </Card>
                </form>

                {/* 3. API credentials */}
                <Card id="credentials" className="scroll-mt-24">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <KeyRound className="h-4 w-4 text-primary" /> API credentials &amp; security
                        </CardTitle>
                        <CardDescription>
                            Keys for your deployed agents. Reveal only in a private window, and rotate immediately if leaked.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {credentials.length === 0 ? (
                            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/10 p-8 text-center">
                                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-black/30 text-muted-foreground">
                                    <Bot className="h-5 w-5" />
                                </span>
                                <div>
                                    <p className="font-headline text-base font-bold">No deployed agents yet</p>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        API keys appear here as soon as an agent goes live.
                                    </p>
                                </div>
                                <Button asChild size="sm" variant="outline">
                                    <Link href={route('client.agents')}>
                                        View my AI agents
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            <div className="grid gap-3 lg:grid-cols-2">
                                {credentials.map((credential) => {
                                    const revealed = revealedId === credential.id;
                                    const rotating = rotatingId === credential.id;
                                    const keyCopyTarget = `key-${credential.id}`;
                                    const webhookCopyTarget = `webhook-${credential.id}`;

                                    return (
                                        <div
                                            key={credential.id}
                                            className="flex flex-col rounded-xl border border-white/10 bg-black/20 p-4"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="truncate font-headline text-sm font-bold">
                                                        {credential.name}
                                                    </p>
                                                    <p className="text-[11px] text-muted-foreground">
                                                        Agent #{credential.id}
                                                    </p>
                                                </div>
                                                <Badge variant={statusVariant(credential.status)}>
                                                    {credential.status.replace(/_/g, ' ')}
                                                </Badge>
                                            </div>

                                            <div className="mt-4 space-y-3">
                                                <div>
                                                    <Label>API key</Label>
                                                    <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-white/10 bg-black/40 px-3 py-2">
                                                        <code className="min-w-0 flex-1 truncate font-mono text-xs text-foreground">
                                                            {credential.api_key
                                                                ? revealed
                                                                    ? credential.api_key
                                                                    : maskKey(credential.api_key)
                                                                : 'Not provisioned'}
                                                        </code>
                                                        {credential.api_key && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setRevealedId(revealed ? null : credential.id)
                                                                    }
                                                                    aria-label={revealed ? 'Hide API key' : 'Reveal API key'}
                                                                    className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
                                                                >
                                                                    {revealed ? (
                                                                        <EyeOff className="h-3.5 w-3.5" />
                                                                    ) : (
                                                                        <Eye className="h-3.5 w-3.5" />
                                                                    )}
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        copyValue(credential.api_key ?? '', keyCopyTarget)
                                                                    }
                                                                    aria-label="Copy API key"
                                                                    className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
                                                                >
                                                                    {copiedKey === keyCopyTarget ? (
                                                                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                                                                    ) : (
                                                                        <Copy className="h-3.5 w-3.5" />
                                                                    )}
                                                                    {copiedKey === keyCopyTarget ? 'Copied' : 'Copy'}
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>

                                                <div>
                                                    <Label>Webhook URL</Label>
                                                    <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-white/10 bg-black/40 px-3 py-2">
                                                        <code className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground">
                                                            {credential.webhook_url ?? 'No webhook configured'}
                                                        </code>
                                                        {credential.webhook_url && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    copyValue(
                                                                        credential.webhook_url ?? '',
                                                                        webhookCopyTarget,
                                                                    )
                                                                }
                                                                aria-label="Copy webhook URL"
                                                                className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
                                                            >
                                                                {copiedKey === webhookCopyTarget ? (
                                                                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                                                                ) : (
                                                                    <Copy className="h-3.5 w-3.5" />
                                                                )}
                                                                {copiedKey === webhookCopyTarget ? 'Copied' : 'Copy'}
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/5 pt-3">
                                                <p className="text-[11px] text-muted-foreground">
                                                    Rotation invalidates the old key instantly.
                                                </p>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={rotating}
                                                    onClick={() => rotateKey(credential)}
                                                    className={cn(rotating && 'cursor-not-allowed')}
                                                >
                                                    <RotateCw className={cn('h-3.5 w-3.5', rotating && 'animate-spin')} />
                                                    {rotating ? 'Rotating…' : 'Rotate key'}
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* 4. Security note */}
                <Card id="security" className="scroll-mt-24 border-primary/20 bg-gradient-to-br from-primary/[0.07] via-transparent to-accent/[0.05]">
                    <CardHeader className="flex-row items-start gap-3 space-y-0">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                            <ShieldCheck className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                            <CardTitle className="text-base">Account security</CardTitle>
                            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                Two-factor authentication is coming soon. Until then, change your password from your profile
                                page — we never store passwords anywhere else.
                            </p>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-0 sm:pt-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <Button asChild size="sm" variant="outline">
                                <Link href={route('profile.edit')}>
                                    <KeyRound className="h-4 w-4" />
                                    Change password
                                </Link>
                            </Button>
                            <Badge variant="secondary">2FA coming soon</Badge>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </ClientLayout>
    );
}
