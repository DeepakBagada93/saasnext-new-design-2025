import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowUpRight,
    Download,
    Edit,
    ExternalLink,
    Loader2,
    Plus,
    Search,
    Sparkles,
    Star,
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

interface Product {
    id: number;
    slug: string;
    title: string;
    category: string;
    category_label: string;
    short_description: string;
    full_description: string;
    price_inr: number;
    compare_price_inr: number | null;
    price_usd: number;
    compare_price_usd: number | null;
    compatibility: string[];
    features: string[];
    demo_url: string | null;
    github_repo_url: string | null;
    download_file_path: string | null;
    download_url: string | null;
    is_featured: boolean;
    sort_order: number;
    store_url: string;
}

interface CategoryOption {
    value: string;
    label: string;
}

interface ProductForm {
    title: string;
    slug: string;
    category: string;
    short_description: string;
    full_description: string;
    price_inr: string;
    compare_price_inr: string;
    price_usd: string;
    compare_price_usd: string;
    demo_url: string;
    github_repo_url: string;
    is_featured: boolean;
    sort_order: number;
    compatibility: string[];
    features: string[];
    download: File | null;
}

const emptyForm: ProductForm = {
    title: '',
    slug: '',
    category: 'prebuilt_agent',
    short_description: '',
    full_description: '',
    price_inr: '0',
    compare_price_inr: '',
    price_usd: '0',
    compare_price_usd: '',
    demo_url: '',
    github_repo_url: '',
    is_featured: false,
    sort_order: 0,
    compatibility: [''],
    features: [''],
    download: null,
};

const formatInr = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);

