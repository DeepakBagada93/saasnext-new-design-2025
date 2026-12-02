import { Bot, Code2, Globe2, Plug, Server, Sparkles, Store, Workflow } from 'lucide-react';

export interface StoreProduct {
    id: number;
    slug: string;
    title: string;
    category: string;
    category_label: string;
    short_description: string;
    full_description: string;
    price_inr: number;
    price_usd: number;
    compatibility: string[];
    features: string[];
    demo_url: string | null;
    github_repo_url: string | null;
    is_featured: boolean;
    owned: boolean;
    download_url: string | null;
    url: string;
}

export interface CategoryOption {
    value: string;
    label: string;
    count: number;
}

export interface SelectOption {
    value: string;
    label: string;
}

export interface CustomBuildOptions {
    projectTypes: SelectOption[];
    budgets: string[];
    timelines: SelectOption[];
    defaults: {
        email: string;
        company: string | null;
    };
}

export const CATEGORY_META: Record<string, { icon: typeof Bot; tint: string }> = {
    agentic_website: { icon: Globe2, tint: 'text-primary' },
    prebuilt_agent: { icon: Bot, tint: 'text-primary' },
    ai_automation: { icon: Workflow, tint: 'text-accent' },
    plugin: { icon: Plug, tint: 'text-accent' },
    ai_skill: { icon: Sparkles, tint: 'text-accent' },
    mcp_server: { icon: Server, tint: 'text-primary' },
    custom_api: { icon: Code2, tint: 'text-primary' },
};

export function categoryIcon(category: string) {
    return CATEGORY_META[category] ?? { icon: Store, tint: 'text-primary' };
}
