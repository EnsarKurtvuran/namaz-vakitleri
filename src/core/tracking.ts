/**
 * Namaz ve kaza takibi. Kayıtlar yalnızca telefonda tutulur.
 */
import { NAMAZ_IDS, NamazId } from './prayer';
import { addDays, DateKey } from './time';

export type KazaId = NamazId | 'vitir';
export const KAZA_IDS: KazaId[] = ['sabah', 'ogle', 'ikindi', 'aksam', 'yatsi', 'vitir'];

export interface TrackingState {
  version: 1;
  /** Gün gün kılınan vakitler */
  days: Record<DateKey, Partial<Record<NamazId, true>>>;
  /** Kalan kaza sayıları */
  kaza: Record<KazaId, number>;
  /** Bugüne kadar kılınan kaza toplamı (moral için, isteğe bağlı gösterilir) */
  kazaDone: number;
}

export const EMPTY_TRACKING: TrackingState = {
  version: 1,
  days: {},
  kaza: { sabah: 0, ogle: 0, ikindi: 0, aksam: 0, yatsi: 0, vitir: 0 },
  kazaDone: 0
};

export type TrackingAction =
  | { type: 'toggle'; date: DateKey; namaz: NamazId }
  | { type: 'set'; date: DateKey; namaz: NamazId; value: boolean }
  | { type: 'kazaKildim'; id: KazaId }
  | { type: 'kazaDegistir'; id: KazaId; delta: number }
  | { type: 'kazaAyarla'; counts: Partial<Record<KazaId, number>> }
  | { type: 'yukle'; state: TrackingState };

export function trackingReducer(state: TrackingState, action: TrackingAction): TrackingState {
  switch (action.type) {
    case 'yukle':
      return {
        version: 1,
        days: { ...action.state.days },
        kaza: { ...EMPTY_TRACKING.kaza, ...action.state.kaza },
        kazaDone: action.state.kazaDone ?? 0
      };
    case 'toggle': {
      const current = !!state.days[action.date]?.[action.namaz];
      return trackingReducer(state, { type: 'set', date: action.date, namaz: action.namaz, value: !current });
    }
    case 'set': {
      const day = { ...(state.days[action.date] ?? {}) };
      if (action.value) day[action.namaz] = true;
      else delete day[action.namaz];
      const days = { ...state.days };
      if (Object.keys(day).length === 0) delete days[action.date];
      else days[action.date] = day;
      return { ...state, days };
    }
    case 'kazaKildim': {
      if (state.kaza[action.id] <= 0) return state;
      return {
        ...state,
        kaza: { ...state.kaza, [action.id]: state.kaza[action.id] - 1 },
        kazaDone: state.kazaDone + 1
      };
    }
    case 'kazaDegistir': {
      const next = Math.max(0, Math.round(state.kaza[action.id] + action.delta));
      return { ...state, kaza: { ...state.kaza, [action.id]: next } };
    }
    case 'kazaAyarla': {
      const kaza = { ...state.kaza };
      for (const id of KAZA_IDS) {
        const v = action.counts[id];
        if (typeof v === 'number' && Number.isFinite(v)) kaza[id] = Math.max(0, Math.round(v));
      }
      return { ...state, kaza };
    }
  }
}

export function prayedCount(state: TrackingState, date: DateKey): number {
  return NAMAZ_IDS.filter((n) => state.days[date]?.[n]).length;
}

/** Son 7 gün (bugün dahil) */
export function weekSummary(state: TrackingState, today: DateKey): { date: DateKey; count: number }[] {
  const out: { date: DateKey; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = addDays(today, -i);
    out.push({ date, count: prayedCount(state, date) });
  }
  return out;
}

export function kazaTotal(state: TrackingState): number {
  return KAZA_IDS.reduce((sum, id) => sum + state.kaza[id], 0);
}

/**
 * Kaza tahmini: kaç yıl, ay ve gün kılınmadıysa her vakit için o kadar gün.
 * Vitir isteğe bağlıdır (Hanefî mezhebinde vacip).
 * `excludedDaysPerMonth`: kişinin ayda namazdan muaf olduğu gün sayısı.
 */
export function estimateKaza(input: {
  years: number;
  months: number;
  days: number;
  includeVitir: boolean;
  excludedDaysPerMonth?: number;
}): Record<KazaId, number> {
  const totalMonths = Math.max(0, input.years) * 12 + Math.max(0, input.months);
  const rawDays = Math.max(0, input.years) * 365 + Math.max(0, input.months) * 30 + Math.max(0, input.days);
  const excluded = Math.round(totalMonths * Math.max(0, input.excludedDaysPerMonth ?? 0));
  const n = Math.max(0, rawDays - excluded);
  return { sabah: n, ogle: n, ikindi: n, aksam: n, yatsi: n, vitir: input.includeVitir ? n : 0 };
}
