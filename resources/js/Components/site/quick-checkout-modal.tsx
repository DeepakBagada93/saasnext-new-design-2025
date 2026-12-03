import { usePage } from '@inertiajs/react';
import axios from 'axios';
import { CheckCircle2, CreditCard, Download, Loader2, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useSiteCurrency } from '@/Components/site/currency-toggle';
import { Button } from '@/Components/site/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import {
    openRazorpayCheckout,
    type RazorpayOrderPayload,
    type RazorpayVerifyResponse,
} from '@/lib/razorpay';
import type { PageProps } from '@/types';

export interface CheckoutModalProduct {
    slug: string;
    title: string;
    category_label: string;
    short_description: string;
    price_inr: number;
    compare_price_inr?: number | null;
    price_usd: number;
    compare_price_usd?: number | null;
}

interface CompletedOrder {
    order_number: string;
    license_key: string | null;
    download_url: string | null;
}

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

export function QuickCheckoutModal({
    product,
    onClose,
}: {
    product: CheckoutModalProduct | null;
    onClose: () => void;
}) {
    const { auth } = usePage<PageProps>().props;
    const [currency, setCurrency] = useSiteCurrency();
    const [guestName, setGuestName] = useState('');
    const [guestEmail, setGuestEmail] = useState('');
    const [processing, setProcessing] = useState(false);
    const [gatewayOpen, setGatewayOpen] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [completed, setCompleted] = useState<CompletedOrder | null>(null);

    useEffect(() => {
        if (product) {
            setErrorMessage(null);
            setCompleted(null);
            setProcessing(false);
            setGatewayOpen(false);
        }
    }, [product?.slug]);

    if (!product) {
        return null;
    }

    const activePrice = currency === 'USD' ? product.price_usd : product.price_inr;
    const comparePrice =
        currency === 'USD' ? product.compare_price_usd : product.compare_price_inr;

    const handlePay = async () => {
        setErrorMessage(null);

        if (!auth?.user) {
            if (!guestName.trim() || !guestEmail.trim()) {
                setErrorMessage('Please enter your name and email for your license & download.');
                return;
            }
        }

        setProcessing(true);

        try {
            const response = await axios.post<
                RazorpayOrderPayload & {
                    free?: boolean;
                    order_number?: string;
                    license_key?: string | null;
                    download_url?: string | null;
                }
            >(`/checkout/razorpay/store/${product.slug}`, {
                currency,
                name: guestName.trim() || undefined,
                email: guestEmail.trim() || undefined,
            });

            if (response.data.free) {
                setCompleted({
                    order_number: response.data.order_number ?? 'FREE',
                    license_key: response.data.license_key ?? null,
                    download_url: response.data.download_url ?? null,
                });
                setProcessing(false);
                return;
            }

            // Hide Radix dialog while Razorpay's own modal is active so focus/clicks work cleanly.
            setGatewayOpen(true);

            await openRazorpayCheckout(response.data, {
                onSuccess: (_redirectUrl: string, verified?: RazorpayVerifyResponse) => {
                    setGatewayOpen(false);
                    setCompleted({
                        order_number: verified?.order_number ?? '',
                        license_key: verified?.license_key ?? null,
                        download_url: verified?.download_url ?? null,
                    });
                    setProcessing(false);
                },
                onError: (message: string) => {
                    setGatewayOpen(false);
                    setErrorMessage(message);
                    setProcessing(false);
                },
                onDismiss: () => {
                    setGatewayOpen(false);
                    setProcessing(false);
                },
            });
        } catch (err: unknown) {
            setGatewayOpen(false);
            const message =
                axios.isAxiosError(err) && err.response?.data?.message
                    ? String(err.response.data.message)
                    : 'Unable to start Razorpay checkout. Please try again.';
            setErrorMessage(message);
            setProcessing(false);
        }
    };

    return (
        <Dialog
            open={Boolean(product) && !gatewayOpen}
            onOpenChange={(open: boolean) => {
                if (!open && !processing) {
                    onClose();
                }
            }}
        >
            <DialogContent className="border-white/10 bg-[#0b0c0f] text-white sm:max-w-md">
                {completed ? (
                    <div className="space-y-4 py-2 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                            <CheckCircle2 className="h-6 w-6" />
                        </div>
                        <DialogHeader>
                            <DialogTitle className="text-center font-headline text-2xl text-white">
                                Payment Confirmed!
                            </DialogTitle>
                            <DialogDescription className="text-center text-neutral-400">
                                Your download is ready and a copy has been sent to your email.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="rounded-2xl border border-white/10 bg-black/50 p-4 text-left text-xs">
                            <div className="flex justify-between py-1">
                                <span className="text-neutral-500">Order</span>
                                <span className="font-mono font-semibold text-white">
                                    {completed.order_number}
                                </span>
                            </div>
                            {completed.license_key ? (
                                <div className="flex justify-between py-1">
                                    <span className="text-neutral-500">License Key</span>
                                    <span className="font-mono font-semibold text-primary">
                                        {completed.license_key}
                                    </span>
                                </div>
                            ) : null}
                        </div>

                        {completed.download_url ? (
                            <Button asChild variant="accent" className="w-full rounded-xl py-6">
                                <a href={completed.download_url} download>
                                    <Download className="mr-2 h-4 w-4" />
                                    Download ZIP Now
                                </a>
                            </Button>
                        ) : null}

                        <Button
                            type="button"
                            variant="ghost"
                            onClick={onClose}
                            className="w-full rounded-xl text-neutral-400"
                        >
                            Close
                        </Button>
                    </div>
                ) : (
                    <>
                        <DialogHeader>
                            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-primary">
                                {product.category_label}
                            </p>
                            <DialogTitle className="font-headline text-xl font-bold text-white">
                                {product.title}
                            </DialogTitle>
                            <DialogDescription className="text-xs text-neutral-400">
                                {product.short_description}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="mt-2 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                            <div>
                                <div className="flex items-baseline gap-2">
                                    <span className="font-headline text-2xl font-bold text-white">
                                        {currency === 'USD'
                                            ? formatUsd(product.price_usd)
                                            : formatInr(product.price_inr)}
                                    </span>
                                    {comparePrice && comparePrice > activePrice ? (
                                        <span className="font-mono text-xs text-neutral-500 line-through">
                                            {currency === 'USD'
                                                ? formatUsd(comparePrice)
                                                : formatInr(comparePrice)}
                                        </span>
                                    ) : null}
                                </div>
                                <p className="mt-0.5 font-mono text-[10px] text-neutral-500">
                                    Instant ZIP + License Key
                                </p>
                            </div>
                            <div className="inline-flex rounded-lg border border-white/10 bg-black/50 p-0.5 text-[10px] font-bold">
                                {(['INR', 'USD'] as const).map((code) => (
                                    <button
                                        key={code}
                                        type="button"
                                        onClick={() => setCurrency(code)}
                                        className={`rounded-md px-2.5 py-1 transition-colors ${
                                            currency === code
                                                ? 'bg-accent text-white'
                                                : 'text-neutral-400 hover:text-white'
                                        }`}
                                    >
                                        {code}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {!auth?.user ? (
                            <div className="space-y-2.5">
                                <input
                                    type="text"
                                    value={guestName}
                                    onChange={(e) => setGuestName(e.target.value)}
                                    placeholder="Your full name"
                                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-primary focus:outline-none"
                                />
                                <input
                                    type="email"
                                    value={guestEmail}
                                    onChange={(e) => setGuestEmail(e.target.value)}
                                    placeholder="Email for instant download & receipt"
                                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-primary focus:outline-none"
                                />
                            </div>
                        ) : null}

                        {errorMessage ? (
                            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                                {errorMessage}
                            </p>
                        ) : null}

                        <Button
                            type="button"
                            variant="accent"
                            disabled={processing}
                            onClick={handlePay}
                            className="w-full rounded-xl py-6 text-xs font-black uppercase tracking-[0.2em]"
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Opening Razorpay...
                                </>
                            ) : (
                                <>
                                    <CreditCard className="mr-2 h-4 w-4" />
                                    Pay with Razorpay · {currency}
                                </>
                            )}
                        </Button>

                        <p className="flex items-center justify-center gap-1.5 text-center font-mono text-[10px] text-neutral-500">
                            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                            UPI, GPay, PhonePe, Paytm &amp; Cards ({currency})
                        </p>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
