/**
 * Ağacım ek görevleri: günün 3 küçük görevi bitince art arda yenileri gelir.
 * Her zincirde bir görev bitince sıradaki çıkar:
 *   namaz:  sıradaki vakit (sabah → öğle → ikindi → akşam → yatsı), işaretleyince
 *   zikir:  bugün 100 → 400 → 1000
 *   Kur'an: bugün 2 → 5 → 10 → 20 sayfa
 *   kaza:   bugün 1 → 3 → 5 → 10 kaza (kaza borcu varsa)
 *   dua:    bugün 2 → 4 → 6 dua
 * Ekranda aynı anda en çok 3 zincirin sıradaki görevi görünür. Her biten adım 1 yaprak,
 * günde en çok 10 ek yaprak (EK_GUNLUK_EN_FAZLA). Görevler o günün gerçek kayıtlarından
 * hesaplanır; bir işaret geri alınırsa o günün ek yaprağı da geri gider.
 */
import { EK_GUNLUK_EN_FAZLA, EK_YAPRAK } from './agac';
import { NAMAZ_IDS, NAMAZ_NAMES, NamazId } from './prayer';

export type ZincirId = 'namaz' | 'zikir' | 'kuran' | 'kaza' | 'dua';

/** Bugünün kayıtlarından ek görevler için gereken sayılar */
export interface GunVerisi {
  /** Bugün kılındı işaretlenen vakitler */
  namazlar: NamazId[];
  /** Sıradaki kılınabilecek vakit (vakti çıkmamış, işaretlenmemiş ilk vakit); yoksa null */
  siradakiNamaz: NamazId | null;
  /** Sıradaki vaktin girip girmediği (girmediyse "vakti girince" yazılır) */
  siradakiGirdi: boolean;
  zikir: number;
  kuranSayfa: number;
  kaza: number;
  kazaBorcu: number;
  dua: number;
}

export interface EkGorev {
  id: string;
  zincir: ZincirId;
  ad: string;
  /** "230 / 400" gibi ilerleme ya da kısa açıklama */
  durum: string;
  nerede: string;
  href: string;
}

interface Zincir {
  id: ZincirId;
  esikler: number[];
  olcu: (v: GunVerisi) => number;
  ad: (esik: number, v: GunVerisi) => string;
  birim: string;
  nerede: string;
  href: string;
  /** Bu zincir bugün gösterilsin mi */
  acik?: (v: GunVerisi) => boolean;
}

const ZINCIRLER: Zincir[] = [
  {
    id: 'namaz',
    esikler: [1, 2, 3, 4, 5],
    olcu: (v) => v.namazlar.length,
    ad: (_e, v) => (v.siradakiNamaz ? `${NAMAZ_NAMES[v.siradakiNamaz]} namazını kıl` : 'Namazını kıl'),
    birim: 'vakit',
    nerede: 'Bugün ekranı',
    href: '/',
    acik: (v) => v.siradakiNamaz != null
  },
  { id: 'zikir', esikler: [100, 400, 1000], olcu: (v) => v.zikir, ad: (e) => `${e} zikir çek`, birim: '', nerede: 'Zikirmatik', href: '/ibadet/zikirmatik' },
  { id: 'kuran', esikler: [2, 5, 10, 20], olcu: (v) => v.kuranSayfa, ad: (e) => (e === 20 ? "Bir cüz (20 sayfa) Kur'an oku" : `${e} sayfa Kur'an oku`), birim: 'sayfa', nerede: "Kur'an", href: '/kuran' },
  {
    id: 'kaza',
    esikler: [1, 3, 5, 10],
    olcu: (v) => v.kaza,
    ad: (e) => (e === 1 ? 'Bir kaza namazı kıl' : `${e} kaza namazı kıl`),
    birim: 'kaza',
    nerede: 'Gelişim · Kaza',
    href: '/takip',
    acik: (v) => v.kazaBorcu > 0
  },
  { id: 'dua', esikler: [2, 4, 6], olcu: (v) => v.dua, ad: (e) => `${e} dua oku`, birim: 'dua', nerede: 'Dualar', href: '/ibadet/dualar' }
];

/** Aynı anda görünen en çok zincir sayısı */
export const GORUNEN_EN_COK = 3;

export interface EkGorevDurumu {
  /** Ekranda görünen sıradaki görevler (temel görevler bitmediyse boş) */
  gorunen: EkGorev[];
  /** Bugün biten ek görev adımı */
  biten: number;
  /** Bugünün ek yaprağı (en çok 10) */
  yaprak: number;
  /** Bütün zincirler bitti mi */
  hepsiBitti: boolean;
}

export function ekGorevDurumu(v: GunVerisi, temelBitti: boolean): EkGorevDurumu {
  if (!temelBitti) return { gorunen: [], biten: 0, yaprak: 0, hepsiBitti: false };
  let biten = 0;
  const gorunen: EkGorev[] = [];
  for (const z of ZINCIRLER) {
    const olcu = z.olcu(v);
    const gecilen = z.esikler.filter((e) => olcu >= e).length;
    biten += gecilen;
    const siradaki = z.esikler[gecilen];
    if (siradaki == null || gorunen.length >= GORUNEN_EN_COK || (z.acik && !z.acik(v))) continue;
    const durum =
      z.id === 'namaz'
        ? v.siradakiGirdi
          ? `${olcu} / 5 vakit kılındı`
          : 'Vakti girince'
        : `${olcu} / ${siradaki}${z.birim ? ' ' + z.birim : ''}`;
    gorunen.push({ id: `${z.id}:${siradaki}`, zincir: z.id, ad: z.ad(siradaki, v), durum, nerede: z.nerede, href: z.href });
  }
  const yaprak = Math.min(EK_GUNLUK_EN_FAZLA, biten) * EK_YAPRAK;
  return { gorunen, biten, yaprak, hepsiBitti: gorunen.length === 0 };
}

/**
 * Sıradaki kılınabilecek vakit: işaretlenmemiş ve vakti çıkmamış ilk vakit.
 * `girdi(n)`: vakit girdi mi, `cikti(n)`: vakit çıktı mı (sonraki vakit girdi mi).
 */
export function siradakiNamaz(isaretli: NamazId[], girdi: (n: NamazId) => boolean, cikti: (n: NamazId) => boolean): { namaz: NamazId | null; girdi: boolean } {
  for (const n of NAMAZ_IDS) {
    if (isaretli.includes(n) || cikti(n)) continue;
    return { namaz: n, girdi: girdi(n) };
  }
  return { namaz: null, girdi: false };
}
