import { Fragment, ReactNode } from 'react';

/**
 * Render the small, controlled Markdown subset used by blog content.
 * HTML is never injected, so author content cannot introduce scripts.
 */
export default function MarkdownLite({ content }: { content: string }) {
    const lines = content.replace(/\r\n/g, '\n').split('\n');
    const blocks: ReactNode[] = [];
    let index = 0;
    let key = 0;

    const isBlockStart = (line: string) =>
        /^(#{1,3}\s|[-*]\s|\d+\.\s|>\s|---$)/.test(line.trim());

    const inline = (text: string): ReactNode[] => {
        const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|\*[^*]+\*)/g;
        const parts = text.split(pattern).filter((part) => part !== '');

        return parts.map((part, partIndex) => {
            const partKey = `${key}-${partIndex}`;

            if (part.startsWith('**') && part.endsWith('**')) {
                return (
                    <strong key={partKey} className="font-bold text-white">
                        {part.slice(2, -2)}
                    </strong>
                );
            }

            if (part.startsWith('`') && part.endsWith('`')) {
                return (
                    <code
                        key={partKey}
                        className="rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[13px] text-primary"
                    >
                        {part.slice(1, -1)}
                    </code>
                );
            }

            const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);

            if (link) {
                return (
                    <a
                        key={partKey}
                        href={link[2]}
                        className="text-primary underline underline-offset-4 hover:text-primary/80"
                        target={link[2].startsWith('http') ? '_blank' : undefined}
                        rel={link[2].startsWith('http') ? 'noopener noreferrer' : undefined}
                    >
                        {link[1]}
                    </a>
                );
            }

            if (part.startsWith('*') && part.endsWith('*')) {
                return (
                    <em key={partKey} className="italic text-neutral-200">
                        {part.slice(1, -1)}
                    </em>
                );
            }

            return <Fragment key={partKey}>{part}</Fragment>;
        });
    };

    while (index < lines.length) {
        const rawLine = lines[index];
        const line = rawLine.trim();

        if (line === '') {
            index++;
            continue;
        }

        if (line === '---') {
            blocks.push(<hr key={key++} className="my-10 border-white/10" />);
            index++;
            continue;
        }

        if (/^#{1,3}\s/.test(line)) {
            const level = line.match(/^#+/)?.[0].length ?? 2;
            const text = line.replace(/^#{1,3}\s+/, '');
            const blockKey = key++;

            if (level >= 3) {
                blocks.push(
                    <h3 key={blockKey} className="mt-8 font-headline text-xl font-bold text-white">
                        {inline(text)}
                    </h3>,
                );
            } else {
                blocks.push(
                    <h2 key={blockKey} className="mt-11 font-headline text-2xl font-bold text-white">
                        {inline(text)}
                    </h2>,
                );
            }

            index++;
            continue;
        }

        if (line.startsWith('> ')) {
            const quote: string[] = [];

            while (index < lines.length && lines[index].trim().startsWith('> ')) {
                quote.push(lines[index].trim().replace(/^>\s?/, ''));
                index++;
            }

            blocks.push(
                <blockquote
                    key={key++}
                    className="mt-6 border-l-2 border-primary/40 pl-5 text-base italic leading-relaxed text-neutral-400"
                >
                    {inline(quote.join(' '))}
                </blockquote>,
            );
            continue;
        }

        if (/^[-*]\s/.test(line)) {
            const items: string[] = [];

            while (index < lines.length && /^[-*]\s/.test(lines[index].trim())) {
                items.push(lines[index].trim().replace(/^[-*]\s+/, ''));
                index++;
            }

            blocks.push(
                <ul key={key++} className="mt-4 list-disc space-y-2 pl-5 marker:text-primary">
                    {items.map((item, itemIndex) => (
                        <li key={itemIndex} className="text-[15px] leading-relaxed text-neutral-300">
                            {inline(item)}
                        </li>
                    ))}
                </ul>,
            );
            continue;
        }

        if (/^\d+\.\s/.test(line)) {
            const items: string[] = [];

            while (index < lines.length && /^\d+\.\s/.test(lines[index].trim())) {
                items.push(lines[index].trim().replace(/^\d+\.\s+/, ''));
                index++;
            }

            blocks.push(
                <ol key={key++} className="mt-4 list-decimal space-y-2 pl-5 marker:font-bold marker:text-primary">
                    {items.map((item, itemIndex) => (
                        <li key={itemIndex} className="text-[15px] leading-relaxed text-neutral-300">
                            {inline(item)}
                        </li>
                    ))}
                </ol>,
            );
            continue;
        }

        const paragraph: string[] = [];

        while (index < lines.length && lines[index].trim() !== '' && !isBlockStart(lines[index])) {
            paragraph.push(lines[index].trim());
            index++;
        }

        blocks.push(
            <p key={key++} className="mt-4 text-[15px] leading-relaxed text-neutral-300">
                {inline(paragraph.join(' '))}
            </p>,
        );
    }

    return <div className="blog-prose">{blocks}</div>;
}
