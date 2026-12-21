import { CALC_METHODS, formatTimeFromHours, PRAYERS } from './constants';
import type { NizamConfig, PrayerName } from '../types';

export interface PrayerTimesResult {
  Fajr: number;
  Sunrise: number;
  Dhuhr: number;
  Asr: number;
  Maghrib: number;
  Isha: number;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

/**
 * Pure offline astronomical prayer time calculation matching the user's Nizam HTML.
 * Supports Karachi 18° (default), MWL, ISNA, Umm al-Qura, Egyptian, and Hanafi/Shafi Asr.
 */
export function computePrayerTimes(isoDay: string, cfg: NizamConfig): PrayerTimesResult {
  const method = CALC_METHODS[cfg.calcMethod || 'karachi'] ?? CALC_METHODS.karachi;
  const lat = Number.isFinite(Number(cfg.lat)) ? Number(cfg.lat) : 33.6844;
  const lon = Number.isFinite(Number(cfg.lon)) ? Number(cfg.lon) : 73.0479;
  const asrFactor = cfg.asrHanafi === false ? 1 : 2;

  const d = new Date(`${isoDay}T12:00:00`);
  const n = d.getTime() / 864e5 + 2440587.5 - 2451545;
  const g = (357.529 + 0.98560028 * n) * DEG_TO_RAD;
  const q = 280.459 + 0.98564736 * n;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * DEG_TO_RAD;
  const e = 23.439 * DEG_TO_RAD;
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const ra = (Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) * RAD_TO_DEG) / 15;
  const eq = (((q / 15 - ra) % 24) + 36) % 24 - 12;
  const noon = 12 - d.getTimezoneOffset() / 60 - lon / 15 - eq;
  const la = lat * DEG_TO_RAD;

  const hourAngle = (angleDeg: number) => {
    const cosH =
      (Math.sin(angleDeg * DEG_TO_RAD) - Math.sin(la) * Math.sin(dec)) /
      (Math.cos(la) * Math.cos(dec));
    const clamped = Math.max(-1, Math.min(1, cosH));
    return (Math.acos(clamped) * RAD_TO_DEG) / 15;
  };

  const asrAngle = Math.atan(1 / (asrFactor + Math.tan(Math.abs(la - dec)))) * RAD_TO_DEG;

  const maghrib = noon + hourAngle(-0.833);
  const isha = method.ishaFixedMinutes
    ? maghrib + method.ishaFixedMinutes / 60
    : noon + hourAngle(-method.isha);

  return {
    Fajr: noon - hourAngle(-method.fajr),
    Sunrise: noon - hourAngle(-0.833),
    Dhuhr: noon + 1 / 60,
    Asr: noon + hourAngle(asrAngle),
    Maghrib: maghrib,
    Isha: isha,
  };
}

export function getNextPrayerInfo(
  isoDay: string,
  cfg: NizamConfig,
  nowDate = new Date()
): {
  name: PrayerName;
  timeHours: number;
  timeText: string;
  countdownText: string;
  times: PrayerTimesResult;
} {
  const times = computePrayerTimes(isoDay, cfg);
  const nowHours =
    nowDate.getHours() + nowDate.getMinutes() / 60 + nowDate.getSeconds() / 3600;

  let nextName: PrayerName | undefined = PRAYERS.find((p) => times[p] > nowHours);
  let diffHours = 0;

  if (nextName) {
    diffHours = times[nextName] - nowHours;
  } else {
    nextName = 'Fajr';
    diffHours = times.Fajr + 24 - nowHours;
  }

  const totalMins = Math.max(0, Math.round(diffHours * 60));
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  const countdownText = hrs > 0 ? `in ${hrs}h ${mins}m` : `in ${mins}m`;

  return {
    name: nextName,
    timeHours: times[nextName],
    timeText: formatTimeFromHours(times[nextName]),
    countdownText,
    times,
  };
}

/**
 * Great-circle initial bearing from (lat, lon) to the Kaaba in Makkah.
 * Works 100% offline.
 */
export function computeQiblaBearing(lat: number, lon: number): number {
  const kaabaLat = 21.422487 * DEG_TO_RAD;
  const kaabaLon = 39.826206 * DEG_TO_RAD;
  const userLat = lat * DEG_TO_RAD;
  const userLon = lon * DEG_TO_RAD;

  const dLon = kaabaLon - userLon;
  const y = Math.sin(dLon) * Math.cos(kaabaLat);
  const x =
    Math.cos(userLat) * Math.sin(kaabaLat) -
    Math.sin(userLat) * Math.cos(kaabaLat) * Math.cos(dLon);
  const brng = Math.atan2(y, x) * RAD_TO_DEG;
  return (brng + 360) % 360;
}

export function bearingToCompass(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

/**
 * Offline Hijri calendar formatting via browser Intl API.
 */
export function formatHijriDate(isoDay: string): string {
  try {
    const d = new Date(`${isoDay}T12:00:00`);
    return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    try {
      const d = new Date(`${isoDay}T12:00:00`);
      return new Intl.DateTimeFormat('en-u-ca-islamic', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(d);
    } catch {
      return '';
    }
  }
}

export function formatDisplayDate(isoDay: string): string {
  const d = new Date(`${isoDay}T12:00:00`);
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}
