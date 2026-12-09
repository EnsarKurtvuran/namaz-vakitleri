/**
 * Oruç takibi: Ramazan günlerinde tuttum / tutamadım işareti ve kaza orucu borcu.
 * Tutulamayan Ramazan günleri kendiliğinden kaza borcuna eklenir.
 */
import { RamadanRange } from './calendar';
import { addDays, DateKey } from './time';

export type OrucDurumu = 'tuttum' | 'tutamadim';

export interface OrucKaydi {
  /** Ramazan günleri: tarih → durum (işaretlenmeyen gün yazılmaz) */
  gunler: Record<DateKey, OrucDurumu>;
  /** Önceki yıllardan kalan kaza orucu (kullanıcı yazar) */
  oncekiBorc: number;
  /** Tutulan kaza orucu sayısı */
  tutulanKaza: number;
  /** Ramazan dışında niyet edilen oruçlar (tarih → nafile ya da kaza); o gecenin sahur alarmı kurulur */
  niyetler: Record<DateKey, 'nafile' | 'kaza'>;
}

export const BOS_ORUC: OrucKaydi = { gunler: {}, oncekiBorc: 0, tutulanKaza: 0, niyetler: {} };

const TARIH = /^\d{4}-\d{2}-\d{2}$/;
const sayi = (x: unknown, max: number) => (typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= max ? x : 0);

export function orucDuzelt(ham: unknown): OrucKaydi {
  const h = (ham ?? {}) as { gunler?: unknown; oncekiBorc?: unknown; tutulanKaza?: unknown; niyetler?: unknown };
  const gunler: Record<DateKey, OrucDurumu> = {};
  if (h.gunler && typeof h.gunler === 'object') {
    for (const [d, v] of Object.entries(h.gunler as Record<string, unknown>)) {
      if (TARIH.test(d) && (v === 'tuttum' || v === 'tutamadim')) gunler[d] = v;
    }
  }
  const niyetler: Record<DateKey, 'nafile' | 'kaza'> = {};
  if (h.niyetler && typeof h.niyetler === 'object') {
    for (const [d, v] of Object.entries(h.niyetler as Record<string, unknown>)) {
      if (TARIH.test(d) && (v === 'nafile' || v === 'kaza')) niyetler[d] = v;
    }
  }
  return { gunler, oncekiBorc: sayi(h.oncekiBorc, 20000), tutulanKaza: sayi(h.tutulanKaza, 20000), niyetler };
}

/** Oruca niyet: o gecenin sahur alarmı kurulur. Aynı güne ikinci niyet türü değiştirir. */
export function niyetEt(k: OrucKaydi, tarih: DateKey, tur: 'nafile' | 'kaza'): OrucKaydi {
  return { ...k, niyetler: { ...k.niyetler, [tarih]: tur } };
}

export function niyettenVazgec(k: OrucKaydi, tarih: DateKey): OrucKaydi {
  const niyetler = { ...k.niyetler };
  delete niyetler[tarih];
  return { ...k, niyetler };
}

/** Bugünden sonraki (bugün dahil) niyetler, tarih sırasıyla */
export function yaklasanNiyetler(k: OrucKaydi, bugun: DateKey): { tarih: DateKey; tur: 'nafile' | 'kaza' }[] {
  return Object.entries(k.niyetler)
    .filter(([d]) => d >= bugun)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([tarih, tur]) => ({ tarih, tur }));
}

/** Bir yıl içinde tutulan nafile oruç sayısı (niyet edilen ve günü geçmiş ya da bugün olan) */
export function nafileSayisi(k: OrucKaydi, yil: number, bugun: DateKey): number {
  return Object.entries(k.niyetler).filter(([d, t]) => t === 'nafile' && d <= bugun && d.startsWith(`${yil}-`)).length;
}

/** Güne dokununca: boş → tuttum → tutamadım → boş */
export function sonrakiDurum(d: OrucDurumu | undefined): OrucDurumu | undefined {
  return d === undefined ? 'tuttum' : d === 'tuttum' ? 'tutamadim' : undefined;
}

export function gunuDegistir(k: OrucKaydi, tarih: DateKey): OrucKaydi {
  const yeni = { ...k.gunler };
  const d = sonrakiDurum(k.gunler[tarih]);
  if (d) yeni[tarih] = d;
  else delete yeni[tarih];
  return { ...k, gunler: yeni };
}

export interface OrucOzeti {
  tutulan: number;
  tutulamayan: number;
  /** Kalan kaza orucu */
  borc: number;
}

export function orucOzeti(k: OrucKaydi): OrucOzeti {
  let tutulan = 0;
  let tutulamayan = 0;
  for (const v of Object.values(k.gunler)) {
    if (v === 'tuttum') tutulan++;
    else tutulamayan++;
  }
  return { tutulan, tutulamayan, borc: Math.max(0, k.oncekiBorc + tutulamayan - k.tutulanKaza) };
}

/** Ramazan'ın oruç günleri sırayla */
export function ramazanGunleri(r: RamadanRange): DateKey[] {
  return Array.from({ length: r.days }, (_, i) => addDays(r.start, i));
}

/** Bu Ramazan'da işaretlenen günler */
export function ramazanOzeti(k: OrucKaydi, r: RamadanRange): { tutulan: number; tutulamayan: number; isaretsiz: number } {
  let tutulan = 0;
  let tutulamayan = 0;
  for (const d of ramazanGunleri(r)) {
    if (k.gunler[d] === 'tuttum') tutulan++;
    else if (k.gunler[d] === 'tutamadim') tutulamayan++;
  }
  return { tutulan, tutulamayan, isaretsiz: r.days - tutulan - tutulamayan };
}
