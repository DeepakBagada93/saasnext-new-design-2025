import { Link } from '@inertiajs/react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { PropsWithChildren } from 'react';

import { Logo } from '@/Components/site/logo';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#050505] px-4 py-12 text-white">
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -left-[10%] -top-[10%] h-[40%] w-[40%] rounded-full bg-primary/10 blur-[120px]" />
                <div className="absolute -bottom-[10%] -right-[10%] h-[30%] w-[30%] rounded-full bg-accent/10 blur-[120px]" />
                <div className="sn-grid-bg absolute inset-0 opacity-40" />
            </div>

            <div className="relative z-10 w-full max-w-md">
                <Link
                    href="/"
                    className="mb-6 inline-flex items-center gap-2 text-sm text-neutral-400 transition-colors hover:text-white"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to SaaSNext
                </Link>

                <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl backdrop-blur-xl sm:p-10">
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

                    <div className="mb-8 flex flex-col items-center gap-4 text-center">
                        <Logo />
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-primary">
                            <ShieldCheck className="h-3 w-3" />
                            Secure Access
                        </div>
                    </div>

                    {children}
                </div>

                <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-neutral-600">
                    SaaSNext Integrated Security
                </p>
            </div>
        </div>
    );
}
