import { Head, Link, router } from '@inertiajs/react';
import { Eye, Search, Trash2, UserPlus } from 'lucide-react';
import { useMemo, useState } from 'react';

import AdminLayout from '@/Layouts/AdminLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/Components/ui/table';

interface Client {
    id: number;
    full_name: string;
    company_name: string | null;
    email: string;
    phone: string | null;
    onboarding_status: string;
    projects_count: number;
    requests_count: number;
    invoices_count: number;
    meetings_count: number;
    joined: string;
}

export default function AdminClientsIndex({ clients }: { clients: Client[] }) {
    const [query, setQuery] = useState('');

    const filtered = useMemo(() => {
        const term = query.trim().toLowerCase();

        if (!term) {
            return clients;
        }

        return clients.filter((client) =>
            [client.full_name, client.company_name, client.email]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(term)),
        );
    }, [clients, query]);

    const remove = (client: Client) => {
        if (!window.confirm(`Delete ${client.full_name} and all related records? This cannot be undone.`)) {
            return;
        }

        router.delete(`/admin/clients/${client.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout
            title="Client Management"
            description="View, search and manage every client account."
            actions={
                <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
                    <Link href="/admin/billing">
                        <UserPlus className="mr-1.5 h-3.5 w-3.5" /> Billing
                    </Link>
                </Button>
            }
        >
            <Head title="Admin Clients" />

            <Card className="border-white/10 bg-white/[0.02]">
                <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <CardTitle className="font-headline text-lg">
                        All Clients
                        <span className="ml-2 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                            {clients.length}
                        </span>
                    </CardTitle>
                    <div className="relative w-full sm:max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search name, company or email"
                            className="pl-9"
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Client</TableHead>
                                <TableHead className="hidden md:table-cell">Company</TableHead>
                                <TableHead className="hidden sm:table-cell">Email</TableHead>
                                <TableHead className="hidden lg:table-cell">Activity</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.map((client) => (
                                <TableRow key={client.id}>
                                    <TableCell>
                                        <Link
                                            href={`/admin/clients/${client.id}`}
                                            className="font-semibold text-foreground hover:text-primary"
                                        >
                                            {client.full_name}
                                        </Link>
                                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground md:hidden">
                                            {client.company_name ?? 'No company'}
                                        </p>
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">
                                        {client.company_name ?? '—'}
                                    </TableCell>
                                    <TableCell className="hidden sm:table-cell text-muted-foreground">
                                        {client.email}
                                    </TableCell>
                                    <TableCell className="hidden lg:table-cell">
                                        <span className="text-xs text-muted-foreground">
                                            {client.projects_count} projects · {client.requests_count} requests ·{' '}
                                            {client.invoices_count} invoices
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={
                                                client.onboarding_status === 'completed' ? 'success' : 'warning'
                                            }
                                        >
                                            {client.onboarding_status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex justify-end gap-1">
                                            <Button asChild variant="ghost" size="icon">
                                                <Link href={`/admin/clients/${client.id}`} aria-label="View client">
                                                    <Eye className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() => remove(client)}
                                                aria-label="Delete client"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}

                            {filtered.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                                        No clients match your search.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </AdminLayout>
    );
}
