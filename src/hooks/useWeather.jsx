import { useState, useEffect, useRef } from 'react';
import { reportWarning } from '@/lib/logger';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { recordHealthSuccess } from '@/lib/healthStatus';

// Tarayıcı open-meteo.com'a doğrudan bağlanamayabiliyor (CSP kuralı ya da okul
// ağı filtresi). İstekler önce kendi alan adımızdaki vekil üzerinden denenir,
// vekil yoksa (statik barındırma) doğrudan adrese düşülür.
const GEOCODE_ENDPOINTS = ['/api/hava-konum', 'https://geocoding-api.open-meteo.com/v1/search'];
const FORECAST_ENDPOINTS = ['/api/hava-durumu', 'https://api.open-meteo.com/v1/forecast'];
const REFRESH_MS = 10 * 60 * 1000;
const RETRY_BASE_MS = 30 * 1000;
const RETRY_MAX_MS = 5 * 60 * 1000;

function normalizeTr(value) {
  return String(value || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`İstek başarısız: ${res.status}`);
  return res.json();
}

// Open-Meteo'nun ülke kodu filtresi resmî deposunda hâlâ "yapılacak" durumunda;
// parametreye güvenmek yerine sonuçlar istemci tarafında TR'ye göre süzülür.
// Sırayla dener, ilk başarılı yanıtı döndürür.
async function fetchFirst(endpoints, queryString) {
  let lastError = null;
  for (const endpoint of endpoints) {
    try {
      return await fetchJson(`${endpoint}?${queryString}`);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('İstek başarısız');
}

async function searchPlace(name) {
  const params = new URLSearchParams({
    name,
    count: '10',
    language: 'tr',
    format: 'json',
  });
  const data = await fetchFirst(GEOCODE_ENDPOINTS, params.toString());
  const results = data.results || [];
  const turkish = results.filter(r => !r.country_code || r.country_code === 'TR');
  return turkish.length ? turkish : results;
}

// "Merkez" 53 ilde, "Yenişehir" 3 ilde geçiyor. İlçe adıyla arayıp ilk sonucu
// almak yanlış ilin havasını gösteriyordu; sonuçlar il (admin1) ile eşleştirilir.
async function fetchCoords(province, district) {
  if (district) {
    const results = await searchPlace(district);
    const wanted = normalizeTr(province);
    const match = results.find(r => {
      const admin = normalizeTr(r.admin1);
      return admin && wanted && (admin === wanted || admin.includes(wanted) || wanted.includes(admin));
    });
    const chosen = match || (province ? null : results[0]);
    if (chosen) {
      return {
        lat: chosen.latitude,
        lon: chosen.longitude,
        name: province ? `${chosen.name}, ${province}` : chosen.name,
      };
    }
  }

  // İlçe bulunamadıysa il merkezine düşülür — yanlış ilçe göstermektense
  // doğru ilin havasını göstermek daha iyi.
  const fallbackQuery = province || district;
  if (!fallbackQuery) throw new Error('Konum belirtilmedi');
  const results = await searchPlace(fallbackQuery);
  if (!results.length) throw new Error('Şehir bulunamadı');
  return { lat: results[0].latitude, lon: results[0].longitude, name: results[0].name };
}

// current parametresi virgülle ayrılmış alan listesi bekliyor; URLSearchParams
// virgülü %2C'ye çevirdiği için sorgu dizesi elle kuruluyor.
async function fetchWeather(lat, lon) {
  const query =
    `latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}`
    + '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code'
    + '&wind_speed_unit=kmh&timezone=auto';
  const data = await fetchFirst(FORECAST_ENDPOINTS, query);
  if (!data.current) throw new Error('Hava durumu verisi alınamadı');
  return data.current;
}

export function getWeatherInfo(code) {
  if (code === 0) return { label: 'Açık', icon: 'sun', theme: 'sunny' };
  if (code <= 2) return { label: 'Parçalı Bulutlu', icon: 'cloud-sun', theme: 'partlycloudy' };
  if (code <= 3) return { label: 'Bulutlu', icon: 'cloud', theme: 'cloudy' };
  if (code <= 49) return { label: 'Sisli', icon: 'cloud-fog', theme: 'foggy' };
  if (code <= 69) return { label: 'Yağmurlu', icon: 'cloud-rain', theme: 'rainy' };
  if (code <= 79) return { label: 'Karlı', icon: 'cloud-snow', theme: 'snowy' };
  if (code <= 82) return { label: 'Sağanak', icon: 'cloud-lightning', theme: 'stormy' };
  if (code <= 86) return { label: 'Kar Fırtınası', icon: 'cloud-snow', theme: 'snowy' };
  if (code <= 99) return { label: 'Gök Gürültülü', icon: 'cloud-lightning', theme: 'stormy' };
  return { label: 'Bilinmiyor', icon: 'cloud-sun', theme: 'partlycloudy' };
}

// Returns { bg, border, text, animClass } CSS color strings
export const WEATHER_THEMES = {
  sunny:        { bg: 'linear-gradient(135deg, #fff3b0 0%, #ffcc02 40%, #ff9500 100%)', border: '#f59e0b', text: '#7c4a00', animClass: 'weather-sunny' },
  partlycloudy: { bg: 'linear-gradient(135deg, #bfdbfe 0%, #93c5fd 50%, #dbeafe 100%)', border: '#60a5fa', text: '#1e3a5f', animClass: 'weather-partlycloudy' },
  cloudy:       { bg: 'linear-gradient(135deg, #d1d5db 0%, #9ca3af 50%, #e5e7eb 100%)', border: '#9ca3af', text: '#1f2937', animClass: 'weather-cloudy' },
  foggy:        { bg: 'linear-gradient(135deg, #e5e7eb 0%, #d1d5db 50%, #f3f4f6 100%)', border: '#9ca3af', text: '#374151', animClass: 'weather-foggy' },
  rainy:        { bg: 'linear-gradient(135deg, #93c5fd 0%, #60a5fa 40%, #3b82f6 100%)', border: '#3b82f6', text: '#1e3a5f', animClass: 'weather-rainy' },
  snowy:        { bg: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 50%, #f0f9ff 100%)', border: '#7dd3fc', text: '#0c4a6e', animClass: 'weather-snowy' },
  stormy:       { bg: 'linear-gradient(135deg, #6b7280 0%, #4b5563 40%, #374151 100%)', border: '#4b5563', text: '#f9fafb', animClass: 'weather-stormy' },
};

export function useWeather(settings) {
  const isPageVisible = usePageVisibility();
  const [weather, setWeather] = useState(null);
  const [cityName, setCityName] = useState('');
  const city = settings?.weather_city;
  const coordsCache = useRef({ key: null, coords: null });

  useEffect(() => {
    if (!city || !isPageVisible) return;

    const [province, district] = city.split(' - ').map(part => part.trim());
    let cancelled = false;
    let timer = null;
    let failures = 0;

    const schedule = (delay) => {
      if (cancelled) return;
      timer = setTimeout(run, delay);
    };

    const run = async () => {
      try {
        // Koordinat şehir değişmedikçe sabit; her turda yeniden aranmasın.
        if (coordsCache.current.key !== city) {
          const coords = await fetchCoords(province, district);
          coordsCache.current = { key: city, coords };
        }
        const { lat, lon, name } = coordsCache.current.coords;
        const current = await fetchWeather(lat, lon);
        if (cancelled) return;
        setCityName(name);
        setWeather(current);
        recordHealthSuccess('weather');
        failures = 0;
        schedule(REFRESH_MS);
      } catch (err) {
        if (cancelled) return;
        reportWarning('[weather] hava durumu alınamadı', err);
        setWeather(null);
        // Ağ hatasında 10 dakika beklemek yerine artan aralıklarla tekrar dene.
        failures += 1;
        schedule(Math.min(RETRY_BASE_MS * 2 ** (failures - 1), RETRY_MAX_MS));
      }
    };

    run();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [city, isPageVisible]);

  return { weather, cityName };
}