export default function AdminProductsIndex({
    products,
    categories,
}: {
    products: Product[];
    categories: CategoryOption[];
}) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Product | null>(null);
    const [query, setQuery] = useState('');

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm<ProductForm>({ ...emptyForm });

    const filtered = useMemo(() => {
        const term = query.trim().toLowerCase();

        if (!term) {
            return products;
        }

        return products.filter((product) =>
            [product.title, product.slug, product.category_label, product.short_description]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(term)),
        );
    }, [products, query]);

    const openCreate = () => {
        setEditing(null);
        clearErrors();
        reset();
        setData({ ...emptyForm, compatibility: [''], features: [''], download: null });
        setOpen(true);
    };

    const openEdit = (product: Product) => {
        setEditing(product);
        clearErrors();
        setData({
            title: product.title,
            slug: product.slug,
            category: product.category,
            short_description: product.short_description,
            full_description: product.full_description,
            price_inr: String(product.price_inr),
            compare_price_inr: product.compare_price_inr !== null ? String(product.compare_price_inr) : '',
            price_usd: String(product.price_usd),
            compare_price_usd: product.compare_price_usd !== null ? String(product.compare_price_usd) : '',
            demo_url: product.demo_url ?? '',
            github_repo_url: product.github_repo_url ?? '',
            is_featured: product.is_featured,
            sort_order: product.sort_order,
            compatibility: product.compatibility.length > 0 ? product.compatibility : [''],
            features: product.features.length > 0 ? product.features : [''],
            download: null,
        });
        setOpen(true);
    };

    const closeDialog = () => {
        setOpen(false);
        setEditing(null);
    };

    const updateListValue = (
        field: 'compatibility' | 'features',
        index: number,
        value: string,
    ) => {
        setData(
            field,
            data[field].map((item, itemIndex) => (itemIndex === index ? value : item)),
        );
    };

    const addListValue = (field: 'compatibility' | 'features') => {
        setData(field, [...data[field], '']);
    };

    const removeListValue = (field: 'compatibility' | 'features', index: number) => {
        setData(
            field,
            data[field].filter((_, itemIndex) => itemIndex !== index),
        );
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => closeDialog(),
        };

        if (editing) {
            post(`/admin/products/${editing.slug}`, options);
        } else {
            post('/admin/products', options);
        }
    };

    const remove = (product: Product) => {
        if (!window.confirm(`Delete "${product.title}" from the store? This cannot be undone.`)) {
            return;
        }

        router.delete(`/admin/products/${product.slug}`, { preserveScroll: true });
    };

    return (
        <AdminLayout
            title="AI Product Catalog"
            description="Manage prebuilt agents, agentic websites, MCP servers and skill packs sold in the store."
            actions={
                <Button size="sm" variant="accent" onClick={openCreate}>
                    <Plus className="mr-1.5 h-3.5 w-3.5" /> New Product
                </Button>
            }
        >
            <Head title="Admin Products" />

            <Card className="border-white/10 bg-white/[0.02]">
                <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2 font-headline text-lg">
                            <Sparkles className="h-4 w-4 text-primary" /> Catalog
                            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                {products.length}
                            </span>
                        </CardTitle>
                        <CardDescription>
                            Changes publish instantly to the public storefront.
                        </CardDescription>
                    </div>
                    <div className="relative w-full sm:max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search products"
                            className="pl-9"
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Product</TableHead>
                                <TableHead className="hidden md:table-cell">Category</TableHead>
                                <TableHead className="hidden sm:table-cell">Price</TableHead>
                                <TableHead className="hidden lg:table-cell">Assets</TableHead>
                                <TableHead className="hidden sm:table-cell">Order</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.map((product) => (
                                <TableRow key={product.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <p className="font-semibold text-foreground">
                                                {product.title}
                                            </p>
                                            {product.is_featured && (
                                                <Star className="h-3.5 w-3.5 fill-accent text-accent" />
                                            )}
                                        </div>
                                        <p className="font-mono text-[10px] text-muted-foreground">
                                            /store/{product.slug}
                                        </p>
                                        <p className="mt-1 text-xs font-semibold sm:hidden">
                                            {formatInr(product.price_inr)}
                                            <span className="ml-1 font-normal text-muted-foreground">
                                                / ${product.price_usd}
                                            </span>
                                        </p>
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">
                                        <Badge variant="secondary">{product.category_label}</Badge>
                                    </TableCell>
                                    <TableCell className="hidden whitespace-nowrap font-semibold sm:table-cell">
                                        {formatInr(product.price_inr)}
                                        <span className="block text-[10px] font-normal text-muted-foreground">
                                            ${product.price_usd}
                                        </span>
                                    </TableCell>
                                    <TableCell className="hidden lg:table-cell">
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            {product.download_url ? (
                                                <a
                                                    href={product.download_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 text-primary hover:underline"
                                                >
                                                    <Download className="h-3.5 w-3.5" /> Download
                                                </a>
                                            ) : (
                                                <span>No file</span>
                                            )}
                                            {product.demo_url && (
                                                <a
                                                    href={product.demo_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 hover:text-foreground"
                                                >
                                                    <ExternalLink className="h-3.5 w-3.5" /> Demo
                                                </a>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="hidden sm:table-cell text-muted-foreground">
                                        {product.sort_order}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex justify-end gap-1">
                                            <Button asChild variant="ghost" size="icon">
                                                <a
                                                    href={product.store_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    aria-label="View in store"
                                                >
                                                    <ArrowUpRight className="h-4 w-4" />
                                                </a>
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => openEdit(product)}
                                                aria-label="Edit product"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() => remove(product)}
                                                aria-label="Delete product"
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
                                        No products match your search.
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
                        <DialogTitle>{editing ? 'Edit Product' : 'New Product'}</DialogTitle>
                        <DialogDescription>
                            {editing
                                ? 'Update catalog details, pricing or the downloadable package.'
                                : 'Add a new product to the public AI storefront.'}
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
                                    placeholder="e.g. Customer Support Lead Agent"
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
                                <Label htmlFor="price-inr">Price (INR)</Label>
                                <Input
                                    id="price-inr"
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={data.price_inr}
                                    onChange={(event) => setData('price_inr', event.target.value)}
                                    required
                                />
                                {errors.price_inr && (
                                    <p className="text-xs text-red-400">{errors.price_inr}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="price-usd">Price (USD)</Label>
                                <Input
                                    id="price-usd"
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={data.price_usd}
                                    onChange={(event) => setData('price_usd', event.target.value)}
                                    required
                                />
                                {errors.price_usd && (
                                    <p className="text-xs text-red-400">{errors.price_usd}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="compare-price-inr">Compare Price (INR, optional)</Label>
                                <Input
                                    id="compare-price-inr"
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={data.compare_price_inr}
                                    onChange={(event) => setData('compare_price_inr', event.target.value)}
                                    placeholder="e.g. 1499"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="compare-price-usd">Compare Price (USD, optional)</Label>
                                <Input
                                    id="compare-price-usd"
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={data.compare_price_usd}
                                    onChange={(event) => setData('compare_price_usd', event.target.value)}
                                    placeholder="e.g. 29"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="short-description">Short description</Label>
                            <Textarea
                                id="short-description"
                                value={data.short_description}
                                onChange={(event) => setData('short_description', event.target.value)}
                                rows={2}
                                maxLength={500}
                                required
                            />
                            {errors.short_description && (
                                <p className="text-xs text-red-400">{errors.short_description}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="full-description">Full description</Label>
                            <Textarea
                                id="full-description"
                                value={data.full_description}
                                onChange={(event) => setData('full_description', event.target.value)}
                                rows={5}
                                required
                            />
                            {errors.full_description && (
                                <p className="text-xs text-red-400">{errors.full_description}</p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="demo-url">Demo URL</Label>
                                <Input
                                    id="demo-url"
                                    type="url"
                                    value={data.demo_url}
                                    onChange={(event) => setData('demo_url', event.target.value)}
                                    placeholder="https://"
                                />
                                {errors.demo_url && (
                                    <p className="text-xs text-red-400">{errors.demo_url}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="github-url">GitHub repository</Label>
                                <Input
                                    id="github-url"
                                    type="url"
                                    value={data.github_repo_url}
                                    onChange={(event) => setData('github_repo_url', event.target.value)}
                                    placeholder="https://github.com/"
                                />
                                {errors.github_repo_url && (
                                    <p className="text-xs text-red-400">{errors.github_repo_url}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                                <input
                                    type="checkbox"
                                    checked={data.is_featured}
                                    onChange={(event) => setData('is_featured', event.target.checked)}
                                    className="h-4 w-4 rounded border-white/25 bg-black/40 accent-primary"
                                />
                                Feature on the storefront
                            </label>
                            <div className="space-y-2">
                                <Label htmlFor="sort-order">Sort order</Label>
                                <Input
                                    id="sort-order"
                                    type="number"
                                    min={0}
                                    value={data.sort_order}
                                    onChange={(event) => setData('sort_order', Number(event.target.value))}
                                />
                                {errors.sort_order && (
                                    <p className="text-xs text-red-400">{errors.sort_order}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 border-t border-white/10 pt-4 lg:grid-cols-2">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label>Compatibility</Label>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => addListValue('compatibility')}
                                    >
                                        <Plus className="mr-1 h-3 w-3" /> Add
                                    </Button>
                                </div>
                                {data.compatibility.map((value, index) => (
                                    <ListRow
                                        key={index}
                                        value={value}
                                        placeholder={`e.g. Claude Desktop`}
                                        onChange={(next) =>
                                            updateListValue('compatibility', index, next)
                                        }
                                        onRemove={() => removeListValue('compatibility', index)}
                                    />
                                ))}
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label>Features</Label>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => addListValue('features')}
                                    >
                                        <Plus className="mr-1 h-3 w-3" /> Add
                                    </Button>
                                </div>
                                {data.features.map((value, index) => (
                                    <ListRow
                                        key={index}
                                        value={value}
                                        placeholder={`Feature ${index + 1}`}
                                        onChange={(next) => updateListValue('features', index, next)}
                                        onRemove={() => removeListValue('features', index)}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2 border-t border-white/10 pt-4">
                            <Label htmlFor="download">Skill pack / download file</Label>
                            <Input
                                id="download"
                                type="file"
                                onChange={(event) =>
                                    setData('download', event.target.files?.[0] ?? null)
                                }
                                className="file:mr-3 file:rounded-md file:border-0 file:bg-primary/15 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary"
                            />
                            <p className="text-xs text-muted-foreground">
                                ZIP, PDF or archive delivered to buyers. Server upload limits apply
                                (10 MB max).
                            </p>
                            {editing?.download_url && (
                                <p className="text-xs text-muted-foreground">
                                    Current file:{' '}
                                    <a
                                        href={editing.download_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-primary hover:underline"
                                    >
                                        {editing.download_file_path}
                                    </a>
                                </p>
                            )}
                            {errors.download && (
                                <p className="text-xs text-red-400">{errors.download}</p>
                            )}
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={closeDialog}>
                                Cancel
                            </Button>
                            <Button type="submit" variant="accent" disabled={processing}>
                                {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {editing ? 'Save Product' : 'Create Product'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}

function ListRow({
    value,
    placeholder,
    onChange,
    onRemove,
}: {
    value: string;
    placeholder: string;
    onChange: (value: string) => void;
    onRemove: () => void;
}) {
    return (
        <div className="flex gap-2">
            <Input
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
            />
            <Button
                type="button"
                variant="destructive"
                size="icon"
                onClick={onRemove}
                aria-label="Remove item"
            >
                <Trash2 className="h-4 w-4" />
            </Button>
        </div>
    );
}
