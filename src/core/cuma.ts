/**
 * Cuma mesajının görüneceği zaman: hicrî gün akşam ezanıyla başladığı için Cuma, Perşembe akşam
 * ezanıyla başlar ve Cuma akşam ezanında biter (sahibinin kararı, KARARLAR.md).
 */
import { addDays, DateKey, dayOfWeek, parseDateKey } from './time';

export interface CumaDurumu {
  /** Şu an Cuma mesajı görünsün mü */
  acik: boolean;
  /** Hangi Cuma (Perşembe akşamıysa ertesi gün) */
  cuma: DateKey | null;
}

/** `aksam`: o günün akşam vakti (gece yarısından dakika) */
export function cumaDurumu(date: DateKey, dakika: number, aksam: number): CumaDurumu {
  const gun = dayOfWeek(date);
  if (gun === 4 && dakika >= aksam) return { acik: true, cuma: addDays(date, 1) };
  if (gun === 5 && dakika < aksam) return { acik: true, cuma: date };
  return { acik: false, cuma: null };
}

/** Haftanın mesajı: Perşembe akşamı ve Cuma günü aynı mesaj görünür, her hafta sıradaki gelir */
export function haftaninOgesi<T>(liste: T[], cuma: DateKey): T {
  const { year, month, day } = parseDateKey(cuma);
  const hafta = Math.floor(Date.UTC(year, month - 1, day) / 86400000 / 7);
  return liste[((hafta % liste.length) + liste.length) % liste.length];
}
