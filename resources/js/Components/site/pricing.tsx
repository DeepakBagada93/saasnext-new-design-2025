import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Bot, CheckCircle, Clock, Globe, ShieldCheck, Zap } from 'lucide-react';
import { Link } from '@inertiajs/react';

import { Button } from '@/Components/site/ui/button';
import { cn } from '@/lib/utils';

export type OfferTier = {
    key: string;
    title: string;
    price: string;
    price_usd: string;
    timeline: string;
    description: string;
    outcome: string;
    features: string[];
    cta: string;
    popular: boolean;
    sort_order?: number;
};

export type OfferCategory = {
    key: string;
    label: string;
    title: string;
    tagline: string;
    icon: string;
    description: string;
    sort_order?: number;
    money_page: string;
    tiers: OfferTier[];
};

export type OfferAddon = OfferTier;

export type OfferCatalog = {
    audit: OfferTier & { note?: string };
    categories: OfferCategory[];
    addons: OfferAddon[];
};

const iconMap: Record<string, typeof Globe> = {
    Globe,
    Bot,
    Zap,
};

export function Pricing({ offers }: { offers: OfferCatalog }) {
    const [activeIndex, setActiveIndex] = useState(0);
    const activeCategory = offers.categories[activeIndex] ?? offers.categories[0];

    return (
        <section id="pricing" className="relative overflow-hidden bg-[#050505] py-24 md:py-32">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(41,171,226,0.10),transparent_55%)]" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(242,106,46,0.06),transparent_45%)]" />

            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-3xl text-center">
                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.25em] text-accent">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Fixed scope. Fixed price.
                    </div>
                    <h2 className="font-headline text-4xl font-bold tracking-tight text-white md:text-6xl">
                        Pick the system.{' '}
                        <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                            We ship it.
                        </span>
                    </h2>
                    <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-neutral-400">
                        Three service lines, one price ladder. No hourly guessing, no surprise
                        change orders. Every build includes source ownership, a written runbook and
                        a launch call.
                    </p>
                </div>

                {/* Entry audit */}
                <div className="mt-14 grid gap-6 rounded-[2rem] border border-white/10 bg-white/[0.02] p-6 md:grid-cols-[1.1fr_1fr] md:p-8">
                    <div className="space-y-4">
                        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary">
                            Start here
                        </span>
                        <h3 className="font-headline text-3xl font-bold text-white md:text-4xl">
                            {offers.audit.title}
                        </h3>
                        <p className="max-w-xl leading-relaxed text-neutral-400">
                            {offers.audit.description}
                        </p>
                        <p className="text-sm text-neutral-500">{offers.audit.note}</p>
                    </div>
                    <div className="flex flex-col justify-between gap-6 rounded-2xl border border-white/5 bg-black/40 p-6">
                        <div className="flex items-end justify-between gap-4">
                            <div>
                                <div className="text-4xl font-bold tracking-tight text-white">
                                    {offers.audit.price}
                                </div>
                                <div className="mt-1 font-mono text-xs uppercase tracking-widest text-neutral-500">
                                    or {offers.audit.price_usd}
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-neutral-500">
                                <Clock className="h-3.5 w-3.5" />
                                {offers.audit.timeline}
                            </div>
                        </div>
                        <ul className="grid gap-2 text-sm text-neutral-400">
                            {offers.audit.features.slice(0, 4).map((feature) => (
                                <li key={feature} className="flex items-start gap-2">
                                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                    {feature}
                                </li>
                            ))}
                        </ul>
                        <Button asChild variant="accent" className="w-full rounded-xl">
                            <Link href="/contact">
                                {offers.audit.cta}
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Category tabs */}
                <div className="mt-16 flex justify-center">
                    <div className="flex w-full flex-col gap-2 rounded-2xl border border-white/5 bg-white/[0.03] p-1.5 sm:w-auto sm:flex-row">
                        {offers.categories.map((category, index) => {
                            const Icon = iconMap[category.icon] ?? Globe;

                            return (
                                <button
                                    key={category.key}
                                    type="button"
                                    onClick={() => setActiveIndex(index)}
                                    className={cn(
                                        'flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-[11px] font-black uppercase tracking-[0.18em] transition-all',
                                        activeIndex === index
                                            ? 'bg-accent text-white shadow-[0_0_20px_rgba(242,106,46,0.25)]'
                                            : 'text-neutral-500 hover:bg-white/5 hover:text-white',
                                    )}
                                >
                                    <Icon className="h-4 w-4" />
                                    {category.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeCategory.key}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -16 }}
                        transition={{ duration: 0.3 }}
                        className="mt-10"
                    >
                        <div className="mx-auto mb-8 max-w-2xl text-center">
                            <p className="text-lg text-neutral-300">{activeCategory.tagline}</p>
                            <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                                {activeCategory.description}
                            </p>
                        </div>

                        <div className="grid gap-5 lg:grid-cols-3">
                            {activeCategory.tiers.map((tier) => (
                                <div
                                    key={tier.key}
                                    className={cn(
                                        'flex flex-col rounded-[1.75rem] border bg-white/[0.02] p-6 transition-colors md:p-8',
                                        tier.popular
                                            ? 'border-accent/40 bg-accent/[0.04] shadow-[0_0_40px_rgba(242,106,46,0.08)]'
                                            : 'border-white/5 hover:border-white/10',
                                    )}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <h3 className="font-headline text-2xl font-bold text-white">
                                            {tier.title}
                                        </h3>
                                        {tier.popular && (
                                            <span className="rounded-full bg-accent px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-white">
                                                Most picked
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-5">
                                        <div className="text-3xl font-bold tracking-tight text-white">
                                            {tier.price}
                                        </div>
                                        <div className="mt-1 font-mono text-[11px] uppercase tracking-widest text-neutral-500">
                                            or {tier.price_usd}
                                        </div>
                                    </div>

                                    <div className="mt-4 flex items-center gap-2 text-xs text-neutral-500">
                                        <Clock className="h-3.5 w-3.5" />
                                        {tier.timeline}
                                    </div>

                                    <p className="mt-5 text-sm leading-relaxed text-neutral-400">
                                        {tier.description}
                                    </p>

                                    <ul className="mt-6 flex-1 space-y-3">
                                        {tier.features.map((feature) => (
                                            <li
                                                key={feature}
                                                className="flex items-start gap-2.5 text-sm text-neutral-300"
                                            >
                                                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>

                                    <p className="mt-6 border-t border-white/5 pt-4 text-xs italic leading-relaxed text-neutral-500">
                                        {tier.outcome}
                                    </p>

                                    <Button
                                        asChild
                                        variant={tier.popular ? 'accent' : 'outline'}
                                        className="mt-5 w-full rounded-xl border-white/10"
                                    >
                                        <Link href="/contact">
                                            {tier.cta}
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </Link>
                                    </Button>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 text-center">
                            <Link
                                href={activeCategory.money_page}
                                className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
                            >
                                Explore {activeCategory.label}
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* Add-ons */}
                <div className="mt-16 grid gap-5 md:grid-cols-2">
                    {offers.addons.map((addon) => (
                        <div
                            key={addon.key}
                            className="rounded-[1.5rem] border border-white/5 bg-white/[0.02] p-6 md:p-7"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h3 className="font-headline text-xl font-bold text-white">
                                        {addon.title}
                                    </h3>
                                    <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-400">
                                        {addon.description}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <div className="text-xl font-bold text-white">{addon.price}</div>
                                    <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
                                        or {addon.price_usd}
                                    </div>
                                </div>
                            </div>
                            <ul className="mt-5 grid gap-2 text-sm text-neutral-400 sm:grid-cols-2">
                                {addon.features.map((feature) => (
                                    <li key={feature} className="flex items-start gap-2">
                                        <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <p className="mt-10 text-center text-xs leading-relaxed text-neutral-600">
                    Prices in INR for India-based clients; USD for US, UK and UAE clients. Third-party
                    model, API and platform fees are billed at cost. Every build includes source code
                    ownership and a written runbook.
                </p>
            </div>
        </section>
    );
}
