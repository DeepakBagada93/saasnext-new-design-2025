import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Boxes,
    ChevronRight,
    ExternalLink,
    FileText,
    FolderKanban,
    Inbox,
    LogOut,
    Menu,
    Newspaper,
    Package,
    Settings,
    ShieldCheck,
    Users,
    X,
} from 'lucide-react';
import { PropsWithChildren, ReactNode, useEffect, useState } from 'react';

import { cn, initials } from '@/lib/utils';
import type { PageProps } from '@/types';

interface NavItem {
    label: string;
    href: string;
    icon: typeof BarChart3;
}

const navItems: NavItem[] = [
    { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    { label: 'Clients', href: '/admin/clients', icon: Users },
    { label: 'Requests', href: '/admin/requests', icon: Inbox },
    { label: 'Projects', href: '/admin/projects', icon: FolderKanban },
    { label: 'Products', href: '/admin/products', icon: Boxes },
    { label: 'Blog', href: '/admin/blogs', icon: Newspaper },
    { label: 'Billing', href: '/admin/billing', icon: FileText },
    { label: 'Packages', href: '/admin/settings/packages', icon: Package },
];

export default function AdminLayout({
    children,
    title,
    description,
    actions,
}: PropsWithChildren<{
    title?: string;
    description?: string;
    actions?: ReactNode;
}>) {
    const page = usePage<PageProps>();
    const { auth, flash } = page.props;
    const user = auth.user;
    const url = page.url;

    const [mobileOpen, setMobileOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);

    useEffect(() => {
        setMobileOpen(false);
    }, [url]);

    const isActive = (href: string) => url.startsWith(href);

    const logout = () => {
        router.post(route('logout'));
    };

    const sidebar = (
        <div className="flex h-full flex-col">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
                <Link href="/admin/analytics" className="flex items-center gap-2.5">
                    <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent font-headline text-sm font-bold text-white shadow-glow">
                        SN
                        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 animate-pulse rounded-full bg-white" />
                    </span>
                    {!collapsed && (
                        <span className="font-headline text-lg font-bold tracking-tight">
                            SaaSNext
                            <span className="ml-1.5 rounded bg-accent/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-accent">
                                Admin
                            </span>
                        </span>
                    )}
                </Link>
                <button
                    type="button"
                    className="rounded-md p-1.5 text-muted-foreground hover:bg-white/5 hover:text-foreground lg:hidden"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-4">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            title={collapsed ? item.label : undefined}
                            className={cn(
                                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors',
                                active
                                    ? 'border border-primary/25 bg-primary/10 text-primary shadow-[0_0_24px_-12px_hsl(var(--primary))]'
                                    : 'border border-transparent text-muted-foreground hover:bg-white/5 hover:text-foreground',
                            )}
                        >
                            <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} />
                            {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                            {!collapsed && active && <ChevronRight className="h-3.5 w-3.5" />}
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-white/10 p-3">
                {!collapsed && (
                    <div className="mb-3 rounded-xl border border-white/10 bg-gradient-to-br from-primary/10 to-accent/10 p-3">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-accent">
                            <ShieldCheck className="h-3 w-3" /> Admin access
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            Operations, billing and client records.
                        </p>
                    </div>
                )}
                <Link
                    href="/"
                    className={cn(
                        'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground',
                        collapsed && 'justify-center',
                    )}
                >
                    <ExternalLink className="h-4 w-4" />
                    {!collapsed && 'View website'}
                </Link>
                <button
                    type="button"
                    onClick={logout}
                    className={cn(
                        'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive',
                        collapsed && 'justify-center',
                    )}
                >
                    <LogOut className="h-4 w-4" />
                    {!collapsed && 'Sign out'}
                </button>
                <button
                    type="button"
                    onClick={() => setCollapsed((value) => !value)}
                    className="mt-1 hidden w-full items-center justify-center rounded-lg px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground/70 hover:bg-white/5 hover:text-foreground lg:flex"
                >
                    {collapsed ? 'Expand' : 'Collapse'}
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-background text-foreground">
            <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-72 bg-gradient-to-b from-accent/[0.06] to-transparent" />

            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-40 hidden border-r border-white/10 bg-black/70 backdrop-blur-xl transition-[width] duration-300 lg:block',
                    collapsed ? 'w-[76px]' : 'w-72',
                )}
            >
                {sidebar}
            </aside>

            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div
                        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                        onClick={() => setMobileOpen(false)}
                    />
                    <aside className="absolute inset-y-0 left-0 w-72 border-r border-white/10 bg-neutral-950 shadow-2xl">
                        {sidebar}
                    </aside>
                </div>
            )}

            <div className={cn('relative z-10 transition-[padding] duration-300', collapsed ? 'lg:pl-[76px]' : 'lg:pl-72')}>
                <header className="sticky top-0 z-30 border-b border-white/10 bg-background/80 backdrop-blur-xl">
                    <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
                        <button
                            type="button"
                            className="rounded-md p-2 text-muted-foreground hover:bg-white/5 hover:text-foreground lg:hidden"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Open navigation"
                        >
                            <Menu className="h-5 w-5" />
                        </button>

                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                                <h1 className="truncate font-headline text-base font-bold sm:text-lg">
                                    {title ?? 'Admin Command Center'}
                                </h1>
                                <span className="hidden rounded-full border border-accent/25 bg-accent/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent sm:inline-flex">
                                    Admin
                                </span>
                            </div>
                            {description && (
                                <p className="hidden truncate text-xs text-muted-foreground sm:block">{description}</p>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            {actions}
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-accent/80 to-primary/80 text-xs font-bold text-white">
                                {initials(user?.full_name)}
                            </span>
                            <div className="hidden text-left sm:block">
                                <span className="block max-w-[150px] truncate text-xs font-bold">{user?.full_name}</span>
                                <span className="block text-[10px] text-muted-foreground">{user?.email}</span>
                            </div>
                        </div>
                    </div>
                </header>

                {(flash?.success || flash?.error) && (
                    <div className="px-4 pt-4 sm:px-6">
                        <div
                            className={cn(
                                'rounded-xl border px-4 py-3 text-sm',
                                flash?.success
                                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                    : 'border-destructive/40 bg-destructive/10 text-destructive',
                            )}
                        >
                            {flash?.success ?? flash?.error}
                        </div>
                    </div>
                )}

                <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
            </div>
        </div>
    );
}
