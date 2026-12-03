/**
 * Supabase'teki user_settings satırı ile uygulamanın ayarları arasında çeviri.
 * Tablo: supabase/migrations/20261203150000_user_settings.sql
 *
 * Saklanan: seçilen il ve ilçe adı, Diyanet ilçe numarası, her vakit için bildirim açık/kapalı ve ses,
 * vakitten önce hatırlatma dakikası. GPS koordinatı saklanmaz.
 */
import { PRAYER_IDS, PrayerId } from './prayer';
import { NotificationSettings, SoundId } from './scheduler';

export interface YerBilgisi {
  name: string; // "İstanbul, Üsküdar"
  diyanetId: number | null;
}

export type AyarSatiri = {
  il: string | null;
  ilce: string | null;
  diyanet_ilce_id: number | null;
  once_hatirlat_dk: number;
} & { [K in `${PrayerId}_acik`]: boolean } & { [K in `${PrayerId}_ses`]: SoundId };

const SESLER: SoundId[] = ['ezan', 'kisa', 'sessiz'];

const temiz = (v: string | undefined) => {
  const t = (v ?? '').trim().slice(0, 60);
  return t.length ? t : null;
};

/** "İstanbul, Üsküdar" → il "İstanbul", ilçe "Üsküdar". Virgül yoksa yalnızca il. */
export function yerAyir(name: string): { il: string | null; ilce: string | null } {
  const [il, ...kalan] = name.split(',');
  return { il: temiz(il), ilce: temiz(kalan.join(',')) };
}

export function ayarSatiri(yer: YerBilgisi, s: NotificationSettings): AyarSatiri {
  const { il, ilce } = yerAyir(yer.name);
  const satir = {
    il,
    ilce,
    diyanet_ilce_id: yer.diyanetId != null && yer.diyanetId > 0 ? Math.round(yer.diyanetId) : null,
    once_hatirlat_dk: Math.max(0, Math.min(120, Math.round(s.remindBeforeMin || 0)))
  } as AyarSatiri;
  for (const id of PRAYER_IDS) {
    satir[`${id}_acik`] = !!s.prayers[id].on;
    satir[`${id}_ses`] = SESLER.includes(s.prayers[id].sound) ? s.prayers[id].sound : 'ezan';
  }
  return satir;
}

/** Bulutta duran satırı uygulama ayarlarına uygular (ileride hesap bağlanınca geri yüklemek için). */
export function satirdanAyar(satir: Partial<AyarSatiri>, s: NotificationSettings): NotificationSettings {
  const prayers = { ...s.prayers };
  for (const id of PRAYER_IDS) {
    const on = satir[`${id}_acik`];
    const ses = satir[`${id}_ses`];
    prayers[id] = {
      on: typeof on === 'boolean' ? on : prayers[id].on,
      sound: typeof ses === 'string' && SESLER.includes(ses) ? ses : prayers[id].sound
    };
  }
  const dk = satir.once_hatirlat_dk;
  return { ...s, prayers, remindBeforeMin: typeof dk === 'number' && dk >= 0 && dk <= 120 ? dk : s.remindBeforeMin };
}

/** Son gönderilenle aynıysa tekrar göndermemek için kısa imza. */
export function satirImzasi(satir: AyarSatiri): string {
  return JSON.stringify(Object.keys(satir).sort().map((k) => [k, (satir as Record<string, unknown>)[k]]));
}
