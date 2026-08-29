import { getRequestSearchParam } from '../src/lib/requestUrl.js';

// Open-Meteo coğrafi arama vekili. Tarayıcı doğrudan open-meteo.com'a
// bağlanamadığında (CSP veya ağ filtresi) istek kendi alan adımız üzerinden geçer.
const UPSTREAM = 'https://geocoding-api.open-meteo.com/v1/search';

export default async function handler(req, res) {
  const name = getRequestSearchParam(req, 'name').trim();
  if (!name || name.length > 100) {
    res.status(400).send('Geçersiz konum adı');
    return;
  }

  // Yalnızca bilinen parametreler iletilir; açık vekil hâline gelmesin.
  const params = new URLSearchParams({
    name,
    count: '10',
    language: 'tr',
    format: 'json',
  });

  try {
    const response = await fetch(`${UPSTREAM}?${params}`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      res.status(response.status).send(`Coğrafi arama başarısız: ${response.status}`);
      return;
    }
    const body = await response.text();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
    res.status(200).send(body);
  } catch (err) {
    res.status(502).send(err?.message || 'Coğrafi arama alınamadı');
  }
}
