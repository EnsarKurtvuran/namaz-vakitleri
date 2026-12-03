/**
 * Namaz vakitleriyle ilgili ortak türler ve "sıradaki vakit" hesabı.
 */
import { addDays, DateKey } from './time';

export type PrayerId = 'imsak' | 'gunes' | 'ogle' | 'ikindi' | 'aksam' | 'yatsi';
export type NamazId = 'sabah' | 'ogle' | 'ikindi' | 'aksam' | 'yatsi';

export const PRAYER_IDS: PrayerId[] = ['imsak', 'gunes', 'ogle', 'ikindi', 'aksam', 'yatsi'];
export const NAMAZ_IDS: NamazId[] = ['sabah', 'ogle', 'ikindi', 'aksam', 'yatsi'];

export const PRAYER_NAMES: Record<PrayerId, string> = {
  imsak: 'İmsak',
  gunes: 'Güneş',
  ogle: 'Öğle',
  ikindi: 'İkindi',
  aksam: 'Akşam',
  yatsi: 'Yatsı'
};

export const NAMAZ_NAMES: Record<NamazId, string> = {
  sabah: 'Sabah',
  ogle: 'Öğle',
  ikindi: 'İkindi',
  aksam: 'Akşam',
  yatsi: 'Yatsı'
};

/** Hangi vakit girince hangi namaz kılınır. Güneş bir namaz vakti değildir. */
export const PRAYER_TO_NAMAZ: Record<PrayerId, NamazId | null> = {
  imsak: 'sabah',
  gunes: null,
  ogle: 'ogle',
  ikindi: 'ikindi',
  aksam: 'aksam',
  yatsi: 'yatsi'
};

/** Bir günün vakitleri: yerel gece yarısından itibaren dakika. */
export interface DayTimes {
  date: DateKey;
  times: Record<PrayerId, number>;
  /**
   * "diyanet": resmî Diyanet verisi (bizim sunucumuzdan) ·
   * "aladhan": Aladhan API'sinden Diyanet yöntemiyle hesaplanmış, telefonda saklanan aylık veri ·
   * "hesap": internetsiz yedek hesap (telefonun kendisi hesaplar).
   */
  source: VakitKaynagi;
}

export type VakitKaynagi = 'diyanet' | 'aladhan' | 'hesap';

export const KAYNAK_ADI: Record<VakitKaynagi, string> = {
  diyanet: 'Diyanet vakitleri',
  aladhan: 'Diyanet yöntemiyle hesaplanan vakitler',
  hesap: 'Hesaplanan vakitler (yaklaşık)'
};

export interface NextPrayer {
  id: PrayerId;
  date: DateKey;
  minutes: number;
  /** Şu andan bu vakte kalan dakika */
  remaining: number;
  /** Bir önceki vakitten bu yana geçen sürenin oranı (0–1), ilerleme çubuğu için */
  progress: number;
}

/**
 * Şu anki yerel gün ve dakikaya göre sıradaki vakti bulur.
 * `getDay` bugünü ve yarını verebilmelidir.
 */
export function findNextPrayer(
  nowDate: DateKey,
  nowMinutes: number,
  getDay: (date: DateKey) => DayTimes | undefined
): NextPrayer | null {
  const today = getDay(nowDate);
  if (!today) return null;
  const yesterday = getDay(addDays(nowDate, -1));
  let prevAt: number | null = null;
  if (yesterday) prevAt = yesterday.times.yatsi - 1440;

  for (const id of PRAYER_IDS) {
    const at = today.times[id];
    if (at > nowMinutes) {
      const from = prevAt ?? at - 360;
      return {
        id,
        date: nowDate,
        minutes: at,
        remaining: at - nowMinutes,
        progress: clamp01((nowMinutes - from) / (at - from))
      };
    }
    prevAt = at;
  }

  const tomorrowKey = addDays(nowDate, 1);
  const tomorrow = getDay(tomorrowKey);
  if (!tomorrow) return null;
  const at = tomorrow.times.imsak + 1440;
  const from = today.times.yatsi;
  return {
    id: 'imsak',
    date: tomorrowKey,
    minutes: tomorrow.times.imsak,
    remaining: at - nowMinutes,
    progress: clamp01((nowMinutes - from) / (at - from))
  };
}

/** Bir vakit girmiş mi (kıldım işareti ancak vakit girdikten sonra konabilir). */
export function hasEntered(day: DayTimes, id: PrayerId, nowDate: DateKey, nowMinutes: number): boolean {
  if (day.date < nowDate) return true;
  if (day.date > nowDate) return false;
  return day.times[id] <= nowMinutes;
}

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}
