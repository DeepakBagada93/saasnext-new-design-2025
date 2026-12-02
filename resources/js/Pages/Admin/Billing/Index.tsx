import { Head, router, useForm } from '@inertiajs/react';
import { Edit, Loader2, PlusCircle, Trash2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';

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

interface InvoiceItem {
    description: string;
    quantity: number;
    price: number;
}

interface Invoice {
    id: number;
    invoice_number: string;
    user_id: number;
    client_name: string;
    client_email: string | null;
    amount: number;
    currency: string;
    status: 'unpaid' | 'paid' | 'overdue';
    status_label: string;
    due_date: string | null;
    items: InvoiceItem[];
    created_at: string;
}

interface ClientOption {
    id: number;
    name: string;
    company: string | null;
    email: string;
}

interface InvoiceForm {
    user_id: string;
    amount: string;
    currency: string;
    status: 'unpaid' | 'paid' | 'overdue';
    due_date: string;
    items: InvoiceItem[];
}

const emptyForm: InvoiceForm = {
    user_id: '',
    amount: '',
    currency: 'INR',
    status: 'unpaid',
    due_date: '',
    items: [{ description: '', quantity: 1, price: 0 }],
};

const formatCurrency = (amount: number, currency: string) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
    }).format(amount);

const formatDate = (value: string | null) =>
    value ? new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : '—';

const statusVariant = (status: Invoice['status']) =>
    status === 'paid' ? ('success' as const) : status === 'overdue' ? ('destructive' as const) : ('warning' as const);

