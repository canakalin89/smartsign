import React, { useState, useEffect } from 'react';
import {
  GraduationCap, Droplets, Wind, Sun, CloudSun, Cloud, CloudFog,
  CloudRain, CloudSnow, CloudLightning,
} from 'lucide-react';
import { useScale } from '@/hooks/useScale.jsx';
import { useWeather, getWeatherInfo, WEATHER_THEMES } from '@/hooks/useWeather.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';

const WEATHER_ICONS = {
  sun: Sun,
  'cloud-sun': CloudSun,
  cloud: Cloud,
  'cloud-fog': CloudFog,
  'cloud-rain': CloudRain,
  'cloud-snow': CloudSnow,
  'cloud-lightning': CloudLightning,
};

function PanoHeader({ settings }) {
  const { px } = useScale();
  const isPageVisible = usePageVisibility();
  const [now, setNow] = useState(new Date());
  const { weather, cityName } = useWeather(settings);

  useEffect(() => {
    if (!isPageVisible) return;
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, [isPageVisible]);

  const timeStr = now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const weatherInfo = weather ? getWeatherInfo(weather.weather_code) : null;
  const themeEnabled = settings?.weather_theme_header !== false;
  const theme = (themeEnabled && weatherInfo) ? WEATHER_THEMES[weatherInfo.theme] : null;
  const isRainy = themeEnabled && weatherInfo && ['rainy', 'stormy'].includes(weatherInfo.theme);
  const isSnowy = themeEnabled && weatherInfo && weatherInfo.theme === 'snowy';
  const WeatherIcon = weatherInfo ? (WEATHER_ICONS[weatherInfo.icon] || CloudSun) : CloudSun;

  return (
    <div
      className={`relative flex items-center flex-shrink-0 transition-all duration-1000 ${theme?.animClass || ''}`}
      style={{
        background: theme?.bg || '#ffffff',
        borderBottom: `2px solid ${theme?.border || '#d0d5dd'}`,
        padding: `${px(12)} ${px(32)}`,
        gap: px(20),
      }}
    >
      {isRainy && (
        <div className="weather-rain-overlay">
          {Array.from({ length: 15 }).map((_, i) => <span key={i} />)}
        </div>
      )}
      {isSnowy && (
        <div className="weather-snow-overlay">
          {Array.from({ length: 15 }).map((_, i) => <span key={i} />)}
        </div>
      )}
      {settings?.logo_url ? (
        <img
          src={settings.logo_url}
          alt="Logo"
          style={{ height: px(96), width: px(96), borderRadius: px(12) }}
          className="object-cover border border-white/60 flex-shrink-0 shadow-sm"
        />
      ) : (
        <div
          className="bg-white/50 flex items-center justify-center border border-white/60 flex-shrink-0"
          style={{ height: px(96), width: px(96), borderRadius: px(12) }}
        >
          <GraduationCap style={{ width: px(52), height: px(52) }} className="text-slate-500" />
        </div>
      )}

      <div className="flex flex-col justify-center flex-1">
        <h1 className="font-heading font-bold tracking-tight leading-tight"
          style={{ fontSize: px(32), color: theme?.text || '#1e293b' }}>
          {settings?.school_name || 'Dijital Bilgi Panosu'}
        </h1>
        {settings?.header_subtitle && (
          <p className="font-medium leading-tight" style={{ fontSize: px(16), marginTop: px(4), color: theme?.text ? theme.text + 'aa' : '#64748b' }}>
            {settings.header_subtitle}
          </p>
        )}
      </div>

      {weather && weatherInfo && (
        <div className="flex flex-col items-center justify-center flex-shrink-0 bg-white/60 rounded-xl shadow-sm border border-white/60"
          style={{ padding: `${px(10)} ${px(18)}`, gap: px(3) }}>
          <div className="flex items-center" style={{ gap: px(10) }}>
            <WeatherIcon style={{ width: px(36), height: px(36), color: theme?.text || '#1e293b' }} aria-hidden="true" />
            <span className="font-mono font-black leading-none" style={{ fontSize: px(40), color: theme?.text || '#1e293b' }}>
              {Math.round(weather.temperature_2m)}°
            </span>
          </div>
          <p className="font-bold text-center" style={{ fontSize: px(13), color: theme?.text || '#64748b' }}>{cityName}</p>
          <p className="font-semibold text-center" style={{ fontSize: px(11), color: theme?.text ? theme.text + 'cc' : '#64748b' }}>{weatherInfo.label}</p>
          <div className="flex items-center justify-center" style={{ gap: px(10) }}>
            <span className="flex items-center font-mono font-bold" style={{ gap: px(3), fontSize: px(11), color: theme?.text || '#64748b' }}>
              <Droplets style={{ width: px(12), height: px(12) }} />
              {weather.relative_humidity_2m}%
            </span>
            <span className="flex items-center font-mono font-bold" style={{ gap: px(3), fontSize: px(11), color: theme?.text || '#64748b' }}>
              <Wind style={{ width: px(12), height: px(12) }} />
              {Math.round(weather.wind_speed_10m)} km/s
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-col items-end justify-center flex-shrink-0 bg-white/55 rounded-xl shadow-sm border border-white/60"
        style={{ padding: `${px(10)} ${px(18)}` }}>
        <p className="font-mono font-black tabular-nums leading-none"
          style={{ fontSize: px(44), color: theme?.text || '#1e293b' }}>{timeStr}</p>
        <p className="font-bold leading-none capitalize"
          style={{ fontSize: px(14), marginTop: px(6), color: theme?.text ? theme.text + 'cc' : '#64748b' }}>{dateStr}</p>
      </div>
    </div>
  );
}

export default React.memo(PanoHeader);
