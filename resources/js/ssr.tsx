import { createInertiaApp } from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import ReactDOMServer from 'react-dom/server';
import { route } from '../../vendor/tightenco/ziggy';

import { withPageLayout } from './lib/layouts';

const appName = import.meta.env.VITE_APP_NAME || 'SaaSNext';

createServer((page) =>
    createInertiaApp({
        page,
        render: ReactDOMServer.renderToString,
        title: (title) => (title ? `${title} · ${appName}` : appName),
        resolve: async (name) => {
            const page = await resolvePageComponent(
                `./Pages/${name}.tsx`,
                import.meta.glob('./Pages/**/*.tsx'),
            );

            return withPageLayout(name, page);
        },
        setup: ({ App, props }) => {
            (globalThis as any).route = (name: string, params?: unknown, absolute?: boolean) =>
                route(name, params as any, absolute, {
                    ...(page.props.ziggy as any),
                    location: new URL(page.props.ziggy.location),
                } as any);

            return <App {...props} />;
        },
    }),
);
