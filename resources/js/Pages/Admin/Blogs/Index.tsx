import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowUpRight,
    CalendarDays,
    Edit,
    Eye,
    Loader2,
    Newspaper,
    Plus,
    Search,
    Sparkles,
    Trash2,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

import AdminLayout from '@/Layouts/AdminLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/Components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select } from '@/Components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/Components/ui/table';
import { Textarea } from '@/Components/ui/textarea';

interface BlogPostRow {
    id: number;
    slug: string;
    title: string;
    category: string;
    category_label: string;
    excerpt: string;
    content: string;
    author_name: string;
    author_role: string | null;
    read_time: number;
    tags: string;
    cover_image_url: string | null;
    is_featured: boolean;
    is_published: boolean;
    published_at: string;
    meta_title: string | null;
    meta_description: string | null;
    date_label: string;
    public_url: string;
}

interface CategoryOption {
    value: string;
    label: string;
}

interface BlogForm {
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    content: string;
    author_name: string;
    author_role: string;
    read_time: string;
    tags: string;
    cover_image_url: string;
    is_featured: boolean;
    is_published: boolean;
    published_at: string;
    meta_title: string;
    meta_description: string;
}

const emptyForm: BlogForm = {
    title: '',
    slug: '',
    category: 'agentic-websites',
    excerpt: '',
    content: '',
    author_name: 'Deepak Bagada',
    author_role: 'Founder, SaaSNext',
    read_time: '6',
    tags: '',
    cover_image_url: '',
    is_featured: false,
    is_published: true,
    published_at: '',
    meta_title: '',
    meta_description: '',
};

