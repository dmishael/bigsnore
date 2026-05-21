import { NextResponse } from 'next/server';
import { initSchema, getRecentNews } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    initSchema();
    const articles = getRecentNews(undefined, 200);
    return NextResponse.json(articles);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
