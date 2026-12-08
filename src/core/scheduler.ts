/**
 * Bildirim planlayıcı.
 *
 * Telefon bildirimleri önceden kurulur. iPhone'da aynı anda en fazla 64 bildirim
 * sırada bekleyebildiği için önümüzdeki birkaç günün bildirimleri kurulur ve
 * uygulama her açıldığında (ve arka planda günde bir) yenilenir.
 *
 * Bu dosya yalnızca "ne zaman, hangi bildirim" sorusunu cevaplar; bildirimi
 * telefona kuran kod src/services/notifications.ts içindedir.
 */
import { HolyDay, HOLY_DAYS, isRamadanDay } from './calendar';
import { DayTimes, PRAYER_IDS, PRAYER_NAMES, PRAYER_TO_NAMAZ, PrayerId } from './prayer';
import { DateKey, dayOfWeek, minutesToHHMM, toUtcMs } from './time';

export type SoundId = 'ezan' | 'kisa' | 'sessiz';
export type ExtraId = 'sabahDuasi' | 'cumaMesaji' | 'gununHadisi' | 'dinGunleri';

export interface NotificationSettings {
  prayers: Record<PrayerId, { on: boolean; sound: SoundId }>;
  /** Vakitten kaç dakika önce hatırlatılsın; 0 ise kapalı */
  remindBeforeMin: number;
  extras: Record<ExtraId, { on: boolean; at: number }>; // at: yerel dakika
  /** Yalnızca Ramazan günlerinde: sahur alarmı ve iftar bildirimi */
  ramazan: { sahur: { on: boolean; beforeMin: number }; iftar: { on: boolean } };
  /** Android: telefon sessizdeyken de ezan okunsun (alarm sesi olarak çalar). Varsayılan kapalı. */
  ezanSessizde?: boolean;
  /** Vakitte ezan okunmasın: "Ezan" sesi seçili vakitlerde kısa uyarı çalar. Varsayılan: ezan açık. */
  ezanKapali?: boolean;
}

export const DEFAULT_SETTINGS: NotificationSettings = {
  prayers: {
    imsak: { on: true, sound: 'kisa' },
    gunes: { on: false, sound: 'sessiz' },
    ogle: { on: true, sound: 'ezan' },
    ikindi: { on: true, sound: 'ezan' },
    aksam: { on: true, sound: 'ezan' },
    yatsi: { on: true, sound: 'ezan' }
  },
  remindBeforeMin: 0,
  extras: {
    sabahDuasi: { on: true, at: 7 * 60 + 30 },
    cumaMesaji: { on: true, at: 10 * 60 },
    gununHadisi: { on: true, at: 9 * 60 },
    dinGunleri: { on: true, at: 20 * 60 }
  },
  ramazan: { sahur: { on: true, beforeMin: 45 }, iftar: { on: true } }
};

export interface PlannedNotification {
  id: string;
  atUtcMs: number;
  date: DateKey;
  kind: 'vakit' | 'onceden' | 'ek' | 'ramazan';
  prayer?: PrayerId;
  extra?: ExtraId;
  title: string;
  body: string;
  sound: SoundId;
  /** "kildim": bildirimin üstünde "Kıldım" düğmesi olsun */
  category: 'kildim' | null;
}

export interface PlanOptions {
  nowUtcMs: number;
  offsetMin: number;
  /** Aynı anda kurulabilecek en fazla bildirim (iPhone sınırı 64) */
  limit?: number;
  /** Namaz vakitleri dışında günde en fazla kaç hatırlatma */
  maxExtrasPerDay?: number;
  holyDays?: HolyDay[];
  /** Günün hadisi gibi içerikler için metin sağlayıcı */
  content?: (extra: ExtraId, date: DateKey) => { title: string; body: string } | undefined;
}

const EXTRA_PRIORITY: ExtraId[] = ['dinGunleri', 'cumaMesaji', 'sabahDuasi', 'gununHadisi'];

function prayerText(id: PrayerId, at: number): { title: string; body: string } {
  const hhmm = minutesToHHMM(at);
  switch (id) {
    case 'imsak':
      return { title: `İmsak · ${hhmm}`, body: 'Sabah namazının vakti girdi.' };
    case 'gunes':
      return { title: `Güneş doğdu · ${hhmm}`, body: 'Sabah namazının vakti çıktı.' };
    default:
      return { title: `${PRAYER_NAMES[id]} ezanı · ${hhmm}`, body: `${PRAYER_NAMES[id]} namazının vakti girdi.` };
  }
}

