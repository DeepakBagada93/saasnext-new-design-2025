import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    AlertTriangle,
    BookOpen,
    CalendarDays,
    Check,
    Copy,
    Download,
    ExternalLink,
    GitBranch,
    KeyRound,
    Layers,
    Package,
    PlusCircle,
    Sparkles,
} from 'lucide-react';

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
import { cn } from '@/lib/utils';

interface Product {
    id: number;
    slug: string;
    title: string;
    category: string;
    category_label: string;
    short_description: string;
    full_description: string;
    features: string[];
    compatibility: string[];
    download_file_path: string | null;
    github_repo_url: string | null;
    demo_url: string | null;
}

interface LibraryItem {
    id: number;
    license_key: string;
    download_count: number;
    acquired_at: string;
    order_number: string | null;
    product: Product | null;
}

interface Props {
    items: LibraryItem[];
    categories: string[];
    summary: {
        total: number;
        downloads: number;
    };
}

interface LicenseRowProps {
    licenseKey: string;
    copyKey: string;
    copiedKey: string | null;
    onCopy: (value: string, key: string) => void;
    className?: string;
}

function LicenseRow({ licenseKey, copyKey, copiedKey, onCopy, className }: LicenseRowProps) {
    const copied = copiedKey === copyKey;

    return (
        <div className={cn('flex items-center gap-2 rounded-lg border border-white/10 bg-black/40 p-1.5 pl-3', className)}>
            <KeyRound className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-muted-foreground">{licenseKey}</code>
            <Button
                type="button"
                size="sm"
                variant="ghost"
                aria-label="Copy license key"
                onClick={() => onCopy(licenseKey, copyKey)}
            >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            </Button>
        </div>
    );
}

