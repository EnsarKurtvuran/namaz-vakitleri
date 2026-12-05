/**
 * Diyanet vakitlerini ücretsiz veren iki açık servis. İkisi de Diyanet'in il ve ilçe
 * numaralarını kullanır (İstanbul = 539, İstanbul merkez ilçe = 9541), bu yüzden biri
 * çalışmazsa aynı numarayla ötekine geçilir.
 *
 *   1. ezanvakti.imsakiyem.com (asıl): istenen tarih aralığını verir. Açık kaynak (GPL-3.0),
 *      IP başına 5 dakikada en fazla 100 istek; aşılırsa 429 döner.
 *   2. namazvakti.mtopal.dev (yedek): bugünden yıl sonuna kadar verir.
 *
 * Bu dosya yalnızca adresleri kurar ve cevapları çözer; ağa çıkmaz (testlerde denenir).
 * İndirme ve telefona kaydetme: src/services/prayerTimesService.ts
 */
import { DayTimes, PRAYER_IDS, PrayerId } from './prayer';
import { DateKey } from './time';
import { aramaAnahtari } from './turkce';

export const IMSAKIYEM = 'https://ezanvakti.imsakiyem.com';
export const MTOPAL = 'https://namazvakti.mtopal.dev';
/** İki serviste de Türkiye'nin ülke numarası */
export const TURKIYE_ULKE_NO = 2;

export type VakitServisi = 'imsakiyem' | 'mtopal';
export const VAKIT_SERVISLERI: VakitServisi[] = ['imsakiyem', 'mtopal'];

/** Bir il ya da ilçe: Diyanet numarası ve servisin verdiği ad (çoğunlukla BÜYÜK HARF) */
export interface KonumOgesi {
  id: number;
  ad: string;
}

export function vakitAdresi(servis: VakitServisi, ilceNo: number, bas: DateKey, son: DateKey): string {
  return servis === 'imsakiyem'
    ? `${IMSAKIYEM}/api/prayer-times/${ilceNo}/range?startDate=${bas}&endDate=${son}`
    : `${MTOPAL}/vakitler/${ilceNo}`;
}

export function ilListesiAdresi(servis: VakitServisi): string {
  return servis === 'imsakiyem' ? `${IMSAKIYEM}/api/locations/states?countryId=${TURKIYE_ULKE_NO}` : `${MTOPAL}/sehirler/${TURKIYE_ULKE_NO}`;
}

export function ilceListesiAdresi(servis: VakitServisi, ilNo: number): string {
  return servis === 'imsakiyem' ? `${IMSAKIYEM}/api/locations/districts?stateId=${ilNo}` : `${MTOPAL}/ilceler/${ilNo}`;
}

// ---------------------------------------------------------------------------
// Vakitler

