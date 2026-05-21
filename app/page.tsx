'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Briefing, Quote } from '@/lib/types';

const PILLAR_COLORS: Record<string, string> = {
  compute: 'bg-violet-900/40 text-violet-300 border-violet-800',
  manufacturing: 'bg-blue-900/40 text-blue-300 border-blue-800',
  enablement: 'bg-emerald-900/40 text-emerald-300 border-emerald-800',
  quantum: 'bg-pink-900/40 text-pink-300 border-pink-800',
  materials: 'bg-amber-900/40 text-amber-300 border-amber-800',
  'legacy-hedge': 'bg-zinc-800/60 text-zinc-400 border-zinc-700',
};

function scoreColor(score: number) {
  if (score >= 4) return 'text-emerald-400';
  if (score >= 3) return 'text-yellow-400';
  return 'text-zinc-500';
}

function QuoteCard({ ticker, quote }: { ticker: string; quote: Quote }) {
  const up = quote.change >= 0;
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-zinc-800 last:border-0">
      <span className="text-zinc-300 font-medium w-16">{ticker}</span>
      <span className="text-zinc-100">${quote.price.toFixed(2)}</span>
      <span className={up ? 'text-emerald-400' : 'text-red-400'}>
        {up ? '+' : ''}{quote.change.toFixed(2)} ({up ? '+' : ''}{quote.changePercent.toFixed(2)}%)
      </span>
      {quote.analystTarget && (
        <span className="text-zinc-500 text-xs">target ${quote.analystTarget.toFixed(0)}</span>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [briefing, setBriefing] = useState<(Briefing & { cached: boolean }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/briefing')
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setBriefing(data);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col gap-3 items-start">
        <p className="text-zinc-500 text-sm">Generating morning briefing…</p>
        <p className="text-zinc-600 text-xs">First run takes 5–15 min (Ollama synthesis). Cached after that.</p>
      </div>
    );
  }

  if (error) {
    return <p className="text-red-400 text-sm">Error: {error}</p>;
  }

  if (!briefing) return null;

  const date = new Date(briefing.date).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <div className="flex flex-col gap-8 max-w-5xl">
      <div className="flex items-baseline justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">Morning Briefing</h1>
          <p className="text-zinc-500 text-sm mt-0.5">{date}</p>
        </div>
        {briefing.cached && (
          <Badge variant="outline" className="text-zinc-500 border-zinc-700 text-xs">cached</Badge>
        )}
      </div>

      {/* Quotes */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm text-zinc-400 font-normal uppercase tracking-wider">Portfolio & Watchlist</CardTitle>
        </CardHeader>
        <CardContent>
          {Object.entries(briefing.quotes).length === 0 ? (
            <p className="text-zinc-600 text-sm">No quote data — check Yahoo Finance connectivity.</p>
          ) : (
            Object.entries(briefing.quotes).map(([ticker, quote]) => (
              <QuoteCard key={ticker} ticker={ticker} quote={quote} />
            ))
          )}
        </CardContent>
      </Card>

      {/* Pillar briefings */}
      {Object.entries(briefing.pillars).map(([pillarKey, pillar]) => (
        <Card key={pillarKey} className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-medium text-zinc-200">{pillar.label}</CardTitle>
              <span className={`text-xs px-2 py-0.5 rounded border ${PILLAR_COLORS[pillarKey] ?? 'bg-zinc-800 text-zinc-400 border-zinc-700'}`}>
                {pillarKey}
              </span>
            </div>
            {pillar.health_hint && (
              <p className="text-xs text-zinc-500 mt-1 italic">{pillar.health_hint}</p>
            )}
          </CardHeader>
          <CardContent>
            {pillar.articles.length === 0 ? (
              <p className="text-zinc-600 text-sm">No high-relevance articles today.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {pillar.articles.map((article, i) => (
                  <div key={i} className="border-l-2 border-zinc-700 pl-3">
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-zinc-200 hover:text-zinc-50 leading-snug"
                      >
                        {article.headline}
                      </a>
                      <span className={`text-xs font-medium shrink-0 ${scoreColor(article.thesis_score ?? 0)}`}>
                        {article.thesis_score}/5
                      </span>
                    </div>
                    {article.ollama_summary && (
                      <p className="text-xs text-zinc-500 mt-1">{article.ollama_summary}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
