import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';

interface SeoHeadProps {
    title: string;
    description: string;
    ogType?: 'website' | 'article' | 'product';
    ogImage?: string;
    canonical?: string;
    children?: ReactNode;
}

const DEFAULT_OG_IMAGE = 'https://saasnext.in/saaasnext.png';

/**
 * Standardized SEO, Open Graph, and Twitter Card head tags for Inertia SPA navigation.
 * Initial SSR / non-SSR HTML responses are also rendered authoritatively by SeoManager in app.blade.php.
 */
export function SeoHead({
    title,
    description,
    ogType = 'website',
    ogImage = DEFAULT_OG_IMAGE,
    canonical,
    children,
}: SeoHeadProps) {
    return (
        <Head title={title}>
            <meta head-key="description" name="description" content={description} />
            <meta head-key="og:type" property="og:type" content={ogType} />
            <meta head-key="og:title" property="og:title" content={title} />
            <meta head-key="og:description" property="og:description" content={description} />
            <meta head-key="og:image" property="og:image" content={ogImage} />
            {canonical ? <meta head-key="og:url" property="og:url" content={canonical} /> : null}
            <meta head-key="twitter:card" name="twitter:card" content="summary_large_image" />
            <meta head-key="twitter:title" name="twitter:title" content={title} />
            <meta
                head-key="twitter:description"
                name="twitter:description"
                content={description}
            />
            <meta head-key="twitter:image" name="twitter:image" content={ogImage} />
            {children}
        </Head>
    );
}
