/**
 * Dini günler ve Hicri tarih.
 *
 * Tarihler Diyanet'in 2026–2027 dini günler takviminden alındı. Kandiller,
 * listelenen günün akşamı başlayan gecedir.
 */
import { addDays, DateKey, diffDays } from './time';

export type HolyKind = 'kandil' | 'ucaylar' | 'ramazan' | 'kadir' | 'arefe' | 'bayram' | 'yilbasi' | 'asure';

export interface HolyDay {
  date: DateKey;
  name: string;
  kind: HolyKind;
}

export const HOLY_DAYS: HolyDay[] = [
  { date: '2026-12-10', name: 'Üç Ayların Başlangıcı', kind: 'ucaylar' },
  { date: '2026-12-10', name: 'Regaip Kandili', kind: 'kandil' },
  { date: '2027-01-04', name: 'Miraç Kandili', kind: 'kandil' },
  { date: '2027-01-22', name: 'Berat Kandili', kind: 'kandil' },
  { date: '2027-02-08', name: "Ramazan'ın ilk günü", kind: 'ramazan' },
  { date: '2027-03-05', name: 'Kadir Gecesi', kind: 'kadir' },
  { date: '2027-03-08', name: 'Ramazan Bayramı Arefesi', kind: 'arefe' },
  { date: '2027-03-09', name: 'Ramazan Bayramı 1. gün', kind: 'bayram' },
  { date: '2027-03-10', name: 'Ramazan Bayramı 2. gün', kind: 'bayram' },
  { date: '2027-03-11', name: 'Ramazan Bayramı 3. gün', kind: 'bayram' },
  { date: '2027-05-15', name: 'Kurban Bayramı Arefesi', kind: 'arefe' },
  { date: '2027-05-16', name: 'Kurban Bayramı 1. gün', kind: 'bayram' },
  { date: '2027-05-17', name: 'Kurban Bayramı 2. gün', kind: 'bayram' },
  { date: '2027-05-18', name: 'Kurban Bayramı 3. gün', kind: 'bayram' },
  { date: '2027-05-19', name: 'Kurban Bayramı 4. gün', kind: 'bayram' },
  { date: '2027-06-06', name: 'Hicrî Yılbaşı', kind: 'yilbasi' },
  { date: '2027-06-15', name: 'Aşure Günü', kind: 'asure' },
  { date: '2027-08-13', name: 'Mevlid Kandili', kind: 'kandil' },
  { date: '2027-11-29', name: 'Üç Ayların Başlangıcı', kind: 'ucaylar' },
  { date: '2027-12-02', name: 'Regaip Kandili', kind: 'kandil' },
  { date: '2027-12-24', name: 'Miraç Kandili', kind: 'kandil' }
];

export function holyDaysOn(date: DateKey): HolyDay[] {
  return HOLY_DAYS.filter((h) => h.date === date);
}

export function nextHolyDay(from: DateKey, kinds?: HolyKind[]): HolyDay | undefined {
  return HOLY_DAYS.filter((h) => h.date >= from && (!kinds || kinds.includes(h.kind))).sort((a, b) =>
    a.date.localeCompare(b.date)
  )[0];
}

/** Ramazan'a kalan gün; Ramazan başladıysa ya da bilinmiyorsa null. */
export function daysUntilRamadan(today: DateKey): number | null {
  const r = nextHolyDay(today, ['ramazan']);
  return r ? diffDays(r.date, today) : null;
}

export const HICRI_AYLAR = [
  'Muharrem', 'Safer', 'Rebîülevvel', 'Rebîülâhir', 'Cemâziyelevvel', 'Cemâziyelâhir',
  'Receb', 'Şaban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce'
];

/**
 * Diyanet takviminden doğrulanmış ay başları. Bu aralıkta Hicri tarih bu
 * tablodan, dışında ise yaklaşık (aritmetik) takvimden hesaplanır.
 */
const KNOWN_MONTH_STARTS: { date: DateKey; year: number; month: number }[] = [
  { date: '2026-12-10', year: 1448, month: 7 },
  { date: '2027-01-09', year: 1448, month: 8 },
  { date: '2027-02-08', year: 1448, month: 9 },
  { date: '2027-03-09', year: 1448, month: 10 },
  { date: '2027-05-07', year: 1448, month: 12 },
  { date: '2027-06-06', year: 1449, month: 1 },
  { date: '2027-11-29', year: 1449, month: 7 }
];

export interface HijriDate {
  year: number;
  month: number; // 1–12
  day: number;
  approximate: boolean;
}

