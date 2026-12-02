import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import {
    ArrowRight,
    ExternalLink,
    FileText,
    FolderKanban,
    Lightbulb,
    Lock,
    Scale,
    Search,
    SearchX,
    X,
} from 'lucide-react';

import ClientLayout from '@/Layouts/ClientLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { cn } from '@/lib/utils';

interface DocumentItem {
    id: string;
    category: string;
    title: string;
    description: string;
    format: string;
    url: string | null;
    updated_at: string;
}

interface Props {
    documents: DocumentItem[];
    categories: string[];
    summary: {
        total: number;
        projects: number;
        legal: number;
    };
}

type BadgeVariant = 'default' | 'accent' | 'success' | 'warning' | 'secondary' | 'outline';

const formatVariants: Record<string, BadgeVariant> = {
    SVG: 'accent',
    OpenAPI: 'success',
    GitHub: 'secondary',
    NDA: 'warning',
    MSA: 'warning',
    Scope: 'outline',
    URL: 'default',
};

const summaryCards = [
    { key: 'total', label: 'Total Documents', hint: 'Blueprints, contracts & specs', icon: FileText },
    { key: 'projects', label: 'Project-Linked', hint: 'Tied to an active sprint', icon: FolderKanban },
    { key: 'legal', label: 'Legal Documents', hint: 'NDA & master agreement', icon: Scale },
] as const;

export default function Documents({ documents, categories, summary }: Props) {
    const [query, setQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');

    const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase();

        return documents.filter((document) => {
            const matchesCategory = activeCategory === 'All' || document.category === activeCategory;
            const matchesQuery =
                needle.length === 0 ||
                document.title.toLowerCase().includes(needle) ||
                document.description.toLowerCase().includes(needle);

            return matchesCategory && matchesQuery;
        });
    }, [documents, activeCategory, query]);

    const isFiltering = activeCategory !== 'All' || query.trim().length > 0;

    const clearFilters = () => {
        setQuery('');
        setActiveCategory('All');
    };

    return (
        <ClientLayout
            title="Document Hub"
            description="Every blueprint, contract and deliverable — organized and ready when you need it."
            actions={
                <Button asChild size="sm" className="hidden sm:inline-flex" variant="accent">
                    <Link href={route('client.requests')}>
                        Request document
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </Button>
            }
        >
            <Head title="Document Hub" />

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-6"
            >
                {/* Summary strip */}
                <section className="grid gap-3 sm:grid-cols-3">
                    {summaryCards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <Card key={card.key} className="p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                            {card.label}
                                        </p>
                                        <p className="mt-2 font-headline text-2xl font-bold tracking-tight">
                                            {summary[card.key]}
                                        </p>
                                    </div>
                                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                                        <Icon className="h-4 w-4" />
                                    </span>
                                </div>
                                <p className="mt-3 text-xs text-muted-foreground">{card.hint}</p>
                            </Card>
                        );
                    })}
                </section>

                {/* Search + category filters */}
                <Card className="p-4 sm:p-5">
                    <div className="flex flex-col gap-4">
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                type="search"
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder="Search documents by title or description…"
                                aria-label="Search documents"
                                className="pl-9"
                            />
                            {query.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setQuery('')}
                                    aria-label="Clear search"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-white/5 hover:text-foreground"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {['All', ...categories].map((category) => (
                                <button
                                    key={category}
                                    type="button"
                                    onClick={() => setActiveCategory(category)}
                                    className={cn(
                                        'rounded-full border px-3 py-1.5 text-xs font-bold transition-colors',
                                        activeCategory === category
                                            ? 'border-primary/40 bg-primary/10 text-primary'
                                            : 'border-white/10 bg-white/[0.02] text-muted-foreground hover:border-white/20 hover:text-foreground',
                                    )}
                                >
                                    {category}
                                </button>
                            ))}
                            <span className="ml-auto text-xs text-muted-foreground">
                                Showing {filtered.length} of {documents.length}
                            </span>
                        </div>
                    </div>
                </Card>

                {/* Document grid */}
                {filtered.length === 0 ? (
                    <Card className="flex flex-col items-center justify-center gap-3 border-dashed p-12 text-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-black/30 text-muted-foreground">
                            <SearchX className="h-5 w-5" />
                        </span>
                        <div>
                            <p className="font-headline text-base font-bold">No documents match your filters</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Try a different keyword or category — or request the document directly.
                            </p>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                            {isFiltering && (
                                <Button type="button" size="sm" variant="outline" onClick={clearFilters}>
                                    Clear filters
                                </Button>
                            )}
                            <Button asChild size="sm" variant="accent">
                                <Link href={route('client.requests')}>
                                    Request access
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    </Card>
                ) : (
                    <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {filtered.map((document) => (
                            <Card key={document.id} className="flex h-full flex-col p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <Badge variant={formatVariants[document.format] ?? 'secondary'}>
                                        {document.format}
                                    </Badge>
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                        {document.category}
                                    </span>
                                </div>

                                <h3 className="mt-3 font-headline text-base font-bold leading-snug">
                                    {document.title}
                                </h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                                    {document.description}
                                </p>

                                <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/5 pt-4">
                                    <span className="text-[11px] font-semibold text-muted-foreground">
                                        Updated {document.updated_at}
                                    </span>

                                    {document.url ? (
                                        <Button asChild size="sm" variant="outline">
                                            <a href={document.url} target="_blank" rel="noreferrer">
                                                Open
                                                <ExternalLink className="h-3.5 w-3.5" />
                                            </a>
                                        </Button>
                                    ) : (
                                        <Button
                                            asChild
                                            size="sm"
                                            variant="outline"
                                            className="text-muted-foreground"
                                            title="Not yet available — request it via Service Requests"
                                        >
                                            <Link href={route('client.requests')}>
                                                <Lock className="h-3.5 w-3.5" />
                                                Request access
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            </Card>
                        ))}
                    </section>
                )}

                {/* Request note */}
                <Card className="border-accent/20 bg-gradient-to-br from-accent/[0.07] via-transparent to-transparent">
                    <CardHeader className="flex-row items-start gap-3 space-y-0">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                            <Lightbulb className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                            <CardTitle className="text-base">Missing something?</CardTitle>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Need a document you don&apos;t see? Request it via Service Requests and we will route it to
                                your delivery lead.
                            </p>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-0 sm:pt-0">
                        <Button asChild size="sm" variant="outline">
                            <Link href={route('client.requests')}>
                                Go to Service Requests
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </motion.div>
        </ClientLayout>
    );
}
