import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowRight, Bot, CheckCircle, Clock, Globe, ShieldCheck, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { CTASection } from '@/Components/site/cta-section';
import { CurrencyToggle, useSiteCurrency, type SiteCurrency } from '@/Components/site/currency-toggle';
import { ServicesNav } from '@/Components/site/services-nav';
import { TextReveal } from '@/Components/site/text-reveal';
import { Button } from '@/Components/site/ui/button';
import type { OfferCatalog, OfferTier } from '@/Components/site/pricing';

const iconMap: Record<string, typeof Globe> = {
    Globe,
    Bot,
    Zap,
};

const faqs = [
    {
        q: 'How do we choose the right offer?',
        a: 'Start with the AI Opportunity Audit. We review three workflows, rank them by payback, and recommend the smallest build that produces a measurable result. The audit fee is credited toward the build.',
    },
    {
        q: 'What is not included in the price?',
        a: 'Third-party model and API usage, paid ad spend, photography, and content beyond the agreed page count. We list these explicitly in the proposal so there are no surprise invoices.',
    },
    {
        q: 'Who owns the code and the data?',
        a: 'You do. Every build ships with the source code, prompts, schemas, infrastructure files, and a written runbook. We do not hold your system hostage.',
    },
    {
        q: 'Can we start with one automation and expand later?',
        a: 'Yes. Most clients start with the Automation Sprint or a Single Agent, prove the outcome, then expand into an Operations OS or an Agent Team.',
    },
];

