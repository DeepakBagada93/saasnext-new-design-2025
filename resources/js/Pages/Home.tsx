import { Link } from '@inertiajs/react';
import { ArrowRight, ShieldCheck, Store } from 'lucide-react';

import { Suspense, lazy, useState } from 'react';

import { CurrencyToggle, useSiteCurrency } from '@/Components/site/currency-toggle';
import { HeroAI } from '@/Components/site/hero-ai';
import type { CheckoutModalProduct } from '@/Components/site/quick-checkout-modal';
import { SeoHead } from '@/Components/site/SeoHead';
import { TextReveal } from '@/Components/site/text-reveal';

const CTASection = lazy(() =>
    import('@/Components/site/cta-section').then((m) => ({ default: m.CTASection })),
);
const QuickCheckoutModal = lazy(() =>
    import('@/Components/site/quick-checkout-modal').then((m) => ({
        default: m.QuickCheckoutModal,
    })),
);
const Timeline = lazy(() =>
    import('@/Components/site/timeline').then((m) => ({ default: m.Timeline })),
);
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/Components/site/ui/accordion';
import { Button } from '@/Components/site/ui/button';
import { CreativeSectionHeader } from '@/Components/site/creative-section-header';

export interface FeaturedStoreProduct {
    slug: string;
    title: string;
    category: string;
    category_label: string;
    short_description: string;
    price_inr: number;
    compare_price_inr: number | null;
    price_usd: number;
    compare_price_usd: number | null;
    compatibility: string[];
    is_featured: boolean;
    url: string;
}

const formatInr = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);

const formatUsd = (amount: number) =>
    new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
    }).format(amount);

const differentiators = [
    {
        title: 'Plug-and-play SKILL.md & code',
        description:
            'Every pack ships with clean instruction files, runnable scripts, and setup docs — no vague PDF theory.',
    },
    {
        title: 'Instant Razorpay UPI & USD delivery',
        description:
            'Pay in seconds with GPay, PhonePe, Paytm, or Cards. Your license key and download link arrive immediately.',
    },
    {
        title: 'Built for Antigravity, Claude & Cursor',
        description:
            'Tested across modern AI coding assistants, n8n workflows, and production TypeScript/Laravel stacks.',
    },
    {
        title: '100% source ownership',
        description:
            'Modify, customize, and deploy inside your own stack or client projects with zero recurring SaaS fees.',
    },
];

const storeFaqs = [
    {
        question: 'How do I receive my AI Skill or MCP Server after payment?',
        answer: 'Immediately after Razorpay confirms your UPI, card, or netbanking payment, your license key and download link are unlocked in your Digital Library and emailed to you automatically.',
    },
    {
        question: 'Which tools and AI assistants are supported?',
        answer: 'Each product lists its exact compatibility — most AI Skill Packs work out of the box with Antigravity, Claude Code, Cursor, Windsurf, and Codex CLI. Automation kits ship as importable n8n JSONs.',
    },
    {
        question: 'Can I pay via UPI in INR or in USD?',
        answer: 'Yes. Toggle between INR (₹) for Indian UPI/cards/netbanking and USD ($) for international cards at checkout.',
    },
    {
        question: 'What is included in the All-Access AI Skill Vault?',
        answer: 'The All-Access Vault unlocks every AI Skill Pack, MCP Server, Automation Blueprint, and Starter Kit in the store, plus 1 year of new drops and commercial client-project rights.',
    },
];

