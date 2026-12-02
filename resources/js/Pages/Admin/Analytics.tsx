import { Head, Link } from '@inertiajs/react';
import {
    Activity,
    ArrowUpRight,
    CalendarClock,
    CreditCard,
    FileText,
    Package,
    TrendingUp,
    Users,
    Wallet,
} from 'lucide-react';

import AdminLayout from '@/Layouts/AdminLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';

interface Stats {
    total_revenue: number;
    outstanding: number;
    overdue: number;
    clients: number;
    active_projects: number;
    pending_requests: number;
    upcoming_bookings: number;
    packages: number;
}

interface TrendPoint {
    month: string;
    total: number;
}

interface RecentClient {
    id: number;
    name: string;
    company: string | null;
    email: string;
    joined: string;
}

interface RecentInvoice {
    id: number;
    invoice_number: string;
    client: string;
    amount: number;
    currency: string;
    status: string;
    due_date: string | null;
}

interface RecentRequest {
    id: number;
    client: string;
    service: string;
    status: string;
    created_at: string;
}

interface UpcomingMeeting {
    id: number;
    booking_id: string;
    client: string;
    service: string;
    date: string;
    time_slot: string;
}

const formatCurrency = (amount: number, currency = 'INR') =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
    }).format(amount);

export default function AdminAnalytics({
    stats,
    revenueTrend,
    recentClients,
    recentInvoices,
    recentRequests,
    upcomingMeetings,
}: {
    stats: Stats;
    revenueTrend: TrendPoint[];
    recentClients: RecentClient[];
    recentInvoices: RecentInvoice[];
    recentRequests: RecentRequest[];
    upcomingMeetings: UpcomingMeeting[];
}) {
    const maxRevenue = Math.max(...revenueTrend.map((point) => point.total), 1);

    const statCards = [
        {
            label: 'Collected revenue',
            value: formatCurrency(stats.total_revenue),
            detail: `${stats.overdue > 0 ? `${formatCurrency(stats.overdue)} overdue` : 'No overdue invoices'}`,
            icon: Wallet,
            tone: 'text-emerald-400',
        },
        {
            label: 'Outstanding',
            value: formatCurrency(stats.outstanding),
            detail: 'Unpaid + overdue',
            icon: CreditCard,
            tone: 'text-amber-400',
        },
        {
            label: 'Clients',
            value: String(stats.clients),
            detail: `${stats.active_projects} active projects`,
            icon: Users,
            tone: 'text-primary',
        },
        {
            label: 'Open requests',
            value: String(stats.pending_requests),
            detail: `${stats.upcoming_bookings} upcoming bookings`,
            icon: Activity,
            tone: 'text-accent',
        },
    ];

    return (
        <AdminLayout
            title="Analytics"
            description="Revenue, clients, projects and pipeline at a glance."
            actions={
                <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
                    <Link href="/admin/billing">
                        Billing <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                    </Link>
                </Button>
            }
        >
            <Head title="Admin Analytics" />

            <div className="space-y-8">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {statCards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <Card key={card.label} className="border-white/10 bg-white/[0.02]">
                                <CardContent className="p-5">
                                    <div className="flex items-start justify-between">
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                                            {card.label}
                                        </p>
                                        <Icon className={`h-4 w-4 ${card.tone}`} />
                                    </div>
                                    <p className="mt-3 font-headline text-2xl font-bold tracking-tight">
                                        {card.value}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">{card.detail}</p>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                    <Card className="border-white/10 bg-white/[0.02] lg:col-span-7">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2 font-headline text-lg">
                                <TrendingUp className="h-4 w-4 text-primary" />
                                Revenue trend
                            </CardTitle>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                Last 6 months
                            </span>
                        </CardHeader>
                        <CardContent>
                            <div className="flex h-48 items-end gap-3">
                                {revenueTrend.map((point) => (
                                    <div key={point.month} className="flex flex-1 flex-col items-center gap-2">
                                        <div className="flex w-full flex-1 items-end">
                                            <div
                                                className="w-full rounded-t-lg bg-gradient-to-t from-primary/40 to-primary transition-all"
                                                style={{
                                                    height: `${Math.max((point.total / maxRevenue) * 100, 3)}%`,
                                                }}
                                                title={formatCurrency(point.total)}
                                            />
                                        </div>
                                        <span className="text-[10px] font-semibold text-muted-foreground">
                                            {point.month}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-white/10 bg-white/[0.02] lg:col-span-5">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2 font-headline text-lg">
                                <CalendarClock className="h-4 w-4 text-accent" />
                                Upcoming bookings
                            </CardTitle>
                            <Link
                                href="/admin/clients"
                                className="text-[10px] font-bold uppercase tracking-widest text-primary hover:underline"
                            >
                                All clients
                            </Link>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {upcomingMeetings.length === 0 && (
                                <p className="py-8 text-center text-sm text-muted-foreground">
                                    No confirmed consultations yet.
                                </p>
                            )}
                            {upcomingMeetings.map((meeting) => (
                                <div
                                    key={meeting.id}
                                    className="rounded-xl border border-white/5 bg-white/[0.02] p-3"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate text-sm font-bold">{meeting.client}</p>
                                        <span className="shrink-0 rounded-full border border-accent/25 bg-accent/10 px-2 py-0.5 text-[10px] font-bold text-accent">
                                            {meeting.date}
                                        </span>
                                    </div>
                                    <p className="mt-1 truncate text-xs text-muted-foreground">
                                        {meeting.service} · {meeting.time_slot}
                                    </p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card className="border-white/10 bg-white/[0.02]">
                        <CardHeader>
                            <CardTitle className="font-headline text-lg">Recent clients</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {recentClients.map((client) => (
                                <Link
                                    key={client.id}
                                    href={`/admin/clients/${client.id}`}
                                    className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-3 transition-colors hover:border-primary/30"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold">{client.name}</p>
                                        <p className="truncate text-xs text-muted-foreground">
                                            {client.company ?? client.email}
                                        </p>
                                    </div>
                                    <span className="shrink-0 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                                        {client.joined}
                                    </span>
                                </Link>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="border-white/10 bg-white/[0.02]">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2 font-headline text-lg">
                                <FileText className="h-4 w-4 text-primary" />
                                Recent invoices
                            </CardTitle>
                            <Package className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {recentInvoices.map((invoice) => (
                                <div
                                    key={invoice.id}
                                    className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-3"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold">{invoice.client}</p>
                                        <p className="font-mono text-[10px] text-muted-foreground">
                                            {invoice.invoice_number}
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <span className="text-sm font-bold">
                                            {formatCurrency(invoice.amount, invoice.currency)}
                                        </span>
                                        <Badge
                                            variant={
                                                invoice.status === 'Paid'
                                                    ? 'success'
                                                    : invoice.status === 'Overdue'
                                                      ? 'destructive'
                                                      : 'warning'
                                            }
                                        >
                                            {invoice.status}
                                        </Badge>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                <Card className="border-white/10 bg-white/[0.02]">
                    <CardHeader>
                        <CardTitle className="font-headline text-lg">Latest service requests</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {recentRequests.length === 0 && (
                                <p className="py-6 text-center text-sm text-muted-foreground">
                                    No requests submitted yet.
                                </p>
                            )}
                            {recentRequests.map((request) => (
                                <div
                                    key={request.id}
                                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3"
                                >
                                    <div>
                                        <p className="text-sm font-bold">{request.client}</p>
                                        <p className="text-xs text-muted-foreground">{request.service}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                                            {request.created_at}
                                        </span>
                                        <Badge variant="secondary">{request.status}</Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
