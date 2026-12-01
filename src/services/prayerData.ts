/**
 * Vakit verisi: önce telefondaki Diyanet verisi, yoksa yedek hesap.
 *
 * Diyanet verisi bizim küçük sunucumuzdan ilçe ilçe bir yıllık olarak iner
 * (bkz. server/). Telefonlar Diyanet'e doğrudan bağlanmaz: servisin kullanıcı
 * başına istek sınırı çok düşük ve şifremiz uygulamanın içinde durmamalı.
 */
import { DayTimes, PRAYER_IDS } from '../core/prayer';
import { calculateDay, Coordinates } from '../core/prayerCalc';
import { DateKey } from '../core/time';
import { KEYS, loadJson, saveJson } from './storage';

export interface Place {
  /** Diyanet'in ilçe numarası; henüz bilinmiyorsa null */
  diyanetId: number | null;
  name: string; // "İstanbul, Üsküdar"
  coords: Coordinates;
}

export const DEFAULT_PLACE: Place = {
  diyanetId: null,
  name: 'İstanbul, Üsküdar',
  coords: { lat: 41.0256, lon: 29.0153, offsetMin: 180 }
};

type Cache = Record<string, Record<DateKey, DayTimes['times']>>; // diyanetId -> gün -> vakitler

let memory: Cache | null = null;

async function cache(): Promise<Cache> {
  if (!memory) memory = await loadJson<Cache>(KEYS.diyanetCache, {});
  return memory;
}

/** Sunucudan gelen bir yıllık veriyi telefona yazar. */
export async function storeDiyanetYear(diyanetId: number, days: DayTimes[]): Promise<void> {
  const c = await cache();
  const bucket = { ...(c[String(diyanetId)] ?? {}) };
  for (const d of days) bucket[d.date] = d.times;
  c[String(diyanetId)] = bucket;
  await saveJson(KEYS.diyanetCache, c);
}

/** Senkron okuma için önce `warmUp` çağrılmalı. */
export async function warmUp(): Promise<void> {
  await cache();
}

export function getDay(place: Place, date: DateKey): DayTimes {
  const bucket = place.diyanetId != null ? memory?.[String(place.diyanetId)] : undefined;
  const times = bucket?.[date];
  if (times && PRAYER_IDS.every((id) => typeof times[id] === 'number')) {
    return { date, times, source: 'diyanet' };
  }
  return calculateDay(date, place.coords);
}

export function getDays(place: Place, from: DateKey, count: number, addDays: (d: DateKey, n: number) => DateKey): DayTimes[] {
  const out: DayTimes[] = [];
  for (let i = 0; i < count; i++) out.push(getDay(place, addDays(from, i)));
  return out;
}

/**
 * Sunucudan bir yıllık vakitleri ister. Sunucu adresi henüz yok; kapalı testten
 * önce Vercel'e kurulacak. O zamana kadar uygulama yedek hesapla çalışır.
 */
export const API_BASE = '';

export async function fetchYear(place: Place, year: number): Promise<boolean> {
  if (!API_BASE || place.diyanetId == null) return false;
  try {
    const res = await fetch(`${API_BASE}/api/vakitler?ilce=${place.diyanetId}&yil=${year}`);
    if (!res.ok) return false;
    const body = (await res.json()) as { days: DayTimes[] };
    if (!Array.isArray(body.days) || body.days.length === 0) return false;
    await storeDiyanetYear(place.diyanetId, body.days.map((d) => ({ ...d, source: 'diyanet' as const })));
    return true;
  } catch {
    return false;
  }
}
