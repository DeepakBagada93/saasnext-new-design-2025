import { Button } from '@/Components/site/ui/button';
import { motion } from 'framer-motion';
import { ArrowRight, Bot, Cpu, Sparkles, Store, Zap } from 'lucide-react';
import { Link } from '@inertiajs/react';

const offerCards = [
    {
        href: '/store?category=ai_skill',
        icon: Sparkles,
        title: 'AI Skill Packs',
        description: 'Plug-and-play SKILL.md packs for Antigravity, Claude & Cursor.',
        tone: 'primary',
    },
    {
        href: '/store?category=mcp_server',
        icon: Cpu,
        title: 'MCP Servers',
        description: 'Production TypeScript servers with guardrails & RBAC.',
        tone: 'accent',
    },
    {
        href: '/store?category=ai_automation',
        icon: Zap,
        title: 'Automation Kits',
        description: 'Importable n8n & WhatsApp lead qualification blueprints.',
        tone: 'primary',
    },
    {
        href: '/store/all-access-skill-vault',
        icon: Bot,
        title: 'All-Access Vault',
        description: 'Unlock every skill, MCP server & 1 year of new drops.',
        tone: 'accent',
    },
] as const;

export function HeroAI() {
    return (
        <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black pb-12 md:pb-20">
            {/* Creative Glowing Backgrounds & Gradients */}
            <div className="absolute inset-0 z-0">
                {/* Radial Glow Center */}
                <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(circle,rgba(242,106,46,0.12)_0%,transparent_60%)] md:h-[900px] md:w-[900px]" />

                {/* Noise/Texture Overlay */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] mix-blend-soft-light" />

                {/* Shifting Gradient Glow 1 */}
                <motion.div
                    animate={{
                        x: [0, 40, -40, 0],
                        y: [0, -30, 30, 0],
                        scale: [1, 1.1, 0.9, 1],
                    }}
                    transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
                    className="transform-gpu will-change-transform absolute left-10 top-10 h-[250px] w-[250px] rounded-full bg-primary/10 opacity-30 blur-[90px] md:left-20 md:top-20 md:h-[450px] md:w-[450px] md:opacity-40 md:blur-[140px]"
                />

                {/* Shifting Gradient Glow 2 */}
                <motion.div
                    animate={{
                        x: [0, -40, 40, 0],
                        y: [0, 30, -30, 0],
                        scale: [1, 0.9, 1.1, 1],
                    }}
                    transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
                    className="transform-gpu will-change-transform absolute bottom-10 right-10 h-[250px] w-[250px] rounded-full bg-accent/10 opacity-20 blur-[90px] md:bottom-20 md:right-20 md:h-[450px] md:w-[450px] md:opacity-30 md:blur-[140px]"
                />

                {/* Cybernetic Tech Grid lines */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#141414_1px,transparent_1px),linear-gradient(to_bottom,#141414_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-40 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_80%,transparent_100%)]" />
            </div>

            {/* Navigation Header Spacer to prevent overlap on all devices */}
            <div className="h-32 w-full shrink-0 sm:h-36 md:h-44" />

            <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-grow items-center px-4 sm:px-6 lg:px-8">
                <div className="grid w-full items-center gap-12 lg:grid-cols-12 lg:gap-8">
                    {/* Left Column: Heading, Info, Actions */}
                    <div className="space-y-8 text-center lg:col-span-7 lg:text-left">
                        {/* Store badge */}
                        <Link
                            href="/store"
                            className="mx-auto inline-block rounded-full focus-visible:outline-none lg:mx-0"
                        >
                            <motion.div
                                initial={{ opacity: 0, y: -12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                                className="group inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 font-mono text-xs text-primary backdrop-blur-md transition-colors hover:bg-primary/10 md:text-sm"
                            >
                                <Store className="h-4 w-4 text-accent" />
                                <span>AI Skill Store — instant download via UPI</span>
                                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                            </motion.div>
                        </Link>

                        {/* Title with Gradient Highlights */}
                        <motion.h1
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                            className="font-headline text-4xl font-black leading-[1.05] tracking-tight text-white sm:text-5xl md:text-7xl will-change-transform"
                        >
                            AI Skills, MCP Servers{' '}
                            <br className="hidden sm:block" />
                            &amp; Automation Kits{' '}
                            <span className="animate-gradient-x bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                                ready to ship.
                            </span>
                        </motion.h1>

                        {/* Subheading */}
                        <motion.p
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-400 sm:text-lg md:text-xl lg:mx-0 will-change-transform"
                        >
                            Skip months of prompt trial-and-error. Buy battle-tested AI skill packs,
                            n8n blueprints, and starter kits with instant Razorpay UPI &amp; USD
                            checkout.
                        </motion.p>

                        {/* Actions: Browse store and unlock vault */}
                        <motion.div
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                            className="flex flex-col justify-center gap-4 pt-2 sm:flex-row lg:justify-start"
                        >
                            <Button
                                asChild
                                size="lg"
                                className="flex items-center justify-center gap-2.5 rounded-xl border border-accent/20 bg-accent px-8 py-7 text-base font-bold text-white shadow-[0_0_25px_rgba(242,106,46,0.25)] transition-all duration-300 hover:bg-accent/90 hover:shadow-[0_0_35px_rgba(242,106,46,0.4)]"
                            >
                                <Link href="/store">
                                    <Store className="h-5 w-5" />
                                    Browse AI Skills
                                    <ArrowRight className="h-5 w-5" />
                                </Link>
                            </Button>

                            <Button
                                asChild
                                variant="outline"
                                size="lg"
                                className="rounded-xl border-white/10 bg-white/[0.02] px-8 py-7 text-base font-bold text-white backdrop-blur-sm transition-all duration-300 hover:bg-white/10"
                            >
                                <Link href="/store/all-access-skill-vault">
                                    Unlock All-Access Vault
                                </Link>
                            </Button>
                        </motion.div>

                        {/* Proof Row */}
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.65, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                            className="mx-auto grid max-w-md grid-cols-3 gap-4 border-t border-white/5 pt-8 lg:mx-0"
                        >
                            <div className="space-y-1">
                                <div className="text-xl font-black text-white sm:text-3xl">₹199+</div>
                                <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
                                    Skills from
                                </div>
                            </div>
                            <div className="space-y-1">
                                <div className="text-xl font-black text-white sm:text-3xl">UPI</div>
                                <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
                                    Instant checkout
                                </div>
                            </div>
                            <div className="space-y-1">
                                <div className="text-xl font-black text-white sm:text-3xl">100%</div>
                                <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
                                    Source ownership
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* Right Column: Offer grid */}
                    <div className="relative mx-auto mt-8 w-full max-w-md lg:col-span-5 lg:mt-0 lg:max-w-none">
                        {/* Glow Behind Visuals */}
                        <div className="pointer-events-none absolute -inset-1 rounded-[2.5rem] bg-gradient-to-tr from-primary/20 via-primary/10 to-accent/20 opacity-70 blur-2xl" />

                        {/* Visuals Container */}
                        <motion.div
                            initial={{ opacity: 0, y: 18, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                            className="transform-gpu will-change-transform relative z-10 rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-white/[0.03] to-white/[0.005] p-6 shadow-2xl backdrop-blur-2xl md:p-8"
                        >
                            <div className="grid grid-cols-2 gap-4">
                                {offerCards.map((card) => {
                                    const Icon = card.icon;
                                    const isAccent = card.tone === 'accent';

                                    return (
                                        <Link
                                            key={card.title}
                                            href={card.href}
                                            className={`group block space-y-3 rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 ${
                                                isAccent
                                                    ? 'border-accent/10 bg-accent/5 hover:border-accent/30 hover:bg-accent/10 focus-visible:ring-accent/50'
                                                    : 'border-primary/10 bg-primary/5 hover:border-primary/30 hover:bg-primary/10 focus-visible:ring-primary/50'
                                            }`}
                                        >
                                            <div
                                                className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-transform group-hover:scale-110 ${
                                                    isAccent
                                                        ? 'border-accent/20 bg-accent/10 text-accent'
                                                        : 'border-primary/20 bg-primary/10 text-primary'
                                                }`}
                                            >
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <h3 className="text-sm font-bold text-white">{card.title}</h3>
                                            <p className="text-[11px] leading-normal text-neutral-400">
                                                {card.description}
                                            </p>
                                        </Link>
                                    );
                                })}
                            </div>

                            <div className="mt-5 flex items-center justify-between rounded-xl border border-white/5 bg-black/40 px-4 py-3">
                                <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
                                    UPI · Cards · USD
                                </span>
                                <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
                                    Instant ZIP delivery
                                </span>
                            </div>
                        </motion.div>

                        {/* Decorative background glows */}
                        <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/20 opacity-50 blur-2xl" />
                        <div className="absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-accent/20 opacity-50 blur-2xl" />
                    </div>
                </div>
            </div>
        </section>
    );
}
