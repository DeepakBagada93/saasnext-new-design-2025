import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Activity, ArrowLeft, ArrowUpRight, Target } from 'lucide-react';

import Image from '@/Components/site/Image';
import { SeoHead } from '@/Components/site/SeoHead';
import { portfolioItems } from '@/lib/data';

export default function PortfolioDetail({ id }: { id: string }) {
    const item = portfolioItems.find((portfolio) => portfolio.id === id);

    if (!item) {
        return (
            <>
                <SeoHead
                    title="Project Not Found — SaaSNext"
                    description="This SaaSNext case study may have moved. Browse our full AI engineering and web development portfolio."
                />
                <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
                    <p className="font-mono text-sm uppercase tracking-[0.3em] text-accent">404</p>
                    <h1 className="font-headline text-4xl font-bold md:text-5xl">
                        Project not found
                    </h1>
                    <p className="max-w-md text-muted-foreground">
                        This case study may have moved. Browse our full portfolio to see the latest
                        work.
                    </p>
                    <Link
                        href="/portfolio"
                        className="rounded-2xl bg-accent px-8 py-4 text-xs font-black uppercase tracking-[0.2em] text-white transition-all hover:bg-accent/90"
                    >
                        Back to Portfolio
                    </Link>
                </div>
            </>
        );
    }

    return (
        <>
            <SeoHead
                title={`${item.title} — Case Study`}
                description={`${item.solution} ${item.results}`}
            />

            <div className="relative min-h-screen overflow-hidden bg-neutral-950">
                <div className="absolute inset-0 bg-[#050505]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#f26a2e15,transparent_50%)]" />
                <div className="pointer-events-none absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.01]" />

                <div className="relative z-10 px-4 py-8 sm:px-6 md:py-12 lg:px-8">
                    <div className="mx-auto max-w-5xl">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.4 }}
                        >
                            <Link
                                href="/portfolio"
                                className="group mb-8 inline-flex items-center gap-2 text-sm text-neutral-400 transition-colors hover:text-white md:mb-12"
                            >
                                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                                Back to Portfolio
                            </Link>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="mb-8 overflow-hidden rounded-[2rem] border border-white/5 bg-white/[0.02] md:mb-12"
                        >
                            <div className="aspect-[16/9] w-full overflow-hidden">
                                {item.image ? (
                                    <Image
                                        src={item.image.imageUrl}
                                        alt={item.title}
                                        data-ai-hint={item.image.imageHint}
                                        width={1200}
                                        height={675}
                                        className="h-full w-full object-cover"
                                    />
                                ) : null}
                            </div>
                        </motion.div>

                        <div className="grid grid-cols-1 gap-6 md:gap-8 lg:grid-cols-12">
                            <div className="space-y-6 md:space-y-8 lg:col-span-8">
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: 0.2 }}
                                    className="rounded-[2rem] border border-white/5 bg-white/[0.02] p-6 sm:p-8 md:p-10"
                                >
                                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-3 py-1">
                                        <Activity className="h-3 w-3 text-accent" />
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">
                                            {item.service}
                                        </span>
                                    </div>
                                    <h1 className="mb-4 font-headline text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl lg:text-5xl">
                                        {item.title}
                                    </h1>

                                    <div className="space-y-8 md:space-y-10">
                                        <div>
                                            <h3 className="mb-3 flex items-center gap-2 font-headline text-sm font-bold uppercase tracking-widest text-accent">
                                                <Target className="h-4 w-4" />
                                                The Challenge
                                            </h3>
                                            <p className="text-sm leading-relaxed text-neutral-400 sm:text-base">
                                                {item.problem}
                                            </p>
                                        </div>
                                        <div>
                                            <h3 className="mb-3 flex items-center gap-2 font-headline text-sm font-bold uppercase tracking-widest text-accent">
                                                Our Solution
                                            </h3>
                                            <p className="text-sm leading-relaxed text-neutral-400 sm:text-base">
                                                {item.solution}
                                            </p>
                                        </div>
                                        <div>
                                            <h3 className="mb-3 flex items-center gap-2 font-headline text-sm font-bold uppercase tracking-widest text-accent">
                                                <Activity className="h-4 w-4" />
                                                The Results
                                            </h3>
                                            <p className="text-sm leading-relaxed text-neutral-400 sm:text-base">
                                                {item.results}
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            </div>

                            <div className="space-y-6 lg:col-span-4">
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: 0.3 }}
                                    className="relative overflow-hidden rounded-[2rem] border border-white/5 bg-accent/5 p-6 sm:p-8"
                                >
                                    <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/20 blur-[80px]" />
                                    <div className="relative z-10 space-y-6">
                                        <h3 className="font-headline text-sm font-bold uppercase tracking-widest text-accent">
                                            Project Info
                                        </h3>
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-neutral-500">
                                                    Service
                                                </p>
                                                <p className="mt-1 text-sm font-medium text-white">
                                                    {item.service}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-neutral-500">
                                                    Category
                                                </p>
                                                <p className="mt-1 text-sm font-medium text-white">
                                                    {item.niche}
                                                </p>
                                            </div>
                                        </div>
                                        {item.url && item.url !== '#' ? (
                                            <a
                                                href={item.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-xs font-black uppercase tracking-[0.2em] text-white transition-all hover:bg-accent/90"
                                            >
                                                View Live Project
                                                <ArrowUpRight className="h-4 w-4" />
                                            </a>
                                        ) : null}
                                    </div>
                                </motion.div>

                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: 0.4 }}
                                    className="space-y-4 rounded-[2rem] border border-white/5 bg-white/[0.02] p-6 sm:p-8"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">
                                            Tech Stack
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase'].map(
                                            (tech) => (
                                                <span
                                                    key={tech}
                                                    className="rounded-lg border border-white/5 bg-white/[0.03] px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-neutral-500"
                                                >
                                                    {tech}
                                                </span>
                                            ),
                                        )}
                                    </div>
                                </motion.div>
                            </div>
                        </div>

                        <motion.div
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            className="mt-12 text-center md:mt-16"
                        >
                            <Link
                                href="/portfolio"
                                className="inline-flex items-center gap-2 rounded-2xl border border-white/5 bg-white/[0.02] px-8 py-4 text-xs font-black uppercase tracking-[0.2em] text-white transition-all hover:bg-white/10"
                            >
                                View All Projects
                                <ArrowUpRight className="h-4 w-4" />
                            </Link>
                        </motion.div>
                    </div>
                </div>
            </div>
        </>
    );
}
