import { Button } from '@/Components/site/ui/button';
import { ArrowRight, Bot, Cpu, Layers, Store, Zap } from 'lucide-react';
import { Link } from '@inertiajs/react';

const offerCards = [
    {
        href: '/store?category=ai_skill',
        icon: Layers,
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
            <div className="absolute inset-0 z-0">
                <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(circle,rgba(242,106,46,0.12)_0%,transparent_60%)] md:h-[900px] md:w-[900px]" />
                <div
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                        backgroundImage:
                            'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
                        backgroundSize: '48px 48px',
                    }}
                />
            </div>

            <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-28 sm:px-6 md:pt-36 lg:px-8">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
                    <div className="space-y-6 text-center md:space-y-8 lg:col-span-7 lg:text-left">
                        <Link
                            href="/store"
                            className="inline-block rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                        >
                            <div className="group inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 font-mono text-xs text-primary backdrop-blur-md transition-colors hover:bg-primary/10 md:text-sm">
                                <Store className="h-4 w-4 text-accent" />
                                <span>AI Skill Store — instant download via UPI</span>
                                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                            </div>
                        </Link>

                        <h1 className="font-headline text-4xl font-black leading-[1.05] tracking-tight text-white sm:text-5xl md:text-7xl">
                            AI Skills, MCP Servers{' '}
                            <br className="hidden sm:block" />
                            &amp; Automation Kits{' '}
                            <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                                ready to ship.
                            </span>
                        </h1>

                        <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-300 sm:text-lg md:text-xl lg:mx-0">
                            Skip months of prompt trial-and-error. Buy battle-tested AI skill packs,
                            n8n blueprints, and starter kits with instant Razorpay UPI &amp; USD
                            checkout.
                        </p>

                        <div className="flex flex-col justify-center gap-4 pt-2 sm:flex-row lg:justify-start">
                            <Button
                                asChild
                                size="lg"
                                className="flex items-center justify-center gap-2.5 rounded-xl border border-accent/20 bg-accent px-8 py-7 text-base font-bold text-white shadow-[0_0_25px_rgba(242,106,46,0.25)] transition-colors duration-200 hover:bg-accent/90"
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
                                className="rounded-xl border-white/10 bg-white/[0.02] px-8 py-7 text-base font-bold text-white backdrop-blur-sm transition-colors duration-200 hover:bg-white/10"
                            >
                                <Link href="/store/all-access-skill-vault">
                                    Unlock All-Access Vault
                                </Link>
                            </Button>
                        </div>

                        <div className="mx-auto grid max-w-md grid-cols-3 gap-4 border-t border-white/5 pt-8 lg:mx-0">
                            <div className="space-y-1">
                                <div className="text-xl font-black text-white sm:text-3xl">₹199+</div>
                                <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                                    Skills from
                                </div>
                            </div>
                            <div className="space-y-1">
                                <div className="text-xl font-black text-white sm:text-3xl">UPI</div>
                                <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                                    Instant checkout
                                </div>
                            </div>
                            <div className="space-y-1">
                                <div className="text-xl font-black text-white sm:text-3xl">100%</div>
                                <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                                    Source ownership
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative mx-auto mt-8 w-full max-w-md lg:col-span-5 lg:mt-0 lg:max-w-none">
                        <div className="pointer-events-none absolute -inset-1 rounded-[2.5rem] bg-gradient-to-tr from-primary/20 via-primary/10 to-accent/20 opacity-70 blur-2xl" />

                        <div className="relative z-10 rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-white/[0.03] to-white/[0.005] p-6 shadow-2xl backdrop-blur-2xl md:p-8">
                            <div className="grid grid-cols-2 gap-4">
                                {offerCards.map((card) => {
                                    const Icon = card.icon;
                                    const isAccent = card.tone === 'accent';

                                    return (
                                        <Link
                                            key={card.title}
                                            href={card.href}
                                            className={`group block space-y-3 rounded-2xl border p-5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 ${
                                                isAccent
                                                    ? 'border-accent/10 bg-accent/5 hover:border-accent/30 hover:bg-accent/10 focus-visible:ring-accent/50'
                                                    : 'border-primary/10 bg-primary/5 hover:border-primary/30 hover:bg-primary/10 focus-visible:ring-primary/50'
                                            }`}
                                        >
                                            <div
                                                className={`flex h-10 w-10 items-center justify-center rounded-lg border ${
                                                    isAccent
                                                        ? 'border-accent/20 bg-accent/10 text-accent'
                                                        : 'border-primary/20 bg-primary/10 text-primary'
                                                }`}
                                            >
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <h2 className="text-sm font-bold text-white">{card.title}</h2>
                                            <p className="text-[11px] leading-normal text-neutral-300">
                                                {card.description}
                                            </p>
                                        </Link>
                                    );
                                })}
                            </div>

                            <div className="mt-5 flex items-center justify-between rounded-xl border border-white/5 bg-black/40 px-4 py-3">
                                <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                                    UPI · Cards · USD
                                </span>
                                <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
                                    Instant ZIP delivery
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
