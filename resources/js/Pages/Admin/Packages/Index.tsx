import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle, Edit, Loader2, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

import AdminLayout from '@/Layouts/AdminLayout';
import { Button } from '@/Components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/Components/ui/card';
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
import { Textarea } from '@/Components/ui/textarea';
import { cn } from '@/lib/utils';

interface Package {
    id: number;
    category: string;
    title: string;
    price: string;
    price_usd: string;
    description: string;
    timeline: string;
    outcome: string;
    features: string[];
    cta: string;
    popular: boolean;
    sort_order: number;
}

interface PackageForm {
    category: string;
    title: string;
    price: string;
    price_usd: string;
    description: string;
    cta: string;
    sort_order: number;
    popular: boolean;
    features: string[];
}

const emptyForm: PackageForm = {
    category: 'Agentic Websites',
    title: '',
    price: '',
    price_usd: '',
    description: '',
    cta: 'Get Started',
    sort_order: 100,
    popular: false,
    features: [''],
};

export default function AdminPackagesIndex({ packages }: { packages: Package[] }) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Package | null>(null);

    const { data, setData, post, patch, processing, errors, reset, clearErrors } = useForm<PackageForm>({
        ...emptyForm,
    });

    const groups = useMemo(() => {
        const grouped = new Map<string, Package[]>();

        packages.forEach((item) => {
            grouped.set(item.category, [...(grouped.get(item.category) ?? []), item]);
        });

        return Array.from(grouped.entries());
    }, [packages]);

    const openCreate = () => {
        setEditing(null);
        reset();
        clearErrors();
        setData({ ...emptyForm, features: [''] });
        setOpen(true);
    };

    const openEdit = (item: Package) => {
        setEditing(item);
        clearErrors();
        setData({
            category: item.category,
            title: item.title,
            price: item.price,
            price_usd: item.price_usd,
            description: item.description,
            cta: item.cta,
            sort_order: item.sort_order,
            popular: item.popular,
            features: item.features.length > 0 ? item.features : [''],
        });
        setOpen(true);
    };

    const closeDialog = () => {
        setOpen(false);
        setEditing(null);
    };

    const updateFeature = (index: number, value: string) => {
        setData(
            'features',
            data.features.map((feature, featureIndex) => (featureIndex === index ? value : feature)),
        );
    };

    const addFeature = () => {
        setData('features', [...data.features, '']);
    };

    const removeFeature = (index: number) => {
        setData(
            'features',
            data.features.filter((_, featureIndex) => featureIndex !== index),
        );
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => closeDialog(),
        };

        if (editing) {
            patch(`/admin/settings/packages/${editing.id}`, options);
        } else {
            post('/admin/settings/packages', options);
        }
    };

    const remove = (item: Package) => {
        if (!window.confirm(`Delete package "${item.title}"? This cannot be undone.`)) {
            return;
        }

        router.delete(`/admin/settings/packages/${item.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout
            title="Manage Packages"
            description="Create, edit and organise the pricing packages shown on the website."
            actions={
                <Button size="sm" variant="accent" onClick={openCreate}>
                    <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Package
                </Button>
            }
        >
            <Head title="Admin Packages" />

            <div className="space-y-10">
                {groups.map(([category, plans]) => (
                    <div key={category}>
                        <h2 className="mb-5 font-headline text-2xl font-bold">{category}</h2>
                        <div className="grid items-start gap-6 lg:grid-cols-3">
                            {plans.map((plan) => (
                                <Card
                                    key={plan.id}
                                    className={cn(
                                        'relative flex h-full flex-col',
                                        plan.popular
                                            ? 'border-primary bg-primary/5 ring-2 ring-primary/40'
                                            : 'border-white/10 bg-white/[0.02]',
                                    )}
                                >
                                    <div className="absolute right-2 top-2 flex gap-1 rounded-lg bg-background/80 p-1 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 hover:opacity-100">
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            className="h-8 w-8"
                                            onClick={() => openEdit(plan)}
                                            aria-label="Edit package"
                                        >
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="icon"
                                            className="h-8 w-8"
                                            onClick={() => remove(plan)}
                                            aria-label="Delete package"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>

                                    {plan.popular && (
                                        <div className="rounded-t-xl bg-primary px-4 py-1 text-center text-sm font-semibold text-primary-foreground">
                                            Most Popular
                                        </div>
                                    )}

                                    <CardHeader className="text-center">
                                        <CardTitle className="font-headline text-2xl">{plan.title}</CardTitle>
                                        <CardDescription>{plan.description}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex-grow space-y-5">
                                        <div className="text-center">
                                            <span className="text-3xl font-bold">{plan.price}</span>
                                            <div className="mt-1 text-sm text-muted-foreground">
                                                {plan.price_usd}
                                            </div>
                                        </div>
                                        <ul className="space-y-2.5 text-sm text-muted-foreground">
                                            {plan.features.map((feature, index) => (
                                                <li key={index} className="flex items-start">
                                                    <CheckCircle className="mr-3 mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                                                    <span>{feature}</span>
                                                </li>
                                            ))}
                                        </ul>
                                        <p className="border-t border-white/10 pt-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                            CTA: {plan.cta} · Order: {plan.sort_order}
                                        </p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                ))}

                {groups.length === 0 && (
                    <div className="rounded-xl border border-dashed border-white/15 py-16 text-center">
                        <p className="text-muted-foreground">
                            No packages found. Click “Add Package” to create one.
                        </p>
                    </div>
                )}
            </div>

            <Dialog open={open} onOpenChange={(value) => (value ? setOpen(true) : closeDialog())}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Edit Package' : 'Create Package'}</DialogTitle>
                        <DialogDescription>
                            Packages appear on the homepage pricing section, grouped by category.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="category">Category</Label>
                                <Input
                                    id="category"
                                    value={data.category}
                                    onChange={(event) => setData('category', event.target.value)}
                                    placeholder="e.g. Agentic Websites"
                                    required
                                />
                                {errors.category && (
                                    <p className="text-xs text-red-400">{errors.category}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="title">Title</Label>
                                <Input
                                    id="title"
                                    value={data.title}
                                    onChange={(event) => setData('title', event.target.value)}
                                    placeholder="e.g. Starter AI OS"
                                    required
                                />
                                {errors.title && <p className="text-xs text-red-400">{errors.title}</p>}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="price">Price (INR)</Label>
                                <Input
                                    id="price"
                                    value={data.price}
                                    onChange={(event) => setData('price', event.target.value)}
                                    placeholder="e.g. Starting From ₹9,999"
                                    required
                                />
                                {errors.price && <p className="text-xs text-red-400">{errors.price}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="price-usd">Price (USD)</Label>
                                <Input
                                    id="price-usd"
                                    value={data.price_usd}
                                    onChange={(event) => setData('price_usd', event.target.value)}
                                    placeholder="e.g. $299"
                                    required
                                />
                                {errors.price_usd && (
                                    <p className="text-xs text-red-400">{errors.price_usd}</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                value={data.description}
                                onChange={(event) => setData('description', event.target.value)}
                                rows={3}
                                required
                            />
                            {errors.description && (
                                <p className="text-xs text-red-400">{errors.description}</p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="cta">Call to action</Label>
                                <Input
                                    id="cta"
                                    value={data.cta}
                                    onChange={(event) => setData('cta', event.target.value)}
                                    placeholder="e.g. Get Started"
                                    required
                                />
                                {errors.cta && <p className="text-xs text-red-400">{errors.cta}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="sort-order">Sort order</Label>
                                <Input
                                    id="sort-order"
                                    type="number"
                                    min={0}
                                    value={data.sort_order}
                                    onChange={(event) => setData('sort_order', Number(event.target.value))}
                                />
                                {errors.sort_order && (
                                    <p className="text-xs text-red-400">{errors.sort_order}</p>
                                )}
                            </div>
                        </div>

                        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                            <input
                                type="checkbox"
                                checked={data.popular}
                                onChange={(event) => setData('popular', event.target.checked)}
                                className="h-4 w-4 rounded border-white/25 bg-black/40 accent-primary"
                            />
                            Mark as &quot;Most Popular&quot;
                        </label>

                        <div className="space-y-2 border-t border-white/10 pt-4">
                            <div className="flex items-center justify-between">
                                <Label>Features list</Label>
                                <Button type="button" variant="outline" size="sm" onClick={addFeature}>
                                    <Plus className="mr-1 h-3 w-3" /> Add Feature
                                </Button>
                            </div>
                            {data.features.map((feature, index) => (
                                <div key={index} className="flex gap-2">
                                    <Input
                                        value={feature}
                                        onChange={(event) => updateFeature(index, event.target.value)}
                                        placeholder={`Feature ${index + 1}`}
                                    />
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="icon"
                                        onClick={() => removeFeature(index)}
                                        aria-label="Remove feature"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={closeDialog}>
                                Cancel
                            </Button>
                            <Button type="submit" variant="accent" disabled={processing}>
                                {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {editing ? 'Save Package' : 'Create Package'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
