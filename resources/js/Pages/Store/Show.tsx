import { Link, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useState } from 'react';

import { SeoHead } from '@/Components/site/SeoHead';
import {
    ArrowLeft,
    ArrowUpRight,
    Bot,
    Check,
    Cpu,
    CreditCard,
    Download,
    Loader2,
    ShieldCheck,
} from 'lucide-react';

import { Github } from '@/Components/site/SocialIcons';
import { useSiteCurrency } from '@/Components/site/currency-toggle';
import { Button } from '@/Components/site/ui/button';
import {
    openRazorpayCheckout,
    type RazorpayOrderPayload,
    type SupportedCurrency,
} from '@/lib/razorpay';
import type { StoreProduct } from '@/Pages/Store/Index';
import type { PageProps } from '@/types';

const formatInr = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);

const formatUsd = (amount: number) =>
    new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
    }).format(amount);

export default function StoreShow({
    product,
    vaultProduct = null,
}: {
    product: StoreProduct;
    vaultProduct?: StoreProduct | null;
}) {
    const { auth } = usePage<PageProps>().props;
    const [currency, setCurrency] = useSiteCurrency();
    const [guestName, setGuestName] = useState('');
    const [guestEmail, setGuestEmail] = useState('');
    const [processing, setProcessing] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const activePrice = currency === 'USD' ? product.price_usd : product.price_inr;
    const comparePrice =
        currency === 'USD' ? product.compare_price_usd : product.compare_price_inr;
    const savingsPercent =
        comparePrice && comparePrice > activePrice
            ? Math.round(((comparePrice - activePrice) / comparePrice) * 100)
            : null;

    const productJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.title,
        description: product.short_description,
        category: product.category_label,
        brand: {
            '@type': 'Brand',
            name: 'SaaSNext',
        },
        offers: [
            {
                '@type': 'Offer',
                price: product.price_inr,
                priceCurrency: 'INR',
                availability: 'https://schema.org/InStock',
                url: product.url,
            },
            {
                '@type': 'Offer',
                price: product.price_usd,
                priceCurrency: 'USD',
                availability: 'https://schema.org/InStock',
                url: product.url,
            },
        ],
    };

    const handleBuyNow = async () => {
        setErrorMessage(null);

        if (!auth?.user && (!guestName.trim() || !guestEmail.trim())) {
            setErrorMessage('Please enter your name and email to receive your license key and download.');
            return;
        }

        setProcessing(true);

        try {
            const { data } = await axios.post<RazorpayOrderPayload>(
                `/checkout/razorpay/store/${product.slug}`,
                {
                    currency,
                    ...(auth?.user ? {} : { name: guestName.trim(), email: guestEmail.trim() }),
                },
            );

            if (data.free) {
                router.visit(data.redirect_url || '/client/library');
                return;
            }

            await openRazorpayCheckout(data, {
                onSuccess: (redirectUrl) => {
                    router.visit(redirectUrl);
                },
                onError: (msg) => {
                    setErrorMessage(msg);
                    setProcessing(false);
                },
                onDismiss: () => {
                    setProcessing(false);
                },
            });
        } catch (err: unknown) {
            const message = axios.isAxiosError(err)
                ? err.response?.data?.message || 'Unable to initiate checkout. Please try again.'
                : 'Unable to initiate checkout. Please try again.';
            setErrorMessage(message);
            setProcessing(false);
        }
    };

    return (
        <>
            <SeoHead
                title={`${product.title} — ${product.category_label}`}
                description={product.short_description}
                ogType="product"
                canonical={product.url}
            >
                <script type="application/ld+json">{JSON.stringify(productJsonLd)}</script>
            </SeoHead>

            <div className="relative min-h-screen overflow-hidden bg-[#050505] text-white">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(41,171,226,0.12),transparent_55%)]" />

                <div className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-32 sm:px-6 md:pt-44 lg:px-8">
                    <Link
                        href="/store"
                        className="group inline-flex items-center gap-2 text-sm text-neutral-400 transition-colors hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Back to Store
                    </Link>

                    <div className="mt-8 grid gap-10 lg:grid-cols-12">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="lg:col-span-8"
                        >
                            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                                {product.category === 'mcp_server' ? (
                                    <Cpu className="h-3 w-3" />
                                ) : (
                                    <Bot className="h-3 w-3" />
                                )}
                                {product.category_label}
                            </div>

                            <h1 className="mt-5 font-headline text-4xl font-bold tracking-tight md:text-5xl">
                                {product.title}
                            </h1>
                            <p className="mt-4 text-lg leading-relaxed text-neutral-400">
                                {product.short_description}
                            </p>

                            <div className="mt-10 rounded-3xl border border-white/5 bg-white/[0.02] p-6 sm:p-8">
                                <h2 className="font-headline text-xl font-bold">Overview</h2>
                                <p className="mt-4 whitespace-pre-line leading-relaxed text-neutral-400">
                                    {product.full_description}
                                </p>
                            </div>

                            {product.features.length > 0 ? (
                                <div className="mt-8 rounded-3xl border border-white/5 bg-white/[0.02] p-6 sm:p-8">
                                    <h2 className="font-headline text-xl font-bold">What's included</h2>
                                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                                        {product.features.map((feature) => (
                                            <div
                                                key={feature}
                                                className="flex items-start gap-3 rounded-2xl border border-white/5 bg-white/[0.02] p-4"
                                            >
                                                <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10">
                                                    <Check className="h-3 w-3 text-primary" />
                                                </div>
                                                <span className="text-sm text-neutral-300">{feature}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : null}

                            {product.compatibility.length > 0 ? (
                                <div className="mt-8 rounded-3xl border border-white/5 bg-white/[0.02] p-6 sm:p-8">
                                    <h2 className="font-headline text-xl font-bold">Compatibility</h2>
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {product.compatibility.map((item) => (
                                            <span
                                                key={item}
                                                className="rounded-lg border border-white/5 bg-white/[0.03] px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-neutral-400"
                                            >
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ) : null}
                        </motion.div>

                        <motion.aside
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.15 }}
                            className="lg:col-span-4"
                        >
                            <div className="sticky top-32 space-y-6">
                                <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-primary/5 p-6 sm:p-8">
                                    <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/20 blur-[80px]" />
                                    <div className="relative z-10">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">
                                                One-time investment
                                            </p>
                                            <div className="inline-flex rounded-lg border border-white/10 bg-black/40 p-0.5 text-[10px] font-bold">
                                                {(['INR', 'USD'] as const).map((code) => (
                                                    <button
                                                        key={code}
                                                        type="button"
                                                        onClick={() => setCurrency(code)}
                                                        className={`rounded-md px-2.5 py-1 transition-colors ${
                                                            currency === code
                                                                ? 'bg-primary text-white'
                                                                : 'text-neutral-400 hover:text-white'
                                                        }`}
                                                    >
                                                        {code}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="mt-3 flex flex-wrap items-baseline gap-3">
                                            <p className="font-headline text-4xl font-bold tracking-tight">
                                                {currency === 'USD'
                                                    ? formatUsd(product.price_usd)
                                                    : formatInr(product.price_inr)}
                                            </p>
                                            {comparePrice && comparePrice > activePrice ? (
                                                <span className="font-mono text-base text-neutral-500 line-through">
                                                    {currency === 'USD'
                                                        ? formatUsd(comparePrice)
                                                        : formatInr(comparePrice)}
                                                </span>
                                            ) : null}
                                            {savingsPercent ? (
                                                <span className="rounded-full bg-accent/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-accent">
                                                    Save {savingsPercent}%
                                                </span>
                                            ) : null}
                                        </div>
                                        <p className="mt-1 font-mono text-xs text-neutral-500">
                                            {currency === 'USD'
                                                ? `or ${formatInr(product.price_inr)} INR (UPI / Card)`
                                                : `or ${formatUsd(product.price_usd)} USD (International)`}
                                        </p>

                                        {!auth?.user ? (
                                            <div className="mt-5 space-y-2.5">
                                                <input
                                                    type="text"
                                                    value={guestName}
                                                    onChange={(e) => setGuestName(e.target.value)}
                                                    placeholder="Your full name"
                                                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-primary focus:outline-none"
                                                />
                                                <input
                                                    type="email"
                                                    value={guestEmail}
                                                    onChange={(e) => setGuestEmail(e.target.value)}
                                                    placeholder="Email for license & download"
                                                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-primary focus:outline-none"
                                                />
                                            </div>
                                        ) : null}

                                        {errorMessage ? (
                                            <p className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                                                {errorMessage}
                                            </p>
                                        ) : null}

                                        <Button
                                            type="button"
                                            variant="accent"
                                            disabled={processing}
                                            onClick={handleBuyNow}
                                            className="mt-5 w-full rounded-xl py-6 text-xs font-black uppercase tracking-[0.2em]"
                                        >
                                            {processing ? (
                                                <>
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    Opening Razorpay...
                                                </>
                                            ) : activePrice <= 0 ? (
                                                <>
                                                    Get Free Access <Download className="ml-2 h-4 w-4" />
                                                </>
                                            ) : (
                                                <>
                                                    Buy Now · {currency}{' '}
                                                    <CreditCard className="ml-2 h-4 w-4" />
                                                </>
                                            )}
                                        </Button>

                                        <p className="mt-2.5 text-center font-mono text-[10px] text-neutral-500">
                                            Secured by Razorpay · UPI, Cards, Netbanking ({currency})
                                        </p>

                                        {product.demo_url ? (
                                            <Button
                                                asChild
                                                variant="outline"
                                                className="mt-3 w-full rounded-xl py-6 text-xs font-black uppercase tracking-[0.2em]"
                                            >
                                                <a
                                                    href={product.demo_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    Live Demo <ArrowUpRight className="ml-2 h-4 w-4" />
                                                </a>
                                            </Button>
                                        ) : null}

                                        {product.github_repo_url ? (
                                            <Button
                                                asChild
                                                variant="ghost"
                                                className="mt-3 w-full rounded-xl py-6 text-xs font-black uppercase tracking-[0.2em]"
                                            >
                                                <a
                                                    href={product.github_repo_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    View Repo <Github className="ml-2 h-4 w-4" />
                                                </a>
                                            </Button>
                                        ) : null}
                                    </div>
                                </div>

                                {vaultProduct ? (
                                    <div className="rounded-3xl border border-accent/25 bg-accent/[0.04] p-6">
                                        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-accent">
                                            Best Value Bundle
                                        </p>
                                        <h3 className="mt-2 font-headline text-lg font-bold text-white">
                                            Unlock All 14+ Skills &amp; Kits
                                        </h3>
                                        <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
                                            Get this skill plus every MCP server, workflow, and 1
                                            year of new drops for{' '}
                                            <span className="font-bold text-white">
                                                {currency === 'USD'
                                                    ? formatUsd(vaultProduct.price_usd)
                                                    : formatInr(vaultProduct.price_inr)}
                                            </span>
                                            .
                                        </p>
                                        <Button
                                            asChild
                                            variant="outline"
                                            className="mt-4 w-full rounded-xl border-accent/30 text-xs font-bold uppercase tracking-widest hover:bg-accent hover:text-white"
                                        >
                                            <Link href={vaultProduct.url}>
                                                View All-Access Vault
                                                <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                                            </Link>
                                        </Button>
                                    </div>
                                ) : null}

                                <div className="space-y-4 rounded-3xl border border-white/5 bg-white/[0.02] p-6">
                                    <div className="flex items-center gap-3 text-sm text-neutral-400">
                                        <Download className="h-4 w-4 text-primary" />
                                        Full source code
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-neutral-400">
                                        <ShieldCheck className="h-4 w-4 text-primary" />
                                        Deployment documentation
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-neutral-400">
                                        <Check className="h-4 w-4 text-primary" />
                                        Commercial license
                                    </div>
                                </div>

                                {vaultProduct ? (
                                    <div className="rounded-3xl border border-accent/25 bg-accent/[0.04] p-6">
                                        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-accent">
                                            Best Value Bundle
                                        </p>
                                        <h3 className="mt-2 font-headline text-lg font-bold text-white">
                                            Unlock All 14+ Skills &amp; Kits
                                        </h3>
                                        <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
                                            Get this skill plus every MCP server, workflow, and 1
                                            year of new drops for{' '}
                                            <span className="font-bold text-white">
                                                {currency === 'USD'
                                                    ? formatUsd(vaultProduct.price_usd)
                                                    : formatInr(vaultProduct.price_inr)}
                                            </span>
                                            .
                                        </p>
                                        <Button
                                            asChild
                                            variant="outline"
                                            className="mt-4 w-full rounded-xl border-accent/30 text-xs font-bold uppercase tracking-widest hover:bg-accent hover:text-white"
                                        >
                                            <Link href={vaultProduct.url}>
                                                View All-Access Vault
                                                <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                                            </Link>
                                        </Button>
                                    </div>
                                ) : null}

                                <Button asChild variant="ghost" className="w-full rounded-xl">
                                    <Link href="/store">Browse more products</Link>
                                </Button>
                            </div>
                        </motion.aside>
                    </div>
                </div>
            </div>
        </>
    );
}
