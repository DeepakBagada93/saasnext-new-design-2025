import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowRight, CalendarClock, Mail, Phone, Send } from 'lucide-react';
import { FormEvent, useEffect } from 'react';

import { TextReveal } from '@/Components/site/text-reveal';
import { Button } from '@/Components/site/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/Components/site/ui/card';
import { Input } from '@/Components/site/ui/input';
import { Label } from '@/Components/site/ui/label';
import { Textarea } from '@/Components/site/ui/textarea';
import { toast } from '@/hooks/use-toast';

const serviceOptions = [
    'Agentic website',
    'AI agent',
    'AI automation',
    'MCP server',
    'Store product',
    'Not sure yet',
];

const budgetOptions = [
    'Under ₹50,000',
    '₹50,000 – ₹1,50,000',
    '₹1,50,000 – ₹3,00,000',
    '₹3,00,000+',
    'Need guidance',
];

const timelineOptions = ['As soon as possible', 'In 1–3 months', 'In 3–6 months', 'Just exploring'];

const selectClassName =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

export default function Contact({ flash }: { flash?: { success?: string; error?: string } }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        company: '',
        service: '',
        budget: '',
        timeline: '',
        message: '',
    });

    useEffect(() => {
        if (flash?.success) {
            toast({ title: 'Message Sent!', description: flash.success });
        }
        if (flash?.error) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: flash.error,
            });
        }
    }, [flash?.success, flash?.error]);

    const submit = (event: FormEvent) => {
        event.preventDefault();

        post('/contact', {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    return (
        <>
            <Head title="Contact — Start an Agentic Website, AI Agent or Automation Project">
                <meta
                    name="description"
                    content="Tell SaaSNext what you want to build: an agentic website, a production AI agent, or a business automation. Share your scope, budget and timeline for a fixed quote."
                />
            </Head>

            <div className="px-4 py-12 sm:px-6 md:py-20 lg:px-8">
                <section className="mx-auto max-w-3xl pt-20 text-center md:pt-28">
                    <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
                        Start a project
                    </span>
                    <h1 className="font-headline text-4xl font-bold tracking-tight md:text-6xl">
                        Tell us what you want to{' '}
                        <span className="text-accent">automate.</span>
                    </h1>
                    <TextReveal>
                        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
                            Share the workflow, the website, or the agent you have in mind. We reply
                            with a scope, a fixed price, and a timeline — usually within one business
                            day.
                        </p>
                    </TextReveal>
                </section>

                <div className="mx-auto mt-16 grid max-w-6xl gap-12 md:grid-cols-2">
                    <Card className="md:col-span-1">
                        <CardHeader>
                            <CardTitle className="font-headline text-2xl">Project brief</CardTitle>
                            <CardDescription>
                                The more context you give, the more precise the quote. No sales
                                sequence, no discovery-call maze.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-4">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input
                                            id="name"
                                            value={data.name}
                                            onChange={(event) => setData('name', event.target.value)}
                                            placeholder="Your name"
                                            required
                                        />
                                        {errors.name ? (
                                            <p className="text-xs text-red-400">{errors.name}</p>
                                        ) : null}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Work email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(event) => setData('email', event.target.value)}
                                            placeholder="you@company.com"
                                            required
                                        />
                                        {errors.email ? (
                                            <p className="text-xs text-red-400">{errors.email}</p>
                                        ) : null}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="company">Company (optional)</Label>
                                    <Input
                                        id="company"
                                        value={data.company}
                                        onChange={(event) => setData('company', event.target.value)}
                                        placeholder="Company name"
                                    />
                                    {errors.company ? (
                                        <p className="text-xs text-red-400">{errors.company}</p>
                                    ) : null}
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="service">What do you need?</Label>
                                        <select
                                            id="service"
                                            value={data.service}
                                            onChange={(event) => setData('service', event.target.value)}
                                            className={selectClassName}
                                        >
                                            <option value="">Select one</option>
                                            {serviceOptions.map((option) => (
                                                <option key={option} value={option}>
                                                    {option}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.service ? (
                                            <p className="text-xs text-red-400">{errors.service}</p>
                                        ) : null}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="budget">Budget</Label>
                                        <select
                                            id="budget"
                                            value={data.budget}
                                            onChange={(event) => setData('budget', event.target.value)}
                                            className={selectClassName}
                                        >
                                            <option value="">Select a range</option>
                                            {budgetOptions.map((option) => (
                                                <option key={option} value={option}>
                                                    {option}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.budget ? (
                                            <p className="text-xs text-red-400">{errors.budget}</p>
                                        ) : null}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="timeline">Timeline</Label>
                                    <select
                                        id="timeline"
                                        value={data.timeline}
                                        onChange={(event) => setData('timeline', event.target.value)}
                                        className={selectClassName}
                                    >
                                        <option value="">Select a timeline</option>
                                        {timelineOptions.map((option) => (
                                            <option key={option} value={option}>
                                                {option}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.timeline ? (
                                        <p className="text-xs text-red-400">{errors.timeline}</p>
                                    ) : null}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="message">What should it do?</Label>
                                    <Textarea
                                        id="message"
                                        value={data.message}
                                        onChange={(event) => setData('message', event.target.value)}
                                        placeholder="Describe the workflow, the tools you use, and what success looks like."
                                        required
                                        rows={5}
                                    />
                                    {errors.message ? (
                                        <p className="text-xs text-red-400">{errors.message}</p>
                                    ) : null}
                                </div>

                                <Button
                                    type="submit"
                                    variant="accent"
                                    disabled={processing}
                                    className="w-full"
                                >
                                    <Send className="mr-2 h-4 w-4" />
                                    {processing ? 'Sending…' : 'Send project brief'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <div className="space-y-8">
                        <div>
                            <h2 className="font-headline text-3xl font-bold">Prefer to talk first?</h2>
                            <p className="mt-3 text-muted-foreground">
                                Book a 30-minute strategy call and we will map the smallest build that
                                produces a measurable result.
                            </p>
                            <Button asChild variant="outline" className="mt-5 rounded-full">
                                <Link href="/book">
                                    <CalendarClock className="mr-2 h-4 w-4" />
                                    Book a strategy call
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </div>

                        <div>
                            <h2 className="font-headline text-3xl font-bold">Contact</h2>
                            <div className="mt-4 space-y-4 text-lg">
                                <div className="flex items-center space-x-4">
                                    <Mail className="h-6 w-6 text-primary" />
                                    <a
                                        href="mailto:connect@saasnext.in"
                                        className="text-muted-foreground hover:text-primary"
                                    >
                                        connect@saasnext.in
                                    </a>
                                </div>
                                <div className="flex items-center space-x-4">
                                    <Phone className="h-6 w-6 text-primary" />
                                    <a
                                        href="tel:+917016179234"
                                        className="text-muted-foreground hover:text-primary"
                                    >
                                        +91 7016179234
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="font-headline text-2xl font-bold">Where we work</h3>
                            <TextReveal>
                                <p className="mt-2 text-muted-foreground">
                                    Based in Junagadh, Gujarat. We deliver remotely for clients across
                                    India, the US, the UK and the UAE, with async updates and a weekly
                                    demo.
                                </p>
                            </TextReveal>
                        </div>

                        <div className="border-t pt-8">
                            <h3 className="mb-4 font-headline text-2xl font-bold">What we build</h3>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    'Agentic websites',
                                    'AI agents',
                                    'AI automation',
                                    'MCP servers',
                                    'AI store products',
                                    'GEO & content',
                                ].map((item) => (
                                    <span
                                        key={item}
                                        className="rounded-full bg-muted px-3 py-1 text-sm"
                                    >
                                        {item}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="border-t pt-8">
                            <h3 className="mb-4 font-headline text-2xl font-bold">Office hours</h3>
                            <ul className="space-y-2 text-muted-foreground">
                                <li className="flex justify-between">
                                    <span>Monday - Friday</span> <span>9:00 AM - 7:00 PM</span>
                                </li>
                                <li className="flex justify-between">
                                    <span>Saturday</span> <span>10:00 AM - 4:00 PM</span>
                                </li>
                                <li className="flex justify-between">
                                    <span>Sunday</span> <span>Closed</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
