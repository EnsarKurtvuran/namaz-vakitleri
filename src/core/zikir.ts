/**
 * Zikirmatik: zikirler, sayaç ve günlük toplam.
 * Kayıt telefonda kalır; günlük toplamlar ileride Ağacım görevleri için kullanılır.
 */
import { DateKey } from './time';

export interface Zikir {
  id: string;
  name: string;
  target: number;
}

export const ZIKIRS: Zikir[] = [
  { id: 'subhanallah', name: 'Sübhânallah', target: 33 },
  { id: 'elhamdulillah', name: 'Elhamdülillâh', target: 33 },
  { id: 'allahuekber', name: 'Allâhu ekber', target: 33 },
  { id: 'tevhid', name: 'Lâ ilâhe illallah', target: 100 },
  { id: 'subhanallahilazim', name: "Sübhânallâhi'l-azîm ve bihamdihî", target: 33 }
];

export interface ZikirState {
  version: 1;
  date: DateKey;
  idx: number;
  count: number;
  tur: number;
  /** Gün gün toplam sayım (son 400 gün) */
  totals: Record<DateKey, number>;
}

export function emptyZikir(date: DateKey): ZikirState {
  return { version: 1, date, idx: 0, count: 0, tur: 1, totals: {} };
}

export type ZikirAction =
  | { type: 'tap'; date: DateKey }
  | { type: 'pick'; idx: number }
  | { type: 'reset' }
  | { type: 'yukle'; state: ZikirState; date: DateKey };

/** Yeni güne geçildiyse sayaç sıfırlanır, toplamlar korunur. */
function rollDay(state: ZikirState, date: DateKey): ZikirState {
  if (state.date === date) return state;
  return { ...state, date, count: 0, tur: 1 };
}

function trimTotals(totals: Record<DateKey, number>): Record<DateKey, number> {
  const keys = Object.keys(totals).sort();
  if (keys.length <= 400) return totals;
  const out: Record<DateKey, number> = {};
  for (const k of keys.slice(-400)) out[k] = totals[k];
  return out;
}

export function zikirReducer(state: ZikirState, action: ZikirAction): ZikirState {
  switch (action.type) {
    case 'yukle': {
      const s = action.state;
      const idx = Number.isInteger(s?.idx) && s.idx >= 0 && s.idx < ZIKIRS.length ? s.idx : 0;
      const base: ZikirState = {
        version: 1,
        date: typeof s?.date === 'string' ? s.date : action.date,
        idx,
        count: Number.isFinite(s?.count) && s.count >= 0 ? Math.floor(s.count) : 0,
        tur: Number.isFinite(s?.tur) && s.tur >= 1 ? Math.floor(s.tur) : 1,
        totals: s?.totals && typeof s.totals === 'object' ? { ...s.totals } : {}
      };
      return rollDay(base, action.date);
    }
    case 'tap': {
      const s = rollDay(state, action.date);
      const target = ZIKIRS[s.idx].target;
      const next = s.count + 1;
      const totals = trimTotals({ ...s.totals, [action.date]: (s.totals[action.date] ?? 0) + 1 });
      if (next >= target) return { ...s, count: 0, tur: s.tur + 1, totals };
      return { ...s, count: next, totals };
    }
    case 'pick':
      if (action.idx < 0 || action.idx >= ZIKIRS.length) return state;
      return { ...state, idx: action.idx, count: 0, tur: 1 };
    case 'reset':
      return { ...state, count: 0, tur: 1 };
  }
}

/** Son dokunuşla bir tur tamamlandı mı (titreşim için). */
export function completedRound(before: ZikirState, after: ZikirState): boolean {
  return after.tur > before.tur && before.idx === after.idx;
}

export function todayTotal(state: ZikirState, date: DateKey): number {
  return state.totals[date] ?? 0;
}
