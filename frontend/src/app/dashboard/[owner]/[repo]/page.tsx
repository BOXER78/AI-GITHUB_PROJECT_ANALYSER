'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import {
    Github, ArrowLeft, BarChart2, Shield, Code, Settings,
    ExternalLink, Calendar, GitCommit, Users, Info, Lightbulb, Sparkles
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { analyzeRepo } from '@/services/api';
import { cn } from '@/lib/utils';
import { Card, Badge, Button } from '@/components/ui-base';
import { LanguageChart, ActivityChart } from '@/components/charts';

export default function Dashboard() {
    const params = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();
    const { user, loading: authLoading, logout } = useAuth();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const url = searchParams.get('url');
        if (url) {
            setLoading(true);
            analyzeRepo(url)
                .then(setData)
                .catch(err => setError(err.message))
                .finally(() => setLoading(false));
        }
    }, [searchParams]);

    if (authLoading || (loading && !error)) {
        return (
            <div className="flex h-screen items-center justify-center bg-background text-foreground">
                <div className="flex flex-col items-center gap-4">
                    <Sparkles className="h-8 w-8 animate-pulse text-blue-500" />
                    <p className="text-lg font-medium">Analyzing Repository...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex h-screen flex-col items-center justify-center bg-background p-4 text-center">
                <Card className="max-w-md border-red-500/50 bg-red-500/5">
                    <h2 className="mb-2 text-xl font-bold text-red-500">Analysis Failed</h2>
                    <p className="mb-6 text-muted-foreground">{error}</p>
                    <Link href="/">
                        <Button variant="outline">Try Another Repository</Button>
                    </Link>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Header */}
            <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
                <div className="container mx-auto flex h-16 items-center justify-between px-4">
                    <div className="flex items-center gap-4">
                        <Link href="/" className="rounded-md p-2 hover:bg-muted">
                            <ArrowLeft className="h-5 w-5" />
                        </Link>
                        <div className="flex items-center gap-2 font-bold">
                            <Github className="h-5 w-5" />
                            <span>{data.metadata.full_name}</span>
                        </div>
                        <Badge variant="secondary">{data.metadata.language || 'Multi-language'}</Badge>
                    </div>
                    <div className="flex items-center gap-3">
                        <a
                            href={data.metadata.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground gap-2"
                        >
                            View on GitHub <ExternalLink className="h-4 w-4" />
                        </a>
                    </div>
                </div>
            </header>

            <main className="container mx-auto grid grid-cols-1 gap-6 p-4 md:grid-cols-12 md:p-8">
                {/* Left Sidebar - Key Stats */}
                <aside className="space-y-6 md:col-span-4">
                    <Card>
                        <h3 className="mb-4 flex items-center gap-2 font-bold">
                            <Info className="h-4 w-4 text-blue-500" />
                            Repository Overview
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            {data.metadata.description || 'No description provided.'}
                        </p>
                        <div className="mt-6 space-y-4">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground flex items-center gap-2">
                                    <Calendar className="h-4 w-4" /> Created
                                </span>
                                <span>{new Date(data.metadata.created_at).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground flex items-center gap-2">
                                    <GitCommit className="h-4 w-4" /> Last Commit
                                </span>
                                <span>{new Date(data.metadata.updated_at).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground flex items-center gap-2">
                                    <Users className="h-4 w-4" /> Forks
                                </span>
                                <span>{data.metadata.forks_count}</span>
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <h3 className="mb-4 flex items-center gap-2 font-bold">
                            <Code className="h-4 w-4 text-blue-500" />
                            Language Distribution
                        </h3>
                        <LanguageChart data={data.languages} />
                        <div className="mt-4 flex flex-wrap gap-2">
                            {Object.entries(data.languages).slice(0, 5).map(([lang]) => (
                                <Badge key={lang} variant="outline">{lang}</Badge>
                            ))}
                        </div>
                    </Card>
                </aside>

                {/* Main Content Area */}
                <div className="space-y-6 md:col-span-8">
                    {/* Score Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {[
                            { label: 'Complexity', value: data.scores.complexity, icon: BarChart2, color: 'text-blue-500' },
                            { label: 'Quality', value: data.scores.quality, icon: Shield, color: 'text-green-500' },
                            { label: 'Security', value: data.scores.security, icon: Settings, color: 'text-orange-500' },
                        ].map((score) => (
                            <Card key={score.label} className="flex flex-col items-center text-center">
                                <score.icon className={cn("mb-2 h-6 w-6", score.color)} />
                                <span className="text-sm font-medium text-muted-foreground">{score.label}</span>
                                <span className="text-3xl font-bold">{score.value}</span>
                                <div className="mt-2 h-1.5 w-full rounded-full bg-muted">
                                    <div
                                        className={cn("h-full rounded-full", score.color.replace('text', 'bg'))}
                                        style={{ width: `${score.value}%` }}
                                    />
                                </div>
                            </Card>
                        ))}
                    </div>

                    <Card>
                        <h3 className="mb-6 flex items-center gap-2 font-bold">
                            <Sparkles className="h-4 w-4 text-blue-500" />
                            AI Project Insights
                        </h3>
                        <div className="prose prose-invert prose-sm max-w-none">
                            <div className="whitespace-pre-wrap rounded-lg bg-muted/50 p-6 text-sm leading-relaxed border border-border">
                                {data.aiSummary}
                            </div>
                        </div>
                    </Card>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <Card>
                            <h3 className="mb-4 flex items-center gap-2 font-bold">
                                <Lightbulb className="h-4 w-4 text-yellow-500" />
                                Resume Highlights (AI)
                            </h3>
                            <div className="space-y-3 text-sm italic text-muted-foreground">
                                <div className="whitespace-pre-wrap">{data.resumeBullets}</div>
                            </div>
                        </Card>

                        <Card>
                            <h3 className="mb-4 flex items-center gap-2 font-bold">
                                <GitCommit className="h-4 w-4 text-blue-500" />
                                Commit Density
                            </h3>
                            <ActivityChart data={[
                                { name: 'Mon', commits: 20 },
                                { name: 'Tue', commits: 45 },
                                { name: 'Wed', commits: 38 },
                                { name: 'Thu', commits: 55 },
                                { name: 'Fri', commits: 60 },
                                { name: 'Sat', commits: 15 },
                                { name: 'Sun', commits: 5 },
                            ]} />
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
}
