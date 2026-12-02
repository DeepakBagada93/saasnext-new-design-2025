import { Head } from '@inertiajs/react';

import { Card, CardContent, CardHeader, CardTitle } from '@/Components/site/ui/card';

export interface LegalSection {
    title: string;
    body: string[];
}

export interface LegalPageProps {
    title: string;
    heading: string;
    lastUpdated: string;
    intro: string;
    sections: LegalSection[];
}

export default function Legal({ title, heading, lastUpdated, intro, sections }: LegalPageProps) {
    return (
        <>
            <Head title={heading}>
                <meta name="description" content={intro} />
            </Head>

            <div className="px-4 py-12 sm:px-6 md:py-20 lg:px-8">
                <section className="mx-auto max-w-3xl pt-20 text-center md:pt-28">
                    <h1 className="font-headline text-4xl font-bold md:text-5xl">{heading}</h1>
                    <p className="mt-4 text-lg text-muted-foreground">Last updated: {lastUpdated}</p>
                </section>

                <section className="mx-auto mt-16 max-w-4xl space-y-8 text-muted-foreground">
                    <p>{intro}</p>

                    {sections.map((section) => (
                        <Card key={section.title}>
                            <CardHeader>
                                <CardTitle>{section.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {section.body.length === 1 ? (
                                    <p>{section.body[0]}</p>
                                ) : (
                                    <ul className="list-disc space-y-2 pl-5">
                                        {section.body.map((line) => (
                                            <li key={line}>{line}</li>
                                        ))}
                                    </ul>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </section>
            </div>
        </>
    );
}
