const RSS_URL = 'https://www.trthaber.com/egitim_articles.rss';

export default async function handler(req, res) {
  try {
    const response = await fetch(RSS_URL, {
      headers: {
        Accept: 'application/rss+xml, application/xml, text/xml',
        'User-Agent': 'PikselPano/1.0 (+https://github.com/canakalin89/pikselpano)',
      },
    });

    if (!response.ok) {
      res.status(response.status).send(`TRT Haber RSS yanıtı başarısız: ${response.status}`);
      return;
    }

    const xml = await response.text();
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.status(200).send(xml);
  } catch (err) {
    res.status(502).send(err?.message || 'TRT Haber RSS alınamadı');
  }
}
