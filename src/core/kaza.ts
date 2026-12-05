/**
 * Kaza namazı hesabı ve gün sonu takibi (React'e bağlı değil, testli).
 *
 * Hesap: namazın farz olduğu tarihten (ergenlik) düzenli kılmaya başlanan tarihe kadar geçen
 * her gün için her vakitten bir kaza. Kadınlarda namazdan muaf olunan günler düşülür:
 *   - aylık özel günler (Hanefî'de en az 3, en çok 10 gün; kişi kendi ortalamasını girer),
 *     gebelik aylarında özel gün olmadığı için doğum başına 9 ay bu hesaptan çıkarılır;
 *   - lohusalık (doğum başına en çok 40 gün).
 * Ergenlik tarihi bilinmiyorsa doğum tarihi ve ergenlik yaşından bulunur. Diyanet'e göre ergenlik
 * erkekte 12, kızda 9 yaşından önce olmaz; belirti yoksa 15 yaşını tamamlayan ergen sayılır.
 * Varsayılan yaş herkese 15'tir (sahibinin kararı, KARARLAR.md); kişi kendi yaşını girebilir.
 *
 * Bu hesap yaklaşıktır; kişi kendi durumunu bir hocaya danışabilir (ekranda yazar).
 */
import { NAMAZ_IDS } from './prayer';
import { addDays, DateKey, dateKey, diffDays, parseDateKey } from './time';
import type { KazaId, TrackingState } from './tracking';

export type Cinsiyet = 'erkek' | 'kadin';

export const ERGENLIK_YASI = { varsayilan: 15, enAz: { erkek: 12, kadin: 9 } as Record<Cinsiyet, number>, enCok: 15 };
export const HAYIZ_GUN = { varsayilan: 7, enAz: 3, enCok: 10 };
export const NIFAS_GUN = { varsayilan: 40, enCok: 40 };
/** Ortalama ay uzunluğu (gün) */
const AY = 365.2425 / 12;

export interface KazaHesapGirdisi {
  cinsiyet: Cinsiyet;
  /** Namazın farz olduğu gün (ergenlik) */
  baslangic: DateKey;
  /** Düzenli kılmaya başlanan gün (bu gün kazaya girmez) */
  bitis: DateKey;
  vitir: boolean;
  /** Kadın: özel günlerin ortalama süresi (3–10 gün) */
  hayizGun?: number;
  /** Kadın: bu sürede kaç doğum oldu */
  dogumSayisi?: number;
  /** Kadın: lohusalık ortalama kaç gün sürdü (en çok 40) */
  nifasGun?: number;
}

export interface KazaHesabi {
  /** Başlangıç ile bitiş arasındaki gün sayısı */
  gun: number;
  /** Kadın: düşülen özel gün ve lohusalık günleri */
  dusulen: number;
  /** Her vakit için kaza sayısı */
  vakitBasina: number;
  counts: Record<KazaId, number>;
  toplam: number;
}

const sinirla = (n: number | undefined, min: number, max: number, varsayilan: number) =>
  typeof n === 'number' && Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : varsayilan;

export function kazaHesapla(g: KazaHesapGirdisi): KazaHesabi {
  const gun = Math.max(0, diffDays(g.bitis, g.baslangic));
  let dusulen = 0;
  if (g.cinsiyet === 'kadin' && gun > 0) {
    const hayiz = sinirla(g.hayizGun, HAYIZ_GUN.enAz, HAYIZ_GUN.enCok, HAYIZ_GUN.varsayilan);
    const dogum = sinirla(g.dogumSayisi, 0, 30, 0);
    const nifas = sinirla(g.nifasGun, 0, NIFAS_GUN.enCok, NIFAS_GUN.varsayilan);
    const hayizAylari = Math.max(0, gun / AY - dogum * 9);
    dusulen = Math.min(gun, Math.round(hayizAylari * hayiz) + dogum * nifas);
  }
  const n = Math.max(0, gun - dusulen);
  const counts: Record<KazaId, number> = { sabah: n, ogle: n, ikindi: n, aksam: n, yatsi: n, vitir: g.vitir ? n : 0 };
  return { gun, dusulen, vakitBasina: n, counts, toplam: n * (g.vitir ? 6 : 5) };
}

/** Doğum tarihi ve ergenlik yaşından ergenlik günü (29 Şubat doğumlular 28 Şubat'a kayar) */
export function ergenlikTarihi(dogum: DateKey, yas: number): DateKey {
  const { year, month, day } = parseDateKey(dogum);
  const y = year + Math.round(yas);
  const ayinSonGunu = new Date(Date.UTC(y, month, 0)).getUTCDate();
  return dateKey(y, month, Math.min(day, ayinSonGunu));
}

export function ergenlikYasiSiniri(c: Cinsiyet): { enAz: number; enCok: number } {
  return { enAz: ERGENLIK_YASI.enAz[c], enCok: ERGENLIK_YASI.enCok };
}

