export interface User {
    id: number;
    full_name: string;
    name: string;
    email: string;
    company_name?: string | null;
    phone?: string | null;
    role: 'client' | 'admin';
    avatar_url?: string | null;
    onboarding_status?: string;
    email_verified_at?: string;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
    flash?: {
        success?: string | null;
        error?: string | null;
    };
    ziggy: {
        location: string;
    } & Record<string, unknown>;
};
