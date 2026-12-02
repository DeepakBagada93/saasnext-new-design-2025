import { Head, useForm } from '@inertiajs/react';
import { ArrowUpRight, Inbox, Loader2, MessageSquare, Search } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

import AdminLayout from '@/Layouts/AdminLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select } from '@/Components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/Components/ui/table';
import { Textarea } from '@/Components/ui/textarea';

interface ServiceRequest {
    id: number;
    client: string;
    company: string | null;
    email: string | null;
    service_type: string;
    service: string;
    description: string | null;
    budget_range: string | null;
    status: string;
    status_label: string;
    integrations: string[];
    timeline: string | null;
    estimate: number | null;
    quote_amount: number | null;
    quote_currency: string;
    admin_notes: string | null;
    created_at: string;
}

interface StatusOption {
    value: string;
    label: string;
}

const formatCurrency = (amount: number, currency = 'INR') =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
    }).format(amount);

const statusVariant = (status: string) => {
    if (status === 'completed') {
        return 'success' as const;
    }

    if (status === 'in_progress') {
        return 'default' as const;
    }

    return status === 'in_review' ? 'warning' as const : 'secondary' as const;
};

export default function AdminRequestsIndex({
    requests,
    statuses,
}: {
    requests: ServiceRequest[];
    statuses: StatusOption[];
}) {
    const [query, setQuery] = useState('');
    const [editing, setEditing] = useState<ServiceRequest | null>(null);

    const { data, setData, patch, processing, errors, clearErrors } = useForm({
        status: 'pending',
        quote_amount: '',
        quote_currency: 'INR',
        admin_notes: '',
    });

    const filtered = useMemo(() => {
        const term = query.trim().toLowerCase();

        if (!term) {
            return requests;
        }

        return requests.filter((request) =>
            [request.client, request.company, request.email, request.service, request.description]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(term)),
        );
    }, [requests, query]);

    const openTriage = (request: ServiceRequest) => {
        clearErrors();
        setEditing(request);
        setData({
            status: request.status,
            quote_amount: request.quote_amount ? String(request.quote_amount) : '',
            quote_currency: request.quote_currency || 'INR',
            admin_notes: request.admin_notes ?? '',
        });
    };

    const closeDialog = () => {
        setEditing(null);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (!editing) {
            return;
        }

        patch(`/admin/requests/${editing.id}`, {
            preserveScroll: true,
            onSuccess: () => closeDialog(),
        });
    };

    const openCount = requests.filter((request) =>
        ['pending', 'in_review'].includes(request.status),
    ).length;

    return (
        <AdminLayout
            title="Service Request Triage"
            description="Review incoming briefs, move them through the pipeline and send quotes."
        >
            <Head title="Admin Requests" />

            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-3">
                    <Card className="border-white/10 bg-white/[0.02]">
                        <CardContent className="p-5">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                                Total requests
                            </p>
                            <p className="mt-2 font-headline text-2xl font-bold">{requests.length}</p>
                        </CardContent>
                    </Card>
                    <Card className="border-white/10 bg-white/[0.02]">
                        <CardContent className="p-5">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                                Awaiting triage
                            </p>
                            <p className="mt-2 font-headline text-2xl font-bold text-accent">{openCount}</p>
                        </CardContent>
                    </Card>
                    <Card className="border-white/10 bg-white/[0.02]">
                        <CardContent className="p-5">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                                Quoted value
                            </p>
                            <p className="mt-2 font-headline text-2xl font-bold text-emerald-400">
                                {formatCurrency(
                                    requests.reduce((sum, request) => sum + (request.quote_amount ?? 0), 0),
                                )}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <Card className="border-white/10 bg-white/[0.02]">
                    <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <CardTitle className="flex items-center gap-2 font-headline text-lg">
                            <Inbox className="h-4 w-4 text-primary" /> Inbox
                        </CardTitle>
                        <div className="relative w-full sm:max-w-xs">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder="Search client or service"
                                className="pl-9"
                            />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Client</TableHead>
                                    <TableHead className="hidden md:table-cell">Service</TableHead>
                                    <TableHead className="hidden lg:table-cell">Estimate</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="hidden sm:table-cell">Received</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filtered.map((request) => (
                                    <TableRow key={request.id}>
                                        <TableCell>
                                            <p className="font-semibold">{request.client}</p>
                                            <p className="text-[10px] text-muted-foreground">
                                                {request.company ?? request.email}
                                            </p>
                                            <p className="mt-1 text-[10px] text-muted-foreground md:hidden">
                                                {request.service}
                                            </p>
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell">
                                            <p className="text-sm font-medium">{request.service}</p>
                                            <p className="max-w-[280px] truncate text-[10px] text-muted-foreground">
                                                {request.description ?? 'No brief provided'}
                                            </p>
                                        </TableCell>
                                        <TableCell className="hidden lg:table-cell text-muted-foreground">
                                            {request.estimate ? formatCurrency(request.estimate) : '—'}
                                            {request.quote_amount && (
                                                <span className="block text-[10px] text-emerald-400">
                                                    Quoted {formatCurrency(request.quote_amount, request.quote_currency)}
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={statusVariant(request.status)}>
                                                {request.status_label}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell text-muted-foreground">
                                            {request.created_at}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => openTriage(request)}
                                                    aria-label="Triage request"
                                                >
                                                    <MessageSquare className="h-4 w-4" />
                                                </Button>
                                                {request.email && (
                                                    <Button asChild variant="ghost" size="icon">
                                                        <a href={`mailto:${request.email}`} aria-label="Email client">
                                                            <ArrowUpRight className="h-4 w-4" />
                                                        </a>
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}

                                {filtered.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                                            No service requests match your search.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            <Dialog open={editing !== null} onOpenChange={(value) => (value ? null : closeDialog())}>
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Triage request</DialogTitle>
                        <DialogDescription>
                            {editing ? `${editing.client} · ${editing.service}` : ''}
                        </DialogDescription>
                    </DialogHeader>

                    {editing && (
                        <form onSubmit={submit} className="space-y-4">
                            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm">
                                <p className="text-muted-foreground">
                                    {editing.description ?? 'No brief provided.'}
                                </p>
                                <div className="mt-3 flex flex-wrap gap-2 text-[10px] uppercase tracking-widest text-muted-foreground">
                                    {editing.budget_range && <span>Budget: {editing.budget_range}</span>}
                                    {editing.timeline && <span>Timeline: {editing.timeline}</span>}
                                    {editing.integrations.length > 0 && (
                                        <span>Integrations: {editing.integrations.join(', ')}</span>
                                    )}
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div className="space-y-2">
                                    <Label htmlFor="status">Pipeline status</Label>
                                    <Select
                                        id="status"
                                        value={data.status}
                                        onChange={(event) => setData('status', event.target.value)}
                                    >
                                        {statuses.map((status) => (
                                            <option key={status.value} value={status.value}>
                                                {status.label}
                                            </option>
                                        ))}
                                    </Select>
                                    {errors.status && (
                                        <p className="text-xs text-red-400">{errors.status}</p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="quote-amount">Quote amount</Label>
                                    <Input
                                        id="quote-amount"
                                        type="number"
                                        min={0}
                                        step="0.01"
                                        value={data.quote_amount}
                                        onChange={(event) => setData('quote_amount', event.target.value)}
                                        placeholder="e.g. 75000"
                                    />
                                    {errors.quote_amount && (
                                        <p className="text-xs text-red-400">{errors.quote_amount}</p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="quote-currency">Currency</Label>
                                    <Select
                                        id="quote-currency"
                                        value={data.quote_currency}
                                        onChange={(event) => setData('quote_currency', event.target.value)}
                                    >
                                        <option value="INR">INR</option>
                                        <option value="USD">USD</option>
                                        <option value="EUR">EUR</option>
                                        <option value="GBP">GBP</option>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="admin-notes">Internal notes</Label>
                                <Textarea
                                    id="admin-notes"
                                    value={data.admin_notes}
                                    onChange={(event) => setData('admin_notes', event.target.value)}
                                    rows={4}
                                    placeholder="Scope notes, next steps or proposal details…"
                                />
                                {errors.admin_notes && (
                                    <p className="text-xs text-red-400">{errors.admin_notes}</p>
                                )}
                            </div>

                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={closeDialog}>
                                    Cancel
                                </Button>
                                <Button type="submit" variant="accent" disabled={processing}>
                                    {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Save triage
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