function extrasForDay(
  date: DateKey,
  settings: NotificationSettings,
  holy: HolyDay[],
  content: PlanOptions['content']
): { extra: ExtraId; at: number; title: string; body: string }[] {
  const out: { extra: ExtraId; at: number; title: string; body: string }[] = [];
  for (const extra of EXTRA_PRIORITY) {
    const s = settings.extras[extra];
    if (!s.on) continue;
    const custom = content?.(extra, date);
    if (extra === 'dinGunleri') {
      // Kandil ve Kadir Gecesi: bir gün önce akşam. Ramazan ve bayram: o gün sabah.
      const tomorrowNight = holy.find((h) => (h.kind === 'kandil' || h.kind === 'kadir') && addDay(date) === h.date);
      const today = holy.find((h) => (h.kind === 'ramazan' || h.kind === 'bayram' || h.kind === 'arefe') && h.date === date);
      if (tomorrowNight) {
        out.push({ extra, at: s.at, title: tomorrowNight.name, body: `${tomorrowNight.name} yarın akşam başlıyor.` });
      } else if (today) {
        out.push({ extra, at: 9 * 60, title: today.name, body: today.kind === 'bayram' ? 'Bayramınız mübarek olsun.' : `Bugün ${today.name.toLowerCase()}.` });
      }
    } else if (extra === 'cumaMesaji') {
      if (dayOfWeek(date) === 5) {
        out.push({ extra, at: s.at, ...(custom ?? { title: 'Hayırlı Cumalar', body: 'Bugünün Cuma mesajı hazır; sevdiklerine gönderebilirsin.' }) });
      }
    } else if (extra === 'sabahDuasi') {
      out.push({ extra, at: s.at, ...(custom ?? { title: 'Sabah duası', body: 'Güne bir dua ile başlamak ister misin?' }) });
    } else if (extra === 'gununHadisi') {
      out.push({ extra, at: s.at, ...(custom ?? { title: 'Günün hadisi', body: 'Bugünün hadisini okumak için dokun.' }) });
    }
  }
  return out;
}

function addDay(date: DateKey): DateKey {
  const [y, m, d] = date.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + 1));
  return t.toISOString().slice(0, 10);
}

/**
 * Kaç günün bildirimi önceden telefona kurulur.
 * - iPhone aynı anda en fazla 64 bekleyen bildirim tutar: 14 günlük vakit hesaplanır,
 *   en yakın 64'ü kurulur (yaklaşık 10–12 gün). Uygulama açıldıkça ve arka planda yenilenir.
 * - Android'de böyle bir sınır yok ama uygulama başına 500 alarm sınırının altında kalınır:
 *   30 gün, en fazla 400 bildirim.
 */
export function planPenceresi(os: string): { gun: number; limit: number } {
  return os === 'ios' ? { gun: 14, limit: 64 } : { gun: 30, limit: 400 };
}

/**
 * Önümüzdeki günler için kurulacak bildirimleri, zamana göre sıralı ve
 * sınır içinde döndürür.
 */
export function planNotifications(days: DayTimes[], settings: NotificationSettings, opts: PlanOptions): PlannedNotification[] {
  const limit = opts.limit ?? 64;
  const maxExtras = opts.maxExtrasPerDay ?? 2;
  const holy = opts.holyDays ?? HOLY_DAYS;
  const all: PlannedNotification[] = [];

  const ramazan = settings.ramazan ?? DEFAULT_SETTINGS.ramazan;

  for (const day of days) {
    const oruc = isRamadanDay(day.date, holy);
    if (oruc && ramazan.sahur.on && ramazan.sahur.beforeMin > 0) {
      const imsak = day.times.imsak;
      all.push({
        id: `${day.date}-ramazan-sahur`,
        atUtcMs: toUtcMs(day.date, imsak - ramazan.sahur.beforeMin, opts.offsetMin),
        date: day.date,
        kind: 'ramazan',
        title: `Sahur vakti · İmsak ${minutesToHHMM(imsak)}`,
        body: `İmsaka ${ramazan.sahur.beforeMin} dakika var. Hayırlı sahurlar.`,
        sound: settings.ezanKapali ? 'kisa' : 'ezan',
        category: null
      });
    }
    for (const id of PRAYER_IDS) {
      const p = settings.prayers[id];
      const ezanOlur = (s: SoundId): SoundId => (settings.ezanKapali && s === 'ezan' ? 'kisa' : s);
      const iftar = id === 'aksam' && oruc && ramazan.iftar.on;
      if (!p.on && !iftar) continue;
      const at = day.times[id];
      const text = iftar ? { title: `İftar vakti · ${minutesToHHMM(at)}`, body: 'Allah orucunuzu kabul etsin.' } : prayerText(id, at);
      all.push({
        id: `${day.date}-vakit-${id}`,
        atUtcMs: toUtcMs(day.date, at, opts.offsetMin),
        date: day.date,
        kind: 'vakit',
        prayer: id,
        title: text.title,
        body: text.body,
        sound: ezanOlur(p.on ? p.sound : 'ezan'),
        category: PRAYER_TO_NAMAZ[id] ? 'kildim' : null
      });
      if (p.on && settings.remindBeforeMin > 0 && id !== 'gunes') {
        const before = at - settings.remindBeforeMin;
        all.push({
          id: `${day.date}-onceden-${id}`,
          atUtcMs: toUtcMs(day.date, before, opts.offsetMin),
          date: day.date,
          kind: 'onceden',
          prayer: id,
          title: `${PRAYER_NAMES[id]} vaktine ${settings.remindBeforeMin} dk`,
          body: `${PRAYER_NAMES[id]} vakti ${minutesToHHMM(at)}'de giriyor.`,
          sound: 'kisa',
          category: null
        });
      }
    }
    const extras = extrasForDay(day.date, settings, holy, opts.content).slice(0, maxExtras);
    for (const e of extras) {
      all.push({
        id: `${day.date}-ek-${e.extra}`,
        atUtcMs: toUtcMs(day.date, e.at, opts.offsetMin),
        date: day.date,
        kind: 'ek',
        extra: e.extra,
        title: e.title,
        body: e.body,
        sound: 'kisa',
        category: null
      });
    }
  }

  return all
    .filter((n) => n.atUtcMs > opts.nowUtcMs)
    .sort((a, b) => a.atUtcMs - b.atUtcMs || a.id.localeCompare(b.id))
    .slice(0, limit);
}
