import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  MoonStar,
  RefreshCw,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { SectionHeader } from './RoyalOrnament';
import { LotusGarlandDivider, TemplePillarCorners } from './TempleFrames';
import {
  fetchAstronomicalTimings,
  fetchWeddingWeather,
  getLiveISTClock,
} from '../utils/weatherAndAstro';

const WEATHER_ICONS = {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudRain,
  CloudLightning,
};

export default function CelestialWeatherSection({ t }) {
  const [clock, setClock] = useState(() => getLiveISTClock());
  const [weather, setWeather] = useState(null);
  const [astro, setAstro] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadData = useCallback(async (signal) => {
    setLoading(true);
    setError(false);
    try {
      const [wResult, aResult] = await Promise.allSettled([
        fetchWeddingWeather(signal),
        fetchAstronomicalTimings(signal),
      ]);

      if (signal?.aborted) return;

      const wData = wResult.status === 'fulfilled' ? wResult.value : null;
      const aData = aResult.status === 'fulfilled' ? aResult.value : null;

      setWeather(wData);
      setAstro(aData);
      if (!wData && !aData) setError(true);
    } catch {
      if (!signal?.aborted) setError(true);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    const timer = setInterval(() => setClock(getLiveISTClock()), 1000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [loadData]);

  const CurrentIcon = WEATHER_ICONS[weather?.current?.icon] || CloudSun;

  return (
    <section id="celestial-weather" className="relative z-10 px-4 py-12">
      <LotusGarlandDivider className="mb-1" />
      <SectionHeader
        eyebrow={t.astroWeatherEyebrow || 'Panchangam & Skies'}
        title={t.astroWeatherTitle || 'Brahma Muhurtham & Weather'}
        subtitle={
          t.astroWeatherSub ||
          'Live astronomical solar clock & Madharapakkam forecast for 25–26 Feb 2027'
        }
      />

      <div className="space-y-5">
        {/* 1. Auspicious Sunrise & Brahma Muhurtham Astronomical Clock */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="relative overflow-hidden rounded-3xl border border-[#D4AF5A]/60 bg-theme-card/95 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.68)] ring-1 ring-inset ring-white/10 backdrop-blur-md"
        >
          <TemplePillarCorners />

          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D4AF5A]">
                <MoonStar className="h-3.5 w-3.5" />
                <span>{t.astroBadge || 'Brahma Muhurtham Clock'}</span>
              </p>
              <h3 className="mt-1 font-serif text-xl font-semibold text-[#F7E7B7]">
                {WEDDING_CONFIG.venueCity} · 26 Feb 2027
              </h3>
            </div>

            <div className="rounded-2xl border border-[#D4AF5A]/45 bg-theme-deep/90 px-3 py-1.5 text-right">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#D4AF5A]">
                IST Live
              </p>
              <p className="font-mono text-xs font-semibold text-[#FFF3C4]">{clock.time}</p>
            </div>
          </div>

          {/* Sacred Solar Horizon Arc SVG */}
          <div className="my-4 rounded-2xl border border-[#D4AF5A]/30 bg-gradient-to-b from-theme-outer/90 via-theme-deep/90 to-theme-surface/80 p-4">
            <svg viewBox="0 0 320 96" className="mx-auto h-24 w-full max-w-[300px]" aria-hidden="true">
              <defs>
                <linearGradient id="dawnArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#9A6B1E" stopOpacity="0.35" />
                  <stop offset="28%" stopColor="#F5DF9C" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#FFE89C" stopOpacity="1" />
                  <stop offset="100%" stopColor="#D4AF5A" stopOpacity="0.35" />
                </linearGradient>
              </defs>
              {/* Horizon line */}
              <line x1="16" y1="78" x2="304" y2="78" stroke="rgba(212,175,90,0.35)" strokeWidth="1.2" />
              {/* Dotted celestial arc */}
              <path
                d="M 28 78 Q 160 -4 292 78"
                fill="none"
                stroke="url(#dawnArcGrad)"
                strokeWidth="2.4"
                strokeDasharray="4 4"
              />
              {/* Brahma Muhurtham Highlighted Segment */}
              <path
                d="M 46 66 Q 72 48 96 36"
                fill="none"
                stroke="#FDE68A"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              {/* 5:00 AM Shubha Muhurtham Marker */}
              <circle cx="72" cy="50" r="6" fill="#FDE68A" stroke="#07142B" strokeWidth="2" />
              <circle cx="72" cy="50" r="11" fill="rgba(253,230,138,0.22)" />
              {/* Sunrise Sun Orb */}
              <circle cx="160" cy="24" r="9" fill="#F59E0B" opacity="0.25" />
              <circle cx="160" cy="24" r="5" fill="#FDE68A" />
              {/* Labels */}
              <text x="72" y="91" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="600">
                5:00 AM Muhurtham
              </text>
              <text x="160" y="13" textAnchor="middle" fill="#EBD399" fontSize="9">
                Surya Udayam
              </text>
              <text x="275" y="91" textAnchor="middle" fill="#D4AF5A" fontSize="9">
                Sunset
              </text>
            </svg>

            {astro ? (
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-[#D4AF5A]/45 bg-theme-card/85 p-2.5">
                  <p className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#D4AF5A]">
                    <Sparkles className="h-3 w-3" />
                    <span>{t.brahmaLabel || 'Brahma Muhurtham'}</span>
                  </p>
                  <p className="mt-1 font-serif text-base font-bold text-[#FFF3C4]">
                    {astro.brahmaStart} – {astro.brahmaEnd}
                  </p>
                  <p className="mt-0.5 text-[10px] text-emerald-300/95">
                    {t.brahmaAlignNote || '5:00 AM Vows fall inside this sacred window'}
                  </p>
                </div>

                <div className="rounded-xl border border-[#D4AF5A]/30 bg-theme-card/80 p-2.5">
                  <p className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#D4AF5A]">
                    <Sunrise className="h-3 w-3" />
                    <span>{t.sunriseLabel || 'Dawn & Sunrise'}</span>
                  </p>
                  <p className="mt-1 font-serif text-base font-bold text-[#F7E7B7]">
                    {astro.sunrise}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#EBD399]/80">
                    First Light: {astro.firstLight}
                  </p>
                </div>

                <div className="col-span-2 flex items-center justify-between rounded-xl border border-[#D4AF5A]/25 bg-theme-deep/80 px-3 py-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-[#EBD399]">
                    <Sunset className="h-3.5 w-3.5 text-[#D4AF5A]" />
                    <span>25 Feb Reception Twilight:</span>
                  </span>
                  <span className="font-semibold text-[#FFF3C4]">
                    {astro.recSunset} – {astro.recTwilightEnd}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-center text-xs text-[#EBD399]/80">
                {loading ? 'Calculating Madharapakkam solar timings…' : 'Astronomical API unreachable'}
              </p>
            )}
          </div>

          <p className="flex items-center justify-between text-[10px] text-[#EBD399]/75">
            <span className="inline-flex items-center gap-1">
              <Compass className="h-3 w-3 text-[#D4AF5A]" />
              <span>13.45°N, 80.00°E · Sunrise-Sunset Astronomical API</span>
            </span>
            {error && (
              <button
                type="button"
                onClick={() => loadData()}
                className="inline-flex items-center gap-1 text-[#F7E7B7] underline"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Retry</span>
              </button>
            )}
          </p>
        </motion.div>

        {/* 2. Live Wedding Weather Forecast Card (Open-Meteo API) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="relative overflow-hidden rounded-3xl border border-[#D4AF5A]/55 bg-theme-card/95 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.68)] ring-1 ring-inset ring-white/10 backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D4AF5A]">
                <Thermometer className="h-3.5 w-3.5" />
                <span>{t.weatherBadge || 'Open-Meteo Live Weather'}</span>
              </p>
              <h3 className="mt-1 font-serif text-xl font-semibold text-[#F7E7B7]">
                {WEDDING_CONFIG.venueCity} Forecast
              </h3>
            </div>

            {weather?.current && (
              <div className="flex items-center gap-2 rounded-2xl border border-[#D4AF5A]/45 bg-theme-deep/90 px-3 py-1.5">
                <CurrentIcon className="h-4 w-4 text-[#FDE68A]" />
                <div className="text-right">
                  <p className="text-xs font-bold leading-none text-[#FFF3C4]">
                    {weather.current.temp}°C Now
                  </p>
                  <p className="mt-0.5 text-[9px] text-[#EBD399]/80">{weather.current.label}</p>
                </div>
              </div>
            )}
          </div>

          {weather ? (
            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                {weather.days.map((day) => {
                  const DayIcon = WEATHER_ICONS[day.icon] || CloudSun;
                  return (
                    <div
                      key={day.id}
                      className="rounded-2xl border border-[#D4AF5A]/35 bg-theme-deep/90 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#D4AF5A]">
                          {day.ceremony}
                        </span>
                        <DayIcon className="h-4 w-4 text-[#FDE68A]" />
                      </div>
                      <p className="mt-0.5 text-[10px] text-[#EBD399]/80">{day.dateLabel}</p>

                      <div className="mt-2 flex items-baseline gap-1.5">
                        <span className="font-serif text-2xl font-bold text-[#FFF3C4]">
                          {day.ceremonyTemp != null ? `${day.ceremonyTemp}°C` : `${day.maxTemp}°C`}
                        </span>
                        <span className="text-[10px] text-[#EBD399]/75">
                          ({day.minTemp}°–{day.maxTemp}°C)
                        </span>
                      </div>

                      <p className="mt-1 text-[10.5px] font-medium text-[#F7E7B7]">{day.label}</p>
                      <div className="mt-1.5 flex items-center gap-2 text-[9.5px] text-[#EBD399]/75">
                        <span className="inline-flex items-center gap-1">
                          <Wind className="h-3 w-3 text-[#D4AF5A]" />
                          {day.wind} km/h
                        </span>
                        <span>· {day.rainLabel}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-[#D4AF5A]/25 bg-theme-deep/75 px-3 py-2 text-[10px] text-[#EBD399]/85">
                <span className="inline-flex items-center gap-1.5">
                  <Droplets className="h-3.5 w-3.5 text-[#D4AF5A]" />
                  <span>
                    {weather.mode === 'live-forecast'
                      ? 'Live 16-day Open-Meteo Forecast active for Feb 25–26'
                      : `Feb 25–26 Historical Almanac · Live forecast unlocks 16 days prior (${weather.daysAway}d left)`}
                  </span>
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-[#D4AF5A]/25 bg-theme-deep/80 p-4 text-center text-xs text-[#EBD399]/80">
              {loading ? 'Fetching Madharapakkam forecast from Open-Meteo…' : 'Forecast temporarily unavailable.'}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
