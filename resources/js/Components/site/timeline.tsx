import { motion } from 'framer-motion';
import { ClipboardCheck, Code2, Rocket, TrendingUp } from 'lucide-react';

const steps = [
    {
        icon: ClipboardCheck,
        title: 'Audit',
        description:
            'We map the workflow, check the data, and fix scope and price before work starts.',
    },
    {
        icon: Code2,
        title: 'Build',
        description:
            'We build in weekly increments with a working demo you can test — not a black box.',
    },
    {
        icon: Rocket,
        title: 'Launch',
        description:
            'We run the eval set, set up monitoring, and hand over the source and runbook.',
    },
    {
        icon: TrendingUp,
        title: 'Improve',
        description:
            'Optional care plan: monitor, patch, and add one improvement each month.',
    },
];

export const Timeline = () => {
    return (
        <section className="relative overflow-hidden bg-[#050505] py-20 md:py-32">
            <div className="pointer-events-none absolute inset-0 bg-grid-white/[0.04] bg-[size:30px_30px] [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />

            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="mb-16 text-center md:mb-24"
                >
                    <span className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
                        How it runs
                    </span>
                    <h2 className="mb-6 mt-4 font-headline text-4xl font-bold text-white md:text-5xl">
                        From first call to live system.
                    </h2>
                    <p className="mx-auto max-w-2xl text-lg text-neutral-400">
                        Four steps, no mystery. You see the scope, the demo, the eval results, and
                        the handover before the final invoice.
                    </p>
                </motion.div>

                <div className="relative">
                    {/* Desktop Horizontal Line */}
                    <div className="absolute left-0 top-[28px] hidden h-px w-full bg-white/10 md:block" />
                    {/* Mobile Vertical Line */}
                    <div className="absolute left-[28px] top-0 h-full w-px bg-white/10 md:hidden" />

                    <div className="grid grid-cols-1 gap-8 md:grid-cols-4 md:gap-4">
                        {steps.map((step, index) => (
                            <motion.div
                                key={step.title}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{ duration: 0.55, delay: index * 0.09, ease: [0.22, 1, 0.36, 1] }}
                                className="relative flex flex-row items-start gap-6 md:flex-col md:items-center md:gap-8 will-change-transform"
                            >
                                <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-[#050505] bg-primary text-white shadow-lg">
                                    <step.icon className="h-6 w-6" />
                                </div>

                                <div className="flex-1 pt-2 md:pt-0 md:text-center">
                                    <h3 className="mb-2 text-xl font-bold text-white">{step.title}</h3>
                                    <p className="text-sm leading-relaxed text-neutral-400">
                                        {step.description}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};
