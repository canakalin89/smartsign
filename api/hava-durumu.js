import { getRequestSearchParam } from '../src/lib/requestUrl.js';

// Open-Meteo hava durumu vekili. Tarayıcı doğrudan open-meteo.com'a
// bağlanamadığında (CSP veya ağ filtresi) istek kendi alan adımız üzerinden geçer.
const UPSTREAM = 'https://api.open-meteo.com/v1/forecast';
const CURRENT_FIELDS = 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code';

export default async function handler(req, res) {
  const latitude = Number(getRequestSearchParam(req, 'latitude'));
  const longitude = Number(getRequestSearchParam(req, 'longitude'));
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
    || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    res.status(400).send('Geçersiz koordinat');
    return;
  }

  // current parametresi virgülle ayrılmış alan listesi bekliyor; URLSearchParams
  // virgülü %2C'ye çevirdiği için URL elle kuruluyor.
  const url = `${UPSTREAM}?latitude=${latitude}&longitude=${longitude}`
    + `&current=${CURRENT_FIELDS}&wind_speed_unit=kmh&timezone=auto`;

  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) {
      res.status(response.status).send(`Hava durumu alınamadı: ${response.status}`);
      return;
    }
    const body = await response.text();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1800');
    res.status(200).send(body);
  } catch (err) {
    res.status(502).send(err?.message || 'Hava durumu alınamadı');
  }
}
