import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Banknote,
    CreditCard,
    Globe,
    Landmark,
    Printer,
    ShieldCheck,
} from 'lucide-react';

import ClientLayout from '@/Layouts/ClientLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { cn, formatCurrency } from '@/lib/utils';

type InvoiceStatus = 'paid' | 'unpaid' | 'overdue';

interface InvoiceItem {
    description: string;
    quantity: number;
    rate: number;
    amount: number;
}

interface Props {
    invoice: {
        id: number;
        invoice_number: string;
        amount: number;
        currency: string;
        status: InvoiceStatus;
        status_label: string;
        due_date: string | null;
        created_at: string;
        project: string | null;
        items: InvoiceItem[];
    };
    billing: {
        name: string;
        contact: string;
        email: string;
        phone: string | null;
        address: string;
        gstin: string;
    };
    seller: {
        name: string;
        email: string;
        phone: string;
        address: string;
        gstin: string;
    };
}

const badgeVariants: Record<InvoiceStatus, 'success' | 'warning' | 'destructive'> = {
    paid: 'success',
    unpaid: 'warning',
    overdue: 'destructive',
};

const statusPillClasses: Record<InvoiceStatus, string> = {
    paid: 'border-emerald-300 bg-emerald-50 text-emerald-700',
    unpaid: 'border-amber-300 bg-amber-50 text-amber-700',
    overdue: 'border-red-300 bg-red-50 text-red-700',
};

const paymentOptions = [
    {
        label: 'UPI',
        hint: 'GPay, PhonePe or Paytm using the UPI handle on your payment link.',
        icon: Banknote,
    },
    {
        label: 'NetBanking',
        hint: 'NEFT, IMPS or RTGS transfer to the SaaSNext account.',
        icon: Landmark,
    },
    {
        label: 'Credit Card',
        hint: 'Visa, Mastercard and RuPay accepted through the secure checkout.',
        icon: CreditCard,
    },
    {
        label: 'International Wire',
        hint: 'SWIFT transfers accepted — request banking details from billing.',
        icon: Globe,
    },
];

