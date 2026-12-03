import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle,
    Code,
    DraftingCompass,
    Handshake,
    Rocket,
    Search,
    Target,
} from 'lucide-react';

import { AboutSections } from '@/Components/site/about-sections';
import { AnimatedHeadline } from '@/Components/site/animated-headline';
import Image from '@/Components/site/Image';
import { SeoHead } from '@/Components/site/SeoHead';
import { TextReveal } from '@/Components/site/text-reveal';
import { Button } from '@/Components/site/ui/button';
import { Card } from '@/Components/site/ui/card';
import { techStack } from '@/lib/data';

const coreValues = [
    {
        icon: <Handshake className="h-8 w-8 text-primary" />,
        title: 'Partnership',
        description:
            "We're more than a vendor; we're an extension of your team, deeply invested in your success.",
    },
    {
        icon: <Target className="h-8 w-8 text-primary" />,
        title: 'Results-Driven',
        description:
            'Your goals are our metric for success. We focus on delivering measurable outcomes, not just outputs.',
    },
    {
        icon: <CheckCircle className="h-8 w-8 text-primary" />,
        title: 'Transparency',
        description:
            'We believe in open communication, clear timelines, and building relationships based on trust.',
    },
];

const whyChooseUsItems = [
    {
        title: 'Gujarat & Global SEO/GEO Authority',
        description:
            'Our team serves clients locally in Junagadh, Ahmedabad, Gandhinagar, and Rajkot, and globally in the US, UK, and Dubai. We understand both local nuances and international search standards.',
    },
    {
        title: 'High-ROI Autonomous AI Infrastructure',
        description:
            "We don't do one-size-fits-all. Every custom AI agent, MCP server, and agentic website is engineered for measurable operational leverage and transparent fixed-scope ROI.",
    },
    {
        title: 'Leading AI Automation & Citations',
        description:
            'We implement robust schema markup, citation-rich assets, and local SEO citations to secure top positions on Google Maps and AI Overviews.',
    },
];

const processSteps = [
    {
        icon: <Search className="h-8 w-8 text-primary" />,
        title: 'Discovery & Strategy',
        description: 'We dive deep into your goals and market to build a data-driven strategy.',
    },
    {
        icon: <DraftingCompass className="h-8 w-8 text-primary" />,
        title: 'Design & Prototyping',
        description: 'We create intuitive, user-centric designs and mockups for your approval.',
    },
    {
        icon: <Code className="h-8 w-8 text-primary" />,
        title: 'Development & QA',
        description: 'We build your project using modern tech, with rigorous testing for quality.',
    },
    {
        icon: <Rocket className="h-8 w-8 text-primary" />,
        title: 'Launch & Optimization',
        description:
            'We deploy your project and monitor its performance for continuous improvement.',
    },
];

