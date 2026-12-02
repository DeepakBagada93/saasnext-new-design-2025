import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Bell,
    Briefcase,
    Building2,
    CalendarClock,
    FileText,
    Mail,
    Phone,
    User,
} from 'lucide-react';

import AdminLayout from '@/Layouts/AdminLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';

interface Client {
    id: number;
    full_name: string;
    company_name: string | null;
    email: string;
    phone: string | null;
    onboarding_status: string;
    joined: string;
}

interface Project {
    id: number;
    title: string;
    type: string | null;
    description: string | null;
    status: string;
    progress: number;
    milestones_done: number;
    milestones_total: number;
}

interface ServiceRequest {
    id: number;
    service: string;
    description: string | null;
    budget_range: string | null;
    status: string;
    created_at: string;
}

interface Meeting {
    id: number;
    booking_id: string;
    service: string;
    date: string;
    time_slot: string;
    status: string;
}

interface Invoice {
    id: number;
    invoice_number: string;
    amount: number;
    currency: string;
    status: string;
    due_date: string | null;
    created_at: string;
}

const formatCurrency = (amount: number, currency: string) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
    }).format(amount);

const statusVariant = (status: string) => {
    const normalized = status.toLowerCase();

    if (normalized === 'paid' || normalized === 'completed' || normalized === 'active') {
        return 'success' as const;
    }

    if (normalized === 'overdue' || normalized === 'cancelled' || normalized === 'on hold') {
        return 'destructive' as const;
    }

    return 'warning' as const;
};

export default function AdminClientShow({
    client,
    projects,
    requests,
    meetings,
    invoices,
}: {
    client: Client;
    projects: Project[];
    requests: ServiceRequest[];
    meetings: Meeting[];
    invoices: Invoice[];
}) {
    return (
        <AdminLayout title="Client Record" description={`${client.full_name} · ${client.email}`}>
            <Head title={`${client.full_name} — Admin`} />

            <div className="space-y-6">
                <div className="flex items-center gap-3">
                    <Button asChild variant="ghost" size="icon">
                        <Link href="/admin/clients" aria-label="Back to clients">
                            <ArrowLeft className="h-5 w-5" />
                        </Link>
                    </Button>
                    <div>
                        <h2 className="font-headline text-2xl font-bold">Client Record</h2>
                        <p className="text-xs text-muted-foreground">Client since {client.joined}</p>
                    </div>
                    <Badge
                        variant={client.onboarding_status === 'completed' ? 'success' : 'warning'}
                        className="ml-auto"
                    >
                        {client.onboarding_status}
                    </Badge>
                </div>

                <Card className="border-white/10 bg-white/[0.03]">
                    <CardContent className="grid gap-6 pt-6 md:grid-cols-3">
                        <div className="flex items-start gap-3">
                            <Building2 className="mt-1 h-5 w-5 text-accent" />
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                    Company
                                </p>
                                <p className="text-lg font-semibold">{client.company_name ?? 'N/A'}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <User className="mt-1 h-5 w-5 text-accent" />
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                    Contact
                                </p>
                                <p className="text-lg font-semibold">{client.full_name}</p>
                                {client.phone && (
                                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <Phone className="h-3 w-3" /> {client.phone}
                                    </p>
                                )}
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <Mail className="mt-1 h-5 w-5 text-accent" />
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                    Email
                                </p>
                                <a
                                    href={`mailto:${client.email}`}
                                    className="text-lg font-semibold hover:text-primary"
                                >
                                    {client.email}
                                </a>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Tabs defaultValue="projects" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="projects" className="gap-2">
                            <Briefcase className="h-4 w-4" />
                            <span className="hidden sm:inline">Projects</span>
                        </TabsTrigger>
                        <TabsTrigger value="requests" className="gap-2">
                            <Bell className="h-4 w-4" />
                            <span className="hidden sm:inline">Requests</span>
                        </TabsTrigger>
                        <TabsTrigger value="meetings" className="gap-2">
                            <CalendarClock className="h-4 w-4" />
                            <span className="hidden sm:inline">Meetings</span>
                        </TabsTrigger>
                        <TabsTrigger value="billing" className="gap-2">
                            <FileText className="h-4 w-4" />
                            <span className="hidden sm:inline">Billing</span>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="projects" className="mt-6">
                        <Card className="border-white/10 bg-white/[0.03]">
                            <CardHeader>
                                <CardTitle className="font-headline text-lg">Active &amp; Past Projects</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {projects.length === 0 && (
                                    <p className="py-8 text-center text-muted-foreground">
                                        No projects found for this client.
                                    </p>
                                )}
                                {projects.map((project) => (
                                    <div
                                        key={project.id}
                                        className="flex flex-col gap-3 rounded-xl border border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-bold">{project.title}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {project.description ?? project.type ?? 'Custom engagement'}
                                            </p>
                                            {project.milestones_total > 0 && (
                                                <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                                    {project.milestones_done}/{project.milestones_total} milestones
                                                    · {project.progress}% complete
                                                </p>
                                            )}
                                        </div>
                                        <Badge variant={statusVariant(project.status)}>{project.status}</Badge>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="requests" className="mt-6">
                        <Card className="border-white/10 bg-white/[0.03]">
                            <CardHeader>
                                <CardTitle className="font-headline text-lg">Service Requests</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {requests.length === 0 && (
                                    <p className="py-8 text-center text-muted-foreground">
                                        No service requests found.
                                    </p>
                                )}
                                {requests.map((request) => (
                                    <div
                                        key={request.id}
                                        className="flex flex-col gap-3 rounded-xl border border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-bold">{request.service}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {request.description ?? 'No description provided.'}
                                            </p>
                                            <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                                {request.budget_range ?? 'Budget TBD'} · {request.created_at}
                                            </p>
                                        </div>
                                        <Badge variant={statusVariant(request.status)}>{request.status}</Badge>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="meetings" className="mt-6">
                        <Card className="border-white/10 bg-white/[0.03]">
                            <CardHeader>
                                <CardTitle className="font-headline text-lg">Meeting History</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {meetings.length === 0 && (
                                    <p className="py-8 text-center text-muted-foreground">
                                        No meetings scheduled.
                                    </p>
                                )}
                                {meetings.map((meeting) => (
                                    <div
                                        key={meeting.id}
                                        className="flex flex-col gap-3 rounded-xl border border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div>
                                            <p className="font-bold">
                                                {meeting.date} · {meeting.time_slot}
                                            </p>
                                            <p className="text-sm text-muted-foreground">{meeting.service}</p>
                                            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                                {meeting.booking_id}
                                            </p>
                                        </div>
                                        <Badge variant={statusVariant(meeting.status)}>{meeting.status}</Badge>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="billing" className="mt-6">
                        <Card className="border-white/10 bg-white/[0.03]">
                            <CardHeader>
                                <CardTitle className="font-headline text-lg">Invoice Trail</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {invoices.length === 0 && (
                                    <p className="py-8 text-center text-muted-foreground">
                                        No invoices generated.
                                    </p>
                                )}
                                {invoices.map((invoice) => (
                                    <div
                                        key={invoice.id}
                                        className="flex flex-col gap-3 rounded-xl border border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div>
                                            <p className="font-bold">Invoice {invoice.invoice_number}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {formatCurrency(invoice.amount, invoice.currency)} · due{' '}
                                                {invoice.due_date ?? 'not set'}
                                            </p>
                                        </div>
                                        <Badge variant={statusVariant(invoice.status)}>{invoice.status}</Badge>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AdminLayout>
    );
}