export default function InvoiceDetail({ invoice, billing, seller }: Props) {
    const subtotal = invoice.items.reduce((total, item) => total + item.amount, 0);
    const amountDue = invoice.status === 'paid' ? 0 : invoice.amount;

    return (
        <ClientLayout
            title={`Invoice ${invoice.invoice_number}`}
            description="Review, print or download an A4 copy of your invoice."
        >
            <Head title={`Invoice ${invoice.invoice_number}`} />

            <div className="space-y-5">
                {/* Screen-only toolbar */}
                <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 backdrop-blur-md sm:p-4">
                    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                        <Button asChild variant="ghost" size="sm">
                            <Link href={route('client.billing')}>
                                <ArrowLeft className="h-4 w-4" /> Back to billing
                            </Link>
                        </Button>
                        <span className="hidden h-6 w-px bg-white/10 sm:block" />
                        <div className="hidden min-w-0 sm:block">
                            <p className="truncate text-xs font-bold">{invoice.invoice_number}</p>
                            <p className="truncate text-[11px] text-muted-foreground">
                                {invoice.project ?? 'SaaSNext services'}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge variant={badgeVariants[invoice.status]}>{invoice.status_label}</Badge>
                        <Button size="sm" onClick={() => window.print()}>
                            <Printer className="h-4 w-4" /> Print / Download PDF
                        </Button>
                    </div>
                </div>

                {/* The print target — light A4 sheet, no fixed positioning inside. */}
                <article
                    id="invoice-print-area"
                    className="mx-auto max-w-[820px] rounded-2xl bg-white text-neutral-900 shadow-2xl ring-1 ring-black/10"
                >
                    <div className="h-1.5 w-full rounded-t-2xl bg-gradient-to-r from-[#29ABE2] via-[#29ABE2] to-[#F26A2E]" />

                    <div className="p-6 sm:p-10">
                        {/* Brand header */}
                        <div className="flex flex-col gap-6 border-b border-neutral-200 pb-8 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                                <div className="flex items-center gap-2.5">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-2 border-neutral-900 font-headline text-sm font-bold">
                                        SN
                                    </span>
                                    <div>
                                        <p className="font-headline text-xl font-bold leading-none">
                                            {seller.name}
                                        </p>
                                        <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                                            AI Business Systems
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-4 space-y-0.5 text-xs leading-relaxed text-neutral-600">
                                    <p className="whitespace-pre-line">{seller.address}</p>
                                    <p>
                                        GSTIN · <span className="font-mono">{seller.gstin}</span>
                                    </p>
                                    <p>
                                        {seller.email} · {seller.phone}
                                    </p>
                                </div>
                            </div>

                            <div className="sm:text-right">
                                <p className="font-headline text-3xl font-bold uppercase tracking-[0.22em] text-neutral-900">
                                    Invoice
                                </p>
                                <p className="mt-1 font-mono text-sm font-bold">
                                    {invoice.invoice_number}
                                </p>
                                <div className="mt-3">
                                    <span
                                        className={cn(
                                            'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide',
                                            statusPillClasses[invoice.status],
                                        )}
                                    >
                                        {invoice.status_label}
                                    </span>
                                </div>
                                <dl className="mt-4 space-y-1.5 text-xs">
                                    <div className="flex justify-between gap-8 sm:justify-end sm:gap-5">
                                        <dt className="text-neutral-500">Issue date</dt>
                                        <dd className="font-semibold">{invoice.created_at}</dd>
                                    </div>
                                    <div className="flex justify-between gap-8 sm:justify-end sm:gap-5">
                                        <dt className="text-neutral-500">Due date</dt>
                                        <dd className="font-semibold">
                                            {invoice.due_date ?? 'On receipt'}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        </div>

                        {/* Billed to + engagement */}
                        <div className="grid gap-6 border-b border-neutral-200 py-8 sm:grid-cols-[1.1fr_0.9fr]">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                                    Billed To
                                </p>
                                <p className="mt-2 font-headline text-base font-bold">{billing.name}</p>
                                <div className="mt-1.5 space-y-0.5 text-xs leading-relaxed text-neutral-600">
                                    <p>{billing.contact}</p>
                                    <p>{billing.email}</p>
                                    {billing.phone && <p>{billing.phone}</p>}
                                    <p className="whitespace-pre-line">{billing.address}</p>
                                    <p>
                                        GSTIN · <span className="font-mono">{billing.gstin}</span>
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                                    Engagement
                                </p>
                                <p className="mt-2 text-sm font-bold">
                                    {invoice.project ?? 'AI engineering services'}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                                    Reference this invoice number with every payment. Amounts are
                                    billed in {invoice.currency}.
                                </p>
                            </div>
                        </div>

                        {/* Line items */}
                        <div className="mt-8 overflow-x-auto">
                            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                                <thead>
                                    <tr className="border-y border-neutral-200 bg-neutral-100 text-[10px] uppercase tracking-wider text-neutral-600">
                                        <th className="px-3 py-2.5 font-bold">Description</th>
                                        <th className="px-3 py-2.5 text-center font-bold">Qty</th>
                                        <th className="px-3 py-2.5 text-right font-bold">Rate</th>
                                        <th className="px-3 py-2.5 text-right font-bold">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invoice.items.map((item, index) => (
                                        <tr
                                            key={`${item.description}-${index}`}
                                            className="border-b border-neutral-200 align-top"
                                        >
                                            <td className="px-3 py-3 font-medium">{item.description}</td>
                                            <td className="px-3 py-3 text-center text-neutral-600">
                                                {item.quantity}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-right text-neutral-600">
                                                {formatCurrency(item.rate, invoice.currency)}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-right font-semibold">
                                                {formatCurrency(item.amount, invoice.currency)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Totals */}
                        <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                            <div className="max-w-xs text-xs leading-relaxed text-neutral-500">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-700">
                                    Notes
                                </p>
                                <p className="mt-1">
                                    Tax is charged at 0% where the supply is exempt or
                                    reverse-charged. Contact billing for a revised tax invoice if
                                    your GSTIN details change.
                                </p>
                            </div>

                            <div className="w-full sm:max-w-[280px]">
                                <dl className="space-y-2 text-sm">
                                    <div className="flex items-center justify-between">
                                        <dt className="text-neutral-600">Subtotal</dt>
                                        <dd className="font-semibold">
                                            {formatCurrency(subtotal, invoice.currency)}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <dt className="text-neutral-600">Tax (0%)</dt>
                                        <dd className="font-semibold">
                                            {formatCurrency(0, invoice.currency)}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-neutral-200 pt-2">
                                        <dt className="font-bold">Total</dt>
                                        <dd className="font-bold">
                                            {formatCurrency(invoice.amount, invoice.currency)}
                                        </dd>
                                    </div>
                                </dl>
                                <div className="mt-3 flex items-center justify-between rounded-lg bg-neutral-100 px-3 py-3">
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                                            Amount due
                                        </p>
                                        <p className="text-[11px] text-neutral-500">
                                            {invoice.status === 'paid'
                                                ? 'Paid in full'
                                                : `Due ${invoice.due_date ?? 'on receipt'}`}
                                        </p>
                                    </div>
                                    <p className="font-headline text-xl font-bold">
                                        {formatCurrency(amountDue, invoice.currency)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Payment instructions */}
                        <div className="mt-8 rounded-xl border border-neutral-200 bg-neutral-50 p-5">
                            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                                Payment instructions
                            </p>
                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                {paymentOptions.map((option) => (
                                    <div key={option.label} className="flex items-start gap-2.5">
                                        <option.icon className="mt-0.5 h-4 w-4 shrink-0 text-neutral-700" />
                                        <div>
                                            <p className="text-xs font-bold">{option.label}</p>
                                            <p className="mt-0.5 text-xs leading-relaxed text-neutral-600">
                                                {option.hint}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <p className="mt-4 border-t border-neutral-200 pt-3 text-xs leading-relaxed text-neutral-600">
                                Always quote{' '}
                                <span className="font-mono font-bold text-neutral-900">
                                    {invoice.invoice_number}
                                </span>{' '}
                                as the payment reference. For assistance email{' '}
                                <a
                                    href={`mailto:${seller.email}`}
                                    className="font-semibold text-neutral-900 underline underline-offset-2"
                                >
                                    {seller.email}
                                </a>
                                .
                            </p>
                        </div>

                        {/* Footer */}
                        <div className="mt-8 border-t border-neutral-200 pt-5">
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <p className="font-headline text-sm font-bold">
                                        Thank you for building with {seller.name}.
                                    </p>
                                    <p className="mt-1 text-xs text-neutral-500">
                                        Questions about this invoice? {seller.email} ·{' '}
                                        {seller.phone}
                                    </p>
                                </div>
                                <p className="text-[10px] uppercase tracking-wide text-neutral-400">
                                    This is a computer-generated invoice · No signature required
                                </p>
                            </div>
                        </div>
                    </div>
                </article>

                {/* Screen-only helper cards */}
                <div className="no-print grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-primary">
                            <ShieldCheck className="h-4 w-4" /> Secure payment
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                            Pay through the method shared on your payment link and keep the
                            transaction reference. Reconciliation is usually same-day.
                        </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-accent">
                            <Printer className="h-4 w-4" /> Need a PDF copy?
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                            Choose <span className="font-semibold text-foreground">Save as PDF</span>{' '}
                            in the print dialog for an A4-ready copy. The sidebar and buttons are
                            excluded automatically.
                        </p>
                    </div>
                </div>
            </div>
        </ClientLayout>
    );
}