export default function Services({ offers }: { offers: OfferCatalog }) {
    const navServices = offers.categories.map((category) => ({
        title: category.label,
        slug: category.key,
    }));

    const [activeService, setActiveService] = useState<string>(offers.categories[0]?.key ?? '');
    const [currency, setCurrency] = useSiteCurrency();
    const serviceRefs = useRef<(HTMLElement | null)[]>([]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveService(entry.target.id);
                    }
                });
            },
            { rootMargin: '-20% 0px -50% 0px' },
        );

        const currentRefs = serviceRefs.current.filter((ref) => ref !== null) as HTMLElement[];
        currentRefs.forEach((ref) => observer.observe(ref));

        return () => {
            currentRefs.forEach((ref) => observer.unobserve(ref));
        };
    }, []);

    return (
        <>
            <Head title="Services — Agentic Websites, AI Agents & Automation">
                <meta
                    name="description"
                    content="Fixed-scope agentic websites, production AI agents, and business automation from SaaSNext. Compare Launch, Growth, Commerce, Single Agent, Agent Team, and Automation Sprint pricing."
                />
            </Head>

            <div className="min-h-screen bg-black text-white selection:bg-accent selection:text-white">
                <div className="fixed inset-0 z-0">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(242,106,46,0.1),transparent_50%)]" />
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f1f1f_1px,transparent_1px),linear-gradient(to_bottom,#1f1f1f_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

                    <motion.div
                        animate={{ opacity: [0.1, 0.2, 0.1], scale: [1, 1.1, 1] }}
                        transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                        className="absolute -left-[10%] -top-[20%] h-[60%] w-[60%] rounded-full bg-accent/20 blur-[120px]"
                    />
                </div>

                <section className="relative z-10 px-4 pb-16 pt-32 sm:px-6 md:pb-24 md:pt-48 lg:px-8">
                    <div className="mx-auto max-w-7xl">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            className="mb-8 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-4 py-2 font-mono text-sm text-accent backdrop-blur-sm"
                        >
                            <span>THREE CORE OFFERS</span>
                        </motion.div>

                        <div className="grid items-end gap-12 lg:grid-cols-2">
                            <h1 className="font-headline text-5xl font-bold leading-[0.9] tracking-tight text-white md:text-8xl">
                                Systems that <span className="text-accent">ship.</span>
                            </h1>
                            <TextReveal>
                                <p className="max-w-xl text-xl leading-relaxed text-neutral-400 md:text-2xl">
                                    Agentic websites, AI agents, and automation — fixed scope, fixed
                                    price, and a written runbook at handover. No hourly guessing.
                                </p>
                            </TextReveal>
                        </div>
                        <div className="mt-10 flex justify-start">
                            <CurrencyToggle currency={currency} onChange={setCurrency} />
                        </div>
                    </div>
                </section>

                <div className="relative z-10 px-4 pb-24 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-7xl lg:grid lg:grid-cols-12 lg:gap-20">
                        <aside className="hidden lg:col-span-3 lg:block">
                            <div className="sticky top-32">
                                <ServicesNav services={navServices} activeService={activeService} />
                                <Link
                                    href="#addons"
                                    className="mt-8 block border-t border-white/5 pt-6 text-sm font-medium text-neutral-500 transition-colors hover:text-white"
                                >
                                    Add-ons & retainers
                                </Link>
                            </div>
                        </aside>

                        <div className="space-y-32 lg:col-span-9">
                            {offers.categories.map((category, index) => {
                                const Icon = iconMap[category.icon] ?? Globe;

                                return (
                                    <section
                                        key={category.key}
                                        id={category.key}
                                        ref={(el) => {
                                            serviceRefs.current[index] = el;
                                        }}
                                        className="scroll-mt-32"
                                    >
                                        <div className="mb-10">
                                            <div className="mb-6 flex items-center gap-4 text-accent">
                                                <div className="rounded-2xl border border-accent/20 bg-accent/10 p-3">
                                                    <Icon className="h-7 w-7" />
                                                </div>
                                                <span className="font-mono text-sm uppercase tracking-[0.3em] opacity-50">
                                                    0{index + 1} / {category.label}
                                                </span>
                                            </div>
                                            <h2 className="font-headline text-4xl font-bold text-white md:text-6xl">
                                                {category.title}
                                            </h2>
                                            <p className="mt-4 max-w-2xl text-xl font-light leading-relaxed text-neutral-300">
                                                {category.tagline}
                                            </p>
                                            <p className="mt-4 max-w-3xl leading-relaxed text-neutral-500">
                                                {category.description}
                                            </p>
                                        </div>

                                        <div className="grid gap-5 md:grid-cols-3">
                                            {category.tiers.map((tier) => (
                                                <TierCard
                                                    key={tier.key}
                                                    tier={tier}
                                                    currency={currency}
                                                />
                                            ))}
                                        </div>

                                        <div className="mt-8">
                                            <Link
                                                href={category.money_page}
                                                className="group inline-flex items-center gap-3 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
                                            >
                                                Learn more about {category.label}
                                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                            </Link>
                                        </div>
                                    </section>
                                );
                            })}

                            <section id="addons" className="scroll-mt-32">
                                <div className="mb-10">
                                    <div className="mb-6 flex items-center gap-4 text-primary">
                                        <div className="rounded-2xl border border-primary/20 bg-primary/10 p-3">
                                            <ShieldCheck className="h-7 w-7" />
                                        </div>
                                        <span className="font-mono text-sm uppercase tracking-[0.3em] opacity-50">
                                            04 / Add-ons
                                        </span>
                                    </div>
                                    <h2 className="font-headline text-4xl font-bold text-white md:text-6xl">
                                        Keep it running. Keep it growing.
                                    </h2>
                                    <p className="mt-4 max-w-2xl text-xl font-light leading-relaxed text-neutral-300">
                                        Optional retainers for teams that want the system maintained
                                        and improved after launch.
                                    </p>
                                </div>

                                <div className="grid gap-5 md:grid-cols-2">
                                    {offers.addons.map((addon) => (
                                        <div
                                            key={addon.key}
                                            className="flex flex-col rounded-[1.75rem] border border-white/5 bg-white/[0.02] p-6 md:p-8"
                                        >
                                            <h3 className="font-headline text-2xl font-bold text-white">
                                                {addon.title}
                                            </h3>
                                            <div className="mt-4 flex items-baseline gap-2">
                                                <span className="text-3xl font-bold text-white">
                                                    {currency === 'USD'
                                                        ? addon.price_usd
                                                        : addon.price}
                                                </span>
                                            </div>
                                            <p className="mt-4 text-sm leading-relaxed text-neutral-400">
                                                {addon.description}
                                            </p>
                                            <ul className="mt-5 flex-1 space-y-3">
                                                {addon.features.map((feature) => (
                                                    <li
                                                        key={feature}
                                                        className="flex items-start gap-2.5 text-sm text-neutral-300"
                                                    >
                                                        <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                                        {feature}
                                                    </li>
                                                ))}
                                            </ul>
                                            <Button
                                                asChild
                                                variant="outline"
                                                className="mt-6 w-full rounded-xl border-white/10"
                                            >
                                                <Link href="/contact">
                                                    {addon.cta}
                                                    <ArrowRight className="ml-2 h-4 w-4" />
                                                </Link>
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            <section>
                                <div className="mb-10 text-center">
                                    <span className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
                                        Before you book
                                    </span>
                                    <h2 className="mt-4 font-headline text-4xl font-bold text-white md:text-5xl">
                                        Common questions
                                    </h2>
                                </div>
                                <div className="grid gap-4 md:grid-cols-2">
                                    {faqs.map((faq) => (
                                        <div
                                            key={faq.q}
                                            className="rounded-3xl border border-white/5 bg-white/[0.02] p-6 md:p-8"
                                        >
                                            <h3 className="mb-3 text-lg font-bold text-white">{faq.q}</h3>
                                            <p className="text-sm leading-relaxed text-neutral-400">
                                                {faq.a}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>
                </div>

                <CTASection />
            </div>
        </>
    );
}

function TierCard({ tier, currency }: { tier: OfferTier; currency: SiteCurrency }) {
    return (
        <div
            className={`flex flex-col rounded-[1.75rem] border p-6 ${
                tier.popular
                    ? 'border-accent/40 bg-accent/[0.04]'
                    : 'border-white/5 bg-white/[0.02]'
            }`}
        >
            <div className="flex items-start justify-between gap-2">
                <h3 className="font-headline text-xl font-bold text-white">{tier.title}</h3>
                {tier.popular && (
                    <span className="rounded-full bg-accent px-2 py-1 font-mono text-[9px] uppercase tracking-widest text-white">
                        Popular
                    </span>
                )}
            </div>

            <div className="mt-4">
                <div className="text-2xl font-bold text-white">
                    {currency === 'USD' ? tier.price_usd : tier.price}
                </div>
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs text-neutral-500">
                <Clock className="h-3.5 w-3.5" />
                {tier.timeline}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-neutral-400">{tier.description}</p>

            <ul className="mt-5 flex-1 space-y-2.5">
                {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-neutral-300">
                        <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        {feature}
                    </li>
                ))}
            </ul>

            <Button asChild variant={tier.popular ? 'accent' : 'outline'} className="mt-6 w-full rounded-xl border-white/10">
                <Link href="/contact">
                    {tier.cta}
                    <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
            </Button>
        </div>
    );
}
