/**
 * Telefonda kalan kayıtlar: Kur'an (kaldığın yer, yer imleri), dualar,
 * Ağacım, hatimler, Kur'an okunuş/meal gösterimi ve bu telefonun üye numarası.
 */
import { agacDuzelt, AgacKaydi, BOS_AGAC, bugununGorevleri, GorevId, gorevDegistir } from '../core/agac';
import { Hatim } from '../core/hatim';
import { TOPLAM_AYET } from '../core/kuran';
import { gosterimDuzelt, KuranGosterimAyari, VARSAYILAN_GOSTERIM } from '../core/kuranCeviri';
import { HAFIZLAR, VARSAYILAN_HAFIZ } from '../core/kuranSes';
import { BOS_ORUC, OrucKaydi, orucDuzelt } from '../core/oruc';
import { dateKey, DateKey } from '../core/time';
import { VARSAYILAN_LISTE } from '../data/dualar';
import { kayit } from './store';

const sayi = (x: unknown, min: number, max: number): x is number => typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max;

// ---------- Kur'an ----------

export interface KuranKaydi {
  son: number | null;
  imler: number[];
  yazi: 0 | 1 | 2;
  bugun: { tarih: DateKey; sayfalar: number[] };
}

export const kuranKaydi = kayit<KuranKaydi>('vakit.kuran.v1', { son: null, imler: [], yazi: 0, bugun: { tarih: '', sayfalar: [] } }, (ham) => {
  const h = (ham ?? {}) as Partial<KuranKaydi>;
  return {
    son: sayi(h.son, 0, TOPLAM_AYET - 1) ? h.son : null,
    imler: Array.isArray(h.imler) ? h.imler.filter((x) => sayi(x, 0, TOPLAM_AYET - 1)).slice(0, 500) : [],
    yazi: h.yazi === 1 || h.yazi === 2 ? h.yazi : 0,
    bugun: h.bugun && typeof h.bugun.tarih === 'string' && Array.isArray(h.bugun.sayfalar) ? { tarih: h.bugun.tarih, sayfalar: h.bugun.sayfalar.filter((x) => sayi(x, 1, 604)) } : { tarih: '', sayfalar: [] }
  };
});

// ---------- Dualar ----------

export interface DuaKaydi {
  liste: string[];
  okunan: Record<DateKey, string[]>;
  ezber: string[];
  katman: { ar: boolean; ok: boolean; tr: boolean };
  yazi: 0 | 1 | 2;
}

export const duaKaydi = kayit<DuaKaydi>('vakit.dualar.v1', { liste: VARSAYILAN_LISTE, okunan: {}, ezber: [], katman: { ar: true, ok: true, tr: true }, yazi: 0 }, (ham) => {
  const h = (ham ?? {}) as Partial<DuaKaydi>;
  const str = (a: unknown) => (Array.isArray(a) ? a.filter((x): x is string => typeof x === 'string') : []);
  const okunan: Record<DateKey, string[]> = {};
  if (h.okunan && typeof h.okunan === 'object') {
    const gunler = Object.keys(h.okunan).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().slice(-120);
    for (const d of gunler) okunan[d] = str((h.okunan as Record<string, unknown>)[d]);
  }
  const k = h.katman ?? { ar: true, ok: true, tr: true };
  const katman = { ar: k.ar !== false, ok: k.ok !== false, tr: k.tr !== false };
  return {
    liste: Array.isArray(h.liste) ? str(h.liste) : VARSAYILAN_LISTE,
    okunan,
    ezber: str(h.ezber),
    katman: katman.ar || katman.ok || katman.tr ? katman : { ar: true, ok: true, tr: true },
    yazi: h.yazi === 1 || h.yazi === 2 ? h.yazi : 0
  };
});

