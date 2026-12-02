import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    ArrowUpRight,
    Bot,
    Check,
    Cpu,
    Package,
    Sparkles,
    Store as StoreIcon,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/Components/site/ui/button';
import { cn } from '@/lib/utils';

export interface StoreProduct {
    slug: string;
    title: string;
    category: string;
    category_label: string;
    short_description: string;
    full_description: string;
    price_inr: number;
    price_usd: number;
    compatibility: string[];
    features: string[];
    demo_url: string | null;
    github_repo_url: string | null;
    is_featured: boolean;
    url: string;
}

interface Category {
    value: string;
    label: string;
}

const formatInr = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);

export default function StoreIndex({
    products,
    categories,
}: {
    products: StoreProduct[];
    categories: Category[];
}) {
    const [activeCategory, setActiveCategory] = useState('all');

    const filtered = useMemo(
        () =>
            activeCategory === 'all'
                ? products
                : products.filter((product) => product.category === activeCategory),
        [activeCategory, products],
    );

    return (
        <>
            <Head title="AI Store — Prebuilt Agents, MCP Servers & Skill Packs">
                <meta
                    name="description"
                    content="Buy production-ready AI agents, Model Context Protocol servers, agentic websites, and AI skill packs from SaaSNext. Full source code included."
                />
            </Head>

            <div className="relative min-h-screen overflow-hidden bg-[#050505] text-white">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(41,171,226,0.14),transparent_55%)]" />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(242,106,46,0.08),transparent_45%)]" />

                <div className="relative z-10 mx-auto max-w-7xl px-4 pb-24 pt-32 sm:px-6 md:pt-44 lg:px-8">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] text-primary">
                            <StoreIcon className="h-3.5 w-3.5" />
                            SaaSNext AI Store
                        </div>
                        <h1 className="font-headline text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
                            Ship AI systems <span className="text-primary">today</span>, not next
                            quarter.
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-neutral-400">
                            Production-ready autonomous agents, Model Context Protocol servers and AI
                            skill packs. Buy once, deploy inside your own stack, keep the source.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-mono uppercase tracking-widest text-neutral-500">
                            <span className="inline-flex items-center gap-2">
                                <Check className="h-3.5 w-3.5 text-primary" /> Full source code
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <Check className="h-3.5 w-3.5 text-primary" /> Docker ready
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <Check className="h-3.5 w-3.5 text-primary" /> Setup docs
                            </span>
                        </div>
                    </div>

                    <div className="mt-16 flex flex-wrap justify-center gap-2">
                        <button
                            onClick={() => setActiveCategory('all')}
                            className={cn(
                                'rounded-xl border px-5 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all',
                                activeCategory === 'all'
                                    ? 'border-primary bg-primary text-white shadow-[0_0_20px_rgba(41,171,226,0.3)]'
                                    : 'border-white/5 bg-white/[0.03] text-neutral-500 hover:bg-white/10 hover:text-white',
                            )}
                        >
                            All Products
                        </button>
                        {categories.map((category) => (
                            <button
                                key={category.value}
                                onClick={() => setActiveCategory(category.value)}
                                className={cn(
                                    'rounded-xl border px-5 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all',
                                    activeCategory === category.value
                                        ? 'border-primary bg-primary text-white shadow-[0_0_20px_rgba(41,171,226,0.3)]'
                                        : 'border-white/5 bg-white/[0.03] text-neutral-500 hover:bg-white/10 hover:text-white',
                                )}
                            >
                                {category.label}
                            </button>
                        ))}
                    </div>

                    {filtered.length === 0 ? (
                        <div className="mt-20 rounded-3xl border border-white/5 bg-white/[0.02] p-16 text-center">
                            <Package className="mx-auto h-10 w-10 text-neutral-600" />
                            <p className="mt-4 text-lg font-semibold">Products are being restocked.</p>
                            <p className="mt-2 text-sm text-neutral-500">
                                Check back soon or commission a custom build.
                            </p>
                            <Button asChild variant="accent" className="mt-6 rounded-full">
                                <Link href="/contact">Talk to an engineer</Link>
                            </Button>
                        </div>
                    ) : (
                        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {filtered.map((product, index) => (
                                <motion.div
                                    key={product.slug}
                                    initial={{ opacity: 0, y: 24 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.4, delay: index * 0.05 }}
                                >
                                    <Link
                                        href={`/store/${product.slug}`}
                                        className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/5 bg-white/[0.02] transition-all duration-300 hover:border-primary/40 hover:bg-white/[0.04]"
                                    >
                                        <div className="relative flex h-40 items-center justify-center overflow-hidden border-b border-white/5 bg-gradient-to-br from-primary/10 via-transparent to-accent/5">
                                            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
                                            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-black/40">
                                                {product.category === 'mcp_server' ? (
                                                    <Cpu className="h-7 w-7 text-primary" />
                                                ) : product.category === 'ai_skill' ? (
                                                    <Sparkles className="h-7 w-7 text-accent" />
                                                ) : (
                                                    <Bot className="h-7 w-7 text-primary" />
                                                )}
                                            </div>
                                            {product.is_featured ? (
                                                <span className="absolute left-4 top-4 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-accent">
                                                    Featured
                                                </span>
                                            ) : null}
                                        </div>

                                        <div className="flex flex-1 flex-col p-6">
                                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                                                {product.category_label}
                                            </p>
                                            <h3 className="mt-2 font-headline text-xl font-bold text-white transition-colors group-hover:text-primary">
                                                {product.title}
                                            </h3>
                                            <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-neutral-400">
                                                {product.short_description}
                                            </p>

                                            <div className="mt-6 flex items-end justify-between border-t border-white/5 pt-4">
                                                <div>
                                                    <p className="text-[9px] font-black uppercase tracking-widest text-neutral-500">
                                                        One-time
                                                    </p>
                                                    <p className="font-headline text-lg font-bold text-white">
                                                        {formatInr(product.price_inr)}
                                                    </p>
                                                    <p className="font-mono text-[10px] text-neutral-500">
                                                        ~ ${product.price_usd.toFixed(0)} USD
                                                    </p>
                                                </div>
                                                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 transition-all group-hover:border-primary group-hover:bg-primary/10">
                                                    <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-colors group-hover:text-primary" />
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    )}

                    <div className="mt-24 overflow-hidden rounded-[2.5rem] border border-white/5 bg-gradient-to-br from-primary/10 via-transparent to-accent/5 p-10 text-center md:p-16">
                        <h2 className="font-headline text-3xl font-bold md:text-4xl">
                            Need something custom?
                        </h2>
                        <p className="mx-auto mt-4 max-w-xl text-neutral-400">
                            We design private AI agents, MCP servers and full agentic websites around
                            your business logic — not a template.
                        </p>
                        <Button asChild variant="accent" size="lg" className="mt-8 rounded-full px-8">
                            <Link href="/contact">
                                Book a build <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
