import { Head, Link, router } from '@inertiajs/react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { type ReactNode, useState } from 'react';
import {
    ArrowRight,
    Banknote,
    Check,
    CircleDollarSign,
    Clock,
    Copy,
    CreditCard,
    FileText,
    Globe,
    Landmark,
    Loader2,
    Package,
    Receipt,
    ShoppingBag,
} from 'lucide-react';

import ClientLayout from '@/Layouts/ClientLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/Components/ui/table';
import { cn, formatCurrency } from '@/lib/utils';
import { openRazorpayCheckout, type RazorpayOrderPayload } from '@/lib/razorpay';

type InvoiceStatus = 'paid' | 'unpaid' | 'overdue';
type OrderStatus = 'pending' | 'completed' | 'failed';

interface Invoice {
    id: number;
    invoice_number: string;
    project: string | null;
    amount: number;
    currency: string;
    status: InvoiceStatus;
    status_label: string;
    due_date: string | null;
    created_at: string;
}

interface Order {
    id: number;
    order_number: string;
    product: string | null;
    category: string | null;
    amount: number;
    currency: string;
    payment_status: OrderStatus;
    license_key: string | null;
    created_at: string;
}

interface Props {
    invoices: Invoice[];
    orders: Order[];
    summary: {
        paid: number;
        unpaid: number;
        overdue: number;
        currency: string;
    };
}

const invoiceVariants: Record<InvoiceStatus, 'success' | 'warning' | 'destructive'> = {
    paid: 'success',
    unpaid: 'warning',
    overdue: 'destructive',
};

const orderVariants: Record<OrderStatus, 'warning' | 'success' | 'destructive'> = {
    pending: 'warning',
    completed: 'success',
    failed: 'destructive',
};

const orderLabels: Record<OrderStatus, string> = {
    pending: 'Pending',
    completed: 'Completed',
    failed: 'Failed',
};

interface EmptyStateProps {
    icon: typeof Receipt;
    title: string;
    description: string;
    action?: ReactNode;
}

function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/10 px-6 py-14 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-muted-foreground">
                <Icon className="h-5 w-5" />
            </span>
            <div>
                <p className="font-headline text-sm font-bold">{title}</p>
                <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                    {description}
                </p>
            </div>
            {action}
        </div>
    );
}

