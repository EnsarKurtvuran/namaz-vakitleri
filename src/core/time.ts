/**
 * Tarih ve saat yardımcıları.
 *
 * Uygulama içinde bir gün "YYYY-AA-GG" biçiminde bir anahtar (DateKey) ile,
 * gün içindeki bir an ise yerel gece yarısından bu yana geçen dakika ile tutulur.
 * Türkiye 2016'dan beri yıl boyu UTC+3'tür; başka ülkeler için konum kendi
 * farkını (offsetMin) taşır.
 */

export type DateKey = string; // "2027-02-08"

export const TURKIYE_OFFSET_MIN = 180;

const pad = (n: number): string => (n < 10 ? '0' + n : String(n));

export function dateKey(year: number, month: number, day: number): DateKey {
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function parseDateKey(key: DateKey): { year: number; month: number; day: number } {
  const [y, m, d] = key.split('-').map(Number);
  if (!y || !m || !d) throw new Error('Geçersiz tarih: ' + key);
  return { year: y, month: m, day: d };
}

/** Takvim gününü UTC gece yarısı milisaniyesine çevirir (yalnızca gün hesabı için). */
function dayToUtcMs(key: DateKey): number {
  const { year, month, day } = parseDateKey(key);
  return Date.UTC(year, month - 1, day);
}

export function addDays(key: DateKey, n: number): DateKey {
  const d = new Date(dayToUtcMs(key) + n * 86400000);
  return dateKey(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

export function diffDays(a: DateKey, b: DateKey): number {
  return Math.round((dayToUtcMs(a) - dayToUtcMs(b)) / 86400000);
}

/** 0 = Pazar, 5 = Cuma */
export function dayOfWeek(key: DateKey): number {
  return new Date(dayToUtcMs(key)).getUTCDay();
}

export function minutesToHHMM(min: number): string {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return pad(Math.floor(m / 60)) + ':' + pad(m % 60);
}

export function hhmmToMinutes(hhmm: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) throw new Error('Geçersiz saat: ' + hhmm);
  return Number(match[1]) * 60 + Number(match[2]);
}

/** Mutlak bir anı, verilen saat farkındaki yerel gün ve dakikaya çevirir. */
export function toLocal(utcMs: number, offsetMin: number): { date: DateKey; minutes: number } {
  const local = new Date(utcMs + offsetMin * 60000);
  return {
    date: dateKey(local.getUTCFullYear(), local.getUTCMonth() + 1, local.getUTCDate()),
    minutes: local.getUTCHours() * 60 + local.getUTCMinutes() + local.getUTCSeconds() / 60
  };
}

/** Yerel gün + dakikayı mutlak ana (UTC milisaniye) çevirir. */
export function toUtcMs(date: DateKey, minutes: number, offsetMin: number): number {
  return dayToUtcMs(date) + Math.round(minutes * 60000) - offsetMin * 60000;
}

export const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

/** "27 Kasım 2026 Cuma" */
export function formatLongDate(key: DateKey): string {
  const { year, month, day } = parseDateKey(key);
  return `${day} ${AYLAR[month - 1]} ${year} ${GUNLER[dayOfWeek(key)]}`;
}

/** "1 sa 12 dk", "12 dk", "1 dk'dan az" */
export function formatRemaining(minutes: number): string {
  const total = Math.max(0, Math.floor(minutes));
  if (total < 1) return "1 dk'dan az";
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} dk`;
  if (m === 0) return `${h} sa`;
  return `${h} sa ${m} dk`;
}