/** "06:35" → 395 */
function dakika(v: unknown): number | null {
  if (typeof v !== 'string') return null;
  const m = /^(\d{1,2}):(\d{2})/.exec(v.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const mm = Number(m[2]);
  return h > 23 || mm > 59 ? null : h * 60 + mm;
}

const TARIH = /^\d{4}-\d{2}-\d{2}$/;

/** "2026-12-05T00:00:00.000Z" ya da "2026-12-05T00:00:00.0000000+03:00" → "2026-12-05" */
function isoGun(v: unknown): DateKey | null {
  if (typeof v !== 'string') return null;
  const d = v.slice(0, 10);
  return TARIH.test(d) ? d : null;
}

/** "05.12.2026" → "2026-12-05" */
function noktaliGun(v: unknown): DateKey | null {
  if (typeof v !== 'string') return null;
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(v.trim());
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
}

function gunKur(date: DateKey | null, ham: Record<PrayerId, unknown>): DayTimes | null {
  if (!date) return null;
  const times = {} as Record<PrayerId, number>;
  for (const id of PRAYER_IDS) {
    const d = dakika(ham[id]);
    if (d == null) return null;
    times[id] = d;
  }
  // imsak < güneş < öğle < ikindi < akşam < yatsı değilse o gün bozuktur
  if (!PRAYER_IDS.every((id, i) => i === 0 || times[PRAYER_IDS[i - 1]] < times[id])) return null;
  return { date, times, source: 'diyanet' };
}

/** Aynı gün iki kez geldiyse birini alır, tarihe göre sıralar. */
function sirala(gunler: DayTimes[]): DayTimes[] {
  const m = new Map<DateKey, DayTimes>();
  for (const g of gunler) m.set(g.date, g);
  return [...m.values()].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/**
 * imsakiyem cevabı: { success, data: [{ date, district_id: { _id }, times: { imsak, gunes, ogle, ikindi, aksam, yatsi } }] }.
 * Belgede ilçe alanının adı "districtId", gerçek cevapta "district_id"; ikisi de okunur.
 * İlçe numarası verildiyse başka bir ilçenin günleri alınmaz.
 */
export function imsakiyemVakitleriniCoz(json: unknown, ilceNo?: number): DayTimes[] {
  const govde = json as { success?: boolean; data?: unknown };
  if (!govde || govde.success === false || !Array.isArray(govde.data)) return [];
  const out: DayTimes[] = [];
  for (const oge of govde.data as Record<string, unknown>[]) {
    if (!oge || typeof oge !== 'object') continue;
    const ilce = (oge.district_id ?? oge.districtId) as { _id?: unknown } | string | undefined;
    const ilceId = typeof ilce === 'object' && ilce ? ilce._id : ilce;
    if (ilceNo != null && ilceId != null && String(ilceId) !== String(ilceNo)) continue;
    const t = (oge.times ?? {}) as Record<PrayerId, unknown>;
    const g = gunKur(isoGun(oge.date), t);
    if (g) out.push(g);
  }
  return sirala(out);
}

const MTOPAL_ALAN: Record<PrayerId, string> = {
  imsak: 'Imsak',
  gunes: 'Gunes',
  ogle: 'Ogle',
  ikindi: 'Ikindi',
  aksam: 'Aksam',
  yatsi: 'Yatsi'
};

/** mtopal cevabı: [{ Imsak, Gunes, Ogle, Ikindi, Aksam, Yatsi, MiladiTarihKisa: "05.12.2026", MiladiTarihUzunIso8601 }] */
export function mtopalVakitleriniCoz(json: unknown): DayTimes[] {
  if (!Array.isArray(json)) return [];
  const out: DayTimes[] = [];
  for (const oge of json as Record<string, unknown>[]) {
    if (!oge || typeof oge !== 'object') continue;
    const ham = {} as Record<PrayerId, unknown>;
    for (const id of PRAYER_IDS) ham[id] = oge[MTOPAL_ALAN[id]];
    const g = gunKur(isoGun(oge.MiladiTarihUzunIso8601) ?? noktaliGun(oge.MiladiTarihKisa), ham);
    if (g) out.push(g);
  }
  return sirala(out);
}

export function vakitleriCoz(servis: VakitServisi, json: unknown, ilceNo?: number): DayTimes[] {
  return servis === 'imsakiyem' ? imsakiyemVakitleriniCoz(json, ilceNo) : mtopalVakitleriniCoz(json);
}

// ---------------------------------------------------------------------------
// İl ve ilçe listeleri

function sayiNo(v: unknown): number | null {
  const n = typeof v === 'number' ? v : typeof v === 'string' && /^\d+$/.test(v.trim()) ? Number(v) : NaN;
  return Number.isInteger(n) && n > 0 ? n : null;
}

/**
 * imsakiyem: { data: [{ _id: "539", name: "İSTANBUL" }] }
 * mtopal il: [{ SehirID: "539", SehirAdi: "İSTANBUL" }] · mtopal ilçe: [{ IlceID: "9541", IlceAdi: "İSTANBUL" }]
 */
export function konumListesiniCoz(servis: VakitServisi, tur: 'il' | 'ilce', json: unknown): KonumOgesi[] {
  const dizi = servis === 'imsakiyem' ? (json as { data?: unknown })?.data : json;
  if (!Array.isArray(dizi)) return [];
  const [idAlani, adAlani] = servis === 'imsakiyem' ? ['_id', 'name'] : tur === 'il' ? ['SehirID', 'SehirAdi'] : ['IlceID', 'IlceAdi'];
  const out: KonumOgesi[] = [];
  const gorulen = new Set<number>();
  for (const oge of dizi as Record<string, unknown>[]) {
    const id = sayiNo(oge?.[idAlani]);
    const ad = typeof oge?.[adAlani] === 'string' ? (oge[adAlani] as string).trim() : '';
    if (id == null || !ad || gorulen.has(id)) continue;
    gorulen.add(id);
    out.push({ id, ad });
  }
  return out.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
}

/** Uygulamadaki il adını ("Afyonkarahisar") servisin listesinde bulur. */
export function ilBul(ilAdi: string, liste: KonumOgesi[]): KonumOgesi | null {
  const k = aramaAnahtari(ilAdi).replace(/\s+/g, '');
  return liste.find((x) => aramaAnahtari(x.ad).replace(/\s+/g, '') === k) ?? null;
}

/** İlin merkez ilçesi: Diyanet listesinde adı ilin adıyla aynı olan (ya da "MERKEZ") ilçe. */
export function merkezIlce(ilAdi: string, ilceler: KonumOgesi[]): KonumOgesi | null {
  const k = aramaAnahtari(ilAdi).replace(/\s+/g, '');
  return (
    ilceler.find((x) => aramaAnahtari(x.ad).replace(/\s+/g, '') === k) ??
    ilceler.find((x) => aramaAnahtari(x.ad) === 'merkez') ??
    null
  );
}

/**
 * Telefonun bulduğu adresteki ilçeyi ("Kadıköy") Diyanet listesinde arar. Diyanet büyükşehirlerin
 * merkez ilçelerini ayrı vermez (İstanbul'da Üsküdar, Kadıköy "İSTANBUL" altındadır); bulunamazsa merkez ilçe döner.
 */
export function ilceBul(ilAdi: string, ilceAdi: string | null, ilceler: KonumOgesi[]): KonumOgesi | null {
  if (ilceAdi) {
    const k = aramaAnahtari(ilceAdi).replace(/\s+/g, '');
    const tam = ilceler.find((x) => aramaAnahtari(x.ad).replace(/\s+/g, '') === k);
    if (tam) return tam;
  }
  return merkezIlce(ilAdi, ilceler);
}
