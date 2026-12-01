/**
 * Ağacım: 7 aşama ve günlük yaprak kuralları (docs/plan-agac-temalar-plus.md).
 *
 * - Ağaç hiç küçülmez, solmaz; seri zorunluluğu yoktur.
 * - Her gün üç alan var: namaz, okuma, zikir. Her biri en fazla 5 yaprak verir (günde en fazla 15).
 * - Yaprak yalnızca o günün işaretleriyle gelir. Geçmiş günü sonradan işaretlemek yaprak vermez.
 * - Aynı gün geri alınan "Kıldım" o günün yaprağını da geri alır; biten günün yaprağı kalıcıdır.
 * - Yaprak satın alınamaz; Plus yaprak vermez.
 */
import { DateKey } from './time';

export type TreeStage = 'tohum' | 'filiz' | 'fidan' | 'genc' | 'olgun' | 'ulu' | 'asirlik';

export interface StageDef {
  id: TreeStage;
  name: string;
  /** Bu aşamaya geçmek için gereken toplam yaprak */
  min: number;
}

export const TREE_STAGES: StageDef[] = [
  { id: 'tohum', name: 'Tohum', min: 0 },
  { id: 'filiz', name: 'Filiz', min: 15 },
  { id: 'fidan', name: 'Fidan', min: 60 },
  { id: 'genc', name: 'Genç ağaç', min: 150 },
  { id: 'olgun', name: 'Olgun ağaç', min: 300 },
  { id: 'ulu', name: 'Ulu ağaç', min: 480 },
  { id: 'asirlik', name: 'Asırlık ağaç', min: 700 }
];

export function stageIndex(stage: TreeStage): number {
  return TREE_STAGES.findIndex((s) => s.id === stage);
}

export function treeStage(leaves: number): TreeStage {
  let out: TreeStage = 'tohum';
  for (const s of TREE_STAGES) if (leaves >= s.min) out = s.id;
  return out;
}

export interface TreeProgress {
  stage: StageDef;
  /** Sıradaki aşama; Asırlık ağaçta null */
  next: StageDef | null;
  /** Sıradaki aşamaya kalan yaprak */
  toNext: number;
  /** Bu aşamadan sıradakine ilerleme (0–1) */
  ratio: number;
}

export function treeProgress(leaves: number): TreeProgress {
  const i = stageIndex(treeStage(leaves));
  const stage = TREE_STAGES[i];
  const next = TREE_STAGES[i + 1] ?? null;
  if (!next) return { stage, next, toNext: 0, ratio: 1 };
  return { stage, next, toNext: next.min - leaves, ratio: (leaves - stage.min) / (next.min - stage.min) };
}

// ---------------------------------------------------------------------------
// Yapraklar

/** Her alanın günlük yaprak sınırı */
export const LEAF_CAP = 5;
export const DAILY_LEAF_MAX = 3 * LEAF_CAP;

export interface LeafState {
  version: 1;
  /** Biten günlerden biriken yaprak */
  banked: number;
  /** Aşağıdaki sayıların ait olduğu gün */
  day: DateKey | null;
  /** O günün vakitlerinden kılındı işaretlenenler (takipten gelir) */
  namaz: number;
  /** O gün kılınan kaza namazı */
  kaza: number;
  /** O gün okunan sure, dua ya da hatim bölümü */
  okuma: number;
  /** O gün tamamlanan zikir turu */
  zikir: number;
}

export const EMPTY_LEAVES: LeafState = { version: 1, banked: 0, day: null, namaz: 0, kaza: 0, okuma: 0, zikir: 0 };

export interface DayLeaves {
  namaz: number;
  okuma: number;
  zikir: number;
  total: number;
}

const NO_LEAVES: DayLeaves = { namaz: 0, okuma: 0, zikir: 0, total: 0 };

/** State'teki günün yaprakları */
export function dayLeaves(s: LeafState): DayLeaves {
  const namaz = Math.min(LEAF_CAP, s.namaz + s.kaza);
  const okuma = s.okuma > 0 ? LEAF_CAP : 0;
  const zikir = s.zikir > 0 ? LEAF_CAP : 0;
  return { namaz, okuma, zikir, total: namaz + okuma + zikir };
}

/** Bugünün yaprakları (state henüz bugüne geçmediyse sıfır) */
export function todayLeaves(s: LeafState, today: DateKey): DayLeaves {
  return s.day === today ? dayLeaves(s) : NO_LEAVES;
}

export function totalLeaves(s: LeafState): number {
  return s.banked + dayLeaves(s).total;
}

export type LeafAction =
  /** Bugünün kaç vakti kılındı işaretli (takip değiştikçe gönderilir) */
  | { type: 'namaz'; today: DateKey; count: number }
  | { type: 'kaza'; today: DateKey }
  | { type: 'okuma'; today: DateKey }
  | { type: 'zikir'; today: DateKey }
  /** Telefondaki kayıttan yükleme; kayıt yoksa eski sürümün yaprak sayısı (legacy) taşınır */
  | { type: 'yukle'; state: unknown; legacy?: number }
  /** Yedekten geri yükleme: yedekteki toplam yaprak */
  | { type: 'geriYukle'; leaves: number; today: DateKey; namazToday: number };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const count = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

/** Yeni güne geçilince önceki günün yaprakları bankaya yazılır. */
function roll(s: LeafState, today: DateKey): LeafState {
  if (s.day === today) return s;
  return { ...s, banked: s.banked + dayLeaves(s).total, day: today, namaz: 0, kaza: 0, okuma: 0, zikir: 0 };
}

export function leafReducer(state: LeafState, action: LeafAction): LeafState {
  switch (action.type) {
    case 'namaz': {
      const s = roll(state, action.today);
      const n = Math.min(LEAF_CAP, count(action.count));
      return n === s.namaz ? s : { ...s, namaz: n };
    }
    case 'kaza': {
      const s = roll(state, action.today);
      return { ...s, kaza: s.kaza + 1 };
    }
    case 'okuma': {
      const s = roll(state, action.today);
      return { ...s, okuma: s.okuma + 1 };
    }
    case 'zikir': {
      const s = roll(state, action.today);
      return { ...s, zikir: s.zikir + 1 };
    }
    case 'yukle': {
      const v = action.state as Partial<LeafState> | null;
      if (!v || typeof v !== 'object' || v.version !== 1) return { ...EMPTY_LEAVES, banked: count(action.legacy) };
      return {
        version: 1,
        banked: count(v.banked),
        day: typeof v.day === 'string' && DATE_RE.test(v.day) ? v.day : null,
        namaz: Math.min(LEAF_CAP, count(v.namaz)),
        kaza: count(v.kaza),
        okuma: count(v.okuma),
        zikir: count(v.zikir)
      };
    }
    case 'geriYukle': {
      const namaz = Math.min(LEAF_CAP, count(action.namazToday));
      return { ...EMPTY_LEAVES, banked: Math.max(0, count(action.leaves) - namaz), day: action.today, namaz };
    }
  }
}
