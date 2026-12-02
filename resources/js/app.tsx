import '../css/app.css';
import './bootstrap';

import { createInertiaApp, router } from '@inertiajs/react';
import { MotionConfig } from 'framer-motion';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot, hydrateRoot } from 'react-dom/client';

import { withPageLayout } from './lib/layouts';

const appName = import.meta.env.VITE_APP_NAME || 'SaaSNext';

declare global {
    interface Window {
        gtag?: (...args: unknown[]) => void;
    }
}

/**
 * Inertia SPA pageview tracking.
 * Keeps GA4 (G-7WV5GJXKXS) and Google Ads (AW-16689867019) in sync on
 * every client-side navigation instead of only the initial page load.
 */
router.on('navigate', () => {
    if (typeof window.gtag !== 'function') {
        return;
    }

    const pagePath = window.location.pathname + window.location.search;

    window.gtag('config', 'G-7WV5GJXKXS', { page_path: pagePath });
    window.gtag('config', 'AW-16689867019', { page_path: pagePath });
    window.gtag('event', 'page_view', { page_path: pagePath });
});

createInertiaApp({
    title: (title) => (title ? `${title} · ${appName}` : appName),
    resolve: async (name) => {
        const page = await resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        );

        return withPageLayout(name, page);
    },
    setup({ el, App, props }) {
        const tree = (
            <MotionConfig
                reducedMotion="user"
                transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.55 }}
            >
                <App {...props} />
            </MotionConfig>
        );

        if (import.meta.env.SSR) {
            hydrateRoot(el, tree);
            return;
        }

        createRoot(el).render(tree);
    },
    progress: {
        color: '#29ABE2',
    },
});
