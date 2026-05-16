const RSS_URL = 'https://www.trthaber.com/egitim_articles.rss';

export async function handler() {
  try {
    const response = await fetch(RSS_URL, {
      headers: {
        Accept: 'application/rss+xml, application/xml, text/xml',
        'User-Agent': 'PikselPano/1.0 (+https://github.com/canakalin89/pikselpano)',
      },
    });

    if (!response.ok) {
      return {
        statusCode: response.status,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        body: `TRT Haber RSS yanıtı başarısız: ${response.status}`,
      };
    }

    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/rss+xml; charset=utf-8',
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
      },
      body: await response.text(),
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      body: err?.message || 'TRT Haber RSS alınamadı',
    };
  }
}
