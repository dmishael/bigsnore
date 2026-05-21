import YahooFinanceClass from 'yahoo-finance2';
import type { Quote } from './db';

const yahooFinance = new YahooFinanceClass({ suppressNotices: ['yahooSurvey'] });

export async function getQuote(ticker: string): Promise<Quote> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result: any = await yahooFinance.quote(ticker);
  return {
    ticker,
    price: result.regularMarketPrice ?? 0,
    change: result.regularMarketChange ?? 0,
    changePercent: result.regularMarketChangePercent ?? 0,
    analystTarget: null,
  };
}

export async function getAnalystTarget(ticker: string): Promise<number | null> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result: any = await yahooFinance.quoteSummary(ticker, {
      modules: ['financialData'],
    });
    return result.financialData?.targetMeanPrice ?? null;
  } catch {
    return null;
  }
}
