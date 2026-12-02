import { CSSProperties } from 'react';

import { cn } from '@/lib/utils';

/**
 * Lightweight replacement for next/image.
 *
 * The original site uses next/image mainly for local public assets. In the
 * Laravel app those assets are served straight from /public, so a plain
 * <img> with next/image's most common props (width/height/fill/priority/
 * sizes/loading) gives us the same visual result without an image server.
 */
export interface SiteImageProps {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    fill?: boolean;
    sizes?: string;
    className?: string;
    style?: CSSProperties;
    priority?: boolean;
    loading?: 'lazy' | 'eager';
    quality?: number;
    placeholder?: string;
    blurDataURL?: string;
    unoptimized?: boolean;
    'data-ai-hint'?: string;
}

export default function Image({
    src,
    alt,
    width,
    height,
    fill = false,
    sizes,
    className,
    style,
    priority = false,
    loading,
    // Unsupported next/image props are accepted and ignored.
    quality: _quality,
    placeholder: _placeholder,
    blurDataURL: _blurDataURL,
    unoptimized: _unoptimized,
    ...rest
}: SiteImageProps) {
    const resolvedLoading = loading ?? (priority ? 'eager' : 'lazy');

    return (
        <img
            src={src}
            alt={alt}
            width={fill ? undefined : width}
            height={fill ? undefined : height}
            sizes={sizes}
            loading={resolvedLoading}
            decoding="async"
            {...(priority ? { fetchpriority: 'high' } : {})}
            className={cn(fill && 'absolute inset-0 h-full w-full object-cover', className)}
            style={{
                ...(fill ? { objectFit: 'cover' as const } : null),
                ...style,
            }}
            {...rest}
        />
    );
}
