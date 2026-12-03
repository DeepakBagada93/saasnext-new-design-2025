import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Activity, ArrowRight, Code2 } from 'lucide-react';

import { AnimatedHeadline } from '@/Components/site/animated-headline';
import { PortfolioGallery } from '@/Components/site/portfolio-gallery';
import { SeoHead } from '@/Components/site/SeoHead';
import { TextReveal } from '@/Components/site/text-reveal';
import { portfolioItems } from '@/lib/data';

export default function Portfolio() {
    const webItems = portfolioItems.filter((item) => !['Social Media'].includes(item.niche));

    return (
        <>
            <SeoHead
                title="Portfolio — Website Development & AI Automation Case Studies"
                description="Explore SaaSNext case studies across AI automation, e-commerce, healthcare, hospitality, and high-converting website development in Gujarat, India & worldwide."
            />

            <div className="relative overflow-hidden bg-neutral-950">
                <div className="absolute inset-0 bg-[#050505]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#f26a2e15,transparent_50%)]" />
                <div className="pointer-events-none absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.01]" />

                <div className="relative z-10 px-4 py-12 sm:px-6 md:py-20 lg:px-8">
                    <section className="mx-auto max-w-4xl pt-16 text-center md:pt-24">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-3 py-1">
                                <Activity className="h-3 w-3 text-accent" />
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">
                                    Our Work
                                </span>
                            </div>
                        </motion.div>
                        <AnimatedHeadline
                            words={['Results', 'Growth', 'Success']}
                            prefix="Case Studies that Demonstrate"
                            suffix="."
                            className="font-headline text-4xl font-bold tracking-tighter text-white sm:text-5xl md:text-7xl"
                        />
                        <TextReveal>
                            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-neutral-400 sm:text-lg md:text-xl">
                                We take pride in the solutions we've delivered. Explore some of our
                                success stories and the measurable impact we've had for our clients.
                            </p>
                        </TextReveal>
                    </section>

                    <section id="websites" className="mx-auto mt-24 max-w-7xl md:mt-32">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="mb-12 text-center md:mb-16"
                        >
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-3 py-1">
                                <Code2 className="h-3 w-3 text-accent" />
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">
                                    Web Development
                                </span>
                            </div>
                            <h2 className="font-headline text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
                                Web Development <span className="text-accent">Showcase</span>
                            </h2>
                            <TextReveal>
                                <p className="mx-auto mt-3 max-w-2xl text-base text-neutral-400 sm:text-lg">
                                    Interactive and performant websites that drive business goals.
                                </p>
                            </TextReveal>
                        </motion.div>
                        <PortfolioGallery items={webItems} />
                    </section>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mt-24 pb-12 text-center md:mt-32"
                    >
                        <div className="relative mx-auto max-w-2xl overflow-hidden rounded-[2.5rem] border border-white/5 bg-white/[0.02] p-8 md:p-12">
                            <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-accent/10 blur-[100px]" />
                            <div className="relative z-10">
                                <h3 className="mb-4 font-headline text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
                                    Ready to Build Your{' '}
                                    <span className="text-accent">Success Story</span>?
                                </h3>
                                <p className="mx-auto mb-8 max-w-lg text-neutral-400">
                                    Let's create something amazing together. Get in touch for a free
                                    consultation.
                                </p>
                                <Link
                                    href="/contact"
                                    className="inline-flex items-center gap-2 rounded-2xl bg-accent px-8 py-4 text-xs font-black uppercase tracking-[0.2em] text-white transition-all hover:bg-accent/90"
                                >
                                    Start Your Project
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </>
    );
}
