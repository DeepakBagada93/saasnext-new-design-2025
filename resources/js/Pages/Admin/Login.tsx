import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { FormEvent } from 'react';

import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Checkbox } from '@/Components/ui/checkbox';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';

export default function AdminLogin({ status }: { status?: string }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Admin Login" />

            <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-neutral-950 px-4 py-12">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(242,106,46,0.14),transparent_55%)]" />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_90%,rgba(41,171,226,0.10),transparent_45%)]" />

                <div className="relative z-10 w-full max-w-md">
                    <Link
                        href="/"
                        className="mb-6 inline-flex items-center gap-2 text-sm text-neutral-400 transition-colors hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to SaaSNext
                    </Link>

                    <Card className="border-white/10 bg-white/[0.02] backdrop-blur-xl">
                        <CardHeader className="space-y-3 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10">
                                <ShieldCheck className="h-6 w-6 text-accent" />
                            </div>
                            <div>
                                <CardTitle className="font-headline text-2xl">Admin Command Center</CardTitle>
                                <CardDescription className="mt-1">
                                    Sign in with your administrator account.
                                </CardDescription>
                            </div>
                        </CardHeader>

                        <CardContent>
                            {status && (
                                <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
                                    {status}
                                </div>
                            )}

                            <form onSubmit={submit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email or username</Label>
                                    <Input
                                        id="email"
                                        type="text"
                                        value={data.email}
                                        onChange={(event) => setData('email', event.target.value)}
                                        placeholder="ceo@saasnext.in or admin"
                                        autoComplete="username"
                                        autoFocus
                                        required
                                    />
                                    {errors.email && (
                                        <p className="text-xs text-red-400">{errors.email}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="password">Password</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        value={data.password}
                                        onChange={(event) => setData('password', event.target.value)}
                                        placeholder="••••••••"
                                        autoComplete="current-password"
                                        required
                                    />
                                    {errors.password && (
                                        <p className="text-xs text-red-400">{errors.password}</p>
                                    )}
                                </div>

                                <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                                    <Checkbox
                                        checked={data.remember}
                                        onCheckedChange={(checked) => setData('remember', checked === true)}
                                    />
                                    Remember me
                                </label>

                                <Button
                                    type="submit"
                                    variant="accent"
                                    disabled={processing}
                                    className="w-full"
                                >
                                    {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Sign in to Admin
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <p className="mt-6 text-center text-xs text-neutral-500">
                        Client account?{' '}
                        <Link href="/login" className="font-semibold text-primary hover:underline">
                            Use the client portal login
                        </Link>
                    </p>
                </div>
            </div>
        </>
    );
}