export default function Home({
    featuredProducts = [],
}: {
    featuredProducts?: FeaturedStoreProduct[];
}) {
    const [currency, setCurrency] = useSiteCurrency();
    const [checkoutProduct, setCheckoutProduct] = useState<CheckoutModalProduct | null>(null);

    return (
        <>
            <SeoHead
                title="SaaSNext — Best AI Agent, Agentic Website & Automation Company in Gujarat, India & Worldwide"
                description="SaaSNext is a premier AI engineering & website development company in Gujarat, India serving global clients. We build autonomous AI agents, agentic websites, custom MCP servers, and AI automation solutions."
            />

            <div className="flex min-h-screen flex-col">
                <HeroAI />

                {/* Featured AI Skills & Digital Products */}
                <section id="services" className="border-y border-white/5 bg-black py-20 md:py-28">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <CreativeSectionHeader
                            title="Ready-to-use AI Skills & Kits"
                            subtitle="Built once, tested in production, priced for Indian & global builders. Pay via Razorpay UPI or USD and download immediately."
                            className="mb-8"
                        />

                        <div className="mb-10 flex justify-center">
                            <CurrencyToggle currency={currency} onChange={setCurrency} />
                        </div>

                        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {featuredProducts.map((product) => {
                                const activePrice =
                                    currency === 'USD' ? product.price_usd : product.price_inr;
                                const comparePrice =
                                    currency === 'USD'
                                        ? product.compare_price_usd
                                        : product.compare_price_inr;
                                const formattedPrice =
                                    currency === 'USD'
                                        ? formatUsd(activePrice)
                                        : formatInr(activePrice);
                                const formattedCompare =
                                    comparePrice && comparePrice > activePrice
                                        ? currency === 'USD'
                                            ? formatUsd(comparePrice)
                                            : formatInr(comparePrice)
                                        : null;
                                const isVault = product.slug === 'all-access-skill-vault';

                                return (
                                    <div
                                        key={product.slug}
                                        className={`group flex flex-col rounded-[1.75rem] border p-6 transition-colors md:p-8 ${
                                            isVault
                                                ? 'border-accent/40 bg-accent/[0.04]'
                                                : 'border-white/5 bg-white/[0.02] hover:border-white/15'
                                        }`}
                                    >
                                        <div className="mb-4 flex items-center justify-between gap-2">
                                            <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-primary">
                                                {product.category_label}
                                            </span>
                                            {isVault && (
                                                <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-widest text-white">
                                                    Best Value
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="font-headline text-xl font-bold text-white">
                                            {product.title}
                                        </h3>
                                        <p className="mt-3 flex-1 text-sm leading-relaxed text-neutral-400">
                                            {product.short_description}
                                        </p>

                                        {product.compatibility.length > 0 && (
                                            <div className="mt-4 flex flex-wrap gap-1.5">
                                                {product.compatibility.slice(0, 3).map((item) => (
                                                    <span
                                                        key={item}
                                                        className="rounded-md border border-white/5 bg-black/40 px-2 py-0.5 font-mono text-[10px] text-neutral-400"
                                                    >
                                                        {item}
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        <div className="mt-6 flex items-baseline gap-2.5 border-t border-white/5 pt-5">
                                            <span className="font-headline text-2xl font-bold text-white">
                                                {formattedPrice}
                                            </span>
                                            {formattedCompare && (
                                                <span className="font-mono text-xs text-neutral-500 line-through">
                                                    {formattedCompare}
                                                </span>
                                            )}
                                        </div>

                                        <div className="mt-5 flex gap-2.5">
                                            <Button
                                                type="button"
                                                variant={isVault ? 'accent' : 'default'}
                                                onClick={() => setCheckoutProduct(product)}
                                                className="flex-1 rounded-xl"
                                            >
                                                Buy Now
                                            </Button>
                                            <Button
                                                asChild
                                                variant="outline"
                                                className="rounded-xl border-white/10"
                                            >
                                                <Link href={product.url}>
                                                    Details
                                                    <ArrowRight className="ml-1.5 h-4 w-4" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-10 text-center">
                            <Button asChild variant="accent" size="lg" className="rounded-full px-8">
                                <Link href="/store">
                                    <Store className="mr-2 h-4 w-4" />
                                    Browse Full AI Skill Store
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </section>

                {/* Selected work */}
                <section className="overflow-hidden bg-black py-20 md:py-28">
                    <div className="mx-auto mb-12 max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col items-end justify-between gap-6 text-center md:flex-row md:text-left">
                            <div className="mx-auto max-w-2xl md:mx-0">
                                <h2 className="mb-4 font-headline text-4xl font-bold text-white md:text-5xl">
                                    Systems built &amp; battle-tested
                                </h2>
                                <TextReveal>
                                    <p className="text-lg text-neutral-400">
                                        Every skill pack and automation kit in the store is extracted
                                        from real production builds.
                                    </p>
                                </TextReveal>
                            </div>
                            <Button asChild variant="outline" className="rounded-full">
                                <Link href="/portfolio">
                                    View case studies
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </section>

                <Suspense fallback={null}>
                    <Timeline />
                </Suspense>

                {/* Why SaaSNext */}
                <section className="bg-[#050505] py-20 md:py-28">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto max-w-3xl text-center">
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.25em] text-primary">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Why SaaSNext Store
                            </div>
                            <h2 className="font-headline text-4xl font-bold text-white md:text-5xl">
                                Built to be plugged in, not figured out from scratch.
                            </h2>
                            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-neutral-400">
                                Skip weeks of trial-and-error. Buy the exact skill files, schemas,
                                and automation blueprints once and keep full ownership.
                            </p>
                        </div>

                        <div className="mt-14 grid gap-5 md:grid-cols-2">
                            {differentiators.map((item, index) => (
                                <div
                                    key={item.title}
                                    className="rounded-[1.5rem] border border-white/5 bg-white/[0.02] p-6 md:p-8"
                                >
                                    <div className="mb-5 flex items-center gap-3">
                                        <span className="font-mono text-xs text-accent opacity-60">
                                            0{index + 1}
                                        </span>
                                        <h3 className="font-headline text-xl font-bold text-white">
                                            {item.title}
                                        </h3>
                                    </div>
                                    <p className="leading-relaxed text-neutral-400">
                                        {item.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* FAQ */}
                <section className="bg-black py-20 md:py-28">
                    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                        <h2 className="mb-12 text-center font-headline text-4xl font-bold text-white md:text-5xl">
                            Questions buyers actually ask
                        </h2>
                        <Accordion type="single" collapsible className="w-full">
                            {storeFaqs.map((faq, index) => (
                                <AccordionItem key={faq.question} value={`item-${index}`}>
                                    <AccordionTrigger className="text-left text-lg font-semibold">
                                        {faq.question}
                                    </AccordionTrigger>
                                    <AccordionContent className="text-base leading-relaxed text-neutral-400">
                                        {faq.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                </section>

                <Suspense fallback={null}>
                    <CTASection />
                </Suspense>
            </div>

            {checkoutProduct ? (
                <Suspense fallback={null}>
                    <QuickCheckoutModal
                        product={checkoutProduct}
                        onClose={() => setCheckoutProduct(null)}
                    />
                </Suspense>
            ) : null}
        </>
    );
}
