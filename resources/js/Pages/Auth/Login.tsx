import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowRight, Loader2, LogIn } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/Components/InputError';
import { Button } from '@/Components/site/ui/button';
import { Input } from '@/Components/site/ui/input';
import { Label } from '@/Components/site/ui/label';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Log in" />

            <div className="mb-8 space-y-2 text-center">
                <h1 className="font-headline text-3xl font-bold tracking-tight text-white">
                    Partner Login
                </h1>
                <p className="text-sm text-neutral-500">
                    Access your project command center.
                </p>
            </div>

            {status && (
                <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-5">
                <div className="space-y-2">
                    <Label
                        htmlFor="email"
                        className="ml-1 font-mono text-[10px] uppercase tracking-widest text-neutral-500"
                    >
                        Email or Username
                    </Label>

                    <Input
                        id="email"
                        type="text"
                        name="email"
                        value={data.email}
                        className="h-12 rounded-xl border-white/5 bg-black/30 px-4 text-white placeholder:text-neutral-600 focus-visible:border-primary focus-visible:ring-primary/30"
                        autoComplete="username"
                        placeholder="ceo@saasnext.in or admin"
                        autoFocus
                        onChange={(e) => setData('email', e.target.value)}
                    />

                    <InputError
                        message={errors.email}
                        className="text-xs text-red-400"
                    />
                </div>

                <div className="space-y-2">
                    <Label
                        htmlFor="password"
                        className="ml-1 font-mono text-[10px] uppercase tracking-widest text-neutral-500"
                    >
                        Access Key
                    </Label>

                    <Input
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="h-12 rounded-xl border-white/5 bg-black/30 px-4 text-white placeholder:text-neutral-600 focus-visible:border-primary focus-visible:ring-primary/30"
                        autoComplete="current-password"
                        placeholder="••••••••"
                        onChange={(e) => setData('password', e.target.value)}
                    />

                    <InputError
                        message={errors.password}
                        className="text-xs text-red-400"
                    />
                </div>

                <div className="flex items-center justify-between gap-4">
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-neutral-400">
                        <input
                            type="checkbox"
                            name="remember"
                            checked={data.remember}
                            onChange={(e) =>
                                setData('remember', e.target.checked)
                            }
                            className="h-4 w-4 rounded border-white/20 bg-black/40 accent-primary focus:ring-primary"
                        />
                        Remember me
                    </label>

                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            className="text-sm text-neutral-400 underline-offset-4 transition-colors hover:text-primary hover:underline"
                        >
                            Forgot password?
                        </Link>
                    )}
                </div>

                <Button
                    type="submit"
                    disabled={processing}
                    className="group h-14 w-full rounded-xl bg-primary text-base font-bold text-primary-foreground shadow-[0_0_30px_rgba(41,171,226,0.25)] transition-all hover:bg-primary/90"
                >
                    {processing ? (
                        <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            Authenticating...
                        </>
                    ) : (
                        <>
                            <LogIn className="h-5 w-5" />
                            Login
                            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                        </>
                    )}
                </Button>
            </form>

            <div className="mt-8 space-y-4 text-center">
                <p className="text-sm text-neutral-500">
                    New partner?{' '}
                    <Link
                        href={route('register')}
                        className="font-bold text-white underline underline-offset-4 transition-colors hover:text-primary"
                    >
                        Enroll now
                    </Link>
                </p>

                <div className="flex items-center justify-center gap-4 font-mono text-[10px] uppercase tracking-widest text-neutral-600">
                    <Link
                        href="/admin-login"
                        className="transition-colors hover:text-accent"
                    >
                        Admin access
                    </Link>
                    <span className="h-3 w-px bg-white/10" />
                    <Link
                        href="/"
                        className="transition-colors hover:text-white"
                    >
                        saasnext.in
                    </Link>
                </div>
            </div>
        </GuestLayout>
    );
}
