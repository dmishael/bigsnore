export interface TavilyResult {
  url: string;
  title: string;
  content: string;
  score: number;
}

export async function searchTavily(
  query: string,
  mode: 'basic' | 'advanced' = 'basic',
): Promise<TavilyResult[]> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) return [];

  const res = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: mode,
      max_results: 5,
      include_answer: false,
    }),
  });

  if (!res.ok) return [];
  const data = await res.json();
  return (data.results ?? []) as TavilyResult[];
}
