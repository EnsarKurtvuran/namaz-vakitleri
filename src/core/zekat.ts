/**
 * Fitre, fidye ve zekât hesabı (Diyanet İşleri Başkanlığı ölçüleri).
 *
 * - Fitre (sadaka-i fıtır) ve oruç fidyesi: Diyanet her yıl Ramazan'dan önce asgari tutarı açıklar.
 *   Uygulamadaki tutar buluttaki `uygulama_ayarlari` tablosundan ("fitre" satırı) güncellenir;
 *   internet yoksa ya da satır yoksa aşağıdaki son bilinen tutar kullanılır.
 * - Zekât: borçlar düşüldükten sonra kalan mal 80,18 gram altın değerine ulaşıyorsa kırkta biri.
 */

export const NISAB_ALTIN_GRAM = 80.18;

export interface FitreBilgisi {
  /** Hangi yılın Ramazan'ı için */
  yil: number;
  /** Kişi başı asgari fitre (TL) */
  fitre: number;
  /** Tutulamayan bir günlük oruç için fidye (TL) */
  fidye: number;
  kaynak: string;
}

/** Son bilinen tutar: Diyanet İşleri Başkanlığı Din İşleri Yüksek Kurulu, 2026 Ramazanı. */
export const SON_FITRE: FitreBilgisi = {
  yil: 2026,
  fitre: 240,
  fidye: 240,
  kaynak: 'Diyanet İşleri Başkanlığı Din İşleri Yüksek Kurulu'
};

/** Buluttan gelen satırı doğrular; bozuksa ya da eskiyse son bilineni döndürür. */
export function fitreDuzelt(ham: unknown): FitreBilgisi {
  const h = (ham ?? {}) as Partial<Record<keyof FitreBilgisi, unknown>>;
  const sayi = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x > 0 && x < 100000 ? x : null);
  const yil = typeof h.yil === 'number' && Number.isInteger(h.yil) && h.yil >= 2020 && h.yil <= 2100 ? h.yil : null;
  const fitre = sayi(h.fitre);
  if (yil == null || fitre == null || yil < SON_FITRE.yil) return SON_FITRE;
  return {
    yil,
    fitre,
    fidye: sayi(h.fidye) ?? fitre,
    kaynak: typeof h.kaynak === 'string' && h.kaynak.trim() ? h.kaynak.trim().slice(0, 120) : SON_FITRE.kaynak
  };
}

/** "1.234,5" ya da "1234.5" gibi yazılanı sayıya çevirir; boşsa ya da hatalıysa 0. */
export function tutarOku(s: string): number {
  const t = (s ?? '').replace(/\s|₺|TL/gi, '');
  if (!t) return 0;
  // Türkçe yazım: nokta binlik, virgül ondalık. Yalnızca nokta varsa ve 3 haneli gruplar değilse ondalık say.
  let n: string;
  if (t.includes(',')) n = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) n = t.replace(/\./g, '');
  else n = t;
  const v = Number(n);
  return Number.isFinite(v) && v > 0 ? v : 0;
}

export function fitreToplami(kisi: number, tutar: number): number {
  return Math.max(0, Math.floor(kisi)) * Math.max(0, tutar);
}

export interface ZekatGirdisi {
  /** Gram altının bugünkü fiyatı (TL) */
  altinFiyati: number;
  /** Elde ve bankadaki para (TL) */
  nakit: number;
  /** Dövizin TL karşılığı */
  doviz: number;
  /** Altın (gram, takılar dahil) */
  altinGram: number;
  /** Gümüş, ticaret malı, hisse ve diğer birikimlerin TL değeri */
  diger: number;
  /** Geri alınacağı kesin alacaklar (TL) */
  alacak: number;
  /** Borçlar (TL) */
  borc: number;
}

export interface ZekatSonucu {
  varlik: number;
  net: number;
  nisab: number;
  farz: boolean;
  zekat: number;
}

export function zekatHesapla(g: ZekatGirdisi): ZekatSonucu {
  const p = (x: number) => (Number.isFinite(x) && x > 0 ? x : 0);
  const varlik = p(g.nakit) + p(g.doviz) + p(g.altinGram) * p(g.altinFiyati) + p(g.diger) + p(g.alacak);
  const net = Math.max(0, varlik - p(g.borc));
  const nisab = NISAB_ALTIN_GRAM * p(g.altinFiyati);
  const farz = nisab > 0 && net >= nisab;
  return { varlik, net, nisab, farz, zekat: farz ? net / 40 : 0 };
}

/** 1234.5 → "1.234,50 TL" */
export function tlYaz(x: number): string {
  const v = Math.round(x * 100) / 100;
  const [tam, kesir] = v.toFixed(2).split('.');
  return `${tam.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${kesir} TL`;
}
