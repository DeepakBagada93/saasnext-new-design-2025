import { Head, Link, router, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    ArrowUpRight,
    BadgeCheck,
    Building2,
    Check,
    CheckCircle2,
    Download,
    Loader2,
    Mail,
    Search,
    ShieldCheck,
    Sparkles,
    Store,
    Wallet,
    Zap,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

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
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { cn, formatCurrency } from '@/lib/utils';

import {
    categoryIcon,
    type CategoryOption,
    type CustomBuildOptions,
    type StoreProduct,
} from './store-meta';

interface Props {
    products: StoreProduct[];
    categories: CategoryOption[];
    stats: {
        products: number;
        owned: number;
        categories: number;
        instant_delivery: boolean;
    };
    customBuild: CustomBuildOptions;
}

export default function StoreIndex({ products, categories, stats, customBuild }: Props) {
    const [activeCategory, setActiveCategory] = useState('all');
    const [query, setQuery] = useState('');
    const [checkoutProduct, setCheckoutProduct] = useState<StoreProduct | null>(null);
    const [checkingOut, setCheckingOut] = useState(false);

    const customForm = useForm({
        email: customBuild.defaults.email,
        company: customBuild.defaults.company ?? '',
        project_type: 'agentic_website',
        budget_range: customBuild.budgets[1] ?? customBuild.budgets[0],
        timeline: 'standard',
        description: '',
    });

    const filtered = useMemo(() => {
        const term = query.trim().toLowerCase();

        return products.filter((product) => {
            const matchesCategory =
                activeCategory === 'all' || product.category === activeCategory;

            if (!matchesCategory) {
                return false;
            }

            if (term === '') {
                return true;
            }

            return [product.title, product.short_description, product.category_label, ...product.features]
                .join(' ')
                .toLowerCase()
                .includes(term);
        });
    }, [activeCategory, products, query]);

    const submitCustomBuild = (event: FormEvent) => {
        event.preventDefault();

        customForm.post(route('client.store.custom'), {
            preserveScroll: true,
            onSuccess: () => customForm.reset('description'),
        });
    };

    const confirmCheckout = () => {
        if (!checkoutProduct) {
            return;
        }

        router.post(
            route('client.store.checkout', checkoutProduct.slug),
            {},
            {
                onStart: () => setCheckingOut(true),
                onFinish: () => setCheckingOut(false),
                onSuccess: () => setCheckoutProduct(null),
            },
        );
    };

    return (
        <ClientLayout
            title="AI Store"
            description="Buy production-ready agentic websites, plugins, AI agents, automations and skill packs — or commission a custom build."
        >
            <Head title="AI Store" />

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-6"
            >
                {/* Hero */}
                <section className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/[0.10] via-transparent to-accent/[0.06] p-5 sm:p-8">
                    <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />

                    <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl">
                            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-primary">
                                <Store className="h-3 w-3" /> SaaSNext AI Store
                            </span>
                            <h1 className="mt-4 font-headline text-3xl font-bold tracking-tight sm:text-4xl">
                                Deploy production AI.
                                <span className="text-primary"> Own the source.</span>
                            </h1>
                            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                                Prebuilt agentic websites, plugins, autonomous agents, automation
                                suites and skill packs — licensed to you, invoiced to your company,
                                delivered instantly to your library.
                            </p>

                            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                                <span className="inline-flex items-center gap-1.5">
                                    <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Commercial license
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Download className="h-3.5 w-3.5 text-primary" /> Instant delivery
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Wallet className="h-3.5 w-3.5 text-primary" /> Invoice billing
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-black/25 p-4 backdrop-blur-sm sm:gap-6 sm:px-6">
                            {[
                                { label: 'Products', value: stats.products },
                                { label: 'In library', value: stats.owned },
                                { label: 'Categories', value: stats.categories },
                            ].map((item) => (
                                <div key={item.label} className="text-center">
                                    <p className="font-headline text-2xl font-bold text-white">{item.value}</p>
                                    <p className="mt-0.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                        {item.label}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Filters */}
                <section className="space-y-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="relative w-full lg:max-w-sm">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder="Search agents, plugins, automations…"
                                className="pl-9"
                                aria-label="Search products"
                            />
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Showing <span className="font-bold text-foreground">{filtered.length}</span> of{' '}
                            {products.length} products
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setActiveCategory('all')}
                            className={cn(
                                'rounded-xl border px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all',
                                activeCategory === 'all'
                                    ? 'border-primary bg-primary text-primary-foreground shadow-[0_0_20px_rgba(41,171,226,0.25)]'
                                    : 'border-white/10 bg-white/[0.03] text-muted-foreground hover:bg-white/[0.07] hover:text-foreground',
                            )}
                        >
                            All ({products.length})
                        </button>
                        {categories.map((category) => (
                            <button
                                key={category.value}
                                type="button"
                                onClick={() => setActiveCategory(category.value)}
                                className={cn(
                                    'rounded-xl border px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all',
                                    activeCategory === category.value
                                        ? 'border-primary bg-primary text-primary-foreground shadow-[0_0_20px_rgba(41,171,226,0.25)]'
                                        : 'border-white/10 bg-white/[0.03] text-muted-foreground hover:bg-white/[0.07] hover:text-foreground',
                                )}
                            >
                                {category.label} ({category.count})
                            </button>
                        ))}
                    </div>
                </section>

                {/* Products */}
                {filtered.length === 0 ? (
                    <Card className="border-white/10">
                        <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                            <Store className="h-10 w-10 text-muted-foreground" />
                            <p className="text-lg font-bold">No products match that search.</p>
                            <p className="max-w-md text-sm text-muted-foreground">
                                Try a different category, or commission a custom build below.
                            </p>
                            <div className="mt-2 flex gap-2">
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setQuery('');
                                        setActiveCategory('all');
                                    }}
                                >
                                    Clear filters
                                </Button>
                                <Button asChild variant="accent">
                                    <a href="#custom-build">
                                        Build custom <ArrowRight className="h-4 w-4" />
                                    </a>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {filtered.map((product, index) => {
                            const meta = categoryIcon(product.category);
                            const Icon = meta.icon;

                            return (
                                <motion.div
                                    key={product.slug}
                                    initial={{ opacity: 0, y: 16 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.2) }}
                                    className="h-full"
                                >
                                    <Card className="group flex h-full flex-col overflow-hidden border-white/10 bg-white/[0.02] transition-all hover:border-primary/40 hover:bg-white/[0.04]">
                                        <div className="relative flex h-28 items-center justify-between border-b border-white/5 bg-gradient-to-br from-primary/[0.08] via-transparent to-accent/[0.05] px-5">
                                            <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-primary/10 blur-2xl" />
                                            <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-black/40">
                                                <Icon className={cn('h-6 w-6', meta.tint)} />
                                            </span>
                                            <div className="relative flex flex-col items-end gap-1.5">
                                                {product.is_featured && !product.owned ? (
                                                    <Badge variant="accent">Featured</Badge>
                                                ) : null}
                                                {product.owned ? (
                                                    <Badge variant="success">
                                                        <BadgeCheck className="h-3 w-3" /> Owned
                                                    </Badge>
                                                ) : null}
                                            </div>
                                        </div>

                                        <CardContent className="flex flex-1 flex-col p-5">
                                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                                                {product.category_label}
                                            </p>
                                            <Link
                                                href={product.url}
                                                className="mt-1.5 font-headline text-lg font-bold leading-snug transition-colors hover:text-primary"
                                            >
                                                {product.title}
                                            </Link>
                                            <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                                                {product.short_description}
                                            </p>

                                            {product.features.length > 0 ? (
                                                <ul className="mt-3 space-y-1.5">
                                                    {product.features.slice(0, 2).map((feature) => (
                                                        <li
                                                            key={feature}
                                                            className="flex items-start gap-1.5 text-xs text-muted-foreground"
                                                        >
                                                            <Check className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
                                                            <span className="line-clamp-1">{feature}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : null}

                                            <div className="mt-4 flex items-end justify-between border-t border-white/5 pt-4">
                                                <div>
                                                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                                                        One-time
                                                    </p>
                                                    <p className="font-headline text-lg font-bold">
                                                        {formatCurrency(product.price_inr, 'INR')}
                                                    </p>
                                                    <p className="font-mono text-[10px] text-muted-foreground">
                                                        ~ ${product.price_usd.toFixed(0)} USD
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Button asChild size="sm" variant="ghost">
                                                        <Link href={product.url} aria-label={`View ${product.title}`}>
                                                            Details <ArrowUpRight className="h-3.5 w-3.5" />
                                                        </Link>
                                                    </Button>
                                                    {product.owned ? (
                                                        <Button asChild size="sm" variant="outline">
                                                            <Link href={route('client.library')}>
                                                                Library <Download className="h-3.5 w-3.5" />
                                                            </Link>
                                                        </Button>
                                                    ) : (
                                                        <Button
                                                            size="sm"
                                                            variant="accent"
                                                            onClick={() => setCheckoutProduct(product)}
                                                        >
                                                            Buy now
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            );
                        })}
                    </div>
                )}

                {/* Custom build */}
                <section
                    id="custom-build"
                    className="scroll-mt-24 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-accent/[0.07] via-transparent to-primary/[0.05]"
                >
                    <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
                        <div className="flex flex-col justify-center">
                            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
                                <Sparkles className="h-3 w-3" /> Custom build desk
                            </span>
                            <h2 className="mt-4 font-headline text-2xl font-bold tracking-tight sm:text-3xl">
                                Need something that does not exist yet?
                            </h2>
                            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                                Send us the outcome you need. We reply with an architecture, a fixed
                                scope and a timeline — usually within one business day.
                            </p>

                            <ul className="mt-6 space-y-3">
                                {[
                                    'Private agents wired to your own data and tools',
                                    'Agentic websites, portals and internal AI ops',
                                    'Plugins, automations and MCP integrations',
                                ].map((item) => (
                                    <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                                        {item}
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
                                <Mail className="h-3.5 w-3.5 text-primary" />
                                Proposal is emailed to the address you enter.
                            </div>
                        </div>

                        <Card className="border-white/10 bg-black/25">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base">Send a build brief</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={submitCustomBuild} className="space-y-4">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="custom-email">Work email</Label>
                                            <div className="relative">
                                                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                <Input
                                                    id="custom-email"
                                                    type="email"
                                                    value={customForm.data.email}
                                                    onChange={(event) => customForm.setData('email', event.target.value)}
                                                    placeholder="you@company.com"
                                                    className="pl-9"
                                                    required
                                                />
                                            </div>
                                            {customForm.errors.email ? (
                                                <p className="text-xs text-destructive">{customForm.errors.email}</p>
                                            ) : null}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="custom-company">Company (optional)</Label>
                                            <div className="relative">
                                                <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                <Input
                                                    id="custom-company"
                                                    value={customForm.data.company}
                                                    onChange={(event) => customForm.setData('company', event.target.value)}
                                                    placeholder="Company name"
                                                    className="pl-9"
                                                />
                                            </div>
                                            {customForm.errors.company ? (
                                                <p className="text-xs text-destructive">{customForm.errors.company}</p>
                                            ) : null}
                                        </div>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="custom-type">What do you need?</Label>
                                            <Select
                                                id="custom-type"
                                                value={customForm.data.project_type}
                                                onChange={(event) => customForm.setData('project_type', event.target.value)}
                                            >
                                                {customBuild.projectTypes.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </Select>
                                            {customForm.errors.project_type ? (
                                                <p className="text-xs text-destructive">{customForm.errors.project_type}</p>
                                            ) : null}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="custom-budget">Budget range</Label>
                                            <Select
                                                id="custom-budget"
                                                value={customForm.data.budget_range}
                                                onChange={(event) => customForm.setData('budget_range', event.target.value)}
                                            >
                                                {customBuild.budgets.map((budget) => (
                                                    <option key={budget} value={budget}>
                                                        {budget}
                                                    </option>
                                                ))}
                                            </Select>
                                            {customForm.errors.budget_range ? (
                                                <p className="text-xs text-destructive">{customForm.errors.budget_range}</p>
                                            ) : null}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="custom-timeline">Timeline</Label>
                                        <Select
                                            id="custom-timeline"
                                            value={customForm.data.timeline}
                                            onChange={(event) => customForm.setData('timeline', event.target.value)}
                                        >
                                            {customBuild.timelines.map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </Select>
                                        {customForm.errors.timeline ? (
                                            <p className="text-xs text-destructive">{customForm.errors.timeline}</p>
                                        ) : null}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="custom-description">What should it do?</Label>
                                        <Textarea
                                            id="custom-description"
                                            value={customForm.data.description}
                                            onChange={(event) => customForm.setData('description', event.target.value)}
                                            placeholder="Describe the workflow, the tools it must talk to, and the outcome you want."
                                            rows={4}
                                            required
                                        />
                                        {customForm.errors.description ? (
                                            <p className="text-xs text-destructive">{customForm.errors.description}</p>
                                        ) : null}
                                    </div>

                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                            <Zap className="h-3.5 w-3.5 text-accent" />
                                            No commitment. Scoped proposal first.
                                        </p>
                                        <Button type="submit" variant="accent" disabled={customForm.processing}>
                                            {customForm.processing ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                                                </>
                                            ) : (
                                                <>
                                                    Send brief <ArrowRight className="h-4 w-4" />
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </section>
            </motion.div>

            {/* Checkout confirmation */}
            <Dialog open={checkoutProduct !== null} onOpenChange={(open) => !open && setCheckoutProduct(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Confirm your order</DialogTitle>
                        <DialogDescription>
                            Your license unlocks immediately. An invoice is generated for your
                            company with 7-day payment terms.
                        </DialogDescription>
                    </DialogHeader>

                    {checkoutProduct ? (
                        <div className="space-y-4">
                            <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                                <p className="font-mono text-[10px] uppercase tracking-widest text-primary">
                                    {checkoutProduct.category_label}
                                </p>
                                <p className="mt-1 font-headline text-lg font-bold">
                                    {checkoutProduct.title}
                                </p>
                                <div className="mt-3 flex items-end justify-between border-t border-white/5 pt-3">
                                    <span className="text-xs text-muted-foreground">One-time license</span>
                                    <div className="text-right">
                                        <p className="font-headline text-xl font-bold">
                                            {formatCurrency(checkoutProduct.price_inr, 'INR')}
                                        </p>
                                        <p className="font-mono text-[10px] text-muted-foreground">
                                            ~ ${checkoutProduct.price_usd.toFixed(0)} USD
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <ul className="space-y-2 text-xs text-muted-foreground">
                                <li className="flex items-center gap-2">
                                    <Check className="h-3.5 w-3.5 text-emerald-400" /> Full source code & docs
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check className="h-3.5 w-3.5 text-emerald-400" /> License key added to your Digital Library
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check className="h-3.5 w-3.5 text-emerald-400" /> Invoice emailed and available in Billing
                                </li>
                            </ul>

                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    className="flex-1"
                                    onClick={() => setCheckoutProduct(null)}
                                    disabled={checkingOut}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    variant="accent"
                                    className="flex-1"
                                    onClick={confirmCheckout}
                                    disabled={checkingOut}
                                >
                                    {checkingOut ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" /> Placing order…
                                        </>
                                    ) : (
                                        <>
                                            Place order <ArrowRight className="h-4 w-4" />
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    ) : null}
                </DialogContent>
            </Dialog>
        </ClientLayout>
    );
}