export default function Library({ items, categories, summary }: Props) {
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const [quickstartItem, setQuickstartItem] = useState<LibraryItem | null>(null);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    const copiedTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (copiedTimerRef.current !== null) {
                window.clearTimeout(copiedTimerRef.current);
            }
        };
    }, []);

    const copy = (value: string, key: string) => {
        navigator.clipboard
            .writeText(value)
            .then(() => {
                setCopiedKey(key);
                if (copiedTimerRef.current !== null) {
                    window.clearTimeout(copiedTimerRef.current);
                }
                copiedTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1600);
            })
            .catch(() => setCopiedKey(null));
    };

    const filteredItems = useMemo(() => {
        if (activeCategory === 'all') {
            return items;
        }

        return items.filter((item) => item.product?.category_label === activeCategory);
    }, [activeCategory, items]);

    const activeKeys = items.filter((item) => Boolean(item.license_key)).length;

    const kpis = [
        {
            label: 'Assets owned',
            value: summary.total.toLocaleString('en-IN'),
            hint: 'Lifetime purchases in your library',
            icon: Package,
        },
        {
            label: 'Total downloads',
            value: summary.downloads.toLocaleString('en-IN'),
            hint: 'Files pulled across all assets',
            icon: Download,
        },
        {
            label: 'License keys active',
            value: activeKeys.toLocaleString('en-IN'),
            hint: 'Ready for production use',
            icon: KeyRound,
        },
    ];

    return (
        <ClientLayout
            title="Digital Library"
            description="Every agent, MCP and skill pack you own — licenses, downloads and quickstart docs in one place."
            actions={
                <Button asChild size="sm" variant="accent" className="hidden sm:inline-flex">
                    <Link href="/store">
                        <Package className="h-4 w-4" /> Explore store
                    </Link>
                </Button>
            }
        >
            <Head title="Digital Library" />

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-6"
            >
                {/* Summary strip */}
                <section className="grid gap-3 sm:grid-cols-3">
                    {kpis.map((kpi) => (
                        <Card key={kpi.label} className="p-5">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="truncate text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                        {kpi.label}
                                    </p>
                                    <p className="mt-2 font-headline text-2xl font-bold tracking-tight">{kpi.value}</p>
                                    <p className="mt-1 truncate text-[11px] text-muted-foreground">{kpi.hint}</p>
                                </div>
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                                    <kpi.icon className="h-4 w-4" />
                                </span>
                            </div>
                        </Card>
                    ))}
                </section>

                {items.length === 0 ? (
                    <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/[0.08] via-transparent to-accent/[0.06]">
                        <CardContent className="flex flex-col items-center px-6 py-16 text-center">
                            <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary shadow-glow">
                                <Package className="h-8 w-8" />
                            </span>
                            <h3 className="mt-5 font-headline text-xl font-bold">Your library is empty</h3>
                            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                                Every prebuilt agent, MCP server and skill pack you buy lands here with a license key, download
                                link and setup guide. Explore the store or commission something custom.
                            </p>
                            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                                <Button asChild variant="accent">
                                    <Link href="/store">
                                        <Sparkles className="h-4 w-4" /> Explore the prebuilt store
                                    </Link>
                                </Button>
                                <Button asChild variant="outline">
                                    <Link href={route('client.requests')}>
                                        <PlusCircle className="h-4 w-4" /> Commission a custom build
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        {/* Category filters */}
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="mr-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                <Layers className="h-3.5 w-3.5" /> Filter
                            </span>
                            <button
                                type="button"
                                onClick={() => setActiveCategory('all')}
                                className={cn(
                                    'rounded-full border px-3 py-1.5 text-xs font-bold transition-colors',
                                    activeCategory === 'all'
                                        ? 'border-primary/40 bg-primary/15 text-primary'
                                        : 'border-white/10 bg-white/[0.03] text-muted-foreground hover:border-white/20 hover:text-foreground',
                                )}
                            >
                                All
                                <span className="ml-1.5 font-mono text-[10px] opacity-70">{items.length}</span>
                            </button>
                            {categories.map((category) => {
                                const count = items.filter((item) => item.product?.category_label === category).length;

                                return (
                                    <button
                                        key={category}
                                        type="button"
                                        onClick={() => setActiveCategory(category)}
                                        className={cn(
                                            'rounded-full border px-3 py-1.5 text-xs font-bold transition-colors',
                                            activeCategory === category
                                                ? 'border-primary/40 bg-primary/15 text-primary'
                                                : 'border-white/10 bg-white/[0.03] text-muted-foreground hover:border-white/20 hover:text-foreground',
                                        )}
                                    >
                                        {category}
                                        <span className="ml-1.5 font-mono text-[10px] opacity-70">{count}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {filteredItems.length === 0 ? (
                            <Card className="p-10 text-center">
                                <p className="text-sm text-muted-foreground">
                                    No assets in this category yet.
                                </p>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="mt-4"
                                    onClick={() => setActiveCategory('all')}
                                >
                                    Show all assets
                                </Button>
                            </Card>
                        ) : (
                            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {filteredItems.map((item) => {
                                    const product = item.product;

                                    if (!product) {
                                        return (
                                            <Card key={item.id} className="flex flex-col p-5">
                                                <p className="font-headline text-base font-bold">Asset details unavailable</p>
                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    This purchase is being reconciled. Your license key is preserved below.
                                                </p>
                                                <div className="mt-4">
                                                    <LicenseRow
                                                        licenseKey={item.license_key}
                                                        copyKey={`license-${item.id}`}
                                                        copiedKey={copiedKey}
                                                        onCopy={copy}
                                                    />
                                                </div>
                                                <p className="mt-3 text-[11px] text-muted-foreground">
                                                    Acquired {item.acquired_at}
                                                    {item.order_number ? ` · Order ${item.order_number}` : ''}
                                                </p>
                                            </Card>
                                        );
                                    }

                                    const downloadHref =
                                        product.download_file_path || product.github_repo_url || '#';
                                    const hasDownload = Boolean(
                                        product.download_file_path || product.github_repo_url,
                                    );
                                    const features = product.features.slice(0, 4);

                                    return (
                                        <Card key={item.id} className="sn-panel-hover flex flex-col">
                                            <CardHeader className="pb-3">
                                                <div className="flex items-start justify-between gap-3">
                                                    <Badge variant="default">{product.category_label}</Badge>
                                                    <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                                        <CalendarDays className="h-3 w-3" /> {item.acquired_at}
                                                    </span>
                                                </div>
                                                <CardTitle className="mt-2 text-base leading-snug">{product.title}</CardTitle>
                                                <p className="text-sm leading-relaxed text-muted-foreground">
                                                    {product.short_description}
                                                </p>
                                            </CardHeader>

                                            <CardContent className="flex flex-1 flex-col gap-3">
                                                {product.compatibility.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {product.compatibility.map((tech) => (
                                                            <Badge
                                                                key={tech}
                                                                variant="outline"
                                                                className="normal-case tracking-normal"
                                                            >
                                                                {tech}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                )}

                                                {features.length > 0 && (
                                                    <ul className="space-y-1.5">
                                                        {features.map((feature) => (
                                                            <li
                                                                key={feature}
                                                                className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
                                                            >
                                                                <Check className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
                                                                <span>{feature}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}

                                                <div className="mt-auto space-y-1.5 pt-1">
                                                    <LicenseRow
                                                        licenseKey={item.license_key}
                                                        copyKey={`license-${item.id}`}
                                                        copiedKey={copiedKey}
                                                        onCopy={copy}
                                                    />
                                                    <p className="flex items-center justify-between text-[10px] text-muted-foreground">
                                                        <span>{item.download_count.toLocaleString('en-IN')} downloads</span>
                                                        {item.order_number && <span className="font-mono">#{item.order_number}</span>}
                                                    </p>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2">
                                                    <Button asChild variant="accent" size="sm" className="w-full">
                                                        <a
                                                            href={downloadHref}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            title={hasDownload ? 'Download asset' : 'Download not provisioned yet'}
                                                            onClick={(event) => {
                                                                if (!hasDownload) {
                                                                    event.preventDefault();
                                                                }
                                                            }}
                                                        >
                                                            <Download className="h-4 w-4" /> Download
                                                        </a>
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setQuickstartItem(item)}
                                                    >
                                                        <BookOpen className="h-4 w-4" /> Quickstart
                                                    </Button>
                                                </div>

                                                {!hasDownload && (
                                                    <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-amber-400/80">
                                                        <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                                                        Download file is being provisioned — use the repo link if available.
                                                    </p>
                                                )}

                                                {(product.github_repo_url || product.demo_url) && (
                                                    <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-2 text-[11px] font-bold">
                                                        {product.github_repo_url && (
                                                            <a
                                                                href={product.github_repo_url}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
                                                            >
                                                                <GitBranch className="h-3.5 w-3.5" /> Repository
                                                            </a>
                                                        )}
                                                        {product.demo_url && (
                                                            <a
                                                                href={product.demo_url}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
                                                            >
                                                                <ExternalLink className="h-3.5 w-3.5" /> Live demo
                                                            </a>
                                                        )}
                                                    </div>
                                                )}
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </section>
                        )}
                    </>
                )}
            </motion.div>

            {/* Quickstart dialog */}
            <Dialog
                open={quickstartItem !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setQuickstartItem(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-3xl">
                    {quickstartItem?.product && (
                        <>
                            <DialogHeader>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant="default">{quickstartItem.product.category_label}</Badge>
                                    <span className="text-[11px] text-muted-foreground">
                                        Acquired {quickstartItem.acquired_at}
                                        {quickstartItem.order_number ? ` · Order ${quickstartItem.order_number}` : ''}
                                    </span>
                                </div>
                                <DialogTitle className="flex items-center gap-2 pt-1 text-xl">
                                    <BookOpen className="h-5 w-5 text-primary" /> {quickstartItem.product.title}
                                </DialogTitle>
                                <DialogDescription>{quickstartItem.product.short_description}</DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                        Your license key
                                    </p>
                                    <LicenseRow
                                        licenseKey={quickstartItem.license_key}
                                        copyKey={`dialog-license-${quickstartItem.id}`}
                                        copiedKey={copiedKey}
                                        onCopy={copy}
                                    />
                                </div>

                                <div className="max-h-[46vh] overflow-y-auto rounded-xl border border-white/10 bg-black/30 p-4">
                                    <p className="whitespace-pre-wrap font-body text-sm leading-relaxed">
                                        {quickstartItem.product.full_description}
                                    </p>
                                </div>

                                {quickstartItem.product.compatibility.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                            Works with
                                        </span>
                                        {quickstartItem.product.compatibility.map((tech) => (
                                            <Badge key={tech} variant="outline" className="normal-case tracking-normal">
                                                {tech}
                                            </Badge>
                                        ))}
                                    </div>
                                )}

                                <div className="flex flex-col gap-2 sm:flex-row">
                                    <Button asChild variant="accent" className="sm:flex-1">
                                        <a
                                            href={
                                                quickstartItem.product.download_file_path ||
                                                quickstartItem.product.github_repo_url ||
                                                '#'
                                            }
                                            target="_blank"
                                            rel="noreferrer"
                                            onClick={(event) => {
                                                if (
                                                    !quickstartItem.product?.download_file_path &&
                                                    !quickstartItem.product?.github_repo_url
                                                ) {
                                                    event.preventDefault();
                                                }
                                            }}
                                        >
                                            <Download className="h-4 w-4" /> Download asset
                                        </a>
                                    </Button>
                                    {quickstartItem.product.demo_url && (
                                        <Button asChild variant="outline">
                                            <a
                                                href={quickstartItem.product.demo_url}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                <ExternalLink className="h-4 w-4" /> Live demo
                                            </a>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </ClientLayout>
    );
}
