import { NextResponse } from 'next/server';
import { initSchema, getLatestBriefing, getRecentNews } from '@/lib/db';
import tickersConfig from '@/tickers.config.json';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    initSchema();
    const { searchParams } = new URL(request.url);
    const budget = parseFloat(searchParams.get('budget') ?? process.env.MONTHLY_BUDGET ?? '300');

    const briefing = getLatestBriefing();
    const allArticles = getRecentNews(undefined, 500);

    const allTickers = [
      ...tickersConfig.holdings.map((h) => ({ ...h, isHolding: true })),
      ...tickersConfig.watchlist.map((w) => ({ ...w, isHolding: false })),
    ];

    const scored = allTickers.map((t) => {
      const quote = briefing?.quotes[t.ticker];
      const pillarArticles = allArticles.filter(
        (a) => a.pillar === t.pillar && a.thesis_score !== null && a.thesis_score > 0,
      );
      const avgThesis =
        pillarArticles.length > 0
          ? pillarArticles.reduce((sum, a) => sum + (a.thesis_score ?? 0), 0) / pillarArticles.length
          : 2.5;

      const upside =
        quote?.analystTarget && quote.price > 0
          ? (quote.analystTarget - quote.price) / quote.price
          : 0;

      const score = avgThesis * Math.max(0.1, 1 + upside);

      return {
        ticker: t.ticker,
        pillar: t.pillar,
        isHolding: t.isHolding,
        price: quote?.price ?? null,
        analystTarget: quote?.analystTarget ?? null,
        upside_pct: upside ? Math.round(upside * 1000) / 10 : null,
        avg_thesis_score: Math.round(avgThesis * 10) / 10,
        score: Math.round(score * 100) / 100,
        amount: 0,
      };
    });

    const totalScore = scored.reduce((sum, t) => sum + t.score, 0);
    const recommendations = scored
      .map((t) => ({ ...t, amount: Math.round((t.score / totalScore) * budget * 100) / 100 }))
      .sort((a, b) => b.score - a.score);

    return NextResponse.json({ budget, recommendations });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
