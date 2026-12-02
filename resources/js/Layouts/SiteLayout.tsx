import { Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import { ArrowRight, Check, Loader2, Menu } from 'lucide-react';
import { FormEvent, PropsWithChildren, ReactNode, useState } from 'react';
import { Facebook, Instagram, Linkedin, Twitter } from '@/Components/site/SocialIcons';

import { FloatingSocials } from '@/Components/site/floating-socials';
import { Logo } from '@/Components/site/logo';
import { Button } from '@/Components/site/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/Components/site/ui/sheet';
import { Toaster } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const navLinks = [
    { href: '/services', label: 'What We Do' },
    { href: '/store', label: 'Store' },
    { href: '/blog', label: 'Blog' },
    { href: '/portfolio', label: 'Portfolio' },
    { href: '/contact', label: 'Connect' },
];

const footerCompanyLinks = [
    { href: '/about', label: 'Our Story' },
    { href: '/portfolio', label: 'Portfolio' },
    { href: '/contact', label: 'Connect' },
];

const footerResourceLinks = [
    { href: '/store', label: 'AI Store' },
    { href: '/blog', label: 'Blog & Insights' },
];

const capabilityLinks = [
    { href: '/ai-agents', label: 'AI Agents' },
    { href: '/agentic-websites', label: 'Agentic Websites' },
    { href: '/ai-automation', label: 'AI Automation' },
    { href: '/ai-consultant', label: 'AI Consultant' },
    { href: '/mcp-development', label: 'MCP Development' },
];

const legalLinks = [
    { href: '/privacy-policy', label: 'Privacy Policy' },
    { href: '/terms-of-service', label: 'Terms & Conditions' },
    { href: '/cancellation-and-refund-policy', label: 'Cancellation & Refund Policy' },
    { href: '/shipping-policy', label: 'Shipping Policy' },
    { href: '/contact', label: 'Contact Us' },
];

function Header() {
    const { url } = usePage();
    const pathname = url.split('?')[0];
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <header className="fixed top-0 z-50 w-full">
            <div className="p-4">
                <div className="flex h-14 items-center justify-between rounded-lg border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden">
                    <Logo />
                    <div className="flex items-center gap-2">
                        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <Menu className="h-6 w-6" />
                                    <span className="sr-only">Toggle Menu</span>
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="right" className="flex w-[300px] flex-col p-0">
                                <SheetHeader className="border-b p-4">
                                    <SheetTitle>
                                        <Logo />
                                    </SheetTitle>
                                </SheetHeader>
                                <div className="flex flex-1 flex-col space-y-4 p-4">
                                    <nav className="flex flex-col space-y-4">
                                        {navLinks.map(({ href, label }) => (
                                            <Link
                                                key={href}
                                                href={href}
                                                onClick={() => setIsMobileMenuOpen(false)}
                                                className={cn(
                                                    'text-lg font-medium transition-colors hover:text-primary',
                                                    pathname === href
                                                        ? 'text-primary'
                                                        : 'text-foreground/80',
                                                )}
                                            >
                                                {label}
                                            </Link>
                                        ))}
                                    </nav>
                                    <div className="flex-grow" />
                                    <div className="space-y-2">
                                        <Button className="w-full" variant="accent" asChild>
                                            <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)}>
                                                Book a fit call
                                            </Link>
                                        </Button>
                                        <Link
                                            href="/login"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="block pt-2 text-center text-sm text-foreground/60 transition-colors hover:text-primary"
                                        >
                                            Client login
                                        </Link>
                                    </div>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>

                <div className="mx-auto hidden h-16 max-w-5xl items-center justify-between rounded-full border bg-background/95 px-6 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:flex">
                    <Logo />
                    <nav className="flex items-center space-x-6 text-sm font-medium">
                        {navLinks.map(({ href, label }) => (
                            <Link
                                key={href}
                                href={href}
                                className={cn(
                                    'transition-colors hover:text-primary',
                                    pathname === href ? 'text-primary' : 'text-foreground/60',
                                )}
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>
                    <div className="flex items-center justify-end space-x-4">
                        <Link
                            href="/login"
                            className="text-sm font-medium text-foreground/60 transition-colors hover:text-primary"
                        >
                            Client login
                        </Link>
                        <Button className="rounded-full" variant="accent" asChild>
                            <Link href="/contact">Book a fit call</Link>
                        </Button>
                    </div>
                </div>
            </div>
        </header>
    );
}

function Footer() {
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [subscribing, setSubscribing] = useState(false);
    const [subscribeMessage, setSubscribeMessage] = useState<string | null>(null);
    const [subscribeError, setSubscribeError] = useState<string | null>(null);

    const handleSubscribe = async (e: FormEvent) => {
        e.preventDefault();
        if (!newsletterEmail.trim()) return;

        setSubscribing(true);
        setSubscribeMessage(null);
        setSubscribeError(null);

        try {
            const { data } = await axios.post<{ message: string }>('/newsletter/subscribe', {
                email: newsletterEmail.trim(),
                source: 'footer',
            });
            setSubscribeMessage(data.message);
            setNewsletterEmail('');
        } catch (err: unknown) {
            const msg = axios.isAxiosError(err)
                ? err.response?.data?.message || 'Please enter a valid email address.'
                : 'Please enter a valid email address.';
            setSubscribeError(msg);
        } finally {
            setSubscribing(false);
        }
    };

    return (
        <footer className="border-t">
            <div className="px-4 pb-28 pt-12 sm:px-6 lg:px-8 lg:pb-12">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-4">
                    <div className="space-y-4 md:col-span-1">
                        <Logo />
                        <p className="text-sm text-muted-foreground">
                            Agentic websites, AI agents, and automation for growing businesses.
                        </p>
                        <form onSubmit={handleSubscribe} className="space-y-2 pt-1">
                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                                AI Dispatch Newsletter
                            </p>
                            <div className="flex gap-2">
                                <input
                                    type="email"
                                    required
                                    value={newsletterEmail}
                                    onChange={(e) => setNewsletterEmail(e.target.value)}
                                    placeholder="you@company.com"
                                    aria-label="Newsletter email"
                                    className="w-full min-w-0 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                                />
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={subscribing}
                                    className="shrink-0 px-3"
                                    aria-label="Subscribe to newsletter"
                                >
                                    {subscribing ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : subscribeMessage ? (
                                        <Check className="h-3.5 w-3.5" />
                                    ) : (
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    )}
                                </Button>
                            </div>
                            {subscribeMessage ? (
                                <p className="text-[11px] text-emerald-400">{subscribeMessage}</p>
                            ) : null}
                            {subscribeError ? (
                                <p className="text-[11px] text-destructive">{subscribeError}</p>
                            ) : null}
                        </form>
                        <div className="flex space-x-2">
                            <Button variant="ghost" size="icon" asChild>
                                <a href="http://instagram.com/saasnext" aria-label="Instagram Profile">
                                    <Instagram className="h-4 w-4" />
                                </a>
                            </Button>
                            <Button variant="ghost" size="icon" asChild>
                                <a
                                    href="https://www.facebook.com/profile.php?id=100095196226560"
                                    aria-label="Facebook Page"
                                >
                                    <Facebook className="h-4 w-4" />
                                </a>
                            </Button>
                            <Button variant="ghost" size="icon" asChild>
                                <a
                                    href="https://x.com/Saasnext_db?t=fVDtCuBlY0FtNBWUofEl6A&s=09"
                                    aria-label="Twitter Profile"
                                >
                                    <Twitter className="h-4 w-4" />
                                </a>
                            </Button>
                            <Button variant="ghost" size="icon" asChild>
                                <a
                                    href="https://www.linkedin.com/company/saasnext-deepak-bagada/"
                                    aria-label="LinkedIn Company Page"
                                >
                                    <Linkedin className="h-4 w-4" />
                                </a>
                            </Button>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-8 md:col-span-3 md:grid-cols-3">
                        <div>
                            <h4 className="mb-2 font-headline font-semibold">Company</h4>
                            <ul className="space-y-2">
                                {footerCompanyLinks.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-muted-foreground hover:text-primary"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h4 className="mb-2 font-headline font-semibold">Resources</h4>
                            <ul className="space-y-2">
                                {footerResourceLinks.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-muted-foreground hover:text-primary"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                                {capabilityLinks.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-muted-foreground hover:text-primary"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h4 className="mb-2 font-headline font-semibold">Legal</h4>
                            <ul className="space-y-2">
                                {legalLinks.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-muted-foreground hover:text-primary"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
                <div className="mx-auto mt-8 max-w-7xl space-y-1 border-t pt-6 text-center text-sm text-muted-foreground">
                    <p>
                        Made by{' '}
                        <a
                            href="https://deepakbagada.in/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-primary hover:underline"
                        >
                            Deepak Bagada
                        </a>
                    </p>
                    <p>UDYAM REGISTRATION NUMBER: UDYAM-GJ-11-0050439</p>
                    <p>Company registered at MSME</p>
                </div>
            </div>
        </footer>
    );
}

export default function SiteLayout({
    children,
    withFooter = true,
}: PropsWithChildren<{ withFooter?: boolean; header?: ReactNode }>) {
    return (
        <div className="relative flex min-h-screen flex-col bg-background">
            <Header />
            <main className="flex-1">{children}</main>
            {withFooter ? <Footer /> : null}
            <FloatingSocials />
            <Toaster />
        </div>
    );
}
