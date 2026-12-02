import { Head, Link, router } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    BadgeCheck,
    Check,
    CheckCircle2,
    Download,
    ExternalLink,
    FileText,
    GitBranch,
    Layers,
    Loader2,
    Mail,
    ShieldCheck,
    Sparkles,
    Wallet,
    Zap,
} from 'lucide-react';
import { useState } from 'react';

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
import { cn, formatCurrency } from '@/lib/utils';

import { categoryIcon, type CustomBuildOptions, type StoreProduct } from './store-meta';

interface Props {
    product: StoreProduct;
    related: StoreProduct[];
    customBuild: CustomBuildOptions;
}

export default function StoreShow({ product, related }: Props) {
    const meta = categoryIcon(product.category);
    const Icon = meta.icon;
    const [checkoutOpen, setCheckoutOpen] = useState(false);
    const [checkingOut, setCheckingOut] = useState(false);

    const confirmCheckout = () => {
        router.post(
            route('client.store.checkout', product.slug),
            {},
            {
                onStart: () => setCheckingOut(true),
                onFinish: () => setCheckingOut(false),
                onSuccess: () => setCheckoutOpen(false),
            },
        );
    };

    return (
        <ClientLayout
            title={product.title}
            description={product.short_description}
            actions={
                <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
                    <Link href={route('client.store')}>
                        <ArrowLeft className="h-4 w-4" /> Back to store
                    </Link>
                </Button>
            }
        >
            <Head title={product.title} />

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-6"
            >
                <Link
                    href={route('client.store')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground transition-colors hover:text-primary sm:hidden"
                >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to store
                </Link>

                <div className="grid gap-6 lg:grid-cols-[1.55fr_0.9fr] lg:items-start">
                    {/* Product detail */}
                    <Card className="overflow-hidden border-white/10 bg-white/[0.02]">
                        <div className="relative overflow-hidden border-b border-white/5 bg-gradient-to-br from-primary/[0.10] via-transparent to-accent/[0.06] p-5 sm:p-7">
                            <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
                            <div className="relative flex flex-wrap items-start justify-between gap-4">
                                <div className="flex items-start gap-4">
                                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-black/40">
                                        <Icon className={cn('h-7 w-7', meta.tint)} />
                                    </span>
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge variant="secondary">{product.category_label}</Badge>
                                            {product.is_featured ? <Badge variant="accent">Featured</Badge> : null}
                                            {product.owned ? (
                                                <Badge variant="success">
                                                    <BadgeCheck className="h-3 w-3" /> Owned
                                                </Badge>
                                            ) : null}
                                        </div>
                                        <h1 className="mt-3 font-headline text-2xl font-bold tracking-tight sm:text-3xl">
                                            {product.title}
                                        </h1>
                                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                                            {product.short_description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <CardContent className="space-y-8 p-5 sm:p-7">
                            <section>
                                <h2 className="font-headline text-lg font-bold">What you get</h2>
                                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                                    {product.full_description}
                                </p>
                            </section>

                            {product.features.length > 0 ? (
                                <section>
                                    <h2 className="flex items-center gap-2 font-headline text-lg font-bold">
                                        <Layers className="h-4 w-4 text-primary" /> Included capabilities
                                    </h2>
                                    <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                                        {product.features.map((feature) => (
                                            <li
                                                key={feature}
                                                className="flex items-start gap-2 rounded-xl border border-white/5 bg-black/20 px-3 py-2.5 text-sm text-muted-foreground"
                                            >
                                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            ) : null}

                            {product.compatibility.length > 0 ? (
                                <section>
                                    <h2 className="flex items-center gap-2 font-headline text-lg font-bold">
                                        <Zap className="h-4 w-4 text-accent" /> Stack compatibility
                                    </h2>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {product.compatibility.map((item) => (
                                            <span
                                                key={item}
                                                className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-muted-foreground"
                                            >
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                </section>
                            ) : null}

                            {product.demo_url || product.github_repo_url ? (
                                <section className="flex flex-wrap gap-2">
                                    {product.demo_url ? (
                                        <Button asChild variant="outline" size="sm">
                                            <a href={product.demo_url} target="_blank" rel="noreferrer">
                                                Live demo <ExternalLink className="h-3.5 w-3.5" />
                                            </a>
                                        </Button>
                                    ) : null}
                                    {product.github_repo_url ? (
                                        <Button asChild variant="outline" size="sm">
                                            <a href={product.github_repo_url} target="_blank" rel="noreferrer">
                                                <GitBranch className="h-3.5 w-3.5" /> Repository
                                            </a>
                                        </Button>
                                    ) : null}
                                </section>
                            ) : null}
                        </CardContent>
                    </Card>

                    {/* Purchase panel */}
                    <div className="space-y-4 lg:sticky lg:top-6">
                        <Card className="border-primary/20 bg-gradient-to-br from-primary/[0.08] via-transparent to-accent/[0.05]">
                            <CardContent className="p-5 sm:p-6">
                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                    One-time license
                                </p>
                                <div className="mt-1 flex items-end gap-2">
                                    <p className="font-headline text-3xl font-bold tracking-tight">
                                        {formatCurrency(product.price_inr, 'INR')}
                                    </p>
                                    <p className="pb-1 font-mono text-xs text-muted-foreground">
                                        ~ ${product.price_usd.toFixed(0)} USD
                                    </p>
                                </div>
                                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                    Commercial license for one company. Source code, docs and
                                    updates included.
                                </p>

                                <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
                                    {[
                                        'Full source code & documentation',
                                        'Commercial license for one company',
                                        'License key in your Digital Library',
                                        'Invoice generated at checkout',
                                    ].map((item) => (
                                        <li key={item} className="flex items-center gap-2">
                                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" /> {item}
                                        </li>
                                    ))}
                                </ul>

                                <div className="mt-5 space-y-2">
                                    {product.owned ? (
                                        <>
                                            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-300">
                                                <CheckCircle2 className="h-4 w-4 shrink-0" />
                                                You own this product. It is live in your library.
                                            </div>
                                            <Button asChild variant="default" className="w-full">
                                                <Link href={route('client.library')}>
                                                    <Download className="h-4 w-4" /> Open in Digital Library
                                                </Link>
                                            </Button>
                                            {product.download_url ? (
                                                <Button asChild variant="outline" className="w-full">
                                                    <a href={product.download_url} target="_blank" rel="noreferrer">
                                                        <Download className="h-4 w-4" /> Download package
                                                    </a>
                                                </Button>
                                            ) : null}
                                        </>
                                    ) : (
                                        <Button
                                            variant="accent"
                                            className="w-full"
                                            onClick={() => setCheckoutOpen(true)}
                                        >
                                            Buy now <ArrowRight className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>

                                <div className="mt-4 flex items-center justify-center gap-4 border-t border-white/5 pt-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                    <span className="inline-flex items-center gap-1.5">
                                        <ShieldCheck className="h-3 w-3 text-primary" /> Secure
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <Wallet className="h-3 w-3 text-primary" /> Invoice billing
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <FileText className="h-3 w-3 text-primary" /> 7-day terms
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-white/10">
                            <CardContent className="p-5">
                                <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-accent">
                                    <Sparkles className="h-3.5 w-3.5" /> Need it tailored?
                                </p>
                                <p className="mt-2 text-sm font-bold">Commission a custom build</p>
                                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                    Want this wired to your data, brand or internal tools? Send a
                                    brief and get a fixed-scope proposal.
                                </p>
                                <Button asChild variant="outline" size="sm" className="mt-3 w-full">
                                    <Link href={`${route('client.store')}#custom-build`}>
                                        <Mail className="h-3.5 w-3.5" /> Send a brief
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Related */}
                {related.length > 0 ? (
                    <section className="space-y-3">
                        <h2 className="font-headline text-xl font-bold">More in {product.category_label}</h2>
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {related.map((item) => {
                                const itemMeta = categoryIcon(item.category);
                                const ItemIcon = itemMeta.icon;

                                return (
                                    <Link key={item.slug} href={item.url} className="group">
                                        <Card className="flex h-full items-start gap-4 border-white/10 bg-white/[0.02] p-4 transition-all hover:border-primary/40 hover:bg-white/[0.04]">
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-black/40">
                                                <ItemIcon className={cn('h-5 w-5', itemMeta.tint)} />
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <p className="font-mono text-[9px] uppercase tracking-widest text-primary">
                                                    {item.category_label}
                                                </p>
                                                <p className="mt-1 truncate font-bold transition-colors group-hover:text-primary">
                                                    {item.title}
                                                </p>
                                                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                                                    {item.short_description}
                                                </p>
                                                <p className="mt-2 text-sm font-bold">
                                                    {formatCurrency(item.price_inr, 'INR')}
                                                </p>
                                            </div>
                                            <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                                        </Card>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                ) : null}
            </motion.div>

            <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Confirm your order</DialogTitle>
                        <DialogDescription>
                            Your license unlocks immediately. An invoice is generated for your
                            company with 7-day payment terms.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                            <p className="font-mono text-[10px] uppercase tracking-widest text-primary">
                                {product.category_label}
                            </p>
                            <p className="mt-1 font-headline text-lg font-bold">{product.title}</p>
                            <div className="mt-3 flex items-end justify-between border-t border-white/5 pt-3">
                                <span className="text-xs text-muted-foreground">One-time license</span>
                                <div className="text-right">
                                    <p className="font-headline text-xl font-bold">
                                        {formatCurrency(product.price_inr, 'INR')}
                                    </p>
                                    <p className="font-mono text-[10px] text-muted-foreground">
                                        ~ ${product.price_usd.toFixed(0)} USD
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                className="flex-1"
                                onClick={() => setCheckoutOpen(false)}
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
                </DialogContent>
            </Dialog>
        </ClientLayout>
    );
}
