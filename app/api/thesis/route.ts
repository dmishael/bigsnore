import { NextResponse } from 'next/server';
import { initSchema, getLatestBriefing, getRecentNews } from '@/lib/db';
import thesisConfig from '@/thesis.config.json';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    initSchema();
    const briefing = getLatestBriefing();
    const allArticles = getRecentNews(undefined, 500);

    const pillars = thesisConfig.pillars as Record<string, { label: string; queries: string[] }>;

    const result = Object.entries(pillars).map(([key, config]) => {
      const pillarArticles = allArticles.filter((a) => a.pillar === key);
      const scored = pillarArticles.filter((a) => a.thesis_score !== null && a.thesis_score > 0);
      const avgScore =
        scored.length > 0
          ? scored.reduce((sum, a) => sum + (a.thesis_score ?? 0), 0) / scored.length
          : null;

      return {
        key,
        label: config.label,
        health_hint: briefing?.pillars[key]?.health_hint ?? null,
        article_count: pillarArticles.length,
        avg_thesis_score: avgScore ? Math.round(avgScore * 10) / 10 : null,
        top_articles: pillarArticles.slice(0, 3),
      };
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
