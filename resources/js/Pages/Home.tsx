import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Bot, CheckCircle, Globe, ShieldCheck, Zap } from 'lucide-react';

import { CTASection } from '@/Components/site/cta-section';
import { CurrencyToggle, useSiteCurrency } from '@/Components/site/currency-toggle';
import { HeroAI } from '@/Components/site/hero-ai';
import { Pricing, type OfferCatalog } from '@/Components/site/pricing';
import { TextReveal } from '@/Components/site/text-reveal';
import { Timeline } from '@/Components/site/timeline';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/Components/site/ui/accordion';
import { Button } from '@/Components/site/ui/button';
import { CreativeSectionHeader } from '@/Components/site/creative-section-header';
import { FocusCards } from '@/Components/site/ui/focus-cards';
import { faqs, portfolioItems } from '@/lib/data';

const iconMap: Record<string, typeof Globe> = {
    Globe,
    Bot,
    Zap,
};

const differentiators = [
    {
        title: 'You own the code and data',
        description:
            'Every build ships with the source, the prompts, the schemas, and the runbook. No lock-in and no hostage hosting.',
    },
    {
        title: 'Guardrails before launch',
        description:
            'Eval sets, escalation rules, approval checkpoints, and error handling are part of the build — not a paid add-on.',
    },
    {
        title: 'Fixed scope, fixed price',
        description:
            'You approve the scope and the number before work starts. Change orders only happen when you ask for something new.',
    },
    {
        title: 'Support after go-live',
        description:
            '30 to 90 days of support is included, with an optional care plan for monitoring, patches, and monthly changes.',
    },
];

export default function Home({ offers }: { offers: OfferCatalog }) {
    const [currency, setCurrency] = useSiteCurrency();

    return (
        <>
            <Head title="Agentic Websites, AI Agents & AI Automation">
                <meta
                    name="description"
                    content="SaaSNext builds agentic websites, production AI agents, and business automation with fixed scope and fixed prices. Source code included. Based in India, shipping worldwide."
                />
            </Head>

            <div className="flex min-h-screen flex-col">
                <HeroAI />

                {/* Three offers */}
                <section id="services" className="border-y border-white/5 bg-black py-20 md:py-28">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <CreativeSectionHeader
                            title="Three ways to put AI to work"
                            subtitle="Pick the outcome you need. Each offer is fixed-scope, fixed-price, and built to ship in weeks — not quarters."
                            className="mb-8"
                        />

                        <div className="mb-10 flex justify-center">
                            <CurrencyToggle currency={currency} onChange={setCurrency} />
                        </div>

                        <div className="grid gap-5 lg:grid-cols-3">
                            {offers.categories.map((category, index) => {
                                const Icon = iconMap[category.icon] ?? Globe;
                                const startingTier = category.tiers[0];

                                return (
                                    <div
                                        key={category.key}
                                        className="group flex flex-col rounded-[1.75rem] border border-white/5 bg-white/[0.02] p-6 transition-colors hover:border-white/10 md:p-8"
                                    >
                                        <div className="mb-6 flex items-center justify-between">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                                                <Icon className="h-6 w-6" />
                                            </div>
                                            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-neutral-600">
                                                0{index + 1}
                                            </span>
                                        </div>

                                        <h3 className="font-headline text-2xl font-bold text-white">
                                            {category.title}
                                        </h3>
                                        <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                                            {category.tagline}
                                        </p>

                                        <div className="mt-6 flex items-baseline gap-2">
                                            <span className="text-xs text-neutral-500">From</span>
                                            <span className="text-2xl font-bold text-white">
                                                {currency === 'USD'
                                                    ? startingTier.price_usd
                                                    : startingTier.price}
                                            </span>
                                        </div>

                                        <ul className="mt-6 flex-1 space-y-3">
                                            {startingTier.features.slice(0, 3).map((feature) => (
                                                <li
                                                    key={feature}
                                                    className="flex items-start gap-2.5 text-sm text-neutral-300"
                                                >
                                                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                                    {feature}
                                                </li>
                                            ))}
                                        </ul>

                                        <div className="mt-8 flex flex-col gap-3">
                                            <Button asChild variant="outline" className="w-full rounded-xl border-white/10">
                                                <Link href={`/services#${category.key}`}>
                                                    See what is included
                                                    <ArrowRight className="ml-2 h-4 w-4" />
                                                </Link>
                                            </Button>
                                            <a
                                                href="#pricing"
                                                className="text-center text-xs font-semibold text-primary transition-colors hover:text-primary/80"
                                            >
                                                Compare pricing
                                            </a>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                <Pricing offers={offers} />

                {/* Selected work */}
                <section className="overflow-hidden bg-black py-20 md:py-28">
                    <div className="mx-auto mb-12 max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col items-end justify-between gap-6 text-center md:flex-row md:text-left">
                            <div className="mx-auto max-w-2xl md:mx-0">
                                <h2 className="mb-4 font-headline text-4xl font-bold text-white md:text-5xl">
                                    Selected builds
                                </h2>
                                <TextReveal>
                                    <p className="text-lg text-neutral-400">
                                        A few systems we have shipped — from AI-assisted product
                                        experiences to conversion-focused storefronts.
                                    </p>
                                </TextReveal>
                            </div>
                            <div className="mx-auto md:mx-0">
                                <Button
                                    asChild
                                    variant="outline"
                                    className="border-neutral-700 text-neutral-300 hover:bg-neutral-800 hover:text-white"
                                >
                                    <Link href="/portfolio">
                                        View full portfolio <ArrowRight className="ml-2 h-4 w-4" />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>

                    <FocusCards items={portfolioItems.slice(0, 3)} />
                </section>

                <Timeline />

                {/* Why SaaSNext */}
                <section className="bg-[#050505] py-20 md:py-28">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto max-w-3xl text-center">
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.25em] text-primary">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Why SaaSNext
                            </div>
                            <h2 className="font-headline text-4xl font-bold text-white md:text-5xl">
                                Built to be handed over, not held hostage.
                            </h2>
                            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-neutral-400">
                                The difference is not the model. It is the scope, the guardrails, and
                                what you own when the project ends.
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
                            {faqs.map((faq, index) => (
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

                <CTASection />
            </div>
        </>
    );
}
