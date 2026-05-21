'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Recommendation {
  ticker: string;
  pillar: string;
  isHolding: boolean;
  price: number | null;
  analystTarget: number | null;
  upside_pct: number | null;
  avg_thesis_score: number;
  score: number;
  amount: number;
}

interface AllocationResult {
  budget: number;
  recommendations: Recommendation[];
}

const PILLAR_COLORS: Record<string, string> = {
  compute: 'text-violet-300',
  manufacturing: 'text-blue-300',
  enablement: 'text-emerald-300',
  quantum: 'text-pink-300',
  materials: 'text-amber-300',
  'legacy-hedge': 'text-zinc-400',
};

export default function AllocationPage() {
  const [budget, setBudget] = useState('300');
  const [data, setData] = useState<AllocationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function load(b: string) {
    setLoading(true);
    setError(null);
    fetch(`/api/allocation?budget=${encodeURIComponent(b)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setData(d);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(budget); }, []);

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-semibold text-zinc-100">Monthly Allocation</h1>
        <p className="text-zinc-500 text-sm mt-0.5">
          Ranked by thesis conviction × analyst upside
        </p>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-zinc-400 text-sm">Budget $</span>
        <input
          type="number"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          className="w-28 bg-zinc-900 border border-zinc-700 rounded px-3 py-1.5 text-sm text-zinc-100 focus:outline-none focus:border-zinc-500"
          min="0"
          step="50"
        />
        <button
          onClick={() => load(budget)}
          className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded text-sm text-zinc-200 transition-colors"
        >
          Recalculate
        </button>
      </div>

      {error && <p className="text-red-400 text-sm">Error: {error}</p>}
      {loading && <p className="text-zinc-500 text-sm">Loading…</p>}

      {data && !loading && (
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-zinc-400 font-normal uppercase tracking-wider">
              Recommendations — ${data.budget} budget
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-0">
              <div className="grid grid-cols-[80px_1fr_80px_70px_70px_70px] gap-2 px-2 pb-2 text-xs text-zinc-600 uppercase tracking-wide border-b border-zinc-800">
                <span>Ticker</span>
                <span>Pillar</span>
                <span className="text-right">Price</span>
                <span className="text-right">Upside</span>
                <span className="text-right">Score</span>
                <span className="text-right">Allocate</span>
              </div>
              {data.recommendations.map((r) => (
                <div
                  key={r.ticker}
                  className="grid grid-cols-[80px_1fr_80px_70px_70px_70px] gap-2 px-2 py-2 border-b border-zinc-800/50 last:border-0 hover:bg-zinc-800/30 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-medium text-zinc-100">{r.ticker}</span>
                    {r.isHolding && (
                      <span className="text-[10px] text-zinc-600">●</span>
                    )}
                  </div>
                  <span className={`text-xs ${PILLAR_COLORS[r.pillar] ?? 'text-zinc-400'}`}>
                    {r.pillar}
                  </span>
                  <span className="text-xs text-zinc-400 text-right">
                    {r.price ? `$${r.price.toFixed(2)}` : '—'}
                  </span>
                  <span className={`text-xs text-right ${r.upside_pct !== null && r.upside_pct > 0 ? 'text-emerald-400' : r.upside_pct !== null && r.upside_pct < 0 ? 'text-red-400' : 'text-zinc-600'}`}>
                    {r.upside_pct !== null ? `${r.upside_pct > 0 ? '+' : ''}${r.upside_pct}%` : '—'}
                  </span>
                  <span className="text-xs text-zinc-400 text-right">{r.score.toFixed(1)}</span>
                  <span className="text-sm font-medium text-zinc-100 text-right">${r.amount.toFixed(0)}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-zinc-600 mt-4">
              ● = current holding · Score = thesis conviction × analyst upside · Ollama scoring active when Ollama is running
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
