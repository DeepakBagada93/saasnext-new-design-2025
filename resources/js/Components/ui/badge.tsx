import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const badgeVariants = cva(
    'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide transition-colors',
    {
        variants: {
            variant: {
                default: 'border-primary/30 bg-primary/10 text-primary',
                accent: 'border-accent/30 bg-accent/10 text-accent',
                success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
                warning: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
                destructive: 'border-destructive/40 bg-destructive/10 text-destructive',
                secondary: 'border-white/15 bg-white/[0.06] text-muted-foreground',
                outline: 'border-white/15 text-muted-foreground',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    },
);

export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
        VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
    return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
