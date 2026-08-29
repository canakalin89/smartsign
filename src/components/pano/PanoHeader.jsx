import React, { useState, useEffect } from 'react';
import {
  GraduationCap, Droplets, Wind, Sun, CloudSun, Cloud, CloudFog,
  CloudRain, CloudSnow, CloudLightning,
} from 'lucide-react';
import { useScale } from '@/hooks/useScale.jsx';
import { useWeather, getWeatherInfo, WEATHER_THEMES } from '@/hooks/useWeather.jsx';
import { usePageVisibility } from '@/hooks/usePageVisibility.jsx';
import { formatHeaderTime, millisecondsUntilNextMinute } from '@/lib/headerClock';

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
    let timer;
    const updateAtMinuteBoundary = () => {
      const current = new Date();
      setNow(current);
      timer = setTimeout(updateAtMinuteBoundary, millisecondsUntilNextMinute(current.getTime()));
    };
    updateAtMinuteBoundary();
    return () => clearTimeout(timer);
  }, [isPageVisible]);

  const timeStr = formatHeaderTime(now);
  const dateStr = now.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const schoolName = settings?.school_name || 'Dijital Bilgi Panosu';
  const schoolNameSize = schoolName.length > 54 ? 25 : schoolName.length > 38 ? 28 : 32;

  const weatherInfo = weather ? getWeatherInfo(weather.weather_code) : null;
  const themeEnabled = settings?.weather_theme_header !== false;
  const theme = (themeEnabled && weatherInfo) ? WEATHER_THEMES[weatherInfo.theme] : null;
  const isRainy = themeEnabled && weatherInfo && ['rainy', 'stormy'].includes(weatherInfo.theme);
  const isSnowy = themeEnabled && weatherInfo && weatherInfo.theme === 'snowy';
  const WeatherIcon = weatherInfo ? (WEATHER_ICONS[weatherInfo.icon] || CloudSun) : CloudSun;

  return (
    <div
      className="relative flex items-center flex-shrink-0 overflow-hidden"
      style={{
        borderBottom: `2px solid ${theme?.border || '#d0d5dd'}`,
        padding: `${px(12)} ${px(32)}`,
        gap: px(20),
      }}
    >
      <div
        aria-hidden="true"
        className={`pano-weather-background ${theme?.animClass || ''}`}
        style={{ background: theme?.bg || '#ffffff' }}
      />
      {isRainy && (
        <div aria-hidden="true" className="weather-rain-overlay">
          {Array.from({ length: 15 }).map((_, i) => <span key={i} />)}
        </div>
      )}
      {isSnowy && (
        <div aria-hidden="true" className="weather-snow-overlay">
          {Array.from({ length: 15 }).map((_, i) => <span key={i} />)}
        </div>
      )}
      {settings?.logo_url ? (
        <img
          src={settings.logo_url}
          alt={`${schoolName} logosu`}
          style={{ height: px(96), width: px(96), borderRadius: px(12) }}
          className="relative z-10 object-cover border border-white/60 flex-shrink-0 shadow-sm"
        />
      ) : (
        <div
          className="relative z-10 bg-white/50 flex items-center justify-center border border-white/60 flex-shrink-0"
          style={{ height: px(96), width: px(96), borderRadius: px(12) }}
        >
          <GraduationCap style={{ width: px(52), height: px(52) }} className="text-slate-500" />
        </div>
      )}

      <div className="relative z-10 flex flex-col justify-center flex-1 min-w-0">
        <h1
          className="font-heading font-bold tracking-tight"
          title={schoolName}
          style={{
            fontSize: px(schoolNameSize),
            lineHeight: 1.08,
            color: theme?.text || '#1e293b',
            display: '-webkit-box',
            WebkitBoxOrient: 'vertical',
            WebkitLineClamp: 2,
            overflow: 'hidden',
            overflowWrap: 'anywhere',
          }}
        >
          {schoolName}
        </h1>
        {settings?.header_subtitle && (
          <p className="font-medium leading-tight" style={{ fontSize: px(16), marginTop: px(4), color: theme?.text ? theme.text + 'aa' : '#64748b' }}>
            {settings.header_subtitle}
          </p>
        )}
      </div>

      {weather && weatherInfo && (
        <div className="relative z-10 flex items-center justify-center flex-shrink-0 bg-white/60 rounded-xl shadow-sm border border-white/60"
          style={{ padding: `${px(10)} ${px(16)}`, gap: px(14) }}>
          <WeatherIcon style={{ width: px(42), height: px(42), color: theme?.text || '#1e293b' }} aria-hidden="true" />

          <div className="flex flex-col justify-center min-w-0" style={{ gap: px(2) }}>
            <div className="flex items-baseline" style={{ gap: px(8) }}>
              <span className="font-mono font-black leading-none" style={{ fontSize: px(42), color: theme?.text || '#1e293b' }}>
              {Math.round(weather.temperature_2m)}°
              </span>
              <span className="font-black leading-none whitespace-nowrap" style={{ fontSize: px(14), color: theme?.text ? theme.text + 'dd' : '#64748b' }}>
                {weatherInfo.label}
              </span>
            </div>
            <p className="font-bold leading-none truncate" style={{ fontSize: px(14), color: theme?.text || '#64748b' }}>{cityName}</p>
          </div>

          <div className="flex flex-col justify-center border-l border-white/60"
            style={{ paddingLeft: px(12), gap: px(5) }}>
            <span className="flex items-center font-mono font-bold whitespace-nowrap" style={{ gap: px(4), fontSize: px(14), color: theme?.text || '#64748b' }}>
              <Droplets style={{ width: px(15), height: px(15) }} />
              {weather.relative_humidity_2m}%
            </span>
            <span className="flex items-center font-mono font-bold whitespace-nowrap" style={{ gap: px(4), fontSize: px(14), color: theme?.text || '#64748b' }}>
              <Wind style={{ width: px(15), height: px(15) }} />
              {Math.round(weather.wind_speed_10m)} km/s
            </span>
          </div>
        </div>
      )}

      <div className="relative z-10 flex flex-col items-end justify-center flex-shrink-0 bg-white/55 rounded-xl shadow-sm border border-white/60"
        style={{ padding: `${px(10)} ${px(18)}` }}>
        <p className="font-mono font-black tabular-nums leading-none"
          style={{ fontSize: px(44), color: theme?.text || '#1e293b' }}>{timeStr}</p>
        <p className="font-bold leading-none capitalize"
          style={{ fontSize: px(16), marginTop: px(6), color: theme?.text ? theme.text + 'cc' : '#64748b' }}>{dateStr}</p>
      </div>
    </div>
  );
}

export default React.memo(PanoHeader);
