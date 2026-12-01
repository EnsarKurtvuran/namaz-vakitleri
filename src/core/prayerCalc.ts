/**
 * İnternetsiz yedek vakit hesabı.
 *
 * Asıl kaynak Diyanet'in vakit servisidir. Bu hesap yalnızca o veri henüz
 * telefona inmemişse ya da kullanıcı yurt dışındaysa kullanılır ve ekranda
 * "yaklaşık" diye belirtilir. Parametreler Diyanet'in yayımladığı vakitlere
 * göre ayarlandı (bkz. tests/prayerCalc.test.js).
 *
 * Güneş konumu formülleri yaygın PrayTimes yöntemine dayanır.
 */
import { DayTimes, PrayerId } from './prayer';
import { DateKey, parseDateKey } from './time';

export interface CalcParams {
  fajrAngle: number; // imsak için güneşin ufkun altındaki açısı
  ishaAngle: number; // yatsı için
  asrShadow: 1 | 2; // 1: asr-ı evvel (Diyanet), 2: asr-ı sani
  /** Her vakte eklenen dakika (temkin) */
  temkin: Record<PrayerId, number>;
}

/**
 * 12 ilçe-gün üzerinde Diyanet vakitleriyle karşılaştırıldı: 72 vakitten
 * 47'si dakikası dakikasına aynı, en büyük fark 2 dakika.
 */
export const DIYANET_PARAMS: CalcParams = {
  fajrAngle: 18,
  ishaAngle: 17,
  asrShadow: 1,
  temkin: { imsak: 0, gunes: -7, ogle: 5, ikindi: 4, aksam: 8, yatsi: 1 }
};

export interface Coordinates {
  lat: number;
  lon: number;
  offsetMin: number; // yerel saat farkı, Türkiye için 180
}

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const fix = (a: number, b: number) => {
  const r = a - b * Math.floor(a / b);
  return r < 0 ? r + b : r;
};

function julian(year: number, month: number, day: number): number {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number): { decl: number; eqt: number } {
  const D = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360);
  const q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g)), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15;
  const eqt = q / 15 - fix(RA, 24);
  const decl = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L))));
  return { decl, eqt };
}

/** Verilen gün ve konum için vakitleri hesaplar (yerel dakika). */
export function calculateDay(date: DateKey, c: Coordinates, p: CalcParams = DIYANET_PARAMS): DayTimes {
  const { year, month, day } = parseDateKey(date);
  const jDate = julian(year, month, day) - c.lon / (15 * 24);

  const midDay = (t: number) => fix(12 - sunPosition(jDate + t).eqt, 24);
  const angleTime = (angle: number, t: number, before: boolean) => {
    const { decl } = sunPosition(jDate + t);
    const noon = midDay(t);
    const cosT =
      (-Math.sin(rad(angle)) - Math.sin(rad(decl)) * Math.sin(rad(c.lat))) /
      (Math.cos(rad(decl)) * Math.cos(rad(c.lat)));
    const T = deg(Math.acos(Math.max(-1, Math.min(1, cosT)))) / 15;
    return noon + (before ? -T : T);
  };
  const asrTime = (t: number) => {
    const { decl } = sunPosition(jDate + t);
    const angle = -deg(Math.atan(1 / (p.asrShadow + Math.tan(rad(Math.abs(c.lat - decl))))));
    return angleTime(angle, t, false);
  };

  // Saat cinsinden ilk tahminler, iki tur iyileştirme
  let h = { imsak: 5, gunes: 6, ogle: 12, ikindi: 13, aksam: 18, yatsi: 18 };
  for (let i = 0; i < 2; i++) {
    h = {
      imsak: angleTime(p.fajrAngle, h.imsak / 24, true),
      gunes: angleTime(0.833, h.gunes / 24, true),
      ogle: midDay(h.ogle / 24),
      ikindi: asrTime(h.ikindi / 24),
      aksam: angleTime(0.833, h.aksam / 24, false),
      yatsi: angleTime(p.ishaAngle, h.yatsi / 24, false)
    };
  }

  const shift = c.offsetMin / 60 - c.lon / 15;
  const toMin = (hours: number, id: PrayerId) => Math.round((hours + shift) * 60 + p.temkin[id]);
  return {
    date,
    source: 'hesap',
    times: {
      imsak: toMin(h.imsak, 'imsak'),
      gunes: toMin(h.gunes, 'gunes'),
      ogle: toMin(h.ogle, 'ogle'),
      ikindi: toMin(h.ikindi, 'ikindi'),
      aksam: toMin(h.aksam, 'aksam'),
      yatsi: toMin(h.yatsi, 'yatsi')
    }
  };
}
