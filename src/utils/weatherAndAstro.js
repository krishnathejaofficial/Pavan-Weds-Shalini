import { WEDDING_CONFIG } from '../data/weddingConfig';

const { lat, lon } = WEDDING_CONFIG.venueCoords;

export function decodeWmoCode(code) {
  if (code === 0) return { label: 'Clear Sky', icon: 'Sun' };
  if (code === 1 || code === 2) return { label: 'Mostly Clear', icon: 'CloudSun' };
  if (code === 3) return { label: 'Partly Cloudy', icon: 'Cloud' };
  if (code === 45 || code === 48) return { label: 'Morning Mist', icon: 'CloudFog' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: 'Light Showers', icon: 'CloudRain' };
  }
  if (code >= 95) return { label: 'Thunderstorm', icon: 'CloudLightning' };
  return { label: 'Pleasant Skies', icon: 'CloudSun' };
}

export function formatTimeOnlyIST(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '--:--';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d);
}

export function getLiveISTClock() {
  const now = new Date();
  return {
    time: new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(now),
    date: new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(now),
  };
}

function getDaysUntilWedding() {
  const weddingMs = new Date(WEDDING_CONFIG.reception).getTime();
  return Math.ceil((weddingMs - Date.now()) / 86400000);
}

export async function fetchWeddingWeather(signal) {
  const daysAway = getDaysUntilWedding();
  const isLiveWindow = daysAway <= 15 && daysAway >= -2;

  const currentUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m` +
    `&timezone=Asia%2FKolkata`;

  const dailyUrl = isLiveWindow
    ? `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&start_date=2027-02-25&end_date=2027-02-26` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max` +
      `&hourly=temperature_2m&timezone=Asia%2FKolkata`
    : `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}` +
      `&start_date=2026-02-25&end_date=2026-02-26` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max` +
      `&hourly=temperature_2m&timezone=Asia%2FKolkata`;

  const [currRes, dailyRes] = await Promise.all([
    fetch(currentUrl, { signal }),
    fetch(dailyUrl, { signal }),
  ]);

  if (!currRes.ok || !dailyRes.ok) {
    throw new Error('Weather API unavailable');
  }

  const currJson = await currRes.json();
  const dailyJson = await dailyRes.json();

  const current = {
    temp: Math.round(currJson.current?.temperature_2m ?? 28),
    humidity: Math.round(currJson.current?.relative_humidity_2m ?? 65),
    wind: Math.round(currJson.current?.wind_speed_10m ?? 10),
    ...decodeWmoCode(currJson.current?.weather_code ?? 1),
  };

  // Pick ceremony-hour temperatures (index 18 = 6:00 PM on Day 1, index 27 = 3:00 AM on Day 2)
  const hourlyTemps = dailyJson.hourly?.temperature_2m || [];
  const recEveningTemp = hourlyTemps[18] != null ? Math.round(hourlyTemps[18]) : null;
  const muhMorningTemp = hourlyTemps[27] != null ? Math.round(hourlyTemps[27]) : null;

  const d = dailyJson.daily || {};
  const days = [0, 1].map((idx) => {
    const code = d.weather_code?.[idx] ?? 1;
    const minT = d.temperature_2m_min?.[idx];
    const maxT = d.temperature_2m_max?.[idx];
    const wind = d.wind_speed_10m_max?.[idx];
    const precipProb = d.precipitation_probability_max?.[idx];
    const precipSum = d.precipitation_sum?.[idx];

    return {
      id: idx === 0 ? 'rec' : 'muh',
      dateLabel: idx === 0 ? '25 Feb 2027 · Evening' : '26 Feb 2027 · 3:00 AM',
      ceremony: idx === 0 ? 'Grand Reception' : 'Shubha Muhurtham',
      minTemp: minT != null ? Math.round(minT) : '--',
      maxTemp: maxT != null ? Math.round(maxT) : '--',
      ceremonyTemp: idx === 0 ? recEveningTemp : muhMorningTemp,
      wind: wind != null ? Math.round(wind) : '--',
      rainLabel:
        precipProb != null
          ? `${precipProb}% rain`
          : precipSum != null
            ? `${Number(precipSum).toFixed(1)} mm`
            : 'Dry',
      ...decodeWmoCode(code),
    };
  });

  return {
    mode: isLiveWindow ? 'live-forecast' : 'seasonal-almanac',
    daysAway: Math.max(0, daysAway),
    current,
    days,
  };
}

export async function fetchAstronomicalTimings(signal) {
  const [recRes, muhRes] = await Promise.all([
    fetch(
      `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lon}&date=2027-02-25&formatted=0`,
      { signal }
    ),
    fetch(
      `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lon}&date=2027-02-26&formatted=0`,
      { signal }
    ),
  ]);

  if (!recRes.ok || !muhRes.ok) {
    throw new Error('Astronomical API unavailable');
  }

  const recJson = await recRes.json();
  const muhJson = await muhRes.json();

  if (recJson.status !== 'OK' || muhJson.status !== 'OK') {
    throw new Error('Astronomical response invalid');
  }

  const sunriseDate = new Date(muhJson.results.sunrise);
  const sunsetDate = new Date(muhJson.results.sunset);
  const dawnDate = new Date(muhJson.results.civil_twilight_begin);
  const recSunsetDate = new Date(recJson.results.sunset);
  const recTwilightEnd = new Date(recJson.results.civil_twilight_end);

  // Vedic Brahma Muhurtham: 96 minutes (2 muhurtas) to 48 minutes (1 muhurta) before sunrise
  const brahmaStart = new Date(sunriseDate.getTime() - 96 * 60 * 1000);
  const brahmaEnd = new Date(sunriseDate.getTime() - 48 * 60 * 1000);

  return {
    brahmaStart: formatTimeOnlyIST(brahmaStart),
    brahmaEnd: formatTimeOnlyIST(brahmaEnd),
    firstLight: formatTimeOnlyIST(dawnDate),
    sunrise: formatTimeOnlyIST(sunriseDate),
    sunset: formatTimeOnlyIST(sunsetDate),
    recSunset: formatTimeOnlyIST(recSunsetDate),
    recTwilightEnd: formatTimeOnlyIST(recTwilightEnd),
    dayLengthHours: muhJson.results.day_length,
  };
}