/** "05.12.2026", "5.12.2026", "05/12/2026" → "2026-12-05"; geçersizse null */
export function tarihCoz(s: string): DateKey | null {
  const m = /^\s*(\d{1,2})[./-](\d{1,2})[./-](\d{4})\s*$/.exec(s);
  if (!m) return null;
  const [d, a, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (a < 1 || a > 12 || d < 1 || y < 1900 || y > 2200) return null;
  if (d > new Date(Date.UTC(y, a, 0)).getUTCDate()) return null;
  return dateKey(y, a, d);
}

/** "2026-12-05" → "05.12.2026" */
export function tarihYaz(d: DateKey): string {
  const { year, month, day } = parseDateKey(d);
  return `${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${year}`;
}

/** 12 → "12 gün", 58 → "yaklaşık 2 ay", 430 → "yaklaşık 1 yıl 2 ay" */
export function sureMetni(gun: number): string {
  const g = Math.max(0, Math.round(gun));
  if (g < 31) return `${g} gün`;
  const ay = Math.round(g / AY);
  if (ay < 12) return `yaklaşık ${ay} ay`;
  const yil = Math.floor(ay / 12);
  const kalan = ay % 12;
  return `yaklaşık ${yil} yıl${kalan ? ` ${kalan} ay` : ''}`;
}

/** Günde `gunluk` kaza kılınırsa kalan borç kaç günde biter ve hangi tarihte */
export function kazaBitisi(toplam: number, gunluk: number, bugun: DateKey): { gun: number; tarih: DateKey; metin: string } | null {
  if (toplam <= 0 || gunluk <= 0) return null;
  const gun = Math.ceil(toplam / gunluk);
  return { gun, tarih: addDays(bugun, gun), metin: sureMetni(gun) };
}

export const GUNLUK_HEDEFLER = [3, 5, 10, 20];
export const VARSAYILAN_HEDEF = 5;

// ---------------------------------------------------------------------------
// Gün sonu: işaretlenmeyen vakitler kazaya eklenir

export interface KazaTakip {
  /** Takibin başladığı gün (kaza hesabının yazıldığı gün) */
  baslangic: DateKey;
  /** En son işlenen gün (dahil); henüz yoksa null */
  islenen: DateKey | null;
  cinsiyet: Cinsiyet;
  vitir: boolean;
  /** Hesap ekranı tekrar açılınca dolu gelsin diye son girdiler */
  girdi?: KazaHesapGirdisi;
}

export interface IslenecekGun {
  date: DateKey;
  /** Bu gün kazaya eklenecek vakitler (yatsı kılınmadıysa vitir de) */
  eksik: KazaId[];
}

/** En çok bu kadar geçmiş güne bakılır */
const EN_COK_GERI = 400;

/** Takip açıksa, bugünden önceki işlenmemiş günler ve her günün eksik vakitleri. Özel günler boş gelir. */
export function islenecekGunler(state: TrackingState, bugun: DateKey): IslenecekGun[] {
  const t = state.kazaTakip;
  if (!t) return [];
  let bas = t.islenen ? addDays(t.islenen, 1) : t.baslangic;
  const enEski = addDays(bugun, -EN_COK_GERI);
  if (bas < enEski) bas = enEski;
  const out: IslenecekGun[] = [];
  for (let d = bas; d < bugun; d = addDays(d, 1)) {
    if (state.ozelGunler?.[d]) {
      out.push({ date: d, eksik: [] });
      continue;
    }
    const gun = state.days[d] ?? {};
    const eksik: KazaId[] = NAMAZ_IDS.filter((n) => !gun[n]);
    if (t.vitir && !gun.yatsi) eksik.push('vitir');
    out.push({ date: d, eksik });
  }
  return out;
}

/**
 * Ne yapılacak: hiç gün yoksa "yok"; eksik vakti olan en fazla bir gün varsa "otomatik"
 * (sormadan eklenir, geri alınabilir); birden çok günde eksik varsa "sor".
 */
export function islemeKarari(gunler: IslenecekGun[]): 'yok' | 'otomatik' | 'sor' {
  if (gunler.length === 0) return 'yok';
  return gunler.filter((g) => g.eksik.length > 0).length <= 1 ? 'otomatik' : 'sor';
}

export function eksikToplami(gunler: IslenecekGun[]): { gun: number; vakit: number } {
  const eksikli = gunler.filter((g) => g.eksik.some((x) => x !== 'vitir'));
  return { gun: eksikli.length, vakit: eksikli.reduce((t, g) => t + g.eksik.filter((x) => x !== 'vitir').length, 0) };
}

/** Yazarken tarih biçimi: "05121995" → "05.12.1995" (yalnızca rakam alınır) */
export function tarihMaskele(s: string): string {
  const r = s.replace(/\D/g, '').slice(0, 8);
  if (r.length <= 2) return r;
  if (r.length <= 4) return `${r.slice(0, 2)}.${r.slice(2)}`;
  return `${r.slice(0, 2)}.${r.slice(2, 4)}.${r.slice(4)}`;
}

/** 27936 → "27.936" (telefonun dil ayarından bağımsız) */
export function sayiYaz(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
