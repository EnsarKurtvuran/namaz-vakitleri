/**
 * "Yedeğimi kaydet" ve "Yedekten geri yükle".
 *
 * Hesap olmadığı için kullanıcının kayıtları yalnızca telefonundadır. Yedek,
 * kullanıcının kendisinin saklayacağı bir JSON dosyasıdır (WhatsApp'tan kendine
 * gönderebilir, Drive'a koyabilir). Dosyada konum ya da kimlik bilgisi yoktur.
 */
import { agacDuzelt, AgacKaydi } from './agac';
import { NAMAZ_IDS, NamazId } from './prayer';
import { DEFAULT_SETTINGS, NotificationSettings } from './scheduler';
import { EMPTY_TRACKING, KAZA_IDS, TrackingState } from './tracking';

export const BACKUP_APP = 'vakit';
export const BACKUP_FORMAT = 1;

export interface BackupData {
  tracking: TrackingState;
  settings: NotificationSettings;
  themeId?: string;
  unlockedThemes?: string[];
  readingList?: string[];
  tree?: { leaves: number };
  /** Ağacım: gün gün tamamlanan görevler (yapraklar bundan hesaplanır) */
  agac?: AgacKaydi;
}

export interface BackupFile {
  app: typeof BACKUP_APP;
  format: number;
  exportedAt: string;
  data: BackupData;
}

export function createBackup(data: BackupData, now: Date): string {
  const file: BackupFile = { app: BACKUP_APP, format: BACKUP_FORMAT, exportedAt: now.toISOString(), data };
  return JSON.stringify(file, null, 2);
}

export function backupFileName(now: Date): string {
  return `vakit-yedek-${now.toISOString().slice(0, 10)}.json`;
}

export type RestoreResult =
  | { ok: true; data: BackupData; exportedAt: string }
  | { ok: false; reason: 'okunamadi' | 'baska-dosya' | 'yeni-surum' };

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function readTracking(v: unknown): TrackingState {
  const out: TrackingState = { ...EMPTY_TRACKING, days: {}, kaza: { ...EMPTY_TRACKING.kaza } };
  if (!isObj(v)) return out;
  if (isObj(v.days)) {
    for (const [date, day] of Object.entries(v.days)) {
      if (!DATE_RE.test(date) || !isObj(day)) continue;
      const clean: Partial<Record<NamazId, true>> = {};
      for (const n of NAMAZ_IDS) if (day[n] === true) clean[n] = true;
      if (Object.keys(clean).length) out.days[date] = clean;
    }
  }
  if (isObj(v.kaza)) {
    for (const id of KAZA_IDS) {
      const n = v.kaza[id];
      if (typeof n === 'number' && Number.isFinite(n) && n >= 0) out.kaza[id] = Math.round(n);
    }
  }
  if (typeof v.kazaDone === 'number' && Number.isFinite(v.kazaDone) && v.kazaDone >= 0) out.kazaDone = Math.round(v.kazaDone);
  return out;
}

function readSettings(v: unknown): NotificationSettings {
  const d = DEFAULT_SETTINGS;
  const out: NotificationSettings = {
    prayers: { ...d.prayers },
    remindBeforeMin: d.remindBeforeMin,
    extras: { ...d.extras },
    ramazan: { sahur: { ...d.ramazan.sahur }, iftar: { ...d.ramazan.iftar } }
  };
  if (!isObj(v)) return out;
  if (isObj(v.prayers)) {
    for (const id of Object.keys(d.prayers) as (keyof NotificationSettings['prayers'])[]) {
      const p = v.prayers[id];
      if (isObj(p) && typeof p.on === 'boolean' && (p.sound === 'ezan' || p.sound === 'kisa' || p.sound === 'sessiz')) {
        out.prayers[id] = { on: p.on, sound: p.sound };
      }
    }
  }
  if (typeof v.remindBeforeMin === 'number' && v.remindBeforeMin >= 0 && v.remindBeforeMin <= 120) {
    out.remindBeforeMin = Math.round(v.remindBeforeMin);
  }
  if (isObj(v.extras)) {
    for (const id of Object.keys(d.extras) as (keyof NotificationSettings['extras'])[]) {
      const e = v.extras[id];
      if (isObj(e) && typeof e.on === 'boolean' && typeof e.at === 'number' && e.at >= 0 && e.at < 1440) {
        out.extras[id] = { on: e.on, at: Math.round(e.at) };
      }
    }
  }
  if (isObj(v.ramazan)) {
    const r = v.ramazan;
    if (isObj(r.sahur) && typeof r.sahur.on === 'boolean' && typeof r.sahur.beforeMin === 'number' && r.sahur.beforeMin >= 0 && r.sahur.beforeMin <= 180) {
      out.ramazan.sahur = { on: r.sahur.on, beforeMin: Math.round(r.sahur.beforeMin) };
    }
    if (isObj(r.iftar) && typeof r.iftar.on === 'boolean') out.ramazan.iftar = { on: r.iftar.on };
  }
  return out;
}

export function parseBackup(text: string): RestoreResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'okunamadi' };
  }
  if (!isObj(raw) || raw.app !== BACKUP_APP || !isObj(raw.data)) return { ok: false, reason: 'baska-dosya' };
  if (typeof raw.format !== 'number' || raw.format > BACKUP_FORMAT) return { ok: false, reason: 'yeni-surum' };
  const d = raw.data;
  const data: BackupData = {
    tracking: readTracking(d.tracking),
    settings: readSettings(d.settings)
  };
  if (typeof d.themeId === 'string') data.themeId = d.themeId;
  if (Array.isArray(d.unlockedThemes)) data.unlockedThemes = d.unlockedThemes.filter((x): x is string => typeof x === 'string');
  if (Array.isArray(d.readingList)) data.readingList = d.readingList.filter((x): x is string => typeof x === 'string');
  if (isObj(d.tree) && typeof d.tree.leaves === 'number' && d.tree.leaves >= 0) data.tree = { leaves: Math.round(d.tree.leaves) };
  if (isObj(d.agac)) data.agac = agacDuzelt(d.agac);
  return { ok: true, data, exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : '' };
}

export const RESTORE_MESSAGES: Record<'okunamadi' | 'baska-dosya' | 'yeni-surum', string> = {
  okunamadi: 'Bu dosya okunamadı. Doğru yedek dosyasını seçtiğinden emin ol.',
  'baska-dosya': 'Bu dosya bu uygulamanın yedeği değil.',
  'yeni-surum': 'Bu yedek uygulamanın daha yeni bir sürümüyle alınmış. Önce uygulamayı güncelle.'
};
