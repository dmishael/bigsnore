import type { NewsCache } from './db';

const OLLAMA_BASE_URL =
  process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? 'llama3.2:3b';

async function generate(prompt: string): Promise<string> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: OLLAMA_MODEL, prompt, stream: false }),
  });
  if (!res.ok) throw new Error(`Ollama error: ${res.status}`);
  const data = await res.json();
  return data.response as string;
}

export async function evaluateThesisRelevance(
  article: string,
  pillar: string,
): Promise<{ score: number; reasoning: string }> {
  const prompt = `You are an investment analyst evaluating news for thesis relevance.

Thesis: The AI infrastructure buildout is a multi-decade capital cycle. Winners are picks-and-shovels companies capturing value regardless of which AI applications win.

Pillar being evaluated: ${pillar}

Article:
${article.slice(0, 1500)}

Rate the relevance of this article to the thesis pillar on a scale of 1-5:
1 = Not relevant
2 = Tangentially relevant
3 = Moderately relevant
4 = Highly relevant
5 = Directly confirms or refutes the thesis

Respond with JSON only: {"score": <number>, "reasoning": "<one sentence>"}`;

  try {
    const response = await generate(prompt);
    const match = response.match(/\{[^}]+\}/);
    if (!match) return { score: 0, reasoning: 'Parse error' };
    const parsed = JSON.parse(match[0]);
    return {
      score: Math.min(5, Math.max(1, Number(parsed.score))),
      reasoning: String(parsed.reasoning ?? ''),
    };
  } catch {
    return { score: 3, reasoning: 'Ollama unavailable' };
  }
}

export async function getPillarHealthHint(
  pillar: string,
  articles: NewsCache[],
): Promise<string> {
  if (articles.length === 0) return 'No recent news.';

  const headlines = articles
    .slice(0, 5)
    .map((a) => a.headline)
    .join('\n');

  const prompt = `You are an investment analyst. Summarize the current state of the "${pillar}" pillar of an AI infrastructure thesis in ONE sentence, based on these headlines:\n\n${headlines}\n\nOne sentence only:`;

  try {
    const response = await generate(prompt);
    return response.trim().split('\n')[0];
  } catch {
    return 'Ollama unavailable — no synthesis.';
  }
}

export async function generateMonthlyAllocation(
  tickers: Array<{ ticker: string; pillar: string; score: number }>,
  budget: number,
): Promise<Array<{ ticker: string; pillar: string; score: number; amount: number }>> {
  const total = tickers.reduce((sum, t) => sum + t.score, 0);
  if (total === 0) return [];
  return tickers.map((t) => ({
    ...t,
    amount: Math.round((t.score / total) * budget * 100) / 100,
  }));
}