export default function About() {
    return (
        <>
            <SeoHead
                title="About SaaSNext — Best AI Engineering & Website Development Company in Gujarat, India"
                description="Meet SaaSNext, founded by Deepak Bagada in Junagadh, Gujarat, India. We build high-ROI autonomous AI agents, agentic websites, MCP servers, and automation systems worldwide."
            />

            <div className="flex flex-col">
                <section className="pb-20 pt-32 md:pb-28 md:pt-48">
                    <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
                        <div className="space-y-6">
                            <AnimatedHeadline
                                words={['Automate', 'Innovate', 'Grow']}
                                prefix="We're SaaSNext. We help you"
                                suffix="."
                                className="font-headline text-5xl font-bold tracking-tighter md:text-7xl"
                            />
                            <TextReveal>
                                <p className="text-xl text-muted-foreground md:text-2xl">
                                    A passionate, Gujarat-based AI Engineering &amp; Autonomous Business OS
                                    company serving Junagadh, Ahmedabad, Gandhinagar, and global
                                    markets (USA, UK, Dubai). We craft high-performance, high-ROI
                                    autonomous AI infrastructure, custom web apps, and automated
                                    workflows that drive measurable growth.
                                </p>
                            </TextReveal>
                        </div>
                        <div className="relative h-96 w-full">
                            <Image
                                src="/saasnext-website-development.png"
                                alt="SaaSNext Team - Best Web Developers in Junagadh"
                                data-ai-hint="team photo"
                                fill
                                className="rounded-lg object-cover shadow-lg"
                            />
                        </div>
                    </div>
                </section>

                <AboutSections />

                <section className="py-20 md:py-28">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto max-w-3xl text-center">
                            <h2 className="font-headline text-4xl font-bold md:text-5xl">
                                Our Core Values
                            </h2>
                            <TextReveal>
                                <p className="mt-4 text-lg text-muted-foreground">
                                    These are the principles that guide every project, partnership, and
                                    decision we make as the best AI and digital marketing agency in
                                    Junagadh, Ahmedabad, and globally.
                                </p>
                            </TextReveal>
                        </div>
                        <div className="mt-16 grid gap-8 md:grid-cols-3">
                            {coreValues.map((value) => (
                                <Card
                                    key={value.title}
                                    className="border-t-4 border-primary p-8 text-center"
                                >
                                    {value.icon}
                                    <h3 className="mt-4 font-headline text-2xl font-bold">
                                        {value.title}
                                    </h3>
                                    <p className="mt-2 text-muted-foreground">{value.description}</p>
                                </Card>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="bg-card py-20 text-center md:py-28">
                    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                        <h2 className="font-headline text-4xl font-bold md:text-5xl">
                            Why Choose SaaSNext?
                        </h2>
                        <div className="mt-8 grid gap-8 text-left md:grid-cols-3">
                            {whyChooseUsItems.map((item, index) => (
                                <div key={item.title} className="flex gap-4">
                                    <div className="mt-1 text-2xl font-bold text-primary">
                                        0{index + 1}
                                    </div>
                                    <div>
                                        <h3 className="font-headline text-xl font-semibold">
                                            {item.title}
                                        </h3>
                                        <p className="mt-1 text-muted-foreground">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Button asChild size="lg" variant="accent" className="mt-12">
                            <Link href="/contact">
                                Work With Us <ArrowRight className="ml-2 h-5 w-5" />
                            </Link>
                        </Button>
                    </div>
                </section>

                <section className="bg-primary py-20 text-primary-foreground md:py-28">
                    <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
                        <h2 className="mb-8 font-headline text-3xl font-bold md:text-4xl">
                            Our Mission
                        </h2>
                        <blockquote className="text-2xl font-medium leading-relaxed md:text-4xl">
                            "To empower businesses in Junagadh, Ahmedabad, Gandhinagar, Gujarat, and
                            across the globe with cutting-edge digital solutions that bridge the gap
                            between human creativity and artificial intelligence."
                        </blockquote>
                    </div>
                </section>

                <section className="py-20 md:py-28">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto mb-16 max-w-3xl text-center">
                            <h2 className="font-headline text-4xl font-bold md:text-5xl">
                                Our Technology Stack
                            </h2>
                            <TextReveal>
                                <p className="mt-4 text-lg text-muted-foreground">
                                    We use the latest tools and frameworks to build fast, secure, and
                                    scalable solutions.
                                </p>
                            </TextReveal>
                        </div>

                        <div className="grid gap-12 md:grid-cols-3">
                            {[
                                { title: 'Frontend & UI', items: techStack.frontend },
                                { title: 'Backend & Database', items: techStack.backend },
                                { title: 'AI & Infrastructure', items: techStack.aiAndDeployment },
                            ].map((group) => (
                                <div key={group.title} className="space-y-6">
                                    <h3 className="border-b pb-4 text-2xl font-bold">{group.title}</h3>
                                    <ul className="space-y-3">
                                        {group.items.map((tech) => (
                                            <li key={tech.name} className="flex items-start gap-3">
                                                <CheckCircle className="mt-1 h-5 w-5 shrink-0 text-primary" />
                                                <div>
                                                    <span className="font-semibold">{tech.name}</span>
                                                    <p className="text-sm text-muted-foreground">
                                                        {tech.description}
                                                    </p>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="bg-card py-20 md:py-28">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto max-w-3xl text-center">
                            <h2 className="font-headline text-4xl font-bold md:text-5xl">
                                Our Proven Process
                            </h2>
                            <TextReveal>
                                <p className="mt-4 text-lg text-muted-foreground">
                                    We follow a transparent, four-step process to ensure project
                                    success and keep you involved at every stage of your web
                                    development or marketing journey.
                                </p>
                            </TextReveal>
                        </div>
                        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                            {processSteps.map((step) => (
                                <Card key={step.title} className="p-6 text-center">
                                    {step.icon}
                                    <h3 className="mt-4 font-headline text-xl font-bold">
                                        {step.title}
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {step.description}
                                    </p>
                                </Card>
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
