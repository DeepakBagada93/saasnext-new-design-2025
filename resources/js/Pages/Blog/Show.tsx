import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    Check,
    Clock3,
    Copy,
    Quote,
    Tag,
} from 'lucide-react';
import { useState } from 'react';

import { Linkedin, Twitter } from '@/Components/site/SocialIcons';
import { Button } from '@/Components/site/ui/button';
import { cn, initials } from '@/lib/utils';

import { blogCategoryMeta, type BlogPostSummary } from './blog-meta';
import MarkdownLite from './Partials/MarkdownLite';

interface Props {
    post: BlogPostSummary;
    related: BlogPostSummary[];
}

export default function BlogShow({ post, related }: Props) {
    const meta = blogCategoryMeta(post.category);
    const Icon = meta.icon;
    const [copied, setCopied] = useState(false);

    const origin = (() => {
        try {
            return new URL(post.canonical).origin;
        } catch {
            return 'https://saasnext.in';
        }
    })();

    const articleJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.excerpt,
        datePublished: post.published_at ?? undefined,
        dateModified: post.published_at ?? undefined,
        author: {
            '@type': 'Person',
            name: post.author_name,
            jobTitle: post.author_role ?? undefined,
        },
        publisher: {
            '@type': 'Organization',
            name: 'SaaSNext',
            url: origin,
        },
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': post.canonical,
        },
        keywords: post.tags.join(', '),
    };

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <>
            <Head title={post.meta_title}>
                <meta name="description" content={post.meta_description} />
                <meta property="og:title" content={post.title} />
                <meta property="og:description" content={post.excerpt} />
                <meta property="og:type" content="article" />
                <meta property="og:url" content={post.canonical} />
                {post.published_at ? (
                    <meta property="article:published_time" content={post.published_at} />
                ) : null}
                {post.tags.map((tag) => (
                    <meta key={tag} property="article:tag" content={tag} />
                ))}
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
                />
            </Head>

            <div className="relative min-h-screen overflow-hidden bg-[#050505] text-white">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(41,171,226,0.12),transparent_55%)]" />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_12%,rgba(242,106,46,0.06),transparent_45%)]" />

                <div className="relative z-10 mx-auto max-w-5xl px-4 pb-24 pt-32 sm:px-6 md:pt-44 lg:px-8">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500">
                        <Link
                            href="/blog"
                            className="group inline-flex items-center gap-2 transition-colors hover:text-white"
                        >
                            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                            Back to the Journal
                        </Link>
                        <span className="text-neutral-700">/</span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                            {post.category_label}
                        </span>
                    </div>

                    <motion.article
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45 }}
                        className="mt-8"
                    >
                        <header className="mx-auto max-w-3xl">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                                    <Icon className="h-3 w-3" />
                                    {post.category_label}
                                </span>
                                {post.is_featured ? (
                                    <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[10px] font-black uppercase tracking-widest text-accent">
                                        Featured
                                    </span>
                                ) : null}
                            </div>

                            <h1 className="mt-5 font-headline text-3xl font-bold leading-[1.1] tracking-tight sm:text-4xl md:text-5xl">
                                {post.title}
                            </h1>
                            <p className="mt-5 text-lg leading-relaxed text-neutral-400">
                                {post.excerpt}
                            </p>

                            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-white/5 py-5">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/30 bg-primary/10 font-headline text-sm font-bold text-primary">
                                        {initials(post.author_name)}
                                    </span>
                                    <div>
                                        <p className="text-sm font-bold text-white">{post.author_name}</p>
                                        <p className="text-xs text-neutral-500">
                                            {post.author_role ?? 'SaaSNext'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-mono uppercase tracking-widest text-neutral-500">
                                    <span className="inline-flex items-center gap-1.5">
                                        <CalendarDays className="h-3.5 w-3.5 text-primary" />
                                        {post.date_label}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <Clock3 className="h-3.5 w-3.5 text-primary" />
                                        {post.read_time} min read
                                    </span>
                                </div>
                            </div>
                        </header>

                        <div className="mx-auto mt-8 max-w-4xl">
                            <div className="relative flex min-h-[220px] items-center justify-center overflow-hidden rounded-[2rem] border border-white/5 bg-gradient-to-br from-primary/[0.14] via-transparent to-accent/[0.08] sm:min-h-[280px]">
                                {post.cover_image_url ? (
                                    <img
                                        src={post.cover_image_url}
                                        alt=""
                                        className="absolute inset-0 h-full w-full object-cover opacity-80"
                                        loading="eager"
                                    />
                                ) : (
                                    <>
                                        <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-[100px]" />
                                        <div className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-accent/15 blur-[100px]" />
                                        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px] opacity-40" />
                                        <div className="relative flex flex-col items-center gap-4 px-6 text-center">
                                            <span className="flex h-16 w-16 items-center justify-center rounded-3xl border border-white/10 bg-black/40">
                                                <Icon className={cn('h-7 w-7', meta.tint)} />
                                            </span>
                                            <span className="font-mono text-[10px] uppercase tracking-[0.35em] text-neutral-400">
                                                SaaSNext Journal
                                            </span>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="mx-auto mt-10 max-w-3xl">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    {post.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-neutral-400"
                                        >
                                            <Tag className="h-3 w-3 text-primary" />
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={copyLink}
                                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-[10px] font-bold uppercase tracking-widest text-neutral-400 transition-colors hover:border-primary/40 hover:text-white"
                                        aria-label="Copy article link"
                                    >
                                        {copied ? (
                                            <>
                                                <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-3.5 w-3.5" /> Copy link
                                            </>
                                        )}
                                    </button>
                                    <a
                                        href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(post.canonical)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Share on X"
                                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-neutral-400 transition-colors hover:border-primary/40 hover:text-white"
                                    >
                                        <Twitter className="h-3.5 w-3.5" />
                                    </a>
                                    <a
                                        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(post.canonical)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Share on LinkedIn"
                                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-neutral-400 transition-colors hover:border-primary/40 hover:text-white"
                                    >
                                        <Linkedin className="h-3.5 w-3.5" />
                                    </a>
                                </div>
                            </div>

                            <div className="mt-8 rounded-[2rem] border border-white/5 bg-white/[0.02] p-6 sm:p-10">
                                {post.content ? (
                                    <MarkdownLite content={post.content} />
                                ) : (
                                    <p className="text-sm text-neutral-400">
                                        This essay is being prepared.
                                    </p>
                                )}
                            </div>

                            <div className="mt-6 flex items-start gap-4 rounded-3xl border border-white/5 bg-gradient-to-br from-primary/[0.07] via-transparent to-accent/[0.04] p-6 sm:p-8">
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 font-headline text-sm font-bold text-primary">
                                    {initials(post.author_name)}
                                </span>
                                <div>
                                    <p className="font-headline text-lg font-bold">{post.author_name}</p>
                                    <p className="text-xs text-neutral-500">
                                        {post.author_role ?? 'SaaSNext'}
                                    </p>
                                    <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                                        We design and ship agentic systems for teams that need
                                        production reliability, not just an impressive demo.
                                    </p>
                                    <Button
                                        asChild
                                        variant="outline"
                                        size="sm"
                                        className="mt-4 rounded-full border-white/15"
                                    >
                                        <Link href="/contact">
                                            Work with us <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </motion.article>

                    {/* Related */}
                    {related.length > 0 ? (
                        <section className="mx-auto mt-20 max-w-5xl">
                            <div className="flex items-end justify-between gap-4">
                                <div>
                                    <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-primary">
                                        Keep reading
                                    </p>
                                    <h2 className="mt-2 font-headline text-2xl font-bold">
                                        More field notes
                                    </h2>
                                </div>
                                <Link
                                    href="/blog"
                                    className="hidden items-center gap-1.5 text-xs font-bold text-neutral-400 transition-colors hover:text-primary sm:inline-flex"
                                >
                                    All essays <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>

                            <div className="mt-6 grid gap-5 md:grid-cols-3">
                                {related.map((item) => {
                                    const itemMeta = blogCategoryMeta(item.category);
                                    const ItemIcon = itemMeta.icon;

                                    return (
                                        <Link
                                            key={item.slug}
                                            href={item.url}
                                            className="group flex h-full flex-col rounded-3xl border border-white/5 bg-white/[0.02] p-5 transition-all hover:border-primary/40 hover:bg-white/[0.04]"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-black/40">
                                                    <ItemIcon className={cn('h-4 w-4', itemMeta.tint)} />
                                                </span>
                                                <span className="font-mono text-[9px] uppercase tracking-widest text-neutral-500">
                                                    {item.read_time} min
                                                </span>
                                            </div>
                                            <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.2em] text-primary">
                                                {item.category_label}
                                            </p>
                                            <h3 className="mt-2 font-headline text-base font-bold leading-snug transition-colors group-hover:text-primary">
                                                {item.title}
                                            </h3>
                                            <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-neutral-400">
                                                {item.excerpt}
                                            </p>
                                            <span className="mt-4 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-neutral-500 transition-colors group-hover:text-primary">
                                                Read <ArrowRight className="h-3 w-3" />
                                            </span>
                                        </Link>
                                    );
                                })}
                            </div>
                        </section>
                    ) : null}

                    {/* CTA */}
                    <div className="mx-auto mt-20 max-w-5xl overflow-hidden rounded-[2.5rem] border border-white/5 bg-gradient-to-br from-primary/10 via-transparent to-accent/5 p-10 text-center md:p-14">
                        <Quote className="mx-auto h-7 w-7 text-accent" />
                        <h2 className="mt-4 font-headline text-2xl font-bold md:text-3xl">
                            Turn the theory into a working system.
                        </h2>
                        <p className="mx-auto mt-3 max-w-xl text-sm text-neutral-400">
                            Browse prebuilt agents and automations, or commission a build scoped
                            to your workflow.
                        </p>
                        <Button asChild variant="accent" size="lg" className="mt-7 rounded-full px-8">
                            <Link href="/store">
                                Explore the AI Store <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