/** Son 7 günde kaç kez okundu */
export function haftalikOkuma(k: DuaKaydi, id: string, bugun: DateKey): number {
  const [y, m, d] = bugun.split('-').map(Number);
  let n = 0;
  for (let i = 0; i < 7; i++) {
    const t = new Date(Date.UTC(y, m - 1, d - i));
    const key = dateKey(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
    if (k.okunan[key]?.includes(id)) n++;
  }
  return n;
}

// ---------- Ağacım ----------

export const agacKaydi = kayit<AgacKaydi>('vakit.agac.v1', BOS_AGAC, agacDuzelt);

/** Bugünün görevlerinden biriyse işaretler (başka ekranlardan çağrılır). */
export function gorevTamamla(id: GorevId, bugun: DateKey): void {
  if (!bugununGorevleri(bugun).some((g) => g.id === id)) return;
  agacKaydi.hazir().then(() => agacKaydi.set((k) => gorevDegistir(k, bugun, id, true)));
}

// ---------- Hatim ----------

export interface HatimKaydi {
  hatimler: Hatim[];
  secili: string | null;
  /** Bu telefonun hatimlerdeki adı */
  ad: string;
  /** Açık hatimlerde (hatim arkadaşı) ilim görünsün mü; varsayılan hayır ("Bir kardeşin") */
  ilGoster?: boolean;
}

export const hatimKaydi = kayit<HatimKaydi>('vakit.hatim.v1', { hatimler: [], secili: null, ad: '' }, (ham) => {
  const h = (ham ?? {}) as Partial<HatimKaydi>;
  const hatimler = Array.isArray(h.hatimler)
    ? h.hatimler.filter((x) => x && typeof x.id === 'string' && Array.isArray(x.cuzler) && x.cuzler.length === 30)
    : [];
  return { hatimler, secili: typeof h.secili === 'string' ? h.secili : null, ad: typeof h.ad === 'string' ? h.ad.slice(0, 30) : '', ilGoster: h.ilGoster === true };
});

// ---------- Üye numarası ----------

/** Bu telefonu hatimlerde tanıtan rastgele numara (hesap yok). */
export const uyeKaydi = kayit<string>('vakit.uye.v1', '', (ham) => (typeof ham === 'string' && /^[a-z0-9]{16}$/.test(ham) ? ham : ''));

export function rastgeleKimlik(uzunluk = 16): string {
  const harfler = 'abcdefghijkmnpqrstuvwxyz23456789';
  let s = '';
  for (let i = 0; i < uzunluk; i++) s += harfler[Math.floor(Math.random() * harfler.length)];
  return s;
}

export async function uyeNo(): Promise<string> {
  const v = await uyeKaydi.hazir();
  if (v) return v;
  const yeni = rastgeleKimlik();
  uyeKaydi.set(yeni);
  return yeni;
}

// ---------- Kur'an okunuş ve meal gösterimi ----------

/** Okuma ekranında okunuş ve meal açık mı, hangi kaynaktan (src/core/kuranCeviri.ts) */
export const kuranGosterimKaydi = kayit<KuranGosterimAyari>('vakit.kuran.gosterim.v1', VARSAYILAN_GOSTERIM, gosterimDuzelt);

// ---------- Kaza kartı ----------

/** Bugün ekranındaki "dün kazana eklendi" kartının kapatıldığı gün */
export const kazaKartiKaydi = kayit<string>('vakit.kazakarti.v1', '', (ham) => (typeof ham === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ham) ? ham : ''));

// ---------- Elif Be ----------

/**
 * Elif Be: "öğrendim" denen harfler ve Kur'an sekmesinin hâli:
 *   sor: ilk girişte "Kur'an okumayı biliyor musun?" diye sorulur
 *   ogreniyor: sekmede Elif Be açılır (harfler bitince ya da istenince Kur'an'a geçilir)
 *   okuyor: sekmede sure, cüz ve yer imleri listesi açılır
 */
export type KuranModu = 'sor' | 'ogreniyor' | 'okuyor';
export const elifbaKaydi = kayit<{ ogrenilen: string[]; mod: KuranModu }>('vakit.elifba.v1', { ogrenilen: [], mod: 'sor' }, (ham) => {
  const h = (ham ?? {}) as { ogrenilen?: unknown; mod?: unknown };
  return {
    ogrenilen: Array.isArray(h.ogrenilen) ? h.ogrenilen.filter((x): x is string => typeof x === 'string').slice(0, 40) : [],
    mod: h.mod === 'ogreniyor' || h.mod === 'okuyor' ? h.mod : 'sor'
  };
});

// ---------- Kur'an dinleme ----------

export const kuranSesKaydi = kayit<{ hafiz: string; tekrar: boolean }>('vakit.kuranSes.v1', { hafiz: VARSAYILAN_HAFIZ, tekrar: false }, (ham) => {
  const h = (ham ?? {}) as { hafiz?: unknown; tekrar?: unknown };
  return {
    hafiz: typeof h.hafiz === 'string' && HAFIZLAR.some((x) => x.id === h.hafiz) ? h.hafiz : VARSAYILAN_HAFIZ,
    tekrar: h.tekrar === true
  };
});

// ---------- Tecvid ----------

export const tecvidKaydi = kayit<{ ogrenilen: string[] }>('vakit.tecvid.v1', { ogrenilen: [] }, (ham) => {
  const h = (ham ?? {}) as { ogrenilen?: unknown };
  return { ogrenilen: Array.isArray(h.ogrenilen) ? h.ogrenilen.filter((x): x is string => typeof x === 'string').slice(0, 30) : [] };
});

// ---------- Oruç ----------

export const orucKaydi = kayit<OrucKaydi>('vakit.oruc.v1', BOS_ORUC, orucDuzelt);

// ---------- Sünnetler ----------

/** Gün gün "bugün uyguladım" denen sünnetler (son 60 gün) */
export const sunnetKaydi = kayit<Record<DateKey, string[]>>('vakit.sunnet.v1', {}, (ham) => {
  const out: Record<DateKey, string[]> = {};
  if (ham && typeof ham === 'object') {
    const gunler = Object.keys(ham as object).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().slice(-60);
    for (const d of gunler) {
      const l = (ham as Record<string, unknown>)[d];
      if (Array.isArray(l)) out[d] = l.filter((x): x is string => typeof x === 'string');
    }
  }
  return out;
});

/** Bugün ekranındaki oruç niyeti kartı "Bu sefer değil" denince o gün için gizlenir (gizlenen günün tarihi). */
export const orucKartiKaydi = kayit<string>('vakit.orucKarti.v1', '', (ham) => (typeof ham === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ham) ? ham : ''));

/** Paylaşım görselinde son seçilen arka plan rengi (sırası) */
export const paylasRenkKaydi = kayit<number>('vakit.paylasRenk.v1', 0, (ham) => (typeof ham === 'number' && Number.isInteger(ham) && ham >= 0 && ham < 100 ? ham : 0));
