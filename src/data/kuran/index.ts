/**
 * Kur'an metni: 114 sure, her biri ayet dizisi (Osmanî yazım, değiştirilmeden).
 * Kaynak ve doğrulama: KAYNAK.md
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports
export const METIN: string[][] = require('./metin.json');

/** Bir ayetin metni ya da kelime sırasıyla bir bölümü */
export function ayetMetni(sure: number, ayet: number, kirp?: { bas: number; son?: number }): string {
  const t = METIN[sure - 1]?.[ayet - 1] ?? '';
  return kirp ? t.split(' ').slice(kirp.bas, kirp.son).join(' ') : t;
}

export const KAYNAK_NOTU = "Arapça metin: Tanzil Projesi (tanzil.net) · QUL";