export default function Billing({ invoices, orders, summary }: Props) {
    const [copiedOrderId, setCopiedOrderId] = useState<number | null>(null);
    const [payingInvoiceId, setPayingInvoiceId] = useState<number | null>(null);
    const [payError, setPayError] = useState<string | null>(null);

    const payableInvoice = invoices.find((invoice) => invoice.status !== 'paid') ?? null;

    const payInvoiceWithRazorpay = async (invoice: Invoice) => {
        setPayError(null);
        setPayingInvoiceId(invoice.id);

        try {
            const { data } = await axios.post<RazorpayOrderPayload>(
                `/checkout/razorpay/invoice/${invoice.id}`,
            );

            await openRazorpayCheckout(data, {
                onSuccess: () => {
                    setPayingInvoiceId(null);
                    router.reload();
                },
                onError: (msg) => {
                    setPayError(msg);
                    setPayingInvoiceId(null);
                },
                onDismiss: () => {
                    setPayingInvoiceId(null);
                },
            });
        } catch (err: unknown) {
            const message = axios.isAxiosError(err)
                ? err.response?.data?.message || 'Unable to start Razorpay checkout.'
                : 'Unable to start Razorpay checkout.';
            setPayError(message);
            setPayingInvoiceId(null);
        }
    };

    const copyLicenseKey = async (orderId: number, licenseKey: string) => {
        try {
            await navigator.clipboard.writeText(licenseKey);
            setCopiedOrderId(orderId);
            window.setTimeout(() => {
                setCopiedOrderId((current) => (current === orderId ? null : current));
            }, 1800);
        } catch {
            // Clipboard access can be blocked by the browser — the key stays selectable.
        }
    };

    const kpis = [
        {
            label: 'Total paid',
            value: formatCurrency(summary.paid, summary.currency),
            hint: `${invoices.filter((invoice) => invoice.status === 'paid').length} settled invoice${
                invoices.filter((invoice) => invoice.status === 'paid').length === 1 ? '' : 's'
            }`,
            icon: CircleDollarSign,
            accent: false,
        },
        {
            label: 'Outstanding',
            value: formatCurrency(summary.unpaid, summary.currency),
            hint: 'Unpaid + overdue balances',
            icon: Receipt,
            accent: summary.unpaid > 0,
        },
        {
            label: 'Overdue',
            value: summary.overdue,
            hint: summary.overdue > 0 ? 'Action needed today' : 'Nothing overdue',
            icon: Clock,
            accent: summary.overdue > 0,
        },
        {
            label: 'Digital purchases',
            value: orders.length,
            hint: orders.length === 1 ? 'Licensed product' : 'Licensed products',
            icon: ShoppingBag,
            accent: false,
        },
    ];

    const paymentMethods = [
        {
            label: 'UPI',
            hint: 'Instant transfer — GPay, PhonePe, Paytm',
            icon: Banknote,
        },
        {
            label: 'NetBanking',
            hint: 'NEFT / IMPS / RTGS to our account',
            icon: Landmark,
        },
        {
            label: 'Credit Card',
            hint: 'Visa, Mastercard & RuPay via secure link',
            icon: CreditCard,
        },
        {
            label: 'International Wire',
            hint: 'SWIFT transfers — request banking details',
            icon: Globe,
        },
    ];

    return (
        <ClientLayout
            title="Billing & Invoices"
            description="Track project invoices, store orders and license keys in one ledger."
        >
            <Head title="Billing & Invoices" />

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-6"
            >
                {payError ? (
                    <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive">
                        {payError}
                    </div>
                ) : null}

                {/* KPI cards */}
                <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {kpis.map((kpi) => {
                        const Icon = kpi.icon;

                        return (
                            <Card key={kpi.label} className="p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                            {kpi.label}
                                        </p>
                                        <p className="mt-2 truncate font-headline text-2xl font-bold tracking-tight">
                                            {kpi.value}
                                        </p>
                                    </div>
                                    <span
                                        className={cn(
                                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
                                            kpi.accent
                                                ? 'border-accent/30 bg-accent/10 text-accent'
                                                : 'border-primary/25 bg-primary/10 text-primary',
                                        )}
                                    >
                                        <Icon className="h-4 w-4" />
                                    </span>
                                </div>
                                <p className="mt-3 text-xs text-muted-foreground">{kpi.hint}</p>
                            </Card>
                        );
                    })}
                </section>

                {/* Ledger tabs */}
                <Tabs defaultValue="invoices" className="space-y-4">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 className="font-headline text-lg font-bold tracking-tight">Billing ledger</h2>
                            <p className="text-sm text-muted-foreground">
                                Project invoices and digital store orders, newest first.
                            </p>
                        </div>
                        <TabsList className="w-full sm:w-auto">
                            <TabsTrigger value="invoices" className="flex-1 sm:flex-none">
                                <FileText className="h-3.5 w-3.5" />
                                Project Invoices
                                <span className="rounded-full bg-black/30 px-1.5 text-[10px]">
                                    {invoices.length}
                                </span>
                            </TabsTrigger>
                            <TabsTrigger value="orders" className="flex-1 sm:flex-none">
                                <Package className="h-3.5 w-3.5" />
                                Store Orders
                                <span className="rounded-full bg-black/30 px-1.5 text-[10px]">
                                    {orders.length}
                                </span>
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="invoices" className="mt-0">
                        <Card className="overflow-hidden">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                    Issued invoices
                                </p>
                                <span className="text-xs text-muted-foreground">
                                    {invoices.length} record{invoices.length === 1 ? '' : 's'}
                                </span>
                            </div>

                            {invoices.length === 0 ? (
                                <div className="p-4 sm:p-6">
                                    <EmptyState
                                        icon={Receipt}
                                        title="No invoices yet"
                                        description="Invoices appear here as soon as a project sprint or milestone is billed to your account."
                                        action={
                                            <Button asChild variant="outline" size="sm">
                                                <Link href={route('client.requests')}>
                                                    Start a project <ArrowRight className="h-3.5 w-3.5" />
                                                </Link>
                                            </Button>
                                        }
                                    />
                                </div>
                            ) : (
                                <Table className="min-w-[820px]">
                                    <TableHeader>
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead>Invoice #</TableHead>
                                            <TableHead>Project</TableHead>
                                            <TableHead className="text-right">Amount</TableHead>
                                            <TableHead>Due date</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Issued</TableHead>
                                            <TableHead className="text-right">Action</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {invoices.map((invoice) => (
                                            <TableRow key={invoice.id}>
                                                <TableCell className="whitespace-nowrap font-mono text-xs font-bold text-foreground">
                                                    {invoice.invoice_number}
                                                </TableCell>
                                                <TableCell className="max-w-[220px] truncate text-sm text-muted-foreground">
                                                    {invoice.project ?? '—'}
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap text-right font-bold">
                                                    {formatCurrency(invoice.amount, invoice.currency)}
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                                                    {invoice.due_date ?? '—'}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={invoiceVariants[invoice.status]}>
                                                        {invoice.status_label}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                                                    {invoice.created_at}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="inline-flex items-center justify-end gap-1.5">
                                                        {invoice.status !== 'paid' ? (
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                variant="accent"
                                                                disabled={payingInvoiceId === invoice.id}
                                                                onClick={() => payInvoiceWithRazorpay(invoice)}
                                                            >
                                                                {payingInvoiceId === invoice.id ? (
                                                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                                ) : (
                                                                    <CreditCard className="h-3.5 w-3.5" />
                                                                )}
                                                                Pay Now
                                                            </Button>
                                                        ) : null}
                                                        <Button
                                                            asChild
                                                            variant="ghost"
                                                            size="sm"
                                                            className="text-primary hover:text-primary"
                                                        >
                                                            <Link href={route('client.billing.show', invoice.id)}>
                                                                <FileText className="h-3.5 w-3.5" /> View
                                                            </Link>
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </Card>
                    </TabsContent>

                    <TabsContent value="orders" className="mt-0">
                        <Card className="overflow-hidden">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                    Digital orders
                                </p>
                                <span className="text-xs text-muted-foreground">
                                    {orders.length} record{orders.length === 1 ? '' : 's'}
                                </span>
                            </div>

                            {orders.length === 0 ? (
                                <div className="p-4 sm:p-6">
                                    <EmptyState
                                        icon={ShoppingBag}
                                        title="No store orders yet"
                                        description="Agents, MCPs and skill packs you buy from the SaaSNext store show up here with their license keys."
                                        action={
                                            <Button asChild variant="outline" size="sm">
                                                <Link href="/store">
                                                    Explore the store <ArrowRight className="h-3.5 w-3.5" />
                                                </Link>
                                            </Button>
                                        }
                                    />
                                </div>
                            ) : (
                                <Table className="min-w-[900px]">
                                    <TableHeader>
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead>Order #</TableHead>
                                            <TableHead>Product</TableHead>
                                            <TableHead>Category</TableHead>
                                            <TableHead className="text-right">Amount</TableHead>
                                            <TableHead>Payment</TableHead>
                                            <TableHead>License key</TableHead>
                                            <TableHead>Date</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {orders.map((order) => (
                                            <TableRow key={order.id}>
                                                <TableCell className="whitespace-nowrap font-mono text-xs font-bold text-foreground">
                                                    {order.order_number}
                                                </TableCell>
                                                <TableCell className="max-w-[220px] truncate text-sm">
                                                    {order.product ?? '—'}
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                                                    {order.category ?? '—'}
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap text-right font-bold">
                                                    {formatCurrency(order.amount, order.currency)}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={orderVariants[order.payment_status]}>
                                                        {orderLabels[order.payment_status]}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {order.license_key ? (
                                                        <div className="flex items-center gap-1.5">
                                                            <code className="max-w-[180px] truncate rounded-md border border-white/10 bg-black/40 px-2 py-1 font-mono text-[11px] text-primary">
                                                                {order.license_key}
                                                            </code>
                                                            <button
                                                                type="button"
                                                                aria-label={`Copy license key for ${order.order_number}`}
                                                                onClick={() =>
                                                                    void copyLicenseKey(order.id, order.license_key ?? '')
                                                                }
                                                                className="rounded-md border border-white/10 p-1.5 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                                                            >
                                                                {copiedOrderId === order.id ? (
                                                                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                                                                ) : (
                                                                    <Copy className="h-3.5 w-3.5" />
                                                                )}
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground">
                                                            Issued after payment
                                                        </span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                                                    {order.created_at}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </Card>
                    </TabsContent>
                </Tabs>

                {/* Payment options */}
                <Card className="border-accent/20 bg-gradient-to-br from-accent/[0.06] via-transparent to-primary/[0.05]">
                    <CardHeader className="flex-row items-start gap-3 space-y-0">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                            <CreditCard className="h-4 w-4" />
                        </span>
                        <div>
                            <CardTitle>Payment options</CardTitle>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Every invoice supports the rails below. Quote the invoice number as your
                                payment reference so reconciliation is instant.
                            </p>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                            {paymentMethods.map((method) => (
                                <div
                                    key={method.label}
                                    className="rounded-xl border border-white/10 bg-black/25 p-3.5"
                                >
                                    <div className="flex items-center gap-2">
                                        <method.icon className="h-4 w-4 text-primary" />
                                        <p className="text-sm font-bold">{method.label}</p>
                                    </div>
                                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                                        {method.hint}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                            <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
                                GST invoices are issued for all project work. Need a PO-based or
                                retainer invoice? Raise a request and we will configure it.
                            </p>
                            {payableInvoice ? (
                                <Button asChild size="sm" variant="accent">
                                    <Link href={route('client.billing.show', payableInvoice.id)}>
                                        Pay from invoice view <ArrowRight className="h-3.5 w-3.5" />
                                    </Link>
                                </Button>
                            ) : (
                                <Button size="sm" variant="outline" disabled>
                                    Pay from invoice view
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </ClientLayout>
    );
}
