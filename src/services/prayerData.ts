/**
 * Vakit verisi (internetsiz önce).
 *
 * Telefon vakitleri şu sırayla arar:
 *   1. Diyanet verisi: bizim küçük sunucumuzdan ilçe ilçe bir yıllık iner (bkz. server/).
 *      Telefonlar Diyanet'e doğrudan bağlanmaz: servisin kullanıcı başına istek sınırı
 *      çok düşük ve şifremiz uygulamanın içinde durmamalı. Sunucu adresi app.json → extra.vakitSunucu.
 *   2. Aylık Aladhan verisi: api.aladhan.com'dan Diyanet yöntemiyle (13) bu ay ve gelecek ay iner,
 *      telefona (AsyncStorage) yazılır. İnternet yokken de bu kayıttan okunur.
 *   3. Telefonun kendi hesabı: hiç veri yoksa (ilk açılış, internet yok) aynı kurallarla hesaplanır.
 *
 * Ekranlar `getDay` ile eşzamanlı okur; önce `warmUp` çağrılmalı.
 */
import Constants from 'expo-constants';
import { aladhanAyiCoz, aladhanAyUrl } from '../core/aladhan';
import { DayTimes, PRAYER_IDS } from '../core/prayer';
import { calculateDay, Coordinates } from '../core/prayerCalc';
import { addDays, DateKey } from '../core/time';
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

type Times = DayTimes['times'];
type DiyanetCache = Record<string, Record<DateKey, Times>>; // diyanetId -> gün -> vakitler
/** yer anahtarı -> "YYYY-MM" -> gün -> vakitler */
type AylikCache = Record<string, Record<string, { indi: number; gunler: Record<DateKey, Times> }>>;

let diyanet: DiyanetCache | null = null;
let aylik: AylikCache | null = null;

/** Aynı ilçe için ~100 m'ye yuvarlanmış koordinat anahtarı */
export function yerAnahtari(place: Place): string {
  return `${place.coords.lat.toFixed(3)},${place.coords.lon.toFixed(3)}`;
}

const ayAnahtari = (date: DateKey) => date.slice(0, 7);

/** Senkron okuma için önce bu çağrılmalı. */
export async function warmUp(): Promise<void> {
  if (!diyanet) diyanet = await loadJson<DiyanetCache>(KEYS.diyanetCache, {});
  if (!aylik) aylik = await loadJson<AylikCache>(KEYS.aylikVakit, {});
}

const tamGun = (t: Times | undefined): t is Times => !!t && PRAYER_IDS.every((id) => typeof t[id] === 'number');

export function getDay(place: Place, date: DateKey): DayTimes {
  const d = place.diyanetId != null ? diyanet?.[String(place.diyanetId)]?.[date] : undefined;
  if (tamGun(d)) return { date, times: d, source: 'diyanet' };
  const a = aylik?.[yerAnahtari(place)]?.[ayAnahtari(date)]?.gunler[date];
  if (tamGun(a)) return { date, times: a, source: 'aladhan' };
  return calculateDay(date, place.coords);
}

export function getDays(place: Place, from: DateKey, count: number): DayTimes[] {
  const out: DayTimes[] = [];
  for (let i = 0; i < count; i++) out.push(getDay(place, addDays(from, i)));
  return out;
}

// ---------------------------------------------------------------------------
// 1. Diyanet (bizim sunucumuz)

const extra = (Constants.expoConfig?.extra ?? {}) as { vakitSunucu?: string };
export const API_BASE = (extra.vakitSunucu ?? '').replace(/\/$/, '');

/** Sunucudan gelen bir yıllık veriyi telefona yazar. */
export async function storeDiyanetYear(diyanetId: number, days: DayTimes[]): Promise<void> {
  await warmUp();
  const c = diyanet!;
  const bucket = { ...(c[String(diyanetId)] ?? {}) };
  for (const d of days) bucket[d.date] = d.times;
  c[String(diyanetId)] = bucket;
  await saveJson(KEYS.diyanetCache, c);
}

/** Sunucudan bir yıllık vakitleri ister. Sunucu adresi yoksa ya da ilçe numarası bilinmiyorsa false. */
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

// ---------------------------------------------------------------------------
// 2. Aylık Aladhan verisi

async function zamanAsimiylaGetir(url: string, ms = 15000): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

/** Bir ayın vakitlerini Aladhan'dan indirip telefona yazar. */
export async function aladhanAyiIndir(place: Place, year: number, month: number): Promise<boolean> {
  try {
    const res = await zamanAsimiylaGetir(aladhanAyUrl(place.coords.lat, place.coords.lon, year, month, place.coords.offsetMin));
    if (!res.ok) return false;
    const gunler = aladhanAyiCoz(await res.json());
    if (gunler.length < 28) return false;
    await warmUp();
    const yer = (aylik![yerAnahtari(place)] ??= {});
    yer[`${year}-${String(month).padStart(2, '0')}`] = {
      indi: Date.now(),
      gunler: Object.fromEntries(gunler.map((g) => [g.date, g.times]))
    };
    budama(aylik!);
    await saveJson(KEYS.aylikVakit, aylik);
    return true;
  } catch {
    return false;
  }
}

/** Telefonda en fazla 3 yerin, her yer için en fazla 4 ayın verisi kalır. */
function budama(c: AylikCache) {
  const yerler = Object.keys(c);
  const enSon = (y: string) => Math.max(0, ...Object.values(c[y]).map((a) => a.indi));
  yerler.sort((a, b) => enSon(b) - enSon(a));
  for (const y of yerler.slice(3)) delete c[y];
  for (const y of Object.keys(c)) {
    const aylar = Object.keys(c[y]).sort().reverse();
    for (const ay of aylar.slice(4)) delete c[y][ay];
  }
}

function ayVarMi(place: Place, ay: string, kaynak: 'diyanet' | 'aladhan'): boolean {
  if (kaynak === 'diyanet') {
    const b = place.diyanetId != null ? diyanet?.[String(place.diyanetId)] : undefined;
    return !!b && Object.keys(b).some((d) => d.startsWith(ay));
  }
  return !!aylik?.[yerAnahtari(place)]?.[ay];
}

/**
 * Bu ayın ve gelecek ayın vakitlerini hazırlar (uygulama açılışında, yer değişince ve
 * arka planda günde bir çağrılır). Yeni veri indiyse true döner.
 */
export async function aylikVakitleriHazirla(place: Place, today: DateKey): Promise<boolean> {
  await warmUp();
  let yeni = false;
  const [y, m] = today.split('-').map(Number);
  const aylar: [number, number][] = [
    [y, m],
    m === 12 ? [y + 1, 1] : [y, m + 1]
  ];
  for (const [yy, mm] of aylar) {
    const ay = `${yy}-${String(mm).padStart(2, '0')}`;
    if (ayVarMi(place, ay, 'diyanet') || ayVarMi(place, ay, 'aladhan')) continue;
    if (API_BASE && place.diyanetId != null && (await fetchYear(place, yy))) {
      yeni = true;
      continue;
    }
    if (await aladhanAyiIndir(place, yy, mm)) yeni = true;
  }
  return yeni;
}
