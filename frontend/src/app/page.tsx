'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Github, Zap, BarChart3, ShieldCheck } from 'lucide-react';
import { Card, Button } from '@/components/ui-base';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    /* Guest access allowed */
    // Redirect removed for guest access
    // if (!authLoading && !user) {
    //     router.push('/login');
    //     return;
    // }

    setLoading(true);
    const parts = url.split('github.com/')[1]?.split('/');
    if (parts && parts.length >= 2) {
      const owner = parts[0];
      const repo = parts[1].replace('.git', '');
      router.push(`/dashboard/${owner}/${repo}?url=${encodeURIComponent(url)}`);
    } else {
      alert('Invalid GitHub URL');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-center text-white">
      <nav className="absolute top-0 right-0 p-6 flex gap-4">
        {user ? (
          <>
            <span className="text-slate-400 text-sm py-2">Logged in as {user.email}</span>
            <Button variant="outline" onClick={logout}>Logout</Button>
          </>
        ) : (
          <>
            <Link href="/login"><Button variant="outline">Login</Button></Link>
            <Link href="/signup"><Button>Signup</Button></Link>
          </>
        )}
      </nav>

      <div className="mb-8 flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/50 px-4 py-1.5 text-sm font-medium text-slate-400">
        <Github className="h-4 w-4" />
        <span>Analyze any repository in seconds</span>
      </div>

      <h1 className="mb-4 text-5xl font-bold tracking-tight sm:text-7xl">
        AI GitHub Project <span className="text-blue-500">Analyzer</span>
      </h1>

      <p className="mb-10 max-w-2xl text-lg text-slate-400">
        Evaluate code quality, complexity, tech stack, and security vulnerabilities using advanced AI and static analysis.
      </p>

      <div className="w-full max-w-2xl">
        <form onSubmit={handleAnalyze} className="relative mb-12 flex w-full items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="https://github.com/owner/repo"
              className="h-12 w-full rounded-xl border border-slate-800 bg-slate-900 pl-11 pr-4 outline-none ring-blue-500 focus:ring-2 text-white"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={loading}
            />
          </div>
          <Button type="submit" className="h-12 px-8 font-semibold bg-blue-600 hover:bg-blue-500" disabled={loading}>
            {loading ? 'Analyzing...' : 'Analyze Now'}
          </Button>
        </form>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            { icon: Zap, title: "Complexity", desc: "Lines of code, files, and distribution" },
            { icon: BarChart3, title: "Quality", desc: "Documentation and testing score" },
            { icon: ShieldCheck, title: "Security", desc: "Vulnerability and risk detection" }
          ].map((feature, i) => (
            <Card key={i} className="flex flex-col items-center text-center border-slate-800 bg-slate-900/50">
              <div className="mb-4 rounded-lg bg-blue-500/10 p-3 text-blue-500">
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-semibold text-white">{feature.title}</h3>
              <p className="text-sm text-slate-400">{feature.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
