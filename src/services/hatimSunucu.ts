/**
 * Toplu hatim sunucusu: Supabase'teki hatim fonksiyonları (supabase/migrations/20261209110000_toplu_hatim.sql).
 * Uygulama Supabase'e misafir olarak girer (src/services/bulut.ts); kim olduğu oturumdan bilinir,
 * telefonun üye numarası yalnızca "benim cüzüm"ü göstermek için gider.
 *
 * Davet: hatmin 8 harfli kodu paylaşılır; karşı taraf Kur'an › Hatim › "Davet koduyla katıl"a yazar
 * ya da vakit://kuran/hatim/katil?id=<kod> bağlantısına dokunur.
 */
import { Hatim, HatimNiyeti } from '../core/hatim';
import { bulutAyarli, misafirGirisi, supabase } from './bulut';

export const sunucuVar = () => bulutAyarli;

/** Uygulama yüklü telefonda hatmi açan bağlantı */
export function davetLinki(id: string): string {
  return `vakit://kuran/hatim/katil?id=${id}`;
}

/** Davet kodu: 8 harf/rakam (yazarken boşluk ve büyük harf olabilir) */
export function davetKodu(yazi: string): string | null {
  const m = /([a-z0-9]{8})\s*$/i.exec(yazi.trim().replace(/[\s-]/g, ''));
  return m ? m[1].toLowerCase() : null;
}

export class SunucuHatasi extends Error {
  constructor(public kod: string) {
    super(kod);
  }
}

const BILINEN = ['cuz-dolu', 'cuz-yok', 'yetki-yok', 'ad-yok', 'hatim-yok', 'cok-fazla', 'niyet-yok'];

async function cagir<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  if (!bulutAyarli) throw new SunucuHatasi('sunucu-yok');
  try {
    if (!(await misafirGirisi())) throw new SunucuHatasi('baglanti');
    const { data, error } = await supabase().rpc(fn, args);
    if (error) throw new SunucuHatasi(BILINEN.find((k) => error.message?.includes(k)) ?? 'baglanti');
    return data as T;
  } catch (e) {
    if (e instanceof SunucuHatasi) throw e;
    throw new SunucuHatasi('baglanti');
  }
}

/** Sunucudan gelen hatmi telefondaki biçime getirir */
function duzelt(h: Hatim | null): Hatim {
  if (!h || !Array.isArray(h.cuzler) || h.cuzler.length !== 30) throw new SunucuHatasi('hatim-yok');
  return { ...h, hedef: h.hedef ?? null, uzak: true };
}

export interface AcikHatimOzeti {
  id: string;
  ad: string;
  niyet: HatimNiyeti;
  olusturuldu: string;
  okundu: number;
  okunuyor: number;
  bos: number;
  /** Bu hatimde senin okuduğun cüz var */
  benim: boolean;
  /** Bu hatmi sen başlattın */
  benimHatmim: boolean;
}

export const sunucu = {
  getir: async (id: string, _uye: string) => duzelt(await cagir<Hatim | null>('hatim_getir', { p_id: id })),
  olustur: async (o: { ad: string; olusturan: string; uye: string; hedef: string | null; hedefAdi?: string; acik?: boolean; niyet?: HatimNiyeti }) =>
    duzelt(
      await cagir<Hatim>('hatim_olustur', {
        p_ad: o.ad,
        p_olusturan: o.olusturan,
        p_uye: o.uye,
        p_hedef: o.hedef,
        p_hedef_adi: o.hedefAdi ?? null,
        p_acik: !!o.acik,
        p_niyet: o.niyet ?? null
      })
    ),
  al: async (id: string, n: number, ad: string, uye: string, adina?: boolean, il?: string | null) =>
    duzelt(await cagir<Hatim>('hatim_cuz_al', { p_id: id, p_n: n, p_ad: ad, p_uye: uye, p_adina: !!adina, p_il: il ?? null })),
  okundu: async (id: string, n: number, uye: string) => duzelt(await cagir<Hatim>('hatim_cuz_okundu', { p_id: id, p_n: n, p_uye: uye })),
  birak: async (id: string, n: number, uye: string) => duzelt(await cagir<Hatim>('hatim_cuz_birak', { p_id: id, p_n: n, p_uye: uye })),
  acikHatimler: async () => (await cagir<AcikHatimOzeti[] | null>('acik_hatimler', {})) ?? [],
  /** Başkasının açık hatminden boştaki bir cüz; yoksa null */
  cuzVer: async (uye: string, il: string | null) => {
    const r = await cagir<{ hatim: Hatim; n: number } | null>('acik_cuz_ver', { p_uye: uye, p_il: il });
    return r ? { hatim: duzelt(r.hatim), n: r.n } : null;
  }
};

export const HATA_METNI: Record<string, string> = {
  'sunucu-yok': 'Ortak hatim için internet bağlantısı gerekiyor.',
  baglanti: 'İnternete bağlanılamadı. Biraz sonra yeniden dene.',
  'cuz-dolu': 'Bu cüzü az önce başkası aldı. Başka bir cüz seç.',
  'cuz-yok': 'Böyle bir cüz yok.',
  'yetki-yok': 'Bu cüzü yalnızca okuyan kişi ya da hatmi başlatan değiştirebilir.',
  'ad-yok': 'Adını yazman gerekiyor.',
  'hatim-yok': 'Bu hatim bulunamadı. Kodu kontrol et.',
  'cok-fazla': 'Şimdilik bu kadar yeter: aynı anda en fazla 3 cüz okuyabilir, günde 5 hatim başlatabilirsin.',
  'niyet-yok': 'Hatmin niyetini seç.'
};
