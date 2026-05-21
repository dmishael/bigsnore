export interface SerperResult {
  title: string;
  link: string;
  snippet: string;
  date?: string;
}

export async function searchSerper(query: string): Promise<SerperResult[]> {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) return [];

  const res = await fetch('https://google.serper.dev/news', {
    method: 'POST',
    headers: {
      'X-API-KEY': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ q: query, num: 5 }),
  });

  if (!res.ok) return [];
  const data = await res.json();
  return (data.news ?? []) as SerperResult[];
}
