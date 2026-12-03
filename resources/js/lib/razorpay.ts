import axios from 'axios';

export type SupportedCurrency = 'INR' | 'USD';

export interface RazorpayOrderPayload {
    free?: boolean;
    key: string;
    order_id?: number;
    invoice_id?: number;
    order_number?: string;
    invoice_number?: string;
    razorpay_order_id: string;
    amount: number;
    currency: SupportedCurrency;
    name: string;
    description: string;
    prefill: {
        name?: string;
        email?: string;
        contact?: string;
    };
    redirect_url?: string;
}

interface RazorpaySuccessResponse {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}

declare global {
    interface Window {
        Razorpay?: new (options: Record<string, unknown>) => {
            open: () => void;
            on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
        };
    }
}

let scriptPromise: Promise<void> | null = null;

export function loadRazorpayScript(): Promise<void> {
    if (typeof window === 'undefined') {
        return Promise.reject(new Error('Razorpay Checkout requires a browser environment.'));
    }

    if (window.Razorpay) {
        return Promise.resolve();
    }

    if (scriptPromise) {
        return scriptPromise;
    }

    scriptPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => {
            scriptPromise = null;
            reject(new Error('Failed to load Razorpay Checkout SDK.'));
        };
        document.body.appendChild(script);
    });

    return scriptPromise;
}

export interface RazorpayVerifyResponse {
    status?: string;
    type?: string;
    order_number?: string;
    license_key?: string | null;
    download_url?: string | null;
    redirect_url?: string;
}

export async function openRazorpayCheckout(
    payload: RazorpayOrderPayload,
    callbacks: {
        onSuccess: (redirectUrl: string, data?: RazorpayVerifyResponse) => void;
        onError: (message: string) => void;
        onDismiss?: () => void;
    },
): Promise<void> {
    await loadRazorpayScript();

    if (!window.Razorpay) {
        callbacks.onError('Razorpay Checkout is unavailable.');
        return;
    }

    const instance = new window.Razorpay({
        key: payload.key,
        amount: payload.amount,
        currency: payload.currency,
        name: payload.name,
        description: payload.description,
        order_id: payload.razorpay_order_id,
        prefill: payload.prefill,
        theme: {
            color: '#29ABE2',
        },
        modal: {
            ondismiss: () => {
                callbacks.onDismiss?.();
            },
        },
        handler: async (response: RazorpaySuccessResponse) => {
            try {
                const { data } = await axios.post<RazorpayVerifyResponse>('/checkout/razorpay/verify', {
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                });

                callbacks.onSuccess(data.redirect_url || '/client/library', data);
            } catch (err: unknown) {
                const message = axios.isAxiosError(err)
                    ? err.response?.data?.message || 'Payment verification failed.'
                    : 'Payment verification failed.';
                callbacks.onError(message);
            }
        },
    });

    instance.on('payment.failed', (res) => {
        callbacks.onError(res.error?.description || 'Payment failed. Please try again.');
    });

    instance.open();
}
