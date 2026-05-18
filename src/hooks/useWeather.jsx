import { useState, useEffect } from 'react';
import { reportWarning } from '@/lib/logger';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';

async function fetchCoords(city) {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=tr&format=json`
  );
  const data = await res.json();
  if (!data.results?.length) throw new Error('Şehir bulunamadı');
  return { lat: data.results[0].latitude, lon: data.results[0].longitude, name: data.results[0].name };
}

async function fetchWeather(lat, lon) {
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&wind_speed_unit=kmh&timezone=auto`
  );
  const data = await res.json();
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

  useEffect(() => {
    if (!city) return;
    if (!isPageVisible) return;
    const parts = city.split(' - ');
    const query = parts.length > 1 ? parts[1] : parts[0];
    const load = () =>
      fetchCoords(query)
        .then(({ lat, lon, name }) => { setCityName(name); return fetchWeather(lat, lon); })
        .then(setWeather)
        .catch((e) => {
          reportWarning('[weather] hava durumu alınamadı', e);
          setWeather(null);
        });
    load();
    if (!isPageVisible) return;
    const t = setInterval(load, 10 * 60 * 1000);
    return () => clearInterval(t);
  }, [city, isPageVisible]);

  return { weather, cityName };
}
