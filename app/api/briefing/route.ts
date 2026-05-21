import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
import { initSchema, getCachedBriefing, saveBriefing, saveNewsItem } from '@/lib/db';
import { getQuote, getAnalystTarget } from '@/lib/yahoo-finance';
import { searchTavily } from '@/lib/tavily';
import { evaluateThesisRelevance, getPillarHealthHint } from '@/lib/ollama';
import type { Briefing, NewsCache } from '@/lib/db';
import tickersConfig from '@/tickers.config.json';
import thesisConfig from '@/thesis.config.json';

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function GET() {
  try {
  initSchema();

  const date = today();
  const cached = getCachedBriefing(date);
  if (cached) {
    return NextResponse.json({ ...cached, cached: true });
  }

  const allTickers = [
    ...tickersConfig.holdings.map((h) => h.ticker),
    ...tickersConfig.watchlist.map((w) => w.ticker),
  ];

  // Fetch all quotes (concurrent)
  const quoteResults = await Promise.allSettled(
    allTickers.map(async (ticker) => {
      const quote = await getQuote(ticker);
      const analystTarget = await getAnalystTarget(ticker);
      return { ...quote, analystTarget };
    }),
  );

  const quotes: Briefing['quotes'] = {};
  quoteResults.forEach((result, i) => {
    if (result.status === 'fulfilled') {
      quotes[allTickers[i]] = result.value;
    }
  });

  // Fetch news per pillar (sequential to respect Tavily rate limits)
  const pillarsData: Briefing['pillars'] = {};
  const pillars = thesisConfig.pillars as Record<
    string,
    { label: string; queries: string[] }
  >;

  for (const [pillarKey, pillar] of Object.entries(pillars)) {
    const articles: NewsCache[] = [];

    for (const query of pillar.queries) {
      const results = await searchTavily(query, 'basic');
      for (const r of results) {
        const { score, reasoning } = await evaluateThesisRelevance(
          `${r.title}\n${r.content}`,
          pillarKey,
        );
        const item: NewsCache = {
          url: r.url,
          headline: r.title,
          body: r.content,
          pillar: pillarKey,
          thesis_score: score,
          ollama_summary: reasoning,
        };
        saveNewsItem(item);
        if (score >= 3) articles.push(item);
      }
    }

    const healthHint = await getPillarHealthHint(pillarKey, articles);
    pillarsData[pillarKey] = {
      label: pillar.label,
      articles,
      health_hint: healthHint,
    };
  }

  const briefing: Briefing = {
    date,
    generated_at: new Date().toISOString(),
    pillars: pillarsData,
    quotes,
  };

  saveBriefing(date, briefing);
  return NextResponse.json({ ...briefing, cached: false });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[briefing] route error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
