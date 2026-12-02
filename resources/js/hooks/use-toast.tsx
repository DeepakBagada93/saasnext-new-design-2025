import { useEffect, useState } from 'react';

export type ToastVariant = 'default' | 'destructive';

export interface ToastInput {
    title?: string;
    description?: string;
    variant?: ToastVariant;
}

export interface ToastItem extends ToastInput {
    id: number;
}

let counter = 0;
const listeners = new Set<(item: ToastItem) => void>();

/** Fire a toast from anywhere (component or plain function). */
export function toast(input: ToastInput) {
    counter += 1;
    const item: ToastItem = { id: counter, ...input };
    listeners.forEach((listener) => listener(item));
    return {
        id: item.id,
        dismiss: () => {
            /* auto-dismissed by the renderer */
        },
    };
}

export function useToast() {
    return { toast };
}

/** Renders queued toasts. Mounted once in SiteLayout. */
export function Toaster() {
    const [items, setItems] = useState<ToastItem[]>([]);

    useEffect(() => {
        const listener = (item: ToastItem) => {
            setItems((current) => [...current, item]);
            window.setTimeout(() => {
                setItems((current) => current.filter((toastItem) => toastItem.id !== item.id));
            }, 5000);
        };

        listeners.add(listener);

        return () => {
            listeners.delete(listener);
        };
    }, []);

    if (items.length === 0) {
        return null;
    }

    return (
        <div className="fixed bottom-6 right-6 z-[100] flex w-full max-w-sm flex-col gap-3">
            {items.map((item) => (
                <div
                    key={item.id}
                    role="status"
                    className={
                        item.variant === 'destructive'
                            ? 'rounded-xl border border-red-500/40 bg-red-950/95 p-4 text-sm text-red-100 shadow-xl backdrop-blur'
                            : 'rounded-xl border border-primary/30 bg-neutral-900/95 p-4 text-sm text-foreground shadow-xl backdrop-blur'
                    }
                >
                    {item.title ? <p className="font-headline font-semibold">{item.title}</p> : null}
                    {item.description ? (
                        <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
                    ) : null}
                </div>
            ))}
        </div>
    );
}
