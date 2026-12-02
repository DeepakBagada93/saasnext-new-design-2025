import { BookOpen, Bot, Brain, Search, TrendingUp, Workflow } from 'lucide-react';

export interface BlogPostSummary {
    slug: string;
    title: string;
    category: string;
    category_label: string;
    excerpt: string;
    content: string | null;
    author_name: string;
    author_role: string | null;
    read_time: number;
    tags: string[];
    cover_image_url: string | null;
    is_featured: boolean;
    published_at: string | null;
    date_label: string;
    meta_title: string;
    meta_description: string;
    url: string;
    canonical: string;
}

export interface BlogCategory {
    value: string;
    label: string;
    count: number;
}

export const BLOG_CATEGORY_META: Record<string, { icon: typeof BookOpen; tint: string; label: string }> = {
    'agentic-websites': { icon: Bot, tint: 'text-accent', label: 'Agentic Websites' },
    'ai-agents': { icon: Brain, tint: 'text-primary', label: 'AI Agents' },
    'ai-automation': { icon: Workflow, tint: 'text-accent', label: 'AI Automation' },
    'aeo-seo': { icon: Search, tint: 'text-primary', label: 'AEO & SEO' },
    'buying-guides': { icon: TrendingUp, tint: 'text-accent', label: 'Buying Guides' },
    'case-studies': { icon: BookOpen, tint: 'text-primary', label: 'Case Studies' },
};

export function blogCategoryMeta(category: string) {
    return BLOG_CATEGORY_META[category] ?? { icon: BookOpen, tint: 'text-primary', label: 'Insights' };
}
