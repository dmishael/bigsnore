export interface NewsCache {
  url: string;
  headline: string;
  body: string;
  pillar: string;
  thesis_score: number | null;
  ollama_summary: string | null;
}

export interface Quote {
  ticker: string;
  price: number;
  change: number;
  changePercent: number;
  analystTarget: number | null;
}

export interface Briefing {
  date: string;
  generated_at: string;
  pillars: {
    [pillar: string]: {
      label: string;
      articles: NewsCache[];
      health_hint: string;
    };
  };
  quotes: { [ticker: string]: Quote };
}

export interface ThesisSnapshot {
  week_start: string;
  pillar: string;
  health_score: number;
  reasoning: string;
}

export interface MonthlyRecommendation {
  month: string;
  budget: number;
  recommendations: Array<{
    ticker: string;
    pillar: string;
    score: number;
    amount: number;
  }>;
}
