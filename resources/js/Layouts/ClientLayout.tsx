import { Link, router, usePage } from '@inertiajs/react';
import { PropsWithChildren, ReactNode, useEffect, useState } from 'react';
import {
    Bell,
    Bot,
    ChevronRight,
    CreditCard,
    FileText,
    FolderKanban,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    PlusCircle,
    Settings,
    Sparkles,
    Store,
    X,
} from 'lucide-react';

import { cn, initials } from '@/lib/utils';
import type { PageProps } from '@/types';

interface NavItem {
    label: string;
    href: string;
    icon: typeof LayoutDashboard;
    badge?: string;
}

const navItems: NavItem[] = [
    { label: 'Home', href: '/client/dashboard', icon: LayoutDashboard },
    { label: 'AI Store', href: '/client/store', icon: Store, badge: 'New' },
    { label: 'My AI Agents & MCPs', href: '/client/agents', icon: Bot, badge: 'Live' },
    { label: 'Digital Library', href: '/client/library', icon: Package },
    { label: 'Projects & Sprints', href: '/client/projects', icon: FolderKanban },
    { label: 'Service Requests', href: '/client/requests', icon: PlusCircle },
    { label: 'Billing & Invoices', href: '/client/billing', icon: CreditCard },
    { label: 'Document Hub', href: '/client/documents', icon: FileText },
    { label: 'Settings', href: '/client/settings', icon: Settings },
];

export default function ClientLayout({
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
    const [userMenuOpen, setUserMenuOpen] = useState(false);

    useEffect(() => {
        setMobileOpen(false);
    }, [url]);

    const isActive = (href: string) => {
        if (href === '/client/dashboard') {
            return url === href;
        }

        return url.startsWith(href);
    };

    const logout = () => {
        router.post(route('logout'));
    };

    const sidebar = (
        <div className="flex h-full flex-col">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
                <Link href="/client/dashboard" className="flex items-center gap-2.5">
                    <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent font-headline text-sm font-bold text-white shadow-glow">
                        SN
                        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 animate-pulse rounded-full bg-white" />
                    </span>
                    {!collapsed && (
                        <span className="font-headline text-lg font-bold tracking-tight">
                            SaaSNext
                            <span className="ml-1.5 rounded bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-primary">
                                OS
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
                            {!collapsed && item.badge && (
                                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-400">
                                    {item.badge}
                                </span>
                            )}
                            {!collapsed && active && <ChevronRight className="h-3.5 w-3.5" />}
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-white/10 p-3">
                {!collapsed && (
                    <div className="mb-3 rounded-xl border border-white/10 bg-gradient-to-br from-primary/10 to-accent/10 p-3">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-primary">
                            <Sparkles className="h-3 w-3" /> AI Business OS
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            Agents, sprints and billing in one command center.
                        </p>
                    </div>
                )}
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
            {/* Ambient glow */}
            <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-72 bg-gradient-to-b from-primary/[0.07] to-transparent" />

            {/* Desktop sidebar */}
            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-40 hidden border-r border-white/10 bg-black/70 backdrop-blur-xl transition-[width] duration-300 lg:block',
                    collapsed ? 'w-[76px]' : 'w-72',
                )}
            >
                {sidebar}
            </aside>

            {/* Mobile drawer */}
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
                                    {title ?? 'Client Command Center'}
                                </h1>
                                {user?.company_name && (
                                    <span className="hidden truncate rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary sm:inline-flex">
                                        {user.company_name}
                                    </span>
                                )}
                            </div>
                            {description && (
                                <p className="hidden truncate text-xs text-muted-foreground sm:block">{description}</p>
                            )}
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-2">
                            {actions}
                            <button
                                type="button"
                                className="relative rounded-lg p-2 text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
                                aria-label="Notifications"
                            >
                                <Bell className="h-4 w-4" />
                                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent" />
                            </button>

                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setUserMenuOpen((value) => !value)}
                                    className="flex items-center gap-2 rounded-lg p-1.5 pr-2 transition-colors hover:bg-white/5"
                                >
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary/80 to-accent/80 text-xs font-bold text-white">
                                        {initials(user?.full_name)}
                                    </span>
                                    <span className="hidden text-left sm:block">
                                        <span className="block max-w-[140px] truncate text-xs font-bold">{user?.full_name}</span>
                                        <span className="block text-[10px] text-muted-foreground">{user?.company_name ?? 'Client account'}</span>
                                    </span>
                                </button>

                                {userMenuOpen && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                                        <div className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-xl border border-white/10 bg-neutral-950 shadow-2xl">
                                            <div className="border-b border-white/10 p-3">
                                                <p className="truncate text-sm font-bold">{user?.full_name}</p>
                                                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                                            </div>
                                            <Link
                                                href={route('client.settings')}
                                                onClick={() => setUserMenuOpen(false)}
                                                className="flex items-center gap-2 px-3 py-2.5 text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground"
                                            >
                                                <Settings className="h-4 w-4" /> Settings
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={logout}
                                                className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-destructive hover:bg-destructive/10"
                                            >
                                                <LogOut className="h-4 w-4" /> Sign out
                                            </button>
                                        </div>
                                    </>
                                )}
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
