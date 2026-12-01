/**
 * Kur'an yardımcıları: ayetin genel sırası (0–6235) ile sure/ayet, cüz ve sayfa
 * arasında dönüşüm; sure ve ayet arama. Metnin kendisi src/data/kuran/metin.json'da.
 */
import { CUZ_BASLARI, SAYFA_BASLARI, Sure, SURELER } from '../data/kuran/meta';

export const TOPLAM_AYET = 6236;

export interface AyetYeri {
  /** Genel sıra (0–6235) */
  g: number;
  sure: number;
  ayet: number;
}

/** Sıralı dizide değeri aşmayan son elemanın yeri. */
function sonUygun(dizi: number[], deger: number): number {
  let lo = 0;
  let hi = dizi.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (dizi[mid] <= deger) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

const SURE_BASLARI = SURELER.map((s) => s.bas);

export function ayetYeri(g: number): AyetYeri {
  const gg = Math.max(0, Math.min(TOPLAM_AYET - 1, Math.floor(g)));
  const i = sonUygun(SURE_BASLARI, gg);
  return { g: gg, sure: i + 1, ayet: gg - SURE_BASLARI[i] + 1 };
}

/** (2, 255) → genel sıra; geçersizse null. */
export function genelSira(sure: number, ayet: number): number | null {
  const s = SURELER[sure - 1];
  if (!s || ayet < 1 || ayet > s.ayet) return null;
  return s.bas + ayet - 1;
}

export function sure(n: number): Sure {
  return SURELER[Math.max(1, Math.min(114, n)) - 1];
}

/** Cüz numarası (1–30) */
export function cuzNo(g: number): number {
  return sonUygun(CUZ_BASLARI, g) + 1;
}

/** Mushaf sayfası (1–604) */
export function sayfaNo(g: number): number {
  return sonUygun(SAYFA_BASLARI, g) + 1;
}

export interface Aralik {
  bas: number;
  son: number; // dahil
}

export function sureAraligi(n: number): Aralik {
  const s = sure(n);
  return { bas: s.bas, son: s.bas + s.ayet - 1 };
}

export function cuzAraligi(n: number): Aralik {
  const i = Math.max(1, Math.min(30, n)) - 1;
  return { bas: CUZ_BASLARI[i], son: i === 29 ? TOPLAM_AYET - 1 : CUZ_BASLARI[i + 1] - 1 };
}

/** Cüzün sayfa sayısı (çoğu 20) ve bir ayetin cüz içindeki sayfası (1'den) */
export function cuzSayfalari(n: number): { ilk: number; son: number } {
  const a = cuzAraligi(n);
  return { ilk: sayfaNo(a.bas), son: sayfaNo(a.son) };
}

/** "Bakara 255" */
export function ayetAdi(g: number): string {
  const y = ayetYeri(g);
  return `${sure(y.sure).ad} ${y.ayet}`;
}

/** 255 → "٢٥٥" (ayet sonu işareti için) */
export function arapRakam(n: number): string {
  return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

/** Türkçe arama anahtarı: büyük/küçük harf, şapka ve Türkçe harf farkını siler. */
export function aramaAnahtari(s: string): string {
  return s
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase()
    .replace(/[âà]/g, 'a')
    .replace(/[îı]/g, 'i')
    .replace(/[ûü]/g, 'u')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/['’`-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Arapça arama için hareke, durak işareti ve elif çeşitlerini siler. */
export function arapcaSade(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, '')
    .replace(/[ٱأإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

const ARAP_HARF = /[؀-ۿ]/;

export type AramaSonucu = { tur: 'sure'; sure: Sure } | { tur: 'ayet'; g: number; parca?: string };

/**
 * "bakara", "2", "2:255", "yasin 12" ya da Arapça bir kelime.
 * Arapça aramada metin verilmelidir (en çok 50 sonuç).
 */
export function ara(sorgu: string, metin?: string[][]): AramaSonucu[] {
  const q = sorgu.trim();
  if (!q) return [];
  if (ARAP_HARF.test(q)) {
    if (!metin) return [];
    const k = arapcaSade(q);
    if (k.length < 2) return [];
    const out: AramaSonucu[] = [];
    for (let s = 0; s < metin.length && out.length < 50; s++) {
      for (let a = 0; a < metin[s].length && out.length < 50; a++) {
        if (arapcaSade(metin[s][a]).includes(k)) out.push({ tur: 'ayet', g: SURELER[s].bas + a });
      }
    }
    return out;
  }
  const ref = q.match(/^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/);
  if (ref) {
    const g = genelSira(Number(ref[1]), Number(ref[2]));
    return g == null ? [] : [{ tur: 'ayet', g }];
  }
  if (/^\d{1,3}$/.test(q)) {
    const n = Number(q);
    return n >= 1 && n <= 114 ? [{ tur: 'sure', sure: SURELER[n - 1] }] : [];
  }
  const adAyet = q.match(/^(.*?)\s+(\d{1,3})$/);
  const k = aramaAnahtari(adAyet ? adAyet[1] : q);
  const bulunan = SURELER.filter((s) => aramaAnahtari(s.ad).startsWith(k));
  const icinde = SURELER.filter((s) => !bulunan.includes(s) && aramaAnahtari(s.ad).includes(k));
  const sureler = [...bulunan, ...icinde];
  if (adAyet && sureler.length > 0) {
    const g = genelSira(sureler[0].n, Number(adAyet[2]));
    return g == null ? [] : [{ tur: 'ayet', g }];
  }
  return sureler.map((s) => ({ tur: 'sure' as const, sure: s }));
}
