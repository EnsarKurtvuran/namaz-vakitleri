/**
 * Ağacım sahnesi (docs/plan-agac-temalar-plus.md):
 * gökyüzü o günün gerçek namaz vakitlerine, ağaç gerçek mevsime göre değişir;
 * kandil gecelerinde dallarda kandiller yanar, Ramazan'da mahya, bayramda süs çıkar.
 */
import { HOLY_DAYS, HolyDay, isRamadanDay } from './calendar';
import { DayTimes } from './prayer';
import { addDays, DateKey, parseDateKey } from './time';
import { stageIndex, TreeStage } from './tree';

export type SkyPhase = 'safak' | 'gunduz' | 'ikindi' | 'aksam' | 'gece';
export type Season = 'ilkbahar' | 'yaz' | 'sonbahar' | 'kis';

export const SKY_NAMES: Record<SkyPhase, string> = {
  safak: 'Şafak',
  gunduz: 'Gündüz',
  ikindi: 'İkindi ışığı',
  aksam: 'Gün batımı',
  gece: 'Gece'
};

/**
 * İmsak → Güneş: şafak · Güneş → İkindi: gündüz · İkindi → Akşam: ikindi ışığı ·
 * Akşam → Yatsı: gün batımı · Yatsı → İmsak: gece.
 */
export function skyPhase(times: DayTimes['times'], minutes: number): SkyPhase {
  if (minutes < times.imsak || minutes >= times.yatsi) return 'gece';
  if (minutes < times.gunes) return 'safak';
  if (minutes < times.ikindi) return 'gunduz';
  if (minutes < times.aksam) return 'ikindi';
  return 'aksam';
}

export function season(date: DateKey): Season {
  const m = parseDateKey(date).month;
  if (m >= 3 && m <= 5) return 'ilkbahar';
  if (m >= 6 && m <= 8) return 'yaz';
  if (m >= 9 && m <= 11) return 'sonbahar';
  return 'kis';
}

export interface Scene {
  phase: SkyPhase;
  season: Season;
  /** Kandil ya da Kadir gecesi: dallarda kandiller */
  kandil: boolean;
  /** Ramazan günü: mahya */
  ramazan: boolean;
  /** Bayram günü: süs */
  bayram: boolean;
}

const GECE: HolyDay['kind'][] = ['kandil', 'kadir'];

/**
 * Kandil gecesi, takvimde yazan günün akşamı başlar ve ertesi gün imsakta biter.
 */
export function sceneFor(date: DateKey, minutes: number, times: DayTimes['times'], holy: HolyDay[] = HOLY_DAYS): Scene {
  const isNight = (d: DateKey) => holy.some((h) => GECE.includes(h.kind) && h.date === d);
  return {
    phase: skyPhase(times, minutes),
    season: season(date),
    kandil: (isNight(date) && minutes >= times.aksam) || (isNight(addDays(date, -1)) && minutes < times.imsak),
    ramazan: isRamadanDay(date, holy),
    bayram: holy.some((h) => h.kind === 'bayram' && h.date === date)
  };
}

/** Ağaç büyüdükçe kuşlar birer birer konar: Genç ağaçta 1, Asırlık ağaçta 4. */
export function birdCount(stage: TreeStage): number {
  return Math.max(0, stageIndex(stage) - 2);
}
