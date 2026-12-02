import { ReactNode } from 'react';

import SiteLayout from '@/Layouts/SiteLayout';

interface PageModule {
    default: {
        layout?: (page: ReactNode) => ReactNode;
    };
}

const nonPublicPrefixes = ['Client/', 'Admin/', 'Auth/', 'Profile/'];
const nonPublicPages = new Set(['Dashboard', 'Welcome']);

/**
 * Client, admin and auth pages render their own dedicated layouts. Everything
 * else is a public marketing page and should sit inside the site chrome.
 */
export function isPublicPage(name: string): boolean {
    if (nonPublicPages.has(name)) {
        return false;
    }

    return !nonPublicPrefixes.some((prefix) => name.startsWith(prefix));
}

/**
 * Attach the public site layout (header, footer, socials, toaster) to a
 * resolved Inertia page module.
 */
export function withPageLayout<T>(name: string, page: T): T {
    if (isPublicPage(name)) {
        (page as PageModule).default.layout = (content: ReactNode) => (
            <SiteLayout>{content}</SiteLayout>
        );
    }

    return page;
}