export default function AdminBillingIndex({
    invoices,
    clients,
}: {
    invoices: Invoice[];
    clients: ClientOption[];
}) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Invoice | null>(null);

    const { data, setData, post, patch, processing, errors, reset, clearErrors } = useForm<InvoiceForm>({
        ...emptyForm,
    });

    const openCreate = () => {
        setEditing(null);
        reset();
        clearErrors();
        setData({ ...emptyForm, items: [{ description: '', quantity: 1, price: 0 }] });
        setOpen(true);
    };

    const openEdit = (invoice: Invoice) => {
        setEditing(invoice);
        clearErrors();
        setData({
            user_id: String(invoice.user_id),
            amount: String(invoice.amount),
            currency: invoice.currency,
            status: invoice.status,
            due_date: invoice.due_date ?? '',
            items:
                invoice.items.length > 0
                    ? invoice.items
                    : [{ description: '', quantity: 1, price: 0 }],
        });
        setOpen(true);
    };

    const closeDialog = () => {
        setOpen(false);
        setEditing(null);
    };

    const updateItem = (index: number, field: keyof InvoiceItem, value: string) => {
        setData(
            'items',
            data.items.map((item, itemIndex) => {
                if (itemIndex !== index) {
                    return item;
                }

                if (field === 'description') {
                    return { ...item, description: value };
                }

                return { ...item, [field]: Number(value) };
            }),
        );
    };

    const addItem = () => {
        setData('items', [...data.items, { description: '', quantity: 1, price: 0 }]);
    };

    const removeItem = (index: number) => {
        if (data.items.length <= 1) {
            return;
        }

        setData(
            'items',
            data.items.filter((_, itemIndex) => itemIndex !== index),
        );
    };

    const total = data.items.reduce(
        (sum, item) => sum + Number(item.quantity || 0) * Number(item.price || 0),
        0,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => closeDialog(),
        };

        if (editing) {
            patch(`/admin/billing/${editing.id}`, options);
        } else {
            post('/admin/billing', options);
        }
    };

    const remove = (invoice: Invoice) => {
        if (!window.confirm(`Delete quotation ${invoice.invoice_number}? This cannot be undone.`)) {
            return;
        }

        router.delete(`/admin/billing/${invoice.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout
            title="Billing & Quotations"
            description="Create and manage all client billing and quotations."
            actions={
                <Button size="sm" variant="accent" onClick={openCreate}>
                    <PlusCircle className="mr-1.5 h-3.5 w-3.5" /> New Quotation
                </Button>
            }
        >
            <Head title="Admin Billing" />

            <Card className="border-white/10 bg-white/[0.02]">
                <CardHeader>
                    <CardTitle className="font-headline text-lg">All Quotations</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="hidden sm:table-cell">Quotation ID</TableHead>
                                <TableHead>Client</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead className="hidden md:table-cell">Due Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {invoices.map((invoice) => (
                                <TableRow key={invoice.id}>
                                    <TableCell className="hidden font-mono text-xs sm:table-cell">
                                        {invoice.invoice_number}
                                    </TableCell>
                                    <TableCell>
                                        <p className="font-semibold">{invoice.client_name}</p>
                                        {invoice.client_email && (
                                            <p className="text-[10px] text-muted-foreground">
                                                {invoice.client_email}
                                            </p>
                                        )}
                                    </TableCell>
                                    <TableCell className="font-semibold">
                                        {formatCurrency(invoice.amount, invoice.currency)}
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell text-muted-foreground">
                                        {formatDate(invoice.due_date)}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={statusVariant(invoice.status)}>
                                            {invoice.status_label}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex justify-end gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => openEdit(invoice)}
                                                aria-label="Edit quotation"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() => remove(invoice)}
                                                aria-label="Delete quotation"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}

                            {invoices.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                                        No quotations found. Create your first quotation.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={open} onOpenChange={(value) => (value ? setOpen(true) : closeDialog())}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Edit Quotation' : 'New Quotation'}</DialogTitle>
                        <DialogDescription>
                            Build a quotation from line items. The amount is calculated automatically.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submit} className="space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="space-y-2 sm:col-span-2 lg:col-span-1">
                                <Label htmlFor="client">Client</Label>
                                <Select
                                    id="client"
                                    value={data.user_id}
                                    onChange={(event) => setData('user_id', event.target.value)}
                                    required
                                >
                                    <option value="">Select a client</option>
                                    {clients.map((client) => (
                                        <option key={client.id} value={client.id}>
                                            {client.name}
                                            {client.company ? ` — ${client.company}` : ''}
                                        </option>
                                    ))}
                                </Select>
                                {errors.user_id && (
                                    <p className="text-xs text-red-400">{errors.user_id}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="due-date">Due date</Label>
                                <Input
                                    id="due-date"
                                    type="date"
                                    value={data.due_date}
                                    onChange={(event) => setData('due_date', event.target.value)}
                                />
                                {errors.due_date && (
                                    <p className="text-xs text-red-400">{errors.due_date}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="status">Status</Label>
                                <Select
                                    id="status"
                                    value={data.status}
                                    onChange={(event) =>
                                        setData('status', event.target.value as InvoiceForm['status'])
                                    }
                                >
                                    <option value="unpaid">Due</option>
                                    <option value="paid">Paid</option>
                                    <option value="overdue">Overdue</option>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="currency">Currency</Label>
                                <Select
                                    id="currency"
                                    value={data.currency}
                                    onChange={(event) => setData('currency', event.target.value)}
                                >
                                    <option value="INR">INR</option>
                                    <option value="USD">USD</option>
                                    <option value="EUR">EUR</option>
                                    <option value="GBP">GBP</option>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2 border-t border-white/10 pt-4">
                            <Label>Quotation items</Label>
                            <div className="space-y-2">
                                {data.items.map((item, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <Input
                                            placeholder="Item description"
                                            value={item.description}
                                            onChange={(event) =>
                                                updateItem(index, 'description', event.target.value)
                                            }
                                            className="flex-grow"
                                            required
                                        />
                                        <Input
                                            type="number"
                                            min={0}
                                            placeholder="Qty"
                                            value={item.quantity}
                                            onChange={(event) => updateItem(index, 'quantity', event.target.value)}
                                            className="w-20"
                                            required
                                        />
                                        <Input
                                            type="number"
                                            min={0}
                                            step="0.01"
                                            placeholder="Price"
                                            value={item.price}
                                            onChange={(event) => updateItem(index, 'price', event.target.value)}
                                            className="w-28"
                                            required
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => removeItem(index)}
                                            disabled={data.items.length <= 1}
                                            aria-label="Remove item"
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                            <Button type="button" variant="outline" size="sm" onClick={addItem}>
                                <PlusCircle className="mr-2 h-4 w-4" /> Add item
                            </Button>
                        </div>

                        <div className="flex justify-between border-t border-white/10 pt-4 text-sm">
                            <span className="font-semibold text-muted-foreground">Total amount</span>
                            <span className="font-headline text-lg font-bold">
                                {formatCurrency(total, data.currency)}
                            </span>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={closeDialog}>
                                Cancel
                            </Button>
                            <Button type="submit" variant="accent" disabled={processing}>
                                {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {editing ? 'Save Changes' : 'Create Quotation'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
