/**
 * Namaz ve kaza takibi. Kayıtlar yalnızca telefonda tutulur.
 */
import type { KazaHesapGirdisi, KazaTakip } from './kaza';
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
  /** Gün gün kılınan kaza sayısı (son 60 gün; günlük hedef ve Ağacım için) */
  kazaGunleri?: Record<DateKey, number>;
  /** Günde kaç kaza kılmak istiyor (teşvik hesabı) */
  kazaHedef?: number;
  /** Kaza hesabı yazıldıktan sonra açılır: işaretlenmeyen vakitler gün sonunda kazaya eklenir */
  kazaTakip?: KazaTakip | null;
  /** Gün sonunda kendiliğinden kazaya eklenen vakitler (son 60 gün; "kıldım" denirse geri alınır) */
  kazayaEklenen?: Record<DateKey, KazaId[]>;
  /** Kadınlar: namazdan muaf olunan günler (o günün vakitleri kazaya eklenmez; son 400 gün) */
  ozelGunler?: Record<DateKey, true>;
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
  | { type: 'kazaKildim'; id: KazaId; date?: DateKey }
  | { type: 'kazaDegistir'; id: KazaId; delta: number }
  | { type: 'kazaAyarla'; counts: Partial<Record<KazaId, number>> }
  | { type: 'yukle'; state: TrackingState }
  /** Kaza hesabını yazar ve gün sonu takibini başlatır */
  | { type: 'kazaHesabiUygula'; counts: Record<KazaId, number>; bugun: DateKey; girdi: KazaHesapGirdisi }
  | { type: 'kazaTakipKapat' }
  /** İşlenen günler: ekle=true ise eksik vakitler kazaya eklenir, false ise yalnızca işlendi sayılır */
  | { type: 'kazayaIsle'; gunler: { date: DateKey; eksik: KazaId[] }[]; ekle: boolean }
  | { type: 'ozelGun'; date: DateKey; value: boolean }
  /** Bir günün kendiliğinden eklenen kazalarını geri alır (ör. o gün özel gündeydi) */
  | { type: 'ekleneniGeriAl'; date: DateKey; ozelGun?: boolean }
  | { type: 'kazaHedef'; gunluk: number };

/** Kayıtta en çok son `n` gün kalsın */
function sonGunler<T>(r: Record<DateKey, T>, n: number): Record<DateKey, T> {
  const keys = Object.keys(r).sort();
  if (keys.length <= n) return r;
  const out: Record<DateKey, T> = {};
  for (const k of keys.slice(-n)) out[k] = r[k];
  return out;
}

export function trackingReducer(state: TrackingState, action: TrackingAction): TrackingState {
  switch (action.type) {
    case 'yukle': {
      const y = action.state;
      return {
        version: 1,
        days: { ...y.days },
        kaza: { ...EMPTY_TRACKING.kaza, ...y.kaza },
        kazaDone: y.kazaDone ?? 0,
        kazaGunleri: y.kazaGunleri,
        kazaHedef: y.kazaHedef,
        kazaTakip: y.kazaTakip ?? null,
        kazayaEklenen: y.kazayaEklenen,
        ozelGunler: y.ozelGunler
      };
    }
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
      // Gün sonunda kazaya eklenmiş bir vakit sonradan "kıldım" diye işaretlenirse kazadan düşülür
      const eklenen = state.kazayaEklenen?.[action.date];
      if (action.value && eklenen?.includes(action.namaz)) {
        const geri: KazaId[] = action.namaz === 'yatsi' && eklenen.includes('vitir') ? ['yatsi', 'vitir'] : [action.namaz];
        const kaza = { ...state.kaza };
        for (const id of geri) kaza[id] = Math.max(0, kaza[id] - 1);
        const kalan = eklenen.filter((x) => !geri.includes(x));
        const kazayaEklenen = { ...state.kazayaEklenen };
        if (kalan.length) kazayaEklenen[action.date] = kalan;
        else delete kazayaEklenen[action.date];
        return { ...state, days, kaza, kazayaEklenen };
      }
      return { ...state, days };
    }
    case 'kazaKildim': {
      if (state.kaza[action.id] <= 0) return state;
      const kazaGunleri = action.date ? sonGunler({ ...state.kazaGunleri, [action.date]: (state.kazaGunleri?.[action.date] ?? 0) + 1 }, 60) : state.kazaGunleri;
      return {
        ...state,
        kaza: { ...state.kaza, [action.id]: state.kaza[action.id] - 1 },
        kazaDone: state.kazaDone + 1,
        kazaGunleri
      };
    }
    case 'kazaHesabiUygula': {
      const kaza = { ...state.kaza };
      for (const id of KAZA_IDS) kaza[id] = Math.max(0, Math.round(action.counts[id] ?? 0));
      return {
        ...state,
        kaza,
        kazaTakip: {
          baslangic: action.bugun,
          islenen: addDays(action.bugun, -1),
          cinsiyet: action.girdi.cinsiyet,
          vitir: action.girdi.vitir,
          girdi: action.girdi
        }
      };
    }
    case 'kazaTakipKapat':
      return state.kazaTakip ? { ...state, kazaTakip: null } : state;
    case 'kazayaIsle': {
      const t = state.kazaTakip;
      if (!t || action.gunler.length === 0) return state;
      const kaza = { ...state.kaza };
      let kazayaEklenen = { ...state.kazayaEklenen };
      let son = t.islenen;
      for (const g of action.gunler) {
        if (t.islenen && g.date <= t.islenen) continue; // iki kez eklenmesin
        if (action.ekle && g.eksik.length) {
          for (const id of g.eksik) kaza[id] += 1;
          kazayaEklenen[g.date] = [...g.eksik];
        }
        if (!son || g.date > son) son = g.date;
      }
      kazayaEklenen = sonGunler(kazayaEklenen, 60);
      return { ...state, kaza, kazayaEklenen, kazaTakip: { ...t, islenen: son } };
    }
    case 'ozelGun': {
      const ozelGunler = { ...state.ozelGunler };
      if (action.value) ozelGunler[action.date] = true;
      else delete ozelGunler[action.date];
      return { ...state, ozelGunler: sonGunler(ozelGunler, 400) };
    }
    case 'ekleneniGeriAl': {
      const eklenen = state.kazayaEklenen?.[action.date] ?? [];
      const kaza = { ...state.kaza };
      for (const id of eklenen) kaza[id] = Math.max(0, kaza[id] - 1);
      const kazayaEklenen = { ...state.kazayaEklenen };
      delete kazayaEklenen[action.date];
      const ozelGunler = action.ozelGun ? sonGunler({ ...state.ozelGunler, [action.date]: true as const }, 400) : state.ozelGunler;
      return { ...state, kaza, kazayaEklenen, ozelGunler };
    }
    case 'kazaHedef':
      return { ...state, kazaHedef: Math.max(1, Math.min(100, Math.round(action.gunluk))) };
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
