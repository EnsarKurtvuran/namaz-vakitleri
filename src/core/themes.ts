/**
 * Renk temaları ve kilit kuralları (docs/plan-agac-temalar-plus.md).
 * Sürüm 1: 3 tema baştan açık, 7 tema "yolculukla" açılır. Yolculuk temaları hiçbir zaman ücretli olmaz.
 * Kilitler ibadet sayısına değil; takvime, davete, kullanılan gün sayısına,
 * ağacın aşamasına ve Kurucu olmaya bağlıdır. Açılan tema hep açık kalır.
 */
import { HolyDay, HOLY_DAYS } from './calendar';
import { DateKey } from './time';
import { stageIndex, TreeStage } from './tree';

export type ThemeUnlock =
  | { type: 'acik' }
  | { type: 'kandil' }
  | { type: 'ramazan' }
  | { type: 'davet'; count: number }
  | { type: 'gun'; count: number }
  | { type: 'agac'; stage: TreeStage }
  | { type: 'kurucu'; until: DateKey };

export type { TreeStage } from './tree';
export { treeStage } from './tree';

export interface ThemeDef {
  id: string;
  name: string;
  accent: string;
  unlock: ThemeUnlock;
  hint: string;
}

export const THEMES: ThemeDef[] = [
  // Baştan açık
  { id: 'zumrut', name: 'Zümrüt', accent: '#0F5A44', unlock: { type: 'acik' }, hint: '' },
  { id: 'lacivert', name: 'Lâcivert', accent: '#1F3A68', unlock: { type: 'acik' }, hint: '' },
  { id: 'bordo', name: 'Bordo', accent: '#7A2E3A', unlock: { type: 'acik' }, hint: '' },
  // Yolculukla açılan
  { id: 'zeytin', name: 'Zeytin', accent: '#4F5D2F', unlock: { type: 'gun', count: 7 }, hint: 'Uygulamayı 7 farklı gün açınca açılır.' },
  { id: 'kandil', name: 'Kandil', accent: '#86600F', unlock: { type: 'kandil' }, hint: 'Kandil gecelerinde açılır ve sonra hep sende kalır.' },
  { id: 'hurma', name: 'Hurma', accent: '#7B4A22', unlock: { type: 'ramazan' }, hint: "Ramazan'ın ilk günü herkese açılır." },
  { id: 'firuze', name: 'Firuze', accent: '#0B6B70', unlock: { type: 'davet', count: 3 }, hint: '3 arkadaşını bir hatme davet edince açılır.' },
  { id: 'lale', name: 'Lale', accent: '#A3324A', unlock: { type: 'agac', stage: 'genc' }, hint: 'Ağacın Genç ağaç olunca açılır.' },
  { id: 'seher', name: 'Seher', accent: '#5A4691', unlock: { type: 'gun', count: 30 }, hint: 'Uygulamayı 30 farklı gün açınca açılır.' },
  { id: 'ebru', name: 'Ebru', accent: '#3E5F7A', unlock: { type: 'kurucu', until: '2027-02-08' }, hint: "8 Şubat'a kadar katılan Kurucular'a özel." }
];

export interface UnlockContext {
  today: DateKey;
  joinedOn: DateKey;
  invites: number;
  activeDays: number;
  treeStage: TreeStage;
  alreadyUnlocked: string[];
  holyDays?: HolyDay[];
}

export function isUnlocked(theme: ThemeDef, ctx: UnlockContext): boolean {
  if (ctx.alreadyUnlocked.includes(theme.id)) return true;
  const holy = ctx.holyDays ?? HOLY_DAYS;
  const u = theme.unlock;
  switch (u.type) {
    case 'acik':
      return true;
    case 'kandil':
      return holy.some((h) => h.kind === 'kandil' && h.date <= ctx.today && h.date >= ctx.joinedOn);
    case 'ramazan':
      return holy.some((h) => h.kind === 'ramazan' && h.date <= ctx.today);
    case 'davet':
      return ctx.invites >= u.count;
    case 'gun':
      return ctx.activeDays >= u.count;
    case 'agac':
      return stageIndex(ctx.treeStage) >= stageIndex(u.stage);
    case 'kurucu':
      return ctx.joinedOn <= u.until;
  }
}

/** Şu an açılan ama daha önce kaydedilmemiş temalar (bir kez "Yeni tema açıldı" göstermek için) */
export function newlyUnlocked(ctx: UnlockContext): ThemeDef[] {
  return THEMES.filter((t) => t.unlock.type !== 'acik' && !ctx.alreadyUnlocked.includes(t.id) && isUnlocked(t, ctx));
}
