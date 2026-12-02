import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    CalendarDays,
    Clock3,
    Search,
    Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/Components/site/ui/button';
import { cn } from '@/lib/utils';

import { blogCategoryMeta, type BlogCategory, type BlogPostSummary } from './blog-meta';

interface Props {
    posts: BlogPostSummary[];
    featured: BlogPostSummary | null;
    categories: BlogCategory[];
    stats: {
        posts: number;
        categories: number;
        updated: string | null;
    };
}

export default function BlogIndex({ posts, featured, categories, stats }: Props) {
    const [activeCategory, setActiveCategory] = useState('all');
    const [query, setQuery] = useState('');

    const activeCategories = categories.filter((category) => category.count > 0);

    const filtered = useMemo(() => {
        const term = query.trim().toLowerCase();

        return posts.filter((post) => {
            if (activeCategory !== 'all' && post.category !== activeCategory) {
                return false;
            }

            if (term === '') {
                return true;
            }

            return [post.title, post.excerpt, post.category_label, post.author_name, ...post.tags]
                .join(' ')
                .toLowerCase()
                .includes(term);
        });
    }, [activeCategory, posts, query]);

    const showFeatured = featured !== null && activeCategory === 'all' && query.trim() === '';
    const gridPosts = showFeatured
        ? filtered.filter((post) => post.slug !== featured.slug)
        : filtered;

    const featuredMeta = featured ? blogCategoryMeta(featured.category) : null;
    const FeaturedIcon = featuredMeta?.icon ?? BookOpen;

    return (
        <>
            <Head title="Blog & Insights — AI Systems That Ship">
                <meta
                    name="description"
                    content="Field notes from SaaSNext on AI agents, agentic websites, automation, AEO and the economics of shipping AI that actually works."
                />
                <meta property="og:title" content="SaaSNext Blog & Insights" />
                <meta
                    property="og:description"
                    content="Practical essays on AI agents, agentic systems, automation and answer-engine optimization."
                />
                <meta property="og:type" content="website" />
            </Head>

            <div className="relative min-h-screen overflow-hidden bg-[#050505] text-white">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(41,171,226,0.14),transparent_55%)]" />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_8%,rgba(242,106,46,0.08),transparent_45%)]" />

                <div className="relative z-10 mx-auto max-w-7xl px-4 pb-24 pt-32 sm:px-6 md:pt-44 lg:px-8">
                    {/* Hero */}
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] text-primary">
                            <BookOpen className="h-3.5 w-3.5" />
                            The SaaSNext Journal
                        </div>
                        <h1 className="font-headline text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
                            Field notes on shipping <span className="text-primary">AI that works</span>.
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-neutral-400">
                            No hype cycles. Just the architecture, economics and operating
                            habits behind agentic systems that survive production.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-widest text-neutral-500">
                            <span>{stats.posts} essays</span>
                            <span className="hidden text-neutral-700 sm:inline">•</span>
                            <span>{stats.categories} topics</span>
                            {stats.updated ? (
                                <>
                                    <span className="hidden text-neutral-700 sm:inline">•</span>
                                    <span>Updated {stats.updated}</span>
                                </>
                            ) : null}
                        </div>
                    </div>

                    {/* Featured */}
                    {showFeatured && featured ? (
                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.45 }}
                            className="mt-16"
                        >
                            <Link
                                href={featured.url}
                                className="group grid overflow-hidden rounded-[2rem] border border-white/5 bg-white/[0.02] transition-all duration-300 hover:border-primary/40 hover:bg-white/[0.04] lg:grid-cols-[0.9fr_1.1fr]"
                            >
                                <div className="relative min-h-[240px] overflow-hidden border-b border-white/5 bg-gradient-to-br from-primary/[0.14] via-transparent to-accent/[0.08] p-8 lg:min-h-full lg:border-b-0 lg:border-r">
                                    <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-[90px]" />
                                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:44px_44px] opacity-40" />
                                    <div className="relative flex h-full flex-col justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[10px] font-black uppercase tracking-widest text-accent">
                                                Featured
                                            </span>
                                            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                                                {featured.category_label}
                                            </span>
                                        </div>
                                        <div className="mt-12 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/10 bg-black/40">
                                            <FeaturedIcon className={cn('h-9 w-9', featuredMeta?.tint)} />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col justify-center p-7 sm:p-10">
                                    <h2 className="font-headline text-2xl font-bold leading-tight text-white transition-colors group-hover:text-primary sm:text-3xl">
                                        {featured.title}
                                    </h2>
                                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-neutral-400 sm:text-base">
                                        {featured.excerpt}
                                    </p>

                                    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-mono uppercase tracking-widest text-neutral-500">
                                        <span className="inline-flex items-center gap-1.5">
                                            <CalendarDays className="h-3.5 w-3.5 text-primary" />
                                            {featured.date_label}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <Clock3 className="h-3.5 w-3.5 text-primary" />
                                            {featured.read_time} min read
                                        </span>
                                    </div>

                                    <span className="mt-7 inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-primary">
                                        Read the essay
                                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                    </span>
                                </div>
                            </Link>
                        </motion.div>
                    ) : null}

                    {/* Filters */}
                    <section className="mt-16 space-y-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <h2 className="font-headline text-2xl font-bold">All essays</h2>
                                <p className="mt-1 text-sm text-neutral-500">
                                    {filtered.length} {filtered.length === 1 ? 'article' : 'articles'} across the
                                    stack.
                                </p>
                            </div>

                            <div className="relative w-full lg:max-w-sm">
                                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                                <input
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                    placeholder="Search essays, topics, tags…"
                                    aria-label="Search blog posts"
                                    className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] pl-11 pr-4 text-sm text-white outline-none transition-colors placeholder:text-neutral-600 focus:border-primary/40 focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => setActiveCategory('all')}
                                className={cn(
                                    'rounded-xl border px-4 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all',
                                    activeCategory === 'all'
                                        ? 'border-primary bg-primary text-white shadow-[0_0_20px_rgba(41,171,226,0.3)]'
                                        : 'border-white/5 bg-white/[0.03] text-neutral-500 hover:bg-white/10 hover:text-white',
                                )}
                            >
                                All ({posts.length})
                            </button>
                            {activeCategories.map((category) => (
                                <button
                                    key={category.value}
                                    type="button"
                                    onClick={() => setActiveCategory(category.value)}
                                    className={cn(
                                        'rounded-xl border px-4 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all',
                                        activeCategory === category.value
                                            ? 'border-primary bg-primary text-white shadow-[0_0_20px_rgba(41,171,226,0.3)]'
                                            : 'border-white/5 bg-white/[0.03] text-neutral-500 hover:bg-white/10 hover:text-white',
                                    )}
                                >
                                    {category.label} ({category.count})
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Posts */}
                    {gridPosts.length === 0 ? (
                        <div className="mt-10 rounded-3xl border border-white/5 bg-white/[0.02] p-16 text-center">
                            <Search className="mx-auto h-10 w-10 text-neutral-600" />
                            <p className="mt-4 text-lg font-semibold">No essays match that search.</p>
                            <p className="mt-2 text-sm text-neutral-500">
                                Try another topic, or browse everything.
                            </p>
                            <Button
                                variant="outline"
                                className="mt-6 rounded-full"
                                onClick={() => {
                                    setQuery('');
                                    setActiveCategory('all');
                                }}
                            >
                                Clear filters
                            </Button>
                        </div>
                    ) : (
                        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {gridPosts.map((post, index) => {
                                const meta = blogCategoryMeta(post.category);
                                const Icon = meta.icon;

                                return (
                                    <motion.div
                                        key={post.slug}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.24) }}
                                    >
                                        <Link
                                            href={post.url}
                                            className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/5 bg-white/[0.02] transition-all duration-300 hover:border-primary/40 hover:bg-white/[0.04]"
                                        >
                                            <div className="relative flex h-40 items-center justify-between overflow-hidden border-b border-white/5 bg-gradient-to-br from-primary/[0.09] via-transparent to-accent/[0.05] px-6">
                                                <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
                                                <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-black/40">
                                                    <Icon className={cn('h-6 w-6', meta.tint)} />
                                                </span>
                                                <span className="relative rounded-full border border-white/10 bg-black/30 px-3 py-1 font-mono text-[9px] font-black uppercase tracking-widest text-neutral-400">
                                                    {post.category_label}
                                                </span>
                                            </div>

                                            <div className="flex flex-1 flex-col p-6">
                                                <div className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                                                    <span>{post.date_label}</span>
                                                    <span className="h-1 w-1 rounded-full bg-neutral-700" />
                                                    <span>{post.read_time} min</span>
                                                </div>

                                                <h3 className="mt-3 font-headline text-lg font-bold leading-snug text-white transition-colors group-hover:text-primary">
                                                    {post.title}
                                                </h3>
                                                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-neutral-400">
                                                    {post.excerpt}
                                                </p>

                                                <div className="mt-5 flex items-center justify-between border-t border-white/5 pt-4">
                                                    <span className="text-[11px] font-semibold text-neutral-500">
                                                        {post.author_name}
                                                    </span>
                                                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 transition-all group-hover:border-primary group-hover:bg-primary/10">
                                                        <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-colors group-hover:text-primary" />
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}

                    {/* CTA */}
                    <div className="mt-24 overflow-hidden rounded-[2.5rem] border border-white/5 bg-gradient-to-br from-primary/10 via-transparent to-accent/5 p-10 text-center md:p-16">
                        <Sparkles className="mx-auto h-7 w-7 text-accent" />
                        <h2 className="mt-4 font-headline text-3xl font-bold md:text-4xl">
                            Want this built inside your business?
                        </h2>
                        <p className="mx-auto mt-4 max-w-xl text-neutral-400">
                            Browse production-ready agents and automations, or commission a
                            private build scoped to your stack.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                            <Button asChild variant="accent" size="lg" className="rounded-full px-8">
                                <Link href="/store">
                                    Explore the AI Store <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                size="lg"
                                className="rounded-full border-white/15 px-8"
                            >
                                <Link href="/contact">Talk to an engineer</Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
