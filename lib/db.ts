import Database from 'better-sqlite3';
import path from 'path';
export type { NewsCache, Quote, Briefing, ThesisSnapshot, MonthlyRecommendation } from './types';
import type { NewsCache, Briefing, ThesisSnapshot, MonthlyRecommendation } from './types';

export const db = new Database(path.join(process.cwd(), 'bigsnore.db'));

export function initSchema() {
  db.exec(`CREATE TABLE IF NOT EXISTS positions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticker TEXT NOT NULL,
    pillar TEXT NOT NULL,
    shares REAL,
    cost_basis REAL,
    created_at TEXT DEFAULT (datetime('now'))
  )`);

  db.exec(`CREATE TABLE IF NOT EXISTS news_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT UNIQUE NOT NULL,
    headline TEXT,
    body TEXT,
    pillar TEXT,
    thesis_score INTEGER,
    ollama_summary TEXT,
    fetched_at TEXT DEFAULT (datetime('now'))
  )`);

  db.exec(`CREATE TABLE IF NOT EXISTS thesis_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    week_start TEXT NOT NULL,
    pillar TEXT NOT NULL,
    health_score INTEGER,
    reasoning TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  )`);

  db.exec(`CREATE TABLE IF NOT EXISTS monthly_recommendations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    month TEXT NOT NULL,
    budget REAL,
    recommendations TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  )`);

  db.exec(`CREATE TABLE IF NOT EXISTS briefing_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT UNIQUE NOT NULL,
    content TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  )`);
}

export function getLatestBriefing(): Briefing | null {
  const row = db
    .prepare('SELECT content FROM briefing_cache ORDER BY date DESC LIMIT 1')
    .get() as { content: string } | null;
  if (!row) return null;
  return JSON.parse(row.content);
}

export function getCachedBriefing(date: string): Briefing | null {
  const row = db
    .prepare('SELECT content FROM briefing_cache WHERE date = ?')
    .get(date) as { content: string } | null;
  if (!row) return null;
  return JSON.parse(row.content);
}

export function saveBriefing(date: string, content: Briefing) {
  db.prepare(
    'INSERT OR REPLACE INTO briefing_cache (date, content) VALUES (?, ?)',
  ).run(date, JSON.stringify(content));
}

export function saveNewsItem(item: NewsCache) {
  db.prepare(
    `INSERT OR REPLACE INTO news_cache (url, headline, body, pillar, thesis_score, ollama_summary)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(item.url, item.headline, item.body, item.pillar, item.thesis_score, item.ollama_summary);
}

export function getRecentNews(pillar?: string, limit = 50): NewsCache[] {
  if (pillar) {
    return db
      .prepare('SELECT * FROM news_cache WHERE pillar = ? ORDER BY fetched_at DESC LIMIT ?')
      .all(pillar, limit) as NewsCache[];
  }
  return db
    .prepare('SELECT * FROM news_cache ORDER BY fetched_at DESC LIMIT ?')
    .all(limit) as NewsCache[];
}

export function saveThesisSnapshot(snapshot: ThesisSnapshot) {
  db.prepare(
    `INSERT INTO thesis_snapshots (week_start, pillar, health_score, reasoning)
     VALUES (?, ?, ?, ?)`,
  ).run(snapshot.week_start, snapshot.pillar, snapshot.health_score, snapshot.reasoning);
}

export function saveMonthlyRecommendation(rec: MonthlyRecommendation) {
  db.prepare(
    `INSERT INTO monthly_recommendations (month, budget, recommendations)
     VALUES (?, ?, ?)`,
  ).run(rec.month, rec.budget, JSON.stringify(rec.recommendations));
}
