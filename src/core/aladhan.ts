/**
 * Aladhan API (api.aladhan.com) ile aylık vakitler.
 *
 * Aladhan'ın 13 numaralı yöntemi "Diyanet İşleri Başkanlığı" yöntemidir (imsak 18°, yatsı 17°).
 * Bu resmî Diyanet tablosu değil, aynı kurallarla yapılan bir hesaptır. Temkin dakikalarını
 * uygulamanın kendi hesabıyla aynı yapıyoruz (prayerCalc.ts → DIYANET_PARAMS):
 * güneş -7, öğle +5, ikindi +4, akşam +8, yatsı +1. Böylece Diyanet tablosuyla en fazla 1–2 dakika fark kalır.
 *
 * Aladhan'ın "tune" parametresi yöntemin kendi dakika farklarının yerine geçer; bu yüzden
 * bütün değerler burada açıkça yazılır (sıra: Imsak, Fajr, Sunrise, Dhuhr, Asr, Maghrib, Sunset, Isha, Midnight).
 */
import { DayTimes, PRAYER_IDS, PrayerId } from './prayer';
import { DateKey } from './time';

export const ALADHAN_YONTEM = 13;
export const ALADHAN_TUNE = '0,0,-7,5,4,8,8,1,0';

/** Aladhan'daki ad → bizim vakit adımız. Diyanet'in "imsak" vakti Aladhan'da "Fajr"dır. */
const ALAN: Record<PrayerId, string> = {
  imsak: 'Fajr',
  gunes: 'Sunrise',
  ogle: 'Dhuhr',
  ikindi: 'Asr',
  aksam: 'Maghrib',
  yatsi: 'Isha'
};

export function aladhanAyUrl(lat: number, lon: number, year: number, month: number, offsetMin: number): string {
  const tz = offsetMin === 180 ? '&timezonestring=Europe%2FIstanbul' : '';
  return (
    `https://api.aladhan.com/v1/calendar/${year}/${month}` +
    `?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&method=${ALADHAN_YONTEM}&tune=${ALADHAN_TUNE}${tz}`
  );
}

/** "06:16 (+03)" → 376 */
function dakika(v: unknown): number | null {
  if (typeof v !== 'string') return null;
  const m = /^(\d{1,2}):(\d{2})/.exec(v.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const mm = Number(m[2]);
  if (h > 23 || mm > 59) return null;
  return h * 60 + mm;
}

/** "15-11-2026" → "2026-11-15" */
function tarih(v: unknown): DateKey | null {
  if (typeof v !== 'string') return null;
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(v);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
}

/**
 * Aladhan'ın aylık cevabını günlere çevirir. Bozuk ya da eksik günleri atlar;
 * vakitler sırasız gelirse (imsak < güneş < öğle < ikindi < akşam < yatsı değilse) o günü almaz.
 */
export function aladhanAyiCoz(json: unknown): DayTimes[] {
  const data = (json as { code?: number; data?: unknown })?.data;
  if (!Array.isArray(data)) return [];
  const out: DayTimes[] = [];
  for (const gun of data) {
    const date = tarih((gun as { date?: { gregorian?: { date?: unknown } } })?.date?.gregorian?.date);
    const timings = (gun as { timings?: Record<string, unknown> })?.timings;
    if (!date || !timings) continue;
    const times = {} as Record<PrayerId, number>;
    let ok = true;
    for (const id of PRAYER_IDS) {
      const d = dakika(timings[ALAN[id]]);
      if (d == null) ok = false;
      else times[id] = d;
    }
    if (!ok) continue;
    const sirali = PRAYER_IDS.every((id, i) => i === 0 || times[PRAYER_IDS[i - 1]] < times[id]);
    if (!sirali) continue;
    out.push({ date, times, source: 'aladhan' });
  }
  return out;
}
