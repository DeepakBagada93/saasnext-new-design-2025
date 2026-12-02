import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Bot, CheckCircle, Cpu, Globe, ShieldCheck, Sparkles, Zap } from 'lucide-react';

import { CTASection } from '@/Components/site/cta-section';
import { TextReveal } from '@/Components/site/text-reveal';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/Components/site/ui/accordion';
import { Button } from '@/Components/site/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/site/ui/card';

interface Capability {
    title: string;
    description: string;
}

interface ProcessStep {
    title: string;
    description: string;
}

interface Faq {
    question: string;
    answer: string;
}

interface ServiceLandingProps {
    slug: string;
    eyebrow: string;
    title: string;
    headline: string;
    description: string;
    icon: string;
    outcomes: string[];
    capabilities: Capability[];
    process: ProcessStep[];
    faqs: Faq[];
}

const iconMap: Record<string, typeof Bot> = {
    Bot,
    Globe,
    Cpu,
    Zap,
    ShieldCheck,
};

export default function ServiceLanding({
    slug,
    eyebrow,
    title,
    headline,
    description,
    icon,
    outcomes,
    capabilities,
    process,
    faqs,
}: ServiceLandingProps) {
    const Icon = iconMap[icon] ?? Sparkles;

    const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Service',
                name: title,
                description,
                serviceType: eyebrow,
                provider: {
                    '@type': 'Organization',
                    name: 'SaaSNext',
                    url: 'https://saasnext.in',
                },
                areaServed: ['IN', 'US', 'GB', 'AE', 'SG'],
                url: `https://saasnext.in/${slug}`,
            },
            {
                '@type': 'FAQPage',
                mainEntity: faqs.map((faq) => ({
                    '@type': 'Question',
                    name: faq.question,
                    acceptedAnswer: {
                        '@type': 'Answer',
                        text: faq.answer,
                    },
                })),
            },
        ],
    };

    return (
        <>
            <Head title={title}>
                <meta name="description" content={description} />
                <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
            </Head>

            <div className="relative overflow-hidden bg-black text-white">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(242,106,46,0.16),transparent_55%)]" />
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#1f1f1f_1px,transparent_1px),linear-gradient(to_bottom,#1f1f1f_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

                <section className="relative z-10 px-4 pb-20 pt-32 sm:px-6 md:pb-28 md:pt-44 lg:px-8">
                    <div className="mx-auto max-w-5xl">
                        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-4 py-2 font-mono text-xs uppercase tracking-[0.25em] text-accent backdrop-blur-sm">
                            <Icon className="h-3.5 w-3.5" />
                            {eyebrow}
                        </div>

                        <h1 className="max-w-4xl font-headline text-5xl font-bold leading-[0.95] tracking-tight md:text-7xl">
                            {headline}
                        </h1>

                        <TextReveal>
                            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-neutral-400 md:text-xl">
                                {description}
                            </p>
                        </TextReveal>

                        <div className="mt-10 flex flex-wrap gap-3">
                            <Button asChild variant="accent" size="lg" className="rounded-full px-7">
                                <Link href="/book">
                                    Book a strategy call <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                size="lg"
                                className="rounded-full border-white/15 bg-white/[0.02] px-7"
                            >
                                <Link href="/contact">Talk to an engineer</Link>
                            </Button>
                        </div>

                        <div className="mt-14 grid gap-3 sm:grid-cols-3">
                            {outcomes.map((outcome) => (
                                <div
                                    key={outcome}
                                    className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-sm leading-relaxed text-neutral-300"
                                >
                                    <CheckCircle className="mb-2 h-4 w-4 text-primary" />
                                    {outcome}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="relative z-10 border-t border-white/5 px-4 py-20 sm:px-6 md:py-28 lg:px-8">
                    <div className="mx-auto max-w-7xl">
                        <div className="mb-12 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                            <div>
                                <span className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
                                    What we build
                                </span>
                                <h2 className="mt-3 font-headline text-3xl font-bold md:text-5xl">
                                    Capabilities
                                </h2>
                            </div>
                            <p className="max-w-md text-sm leading-relaxed text-neutral-400">
                                Every engagement is scoped around a measurable outcome, not a list of
                                deliverables.
                            </p>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                            {capabilities.map((capability, index) => (
                                <Card
                                    key={capability.title}
                                    className="border-white/5 bg-white/[0.02] transition-colors hover:border-accent/30"
                                >
                                    <CardHeader>
                                        <span className="font-mono text-xs text-accent/60">
                                            0{index + 1}
                                        </span>
                                        <CardTitle className="font-headline text-xl">
                                            {capability.title}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm leading-relaxed text-neutral-400">
                                            {capability.description}
                                        </p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="relative z-10 border-t border-white/5 px-4 py-20 sm:px-6 md:py-28 lg:px-8">
                    <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-12">
                        <div className="lg:col-span-4">
                            <span className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
                                How it works
                            </span>
                            <h2 className="mt-3 font-headline text-3xl font-bold md:text-5xl">
                                A calm, phased rollout.
                            </h2>
                            <p className="mt-4 text-sm leading-relaxed text-neutral-400">
                                No black boxes. You see the architecture, test results and costs before
                                anything goes live.
                            </p>
                            <Button asChild variant="link" className="mt-6 px-0 text-primary">
                                <Link href={`/services#${slug}`}>
                                    Explore all services <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </div>

                        <div className="space-y-4 lg:col-span-8">
                            {process.map((step, index) => (
                                <div
                                    key={step.title}
                                    className="flex gap-5 rounded-2xl border border-white/5 bg-white/[0.02] p-5 sm:p-6"
                                >
                                    <span className="font-mono text-lg text-accent/60">
                                        0{index + 1}
                                    </span>
                                    <div>
                                        <h3 className="font-headline text-lg font-bold">{step.title}</h3>
                                        <p className="mt-1 text-sm leading-relaxed text-neutral-400">
                                            {step.description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="relative z-10 border-t border-white/5 px-4 py-20 sm:px-6 md:py-28 lg:px-8">
                    <div className="mx-auto max-w-3xl">
                        <h2 className="mb-10 text-center font-headline text-3xl font-bold md:text-5xl">
                            Common questions
                        </h2>
                        <Accordion type="single" collapsible className="w-full">
                            {faqs.map((faq, index) => (
                                <AccordionItem key={faq.question} value={`item-${index}`}>
                                    <AccordionTrigger className="text-left text-lg font-semibold">
                                        {faq.question}
                                    </AccordionTrigger>
                                    <AccordionContent className="text-base text-neutral-400">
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
