/**
 * Toplu hatim sunucusu (server/api/hatim.ts) ile konuşur.
 * Sunucu adresi app.json › extra.hatimSunucu; boşsa hatimler yalnızca telefonda tutulur.
 */
import Constants from 'expo-constants';
import { Hatim } from '../core/hatim';

export const SUNUCU: string = ((Constants.expoConfig?.extra as { hatimSunucu?: string } | undefined)?.hatimSunucu ?? '').replace(/\/$/, '');

export const sunucuVar = () => SUNUCU.length > 0;

export function davetLinki(id: string): string {
  return `${SUNUCU}/h/${id}`;
}

export class SunucuHatasi extends Error {
  constructor(public kod: string) {
    super(kod);
  }
}

async function istek(yontem: 'GET' | 'POST', govde?: Record<string, unknown>, sorgu?: string): Promise<Hatim> {
  if (!sunucuVar()) throw new SunucuHatasi('sunucu-yok');
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(`${SUNUCU}/api/hatim${sorgu ?? ''}`, {
      method: yontem,
      headers: govde ? { 'Content-Type': 'application/json' } : undefined,
      body: govde ? JSON.stringify(govde) : undefined,
      signal: ctrl.signal
    });
    const veri = (await res.json().catch(() => ({}))) as { hatim?: Hatim; hata?: string };
    if (!res.ok || !veri.hatim) throw new SunucuHatasi(veri.hata ?? 'baglanti');
    return { ...veri.hatim, uzak: true };
  } catch (e) {
    if (e instanceof SunucuHatasi) throw e;
    throw new SunucuHatasi('baglanti');
  } finally {
    clearTimeout(t);
  }
}

export const sunucu = {
  getir: (id: string, uye: string) => istek('GET', undefined, `?id=${encodeURIComponent(id)}&uye=${encodeURIComponent(uye)}`),
  olustur: (o: { ad: string; olusturan: string; uye: string; hedef: string | null; hedefAdi?: string }) => istek('POST', { islem: 'olustur', ...o }),
  al: (id: string, n: number, ad: string, uye: string, adina?: boolean) => istek('POST', { islem: 'al', id, n, ad, uye, adina: !!adina }),
  okundu: (id: string, n: number, uye: string) => istek('POST', { islem: 'okundu', id, n, uye }),
  birak: (id: string, n: number, uye: string) => istek('POST', { islem: 'birak', id, n, uye })
};

export const HATA_METNI: Record<string, string> = {
  'sunucu-yok': 'Davetli hatim için sunucu henüz kurulmadı.',
  baglanti: 'İnternete bağlanılamadı. Biraz sonra yeniden dene.',
  'cuz-dolu': 'Bu cüzü az önce başkası aldı. Başka bir cüz seç.',
  'cuz-yok': 'Böyle bir cüz yok.',
  'yetki-yok': 'Bu cüzü yalnızca okuyan kişi ya da hatmi başlatan değiştirebilir.',
  'ad-yok': 'Adını yazman gerekiyor.',
  'hatim-yok': 'Bu hatim bulunamadı. Bağlantı eski olabilir.'
};
