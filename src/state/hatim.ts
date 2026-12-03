/**
 * Hatim işlemleri: telefonda (yerel) ya da sunucuda (davetli) hatimler için aynı arayüz.
 */
import { cuzAl, cuzBirak, cuzOkundu, Hatim, HatimSonuc, yeniHatim } from '../core/hatim';
import { DateKey } from '../core/time';
import { sunucu, SunucuHatasi } from '../services/hatimSunucu';
import { hatimKaydi, rastgeleKimlik, uyeNo } from './kayitlar';

function kaydet(h: Hatim, sec = true) {
  hatimKaydi.set((k) => {
    const var_ = k.hatimler.some((x) => x.id === h.id);
    return { ...k, hatimler: var_ ? k.hatimler.map((x) => (x.id === h.id ? h : x)) : [h, ...k.hatimler], secili: sec ? h.id : k.secili };
  });
}

export type IslemSonucu = { ok: true; hatim: Hatim } | { ok: false; hata: string };

export async function hatimOlustur(o: { ad: string; ben: string; hedef: DateKey | null; hedefAdi?: string; bugun: DateKey; uzak: boolean }): Promise<IslemSonucu> {
  const uye = await uyeNo();
  hatimKaydi.set((k) => ({ ...k, ad: o.ben.trim() || k.ad }));
  try {
    const h = o.uzak
      ? await sunucu.olustur({ ad: o.ad, olusturan: o.ben, uye, hedef: o.hedef, hedefAdi: o.hedefAdi })
      : yeniHatim({ id: 'y' + rastgeleKimlik(9), ad: o.ad, olusturan: o.ben, uye, hedef: o.hedef, hedefAdi: o.hedefAdi, bugun: o.bugun, uzak: false });
    kaydet(h);
    return { ok: true, hatim: h };
  } catch (e) {
    return { ok: false, hata: e instanceof SunucuHatasi ? e.kod : 'baglanti' };
  }
}

export type CuzIslemi = 'al' | 'okundu' | 'birak';

/**
 * Cüz işlemi. `ad` verilirse cüz o kişi adına alınır (yalnızca başlatan; telefonu olmayan
 * aile büyükleri için). Verilmezse bu telefonun adıyla alınır.
 */
export async function cuzIslem(h: Hatim, n: number, islem: CuzIslemi, ad?: string): Promise<IslemSonucu> {
  const uye = await uyeNo();
  const benimAdim = hatimKaydi.get().ad || 'Ben';
  if (h.uzak) {
    try {
      const yeni =
        islem === 'al' ? await sunucu.al(h.id, n, ad ?? benimAdim, uye, ad != null) : islem === 'okundu' ? await sunucu.okundu(h.id, n, uye) : await sunucu.birak(h.id, n, uye);
      kaydet(yeni, false);
      return { ok: true, hatim: yeni };
    } catch (e) {
      return { ok: false, hata: e instanceof SunucuHatasi ? e.kod : 'baglanti' };
    }
  }
  let r: HatimSonuc;
  if (islem === 'al') r = cuzAl(h, n, ad ?? benimAdim, ad != null ? undefined : uye);
  else if (islem === 'okundu') r = cuzOkundu(h, n, uye);
  else r = cuzBirak(h, n, uye);
  if (!r.ok) return { ok: false, hata: r.hata };
  kaydet(r.hatim, false);
  return { ok: true, hatim: r.hatim };
}

/** Sunucudaki hatmi yeniden okur (yerelse olduğu gibi döner). */
export async function hatimYenile(h: Hatim): Promise<IslemSonucu> {
  if (!h.uzak) return { ok: true, hatim: h };
  try {
    const yeni = await sunucu.getir(h.id, await uyeNo());
    kaydet(yeni, false);
    return { ok: true, hatim: yeni };
  } catch (e) {
    return { ok: false, hata: e instanceof SunucuHatasi ? e.kod : 'baglanti' };
  }
}

/** Davet bağlantısıyla gelen hatmi getirir (listeye eklemeden). */
export async function davetliHatim(id: string): Promise<IslemSonucu> {
  try {
    return { ok: true, hatim: await sunucu.getir(id, await uyeNo()) };
  } catch (e) {
    return { ok: false, hata: e instanceof SunucuHatasi ? e.kod : 'baglanti' };
  }
}

export function hatimSec(id: string) {
  hatimKaydi.set((k) => ({ ...k, secili: id }));
}

/** Listemden kaldırır (sunucudaki hatim silinmez, başkaları devam eder). */
export function hatimiKaldir(id: string) {
  hatimKaydi.set((k) => {
    const hatimler = k.hatimler.filter((x) => x.id !== id);
    return { ...k, hatimler, secili: k.secili === id ? (hatimler[0]?.id ?? null) : k.secili };
  });
}

export function adimiKaydet(ad: string) {
  hatimKaydi.set((k) => ({ ...k, ad: ad.trim().slice(0, 30) }));
}
