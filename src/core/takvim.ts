/**
 * Vakit takvimi: aylık ve yıllık tablolar, imsakiye ve PDF için HTML.
 * Saf fonksiyonlar; vakitleri `getDay` ile alır.
 */
import { holyDaysOn, ramadanFor } from './calendar';
import { DayTimes, PRAYER_IDS } from './prayer';
import { addDays, AYLAR, dateKey, dayOfWeek, DateKey, diffDays, minutesToHHMM, parseDateKey } from './time';

export const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
export const AY_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

export interface TakvimRow {
  date: DateKey;
  day: number;
  weekday: string;
  /** Kandil, bayram gibi günün adı (kısa) */
  holy: string | null;
  times: string[]; // İmsak, Güneş, Öğle, İkindi, Akşam, Yatsı
}

type GetDay = (date: DateKey) => DayTimes;

/** "Regaip Kandili" → "Regaip", "Ramazan Bayramı 1. gün" → "Bayram" */
export function shortHolyName(name: string): string {
  if (/Kandili$/.test(name)) return name.replace(/ Kandili$/, '');
  if (/Bayramı \d\. gün$/.test(name)) return 'Bayram';
  if (/Arefesi$/.test(name)) return 'Arefe';
  if (name === 'Kadir Gecesi') return 'Kadir';
  if (name.startsWith('Ramazan')) return 'Ramazan';
  if (name.startsWith('Üç Ayların')) return 'Üç aylar';
  return name;
}

export function dayRow(getDay: GetDay, date: DateKey): TakvimRow {
  const d = getDay(date);
  const holy = holyDaysOn(date);
  // Aynı güne denk gelen kandil, üç aylar başlangıcından önce gösterilir.
  const named = holy.find((h) => h.kind === 'kandil') ?? holy[0];
  return {
    date,
    day: parseDateKey(date).day,
    weekday: GUN_KISA[dayOfWeek(date)],
    holy: named ? shortHolyName(named.name) : null,
    times: PRAYER_IDS.map((id) => minutesToHHMM(d.times[id]))
  };
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function monthRows(getDay: GetDay, year: number, month: number): TakvimRow[] {
  const rows: TakvimRow[] = [];
  for (let d = 1; d <= daysInMonth(year, month); d++) rows.push(dayRow(getDay, dateKey(year, month, d)));
  return rows;
}

/** Yıllık görünüm: her ayın 1'i */
export function yearSummary(getDay: GetDay, year: number): TakvimRow[] {
  return Array.from({ length: 12 }, (_, i) => dayRow(getDay, dateKey(year, i + 1, 1)));
}

export function monthLabel(year: number, month: number): string {
  return `${AYLAR[month - 1]} ${year}`;
}

export interface ImsakiyeRow {
  n: number;
  date: DateKey;
  label: string; // "8 Şub Pzt"
  imsak: string;
  iftar: string;
  holy: string | null;
}

export function imsakiye(getDay: GetDay, today: DateKey): { start: DateKey; end: DateKey; hijriYear: number; rows: ImsakiyeRow[] } | null {
  const r = ramadanFor(today);
  if (!r) return null;
  const rows: ImsakiyeRow[] = [];
  for (let i = 0; i < r.days; i++) {
    const date = addDays(r.start, i);
    const d = getDay(date);
    const { day, month } = parseDateKey(date);
    const holy = holyDaysOn(date).find((h) => h.kind === 'kadir' || h.kind === 'arefe');
    rows.push({
      n: i + 1,
      date,
      label: `${day} ${AY_KISA[month - 1]} ${GUN_KISA[dayOfWeek(date)]}`,
      imsak: minutesToHHMM(d.times.imsak),
      iftar: minutesToHHMM(d.times.aksam),
      holy: holy ? shortHolyName(holy.name) : null
    });
  }
  return { start: r.start, end: r.end, hijriYear: r.hijriYear, rows };
}

/** Ramazan'a kalan gün (Ramazan içindeyse 0). */
export function daysUntil(date: DateKey, today: DateKey): number {
  return Math.max(0, diffDays(date, today));
}

// ---------- PDF ----------

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const PDF_STYLE = `
  @page { size: A4; margin: 14mm 12mm; }
  body { font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #14201B; margin: 0; }
  h1 { font-size: 18pt; margin: 0 0 2pt; }
  .sub { font-size: 10pt; color: #55605B; margin: 0 0 8pt; }
  table { width: 100%; border-collapse: collapse; font-size: 10.5pt; font-variant-numeric: tabular-nums; }
  th { background: #EEF0EC; color: #55605B; font-weight: 600; padding: 4pt 3pt; text-align: center; }
  td { padding: 3pt; text-align: center; border-top: 0.5pt solid #DADFD8; }
  td.g { text-align: left; white-space: nowrap; }
  tr.h td { background: #FDF3E3; font-weight: 600; }
  .ay { page-break-after: always; }
  .ay:last-child { page-break-after: auto; }
  .not { font-size: 9pt; color: #55605B; margin-top: 8pt; }
`;

export interface PdfMonth {
  title: string;
  rows: TakvimRow[];
}

/** Aylık ya da yıllık vakit takvimini yazdırılabilir HTML olarak verir (her ay ayrı sayfa). */
export function calendarHtml(opts: { placeName: string; months: PdfMonth[]; sourceNote: string; appName: string }): string {
  const pages = opts.months
    .map(
      (m) => `
  <section class="ay">
    <h1>${esc(m.title)}</h1>
    <p class="sub">${esc(opts.placeName)} · ${esc(opts.sourceNote)}</p>
    <table>
      <thead><tr><th>Gün</th><th>İmsak</th><th>Güneş</th><th>Öğle</th><th>İkindi</th><th>Akşam</th><th>Yatsı</th></tr></thead>
      <tbody>
${m.rows
  .map(
    (r) =>
      `        <tr${r.holy ? ' class="h"' : ''}><td class="g">${r.day} ${esc(r.holy ?? r.weekday)}</td>${r.times.map((t) => `<td>${t}</td>`).join('')}</tr>`
  )
  .join('\n')}
      </tbody>
    </table>
    <p class="not">${esc(opts.appName)} uygulamasından alındı.</p>
  </section>`
    )
    .join('\n');
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${esc(opts.months[0]?.title ?? 'Vakit takvimi')}</title><style>${PDF_STYLE}</style></head><body>${pages}</body></html>`;
}

export function imsakiyeHtml(opts: { placeName: string; hijriYear: number; rows: ImsakiyeRow[]; sourceNote: string; appName: string }): string {
  const body = opts.rows
    .map(
      (r) =>
        `<tr${r.holy ? ' class="h"' : ''}><td>${r.n}</td><td class="g">${esc(r.label)}${r.holy ? ' · ' + esc(r.holy) : ''}</td><td>${r.imsak}</td><td>${r.iftar}</td></tr>`
    )
    .join('\n');
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Ramazan İmsakiyesi ${opts.hijriYear}</title><style>${PDF_STYLE}</style></head><body>
  <h1>Ramazan İmsakiyesi ${opts.hijriYear}</h1>
  <p class="sub">${esc(opts.placeName)} · ${esc(opts.sourceNote)}</p>
  <table><thead><tr><th>Gün</th><th>Tarih</th><th>İmsak</th><th>İftar</th></tr></thead><tbody>
${body}
  </tbody></table>
  <p class="not">${esc(opts.appName)} uygulamasından alındı.</p>
</body></html>`;
}