/** Aritmetik (tablo) Hicri takvim; Diyanet'ten 1–2 gün sapabilir. */
function islamicToJd(y: number, m: number, d: number): number {
  return d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + 1948439.5 - 1;
}

function tabularHijri(date: DateKey, dayShift: number): { year: number; month: number; day: number } {
  const [y, m, d] = date.split('-').map(Number);
  const jd = Math.floor(Date.UTC(y, m - 1, d) / 86400000) + 2440587.5 + dayShift;
  const year = Math.floor((30 * (jd - 1948439.5) + 10646) / 10631);
  const month = Math.min(12, Math.ceil((jd - (29 + islamicToJd(year, 1, 1))) / 29.5) + 1);
  const day = jd - islamicToJd(year, month, 1) + 1;
  return { year, month, day: Math.round(day) };
}

/** Tablo takvimi Diyanet'in bilinen bir ay başına (1 Receb 1448 = 10 Aralık 2026) oturtan kaydırma */
const TABULAR_SHIFT = (() => {
  for (const shift of [-2, -1, 0, 1, 2]) {
    const h = tabularHijri('2026-12-10', shift);
    if (h.year === 1448 && h.month === 7 && h.day === 1) return shift;
  }
  return 0;
})();

export function hijriDate(date: DateKey): HijriDate {
  const known = [...KNOWN_MONTH_STARTS].reverse().find((k) => k.date <= date);
  if (known) {
    const day = diffDays(date, known.date) + 1;
    if (day <= 30) {
      const nextKnown = KNOWN_MONTH_STARTS.find((k) => k.date > known.date);
      const sure = !!nextKnown && nextKnown.year * 12 + nextKnown.month === known.year * 12 + known.month + 1;
      if (sure || day <= 29) return { year: known.year, month: known.month, day, approximate: !sure };
    }
  }
  return { ...tabularHijri(date, TABULAR_SHIFT), approximate: true };
}

/**
 * Hicrî gün kesin mi? Ay başı Diyanet takviminden biliniyorsa ayın ilk 29 günü kesindir
 * (her ay en az 29 gün çeker); 30. gün ancak sonraki ay başı da biliniyorsa kesindir.
 */
export function hicriKesin(date: DateKey): boolean {
  const h = hijriDate(date);
  if (!h.approximate) return true;
  const known = [...KNOWN_MONTH_STARTS].reverse().find((k) => k.date <= date);
  return !!known && known.year === h.year && known.month === h.month && h.day <= 29;
}

export function formatHijri(h: HijriDate): string {
  return `${h.day} ${HICRI_AYLAR[h.month - 1]} ${h.year}`;
}

export interface RamadanRange {
  /** Ramazan'ın ilk günü (ilk sahur bu sabah) */
  start: DateKey;
  /** Son oruç günü (bayram arefesi) */
  end: DateKey;
  days: number;
  hijriYear: number;
}

/**
 * Şu anki ya da sıradaki Ramazan. Bitiş, Ramazan Bayramı'nın 1. gününden önceki gündür.
 * Takvimde yoksa null.
 */
export function ramadanFor(today: DateKey, holy: HolyDay[] = HOLY_DAYS): RamadanRange | null {
  const starts = holy.filter((h) => h.kind === 'ramazan').map((h) => h.date).sort();
  for (const start of starts) {
    const bayram = holy
      .filter((h) => h.kind === 'bayram' && h.date > start)
      .map((h) => h.date)
      .sort()[0];
    if (!bayram) continue;
    const end = addDays(bayram, -1);
    if (end < today) continue;
    return { start, end, days: diffDays(end, start) + 1, hijriYear: hijriDate(start).year };
  }
  return null;
}

/** Bu gün Ramazan'da mı (oruç günü). */
export function isRamadanDay(date: DateKey, holy: HolyDay[] = HOLY_DAYS): boolean {
  const r = ramadanFor(date, holy);
  return !!r && r.start <= date && date <= r.end;
}

/** Kandil gecesi için hatırlatma günü: kandilden bir gün önce. */
export function eveOf(h: HolyDay): DateKey {
  return addDays(h.date, -1);
}

/** Bugün ya da yarın kandil varsa adı ("Regaip"); yoksa null */
export function yakinKandil(bugun: DateKey): string | null {
  for (const d of [bugun, addDays(bugun, 1)]) {
    const k = holyDaysOn(d).find((h) => h.kind === 'kandil');
    if (k) return k.name.replace(/ Kandili$/, '');
  }
  return null;
}
