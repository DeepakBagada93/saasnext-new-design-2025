import { useCallback, useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

export type SiteCurrency = 'INR' | 'USD';

const STORAGE_KEY = 'saasnext_currency';
const CURRENCY_EVENT = 'saasnext:currency';

export function useSiteCurrency(): [SiteCurrency, (next: SiteCurrency) => void] {
    const [currency, setCurrencyState] = useState<SiteCurrency>('INR');

    useEffect(() => {
        try {
            const saved = window.localStorage.getItem(STORAGE_KEY);
            if (saved === 'INR' || saved === 'USD') {
                setCurrencyState(saved);
            }
        } catch {
            // Ignore storage errors in restricted environments
        }

        const onCurrencyEvent = (event: Event) => {
            const detail = (event as CustomEvent<SiteCurrency>).detail;
            if (detail === 'INR' || detail === 'USD') {
                setCurrencyState(detail);
            }
        };

        window.addEventListener(CURRENCY_EVENT, onCurrencyEvent);
        return () => window.removeEventListener(CURRENCY_EVENT, onCurrencyEvent);
    }, []);

    const setCurrency = useCallback((next: SiteCurrency) => {
        setCurrencyState(next);
        try {
            window.localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // Ignore storage errors in restricted environments
        }
        window.dispatchEvent(new CustomEvent<SiteCurrency>(CURRENCY_EVENT, { detail: next }));
    }, []);

    return [currency, setCurrency];
}

export function CurrencyToggle({
    currency,
    onChange,
    className,
}: {
    currency: SiteCurrency;
    onChange: (next: SiteCurrency) => void;
    className?: string;
}) {
    return (
        <div
            role="group"
            aria-label="Select pricing currency"
            className={cn(
                'inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1',
                className,
            )}
        >
            {(
                [
                    { code: 'INR', label: 'INR (₹)' },
                    { code: 'USD', label: 'USD ($)' },
                ] as const
            ).map((option) => (
                <button
                    key={option.code}
                    type="button"
                    onClick={() => onChange(option.code)}
                    aria-pressed={currency === option.code}
                    className={cn(
                        'rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] transition-all',
                        currency === option.code
                            ? 'bg-accent text-white shadow-[0_0_16px_rgba(242,106,46,0.25)]'
                            : 'text-neutral-400 hover:text-white',
                    )}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}
