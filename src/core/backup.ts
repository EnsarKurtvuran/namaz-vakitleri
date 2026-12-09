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
import type { KazaHesapGirdisi } from './kaza';
import { EMPTY_TRACKING, KAZA_IDS, KazaId, TrackingState } from './tracking';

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
  // Kaza hesabının girdileri (ergenlik tarihi) ve özel günler yedeğe yazılmaz: kişisel bilgidir,
  // geri yüklemede gerekmez (o günler zaten işlenmiştir).
  const { ozelGunler: _o, ...tracking } = data.tracking;
  if (tracking.kazaTakip) {
    const { girdi: _g, ...takip } = tracking.kazaTakip;
    tracking.kazaTakip = takip;
  }
  const file: BackupFile = { app: BACKUP_APP, format: BACKUP_FORMAT, exportedAt: now.toISOString(), data: { ...data, tracking } };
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
  if (isObj(v.kazaGunleri)) {
    const r: Record<string, number> = {};
    for (const [d, n] of Object.entries(v.kazaGunleri)) if (DATE_RE.test(d) && typeof n === 'number' && n > 0 && n < 1000) r[d] = Math.round(n);
    out.kazaGunleri = r;
  }
  if (typeof v.kazaHedef === 'number' && v.kazaHedef >= 1 && v.kazaHedef <= 100) out.kazaHedef = Math.round(v.kazaHedef);
  if (isObj(v.ozelGunler)) {
    const r: Record<string, true> = {};
    for (const [d, x] of Object.entries(v.ozelGunler)) if (DATE_RE.test(d) && x === true) r[d] = true;
    out.ozelGunler = r;
  }
  if (isObj(v.kazayaEklenen)) {
    const r: Record<string, KazaId[]> = {};
    for (const [d, l] of Object.entries(v.kazayaEklenen)) {
      if (!DATE_RE.test(d) || !Array.isArray(l)) continue;
      const ids = l.filter((x): x is KazaId => (KAZA_IDS as string[]).includes(x as string));
      if (ids.length) r[d] = ids;
    }
    out.kazayaEklenen = r;
  }
  const t = v.kazaTakip;
  if (isObj(t) && typeof t.baslangic === 'string' && DATE_RE.test(t.baslangic) && (t.cinsiyet === 'erkek' || t.cinsiyet === 'kadin')) {
    out.kazaTakip = {
      baslangic: t.baslangic,
      islenen: typeof t.islenen === 'string' && DATE_RE.test(t.islenen) ? t.islenen : null,
      cinsiyet: t.cinsiyet,
      vitir: t.vitir !== false,
      girdi: girdiOku(t.girdi)
    };
  }
  return out;
}

function girdiOku(v: unknown): KazaHesapGirdisi | undefined {
  if (!isObj(v)) return undefined;
  if ((v.cinsiyet !== 'erkek' && v.cinsiyet !== 'kadin') || typeof v.baslangic !== 'string' || typeof v.bitis !== 'string') return undefined;
  if (!DATE_RE.test(v.baslangic) || !DATE_RE.test(v.bitis)) return undefined;
  const sayi = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 100 ? Math.round(x) : undefined);
  return { cinsiyet: v.cinsiyet, baslangic: v.baslangic, bitis: v.bitis, vitir: v.vitir !== false, hayizGun: sayi(v.hayizGun), dogumSayisi: sayi(v.dogumSayisi), nifasGun: sayi(v.nifasGun) };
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
      if (isObj(p) && typeof p.on === 'boolean' && (p.sound === 'ezan' || p.sound === 'zil' || p.sound === 'kisa' || p.sound === 'sessiz')) {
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
  if (isObj(v) && typeof v.ezanSessizde === 'boolean') out.ezanSessizde = v.ezanSessizde;
  if (isObj(v) && typeof v.ezanKapali === 'boolean') out.ezanKapali = v.ezanKapali;
  if (isObj(v) && isObj(v.nafile)) {
    const n = v.nafile;
    const b = (x: unknown) => x === true;
    if (typeof n.at === 'number' && n.at >= 0 && n.at < 1440) {
      out.nafile = { pazartesiPersembe: b(n.pazartesiPersembe), eyyamiBiz: b(n.eyyamiBiz), arefeAsure: b(n.arefeAsure), sevval: b(n.sevval), at: Math.round(n.at) };
    }
  }
  if (isObj(v) && isObj(v.cumaNamazi) && typeof v.cumaNamazi.on === 'boolean' && typeof v.cumaNamazi.beforeMin === 'number' && v.cumaNamazi.beforeMin >= 0 && v.cumaNamazi.beforeMin <= 180) {
    out.cumaNamazi = { on: v.cumaNamazi.on, beforeMin: Math.round(v.cumaNamazi.beforeMin) };
  }
  if (isObj(v) && (v.hatirlatmaSesi === 'zil' || v.hatirlatmaSesi === 'kisa' || v.hatirlatmaSesi === 'sessiz')) out.hatirlatmaSesi = v.hatirlatmaSesi;
  if (isObj(v) && typeof v.sabahEzaniDk === 'number' && v.sabahEzaniDk >= 0 && v.sabahEzaniDk <= 120) out.sabahEzaniDk = Math.round(v.sabahEzaniDk);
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
