'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface PillarHealth {
  key: string;
  label: string;
  health_hint: string | null;
  article_count: number;
  avg_thesis_score: number | null;
  top_articles: Array<{ headline: string; url: string; thesis_score: number | null }>;
}

const PILLAR_COLORS: Record<string, string> = {
  compute: 'text-violet-300',
  manufacturing: 'text-blue-300',
  enablement: 'text-emerald-300',
  quantum: 'text-pink-300',
  materials: 'text-amber-300',
  'legacy-hedge': 'text-zinc-400',
};

const SCORE_BAR_COLOR: Record<string, string> = {
  compute: 'bg-violet-600',
  manufacturing: 'bg-blue-600',
  enablement: 'bg-emerald-600',
  quantum: 'bg-pink-600',
  materials: 'bg-amber-600',
  'legacy-hedge': 'bg-zinc-600',
};

export default function ThesisPage() {
  const [pillars, setPillars] = useState<PillarHealth[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/thesis')
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setPillars(data);
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-red-400 text-sm">Error: {error}</p>;
  if (!pillars) return <p className="text-zinc-500 text-sm">Loading…</p>;

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-semibold text-zinc-100">Thesis Health</h1>
        <p className="text-zinc-500 text-sm mt-0.5">Pillar conviction scores based on cached news</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {pillars.map((p) => (
          <Card key={p.key} className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className={`text-sm font-medium ${PILLAR_COLORS[p.key] ?? 'text-zinc-300'}`}>
                  {p.label}
                </CardTitle>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-zinc-600">{p.article_count} articles</span>
                  {p.avg_thesis_score !== null && (
                    <span className="text-xs text-zinc-400">
                      avg score <span className="text-zinc-100 font-medium">{p.avg_thesis_score}/5</span>
                    </span>
                  )}
                </div>
              </div>
              {p.avg_thesis_score !== null && (
                <div className="mt-2 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${SCORE_BAR_COLOR[p.key] ?? 'bg-zinc-600'}`}
                    style={{ width: `${(p.avg_thesis_score / 5) * 100}%` }}
                  />
                </div>
              )}
            </CardHeader>
            <CardContent>
              {p.health_hint && p.health_hint !== 'No recent news.' ? (
                <p className="text-xs text-zinc-400 italic mb-3">{p.health_hint}</p>
              ) : (
                <p className="text-xs text-zinc-600 italic mb-3">No synthesis — load the dashboard to generate.</p>
              )}
              {p.top_articles.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  {p.top_articles.map((a, i) => (
                    <div key={i} className="flex items-start justify-between gap-2">
                      <a
                        href={a.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-zinc-500 hover:text-zinc-300 leading-snug truncate"
                      >
                        {a.headline}
                      </a>
                      {a.thesis_score !== null && (
                        <span className="text-xs text-zinc-600 shrink-0">{a.thesis_score}/5</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
