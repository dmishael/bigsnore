'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { NewsCache } from '@/lib/types';

const PILLAR_COLORS: Record<string, string> = {
  compute: 'bg-violet-900/40 text-violet-300 border-violet-800',
  manufacturing: 'bg-blue-900/40 text-blue-300 border-blue-800',
  enablement: 'bg-emerald-900/40 text-emerald-300 border-emerald-800',
  quantum: 'bg-pink-900/40 text-pink-300 border-pink-800',
  materials: 'bg-amber-900/40 text-amber-300 border-amber-800',
  'legacy-hedge': 'bg-zinc-800/60 text-zinc-400 border-zinc-700',
};

function scoreColor(score: number | null) {
  if (!score) return 'text-zinc-600';
  if (score >= 4) return 'text-emerald-400';
  if (score >= 3) return 'text-yellow-400';
  return 'text-zinc-500';
}

export default function NewsPage() {
  const [articles, setArticles] = useState<NewsCache[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/news')
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setArticles(data);
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-red-400 text-sm">Error: {error}</p>;
  if (!articles) return <p className="text-zinc-500 text-sm">Loading…</p>;
  if (articles.length === 0)
    return <p className="text-zinc-500 text-sm">No articles yet — load the dashboard first to populate the cache.</p>;

  const byPillar = articles.reduce<Record<string, NewsCache[]>>((acc, a) => {
    if (!acc[a.pillar]) acc[a.pillar] = [];
    acc[a.pillar].push(a);
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-semibold text-zinc-100">News Feed</h1>
        <p className="text-zinc-500 text-sm mt-0.5">
          {articles.length} articles across {Object.keys(byPillar).length} pillars
        </p>
      </div>

      {Object.entries(byPillar).map(([pillar, items]) => (
        <Card key={pillar} className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-medium text-zinc-200">
                {PILLAR_COLORS[pillar] ? pillar.replace('-', ' ') : pillar}
              </CardTitle>
              <span className={`text-xs px-2 py-0.5 rounded border ${PILLAR_COLORS[pillar] ?? 'bg-zinc-800 text-zinc-400 border-zinc-700'}`}>
                {pillar}
              </span>
              <span className="text-xs text-zinc-600 ml-auto">{items.length}</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              {items.map((article, i) => (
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
                    <span className={`text-xs font-medium shrink-0 ${scoreColor(article.thesis_score)}`}>
                      {article.thesis_score ?? '—'}/5
                    </span>
                  </div>
                  {article.ollama_summary && article.ollama_summary !== 'Ollama unavailable' && (
                    <p className="text-xs text-zinc-500 mt-1">{article.ollama_summary}</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