export default function AdminBlogsIndex({
    posts,
    categories,
    stats,
}: {
    posts: BlogPostRow[];
    categories: CategoryOption[];
    stats: {
        total: number;
        published: number;
        drafts: number;
    };
}) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<BlogPostRow | null>(null);
    const [query, setQuery] = useState('');

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm<BlogForm>({ ...emptyForm });

    const filtered = useMemo(() => {
        const term = query.trim().toLowerCase();

        if (!term) {
            return posts;
        }

        return posts.filter((item) =>
            [item.title, item.slug, item.category_label, item.author_name, item.excerpt]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(term)),
        );
    }, [posts, query]);

    const openCreate = () => {
        setEditing(null);
        clearErrors();
        reset();
        setData({ ...emptyForm });
        setOpen(true);
    };

    const openEdit = (item: BlogPostRow) => {
        setEditing(item);
        clearErrors();
        setData({
            title: item.title,
            slug: item.slug,
            category: item.category,
            excerpt: item.excerpt,
            content: item.content,
            author_name: item.author_name,
            author_role: item.author_role ?? '',
            read_time: String(item.read_time),
            tags: item.tags,
            cover_image_url: item.cover_image_url ?? '',
            is_featured: item.is_featured,
            is_published: item.is_published,
            published_at: item.published_at,
            meta_title: item.meta_title ?? '',
            meta_description: item.meta_description ?? '',
        });
        setOpen(true);
    };

    const closeDialog = () => {
        setOpen(false);
        setEditing(null);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => closeDialog(),
        };

        if (editing) {
            post(`/admin/blogs/${editing.id}`, options);
        } else {
            post('/admin/blogs', options);
        }
    };

    const remove = (item: BlogPostRow) => {
        if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) {
            return;
        }

        router.delete(`/admin/blogs/${item.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout
            title="Blog & Insights"
            description="Write, publish and manage the essays that power the public journal and SEO."
            actions={
                <Button size="sm" variant="accent" onClick={openCreate}>
                    <Plus className="mr-1.5 h-3.5 w-3.5" /> New Post
                </Button>
            }
        >
            <Head title="Admin Blog" />

            <div className="mb-4 grid gap-3 sm:grid-cols-3">
                {[
                    { label: 'Total posts', value: stats.total, icon: Newspaper, tint: 'text-primary' },
                    { label: 'Published', value: stats.published, icon: Eye, tint: 'text-emerald-400' },
                    { label: 'Drafts', value: stats.drafts, icon: Edit, tint: 'text-amber-400' },
                ].map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <Card key={stat.label} className="border-white/10 bg-white/[0.02]">
                            <CardContent className="flex items-center justify-between p-4">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                        {stat.label}
                                    </p>
                                    <p className="mt-1 font-headline text-2xl font-bold">{stat.value}</p>
                                </div>
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-black/30">
                                    <Icon className={`h-4 w-4 ${stat.tint}`} />
                                </span>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <Card className="border-white/10 bg-white/[0.02]">
                <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2 font-headline text-lg">
                            <Sparkles className="h-4 w-4 text-primary" /> Journal
                        </CardTitle>
                        <CardDescription>
                            Published posts appear instantly on /blog with SEO metadata.
                        </CardDescription>
                    </div>
                    <div className="relative w-full sm:max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search posts"
                            className="pl-9"
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Post</TableHead>
                                <TableHead className="hidden md:table-cell">Category</TableHead>
                                <TableHead className="hidden lg:table-cell">Author</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="hidden sm:table-cell">Published</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <p className="font-semibold text-foreground">{item.title}</p>
                                            {item.is_featured ? (
                                                <Badge variant="accent">Featured</Badge>
                                            ) : null}
                                        </div>
                                        <p className="font-mono text-[10px] text-muted-foreground">
                                            /blog/{item.slug}
                                        </p>
                                        <p className="mt-1 text-xs font-semibold md:hidden">
                                            {item.category_label}
                                        </p>
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">
                                        <Badge variant="secondary">{item.category_label}</Badge>
                                    </TableCell>
                                    <TableCell className="hidden text-xs text-muted-foreground lg:table-cell">
                                        {item.author_name}
                                    </TableCell>
                                    <TableCell>
                                        {item.is_published ? (
                                            <Badge variant="success">Published</Badge>
                                        ) : (
                                            <Badge variant="warning">Draft</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="hidden whitespace-nowrap text-xs text-muted-foreground sm:table-cell">
                                        <span className="inline-flex items-center gap-1.5">
                                            <CalendarDays className="h-3.5 w-3.5" />
                                            {item.date_label || '—'}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex justify-end gap-1">
                                            <Button asChild variant="ghost" size="icon">
                                                <a
                                                    href={item.public_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    aria-label="View post"
                                                >
                                                    <ArrowUpRight className="h-4 w-4" />
                                                </a>
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => openEdit(item)}
                                                aria-label="Edit post"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() => remove(item)}
                                                aria-label="Delete post"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}

                            {filtered.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                                        No posts match your search.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={open} onOpenChange={(value) => (value ? setOpen(true) : closeDialog())}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Edit Post' : 'New Post'}</DialogTitle>
                        <DialogDescription>
                            {editing
                                ? 'Update the essay, metadata or publishing state.'
                                : 'Write a new essay for the public journal.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="title">Title</Label>
                                <Input
                                    id="title"
                                    value={data.title}
                                    onChange={(event) => setData('title', event.target.value)}
                                    placeholder="Why most AI agents fail in production"
                                    required
                                />
                                {errors.title && <p className="text-xs text-red-400">{errors.title}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="slug">Slug</Label>
                                <Input
                                    id="slug"
                                    value={data.slug}
                                    onChange={(event) => setData('slug', event.target.value)}
                                    placeholder="auto-generated from title"
                                />
                                {errors.slug && <p className="text-xs text-red-400">{errors.slug}</p>}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-2">
                                <Label htmlFor="category">Category</Label>
                                <Select
                                    id="category"
                                    value={data.category}
                                    onChange={(event) => setData('category', event.target.value)}
                                >
                                    {categories.map((category) => (
                                        <option key={category.value} value={category.value}>
                                            {category.label}
                                        </option>
                                    ))}
                                </Select>
                                {errors.category && (
                                    <p className="text-xs text-red-400">{errors.category}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="author_name">Author</Label>
                                <Input
                                    id="author_name"
                                    value={data.author_name}
                                    onChange={(event) => setData('author_name', event.target.value)}
                                    required
                                />
                                {errors.author_name && (
                                    <p className="text-xs text-red-400">{errors.author_name}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="read_time">Read time (minutes)</Label>
                                <Input
                                    id="read_time"
                                    type="number"
                                    min={1}
                                    max={120}
                                    value={data.read_time}
                                    onChange={(event) => setData('read_time', event.target.value)}
                                />
                                {errors.read_time && (
                                    <p className="text-xs text-red-400">{errors.read_time}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="author_role">Author role</Label>
                                <Input
                                    id="author_role"
                                    value={data.author_role}
                                    onChange={(event) => setData('author_role', event.target.value)}
                                    placeholder="Founder, SaaSNext"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="tags">Tags (comma separated)</Label>
                                <Input
                                    id="tags"
                                    value={data.tags}
                                    onChange={(event) => setData('tags', event.target.value)}
                                    placeholder="AI Agents, Production, Architecture"
                                />
                                {errors.tags && <p className="text-xs text-red-400">{errors.tags}</p>}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="excerpt">Excerpt</Label>
                            <Textarea
                                id="excerpt"
                                value={data.excerpt}
                                onChange={(event) => setData('excerpt', event.target.value)}
                                placeholder="One or two sentences shown on cards and used as the meta description."
                                rows={3}
                                required
                            />
                            {errors.excerpt && <p className="text-xs text-red-400">{errors.excerpt}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="content">Content (Markdown-lite)</Label>
                            <Textarea
                                id="content"
                                value={data.content}
                                onChange={(event) => setData('content', event.target.value)}
                                placeholder={'## Heading\n\nParagraph text with **bold**.\n\n- Bullet one\n- Bullet two'}
                                rows={12}
                                required
                            />
                            {errors.content && <p className="text-xs text-red-400">{errors.content}</p>}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="cover_image_url">Cover image URL</Label>
                                <Input
                                    id="cover_image_url"
                                    type="url"
                                    value={data.cover_image_url}
                                    onChange={(event) => setData('cover_image_url', event.target.value)}
                                    placeholder="https://…"
                                />
                                {errors.cover_image_url && (
                                    <p className="text-xs text-red-400">{errors.cover_image_url}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="published_at">Publish date</Label>
                                <Input
                                    id="published_at"
                                    type="datetime-local"
                                    value={data.published_at}
                                    onChange={(event) => setData('published_at', event.target.value)}
                                />
                                <p className="text-[11px] text-muted-foreground">
                                    Leave blank to publish immediately.
                                </p>
                                {errors.published_at && (
                                    <p className="text-xs text-red-400">{errors.published_at}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="is_published">Status</Label>
                                <Select
                                    id="is_published"
                                    value={data.is_published ? 'published' : 'draft'}
                                    onChange={(event) =>
                                        setData('is_published', event.target.value === 'published')
                                    }
                                >
                                    <option value="published">Published</option>
                                    <option value="draft">Draft</option>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="is_featured">Featured</Label>
                                <Select
                                    id="is_featured"
                                    value={data.is_featured ? 'yes' : 'no'}
                                    onChange={(event) =>
                                        setData('is_featured', event.target.value === 'yes')
                                    }
                                >
                                    <option value="no">No</option>
                                    <option value="yes">Yes — pin to top of journal</option>
                                </Select>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="meta_title">Meta title</Label>
                                <Input
                                    id="meta_title"
                                    value={data.meta_title}
                                    onChange={(event) => setData('meta_title', event.target.value)}
                                    placeholder="Defaults to the post title"
                                />
                                {errors.meta_title && (
                                    <p className="text-xs text-red-400">{errors.meta_title}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="meta_description">Meta description</Label>
                                <Textarea
                                    id="meta_description"
                                    value={data.meta_description}
                                    onChange={(event) => setData('meta_description', event.target.value)}
                                    placeholder="Defaults to the excerpt"
                                    rows={2}
                                />
                                {errors.meta_description && (
                                    <p className="text-xs text-red-400">{errors.meta_description}</p>
                                )}
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={closeDialog}>
                                Cancel
                            </Button>
                            <Button type="submit" variant="accent" disabled={processing}>
                                {processing ? (
                                    <>
                                        <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> Saving…
                                    </>
                                ) : (
                                    <>{editing ? 'Save changes' : 'Create post'}</>
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
