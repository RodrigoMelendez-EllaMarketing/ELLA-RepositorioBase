// Endpoint para obtener noticias usando SerpAPI (Google News)
// Soporta query param "q" (por defecto: "politica") y devuelve el mismo shape
// esperado por el frontend: { items: Array<{ title, snippet, image, url }> }
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.trim() || 'politica';
  const countryCode = searchParams.get('gl')?.trim() || 'mx';
  const SERPAPI_KEY="f1877bd283165b3748c08d965353b3de8522f227fba414bbe50e179103a7cfed";

  // Prioridad: ENV > constante local SERPAPI_KEY > error
  const serpApiKey = ((globalThis as any)?.process?.env?.SERPAPI_KEY as string | undefined) || (typeof (SERPAPI_KEY as any) !== 'undefined' ? (SERPAPI_KEY as unknown as string) : undefined);
  if (!serpApiKey) {
    return new Response(JSON.stringify({ error: 'Falta SERPAPI_KEY en variables de entorno' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Determinar el idioma según el país
  // Países de habla hispana
  const spanishSpeakingCountries = ['mx', 'es', 'ar', 'co', 'cl', 'pe', 've', 'ec'];
  const language = spanishSpeakingCountries.includes(countryCode.toLowerCase()) ? 'es' : 'en';

  const serpUrl = `https://serpapi.com/search.json?engine=google_news&gl=${encodeURIComponent(countryCode)}&hl=${language}&q=${encodeURIComponent(query)}&api_key=${encodeURIComponent(serpApiKey)}`;

  try {
    const response = await fetch(serpUrl, { cache: 'no-store' });
    if (!response.ok) {
      return new Response(JSON.stringify({ error: 'Error al obtener noticias' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    const data = await response.json();

    const results = Array.isArray(data.news_results) ? data.news_results : [];

    const hasEssentialFields = (entry: any) => {
      return Boolean(entry?.title && entry?.link && entry?.source?.name);
    };

    const normalizedResults: any[] = [];

    for (const item of results) {
      if (hasEssentialFields(item)) {
        normalizedResults.push(item);
      }

      if (Array.isArray(item?.stories)) {
        for (const story of item.stories) {
          if (hasEssentialFields(story)) {
            normalizedResults.push(story);
          }
        }
      }
    }

    const items = normalizedResults.slice(0, 7).map((item: any) => {
      const title = item.title || '';
      const url = item.link;
      const image = item.thumbnail || null;
      const sourceName = item.source?.name ?? null;
      const date = item.date ?? null;
      const snippet =
        item.snippet ||
        (sourceName && date
          ? `${sourceName} · ${date}`
          : sourceName || date || title || '');
      return { title, snippet, image, url, sourceName, date };
    });

    return new Response(JSON.stringify({ items }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Error interno del servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
