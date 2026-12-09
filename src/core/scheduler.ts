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
import { hicriKesin, hijriDate, HolyDay, HOLY_DAYS, isRamadanDay } from './calendar';
import { DayTimes, PRAYER_IDS, PRAYER_NAMES, PRAYER_TO_NAMAZ, PrayerId } from './prayer';
import { DateKey, dayOfWeek, minutesToHHMM, toUtcMs } from './time';

export type SoundId = 'ezan' | 'zil' | 'kisa' | 'sessiz';
/** Vakit dışı hatırlatmaların sesi: yumuşak zil (uygulamanın kendi sesi), telefonun kısa uyarısı ya da sessiz */
export type HatirlatmaSesi = 'zil' | 'kisa' | 'sessiz';

/** Nafile oruç hatırlatmaları: bir akşam önce "Yarın oruç tutmak ister misin?" */
export interface NafileAyari {
  pazartesiPersembe: boolean;
  /** Hicrî ayların 13, 14 ve 15. günleri (yalnızca ay başı Diyanet takviminden kesin olan aylarda) */
  eyyamiBiz: boolean;
  /** Kurban Bayramı arefesi; Aşure ve bir önceki gün */
  arefeAsure: boolean;
  /** Şevval'in 6 günü: Şevval'de Pazartesi ve Perşembeler, 6 güne niyet edilene kadar */
  sevval: boolean;
  /** Akşam hatırlatmasının saati (yerel dakika) */
  at: number;
}

export const VARSAYILAN_NAFILE: NafileAyari = { pazartesiPersembe: true, eyyamiBiz: false, arefeAsure: true, sevval: false, at: 21 * 60 };
export const VARSAYILAN_CUMA = { on: true, beforeMin: 45 };

/** Niyet edilen oruç günleri (tarih → tür); o gecenin sahur alarmı kurulur */
export type Niyetler = Record<DateKey, 'nafile' | 'kaza'>;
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
  /** Nafile oruç hatırlatmaları (yoksa VARSAYILAN_NAFILE) */
  nafile?: NafileAyari;
  /** Cuma namazı: Cuma öğle ezanından kaç dk önce hatırlatılsın (yoksa VARSAYILAN_CUMA) */
  cumaNamazi?: { on: boolean; beforeMin: number };
  /** Vakitten önce, günlük içerik, Cuma ve oruç hatırlatmalarının sesi (yoksa yumuşak zil) */
  hatirlatmaSesi?: HatirlatmaSesi;
  /**
   * Sabah bildirimi camideki sabah ezanına göre: imsaktan kaç dakika sonra (0 ya da yoksa imsakta).
   * Müftülükler sabah ezanını mevsime göre imsakta ya da daha geç okutur. Ramazan'da her zaman imsakta.
   */
  sabahEzaniDk?: number;
}

/** Sabah ezanı için seçilebilen gecikmeler (dk) */
export const SABAH_EZANI_SECENEKLERI = [0, 30, 45, 60, 75];

/**
 * Camideki sabah ezanının vakti (yerel dakika): imsak + ayar; güneşten en az 20 dk önce kalır.
 * Ramazan'da ve ayar kapalıyken imsak.
 */
export function sabahEzani(day: DayTimes, dk: number | undefined, ramazanda: boolean): number {
  if (ramazanda || !dk || dk <= 0) return day.times.imsak;
  return Math.max(day.times.imsak, Math.min(day.times.imsak + dk, day.times.gunes - 20));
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
  kind: 'vakit' | 'onceden' | 'ek' | 'ramazan' | 'nafile' | 'sahur' | 'cuma';
  prayer?: PrayerId;
  extra?: ExtraId;
  title: string;
  body: string;
  sound: SoundId;
  /** "kildim": bildirimin üstünde "Kıldım" düğmesi; "oruc": "Niyet ettim" düğmesi */
  category: 'kildim' | 'oruc' | null;
  /** Oruç hatırlatmasında "Niyet ettim"e basılınca kurulacak sahur alarmı */
  sahur?: { atUtcMs: number; title: string; body: string; sound: SoundId };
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
  /** Niyet edilen oruç günleri: sahur alarmı kurulur, o gün için ayrıca hatırlatma gelmez */
  niyetler?: Niyetler;
}

const GUN_ADI = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

/**
 * O gün için nafile oruç sebepleri (hatırlatma metni için). Ramazan'da ve bayram günlerinde boş.
 * Eyyâm-ı bîz ve Şevval yalnızca hicrî ay başı kesin bilinen aylarda (tahminle yanlış gün söylememek için).
 */
export function nafileSebepleri(date: DateKey, ayar: NafileAyari, holy: HolyDay[] = HOLY_DAYS, niyetler: Niyetler = {}): string[] {
  if (isRamadanDay(date, holy)) return [];
  const bugun = holy.filter((h) => h.date === date);
  if (bugun.some((h) => h.kind === 'bayram')) return [];
  const out: string[] = [];
  const hicri = hijriDate(date);
  const kesin = hicriKesin(date);
  if (ayar.arefeAsure) {
    if (bugun.some((h) => h.kind === 'arefe' && /Kurban/.test(h.name))) out.push('Arefe günü');
    if (bugun.some((h) => h.kind === 'asure')) out.push('Aşure günü');
    if (holy.some((h) => h.kind === 'asure' && addDay(date) === h.date)) out.push("Aşure'den bir önceki gün");
  }
  if (ayar.eyyamiBiz && kesin && hicri.day >= 13 && hicri.day <= 15) out.push(`Eyyâm-ı bîz (hicrî ayın ${hicri.day}'${hicri.day === 13 ? 'ü' : 'i'})`);
  const gun = dayOfWeek(date);
  const pzPe = gun === 1 || gun === 4;
  if (ayar.sevval && pzPe && kesin && hicri.month === 10 && hicri.day >= 2) {
    const tutulan = Object.entries(niyetler).filter(([d, t]) => {
      if (t !== 'nafile' || d === date) return false;
      const h = hijriDate(d);
      return h.year === hicri.year && h.month === 10;
    }).length;
    if (tutulan < 6) out.push(`Şevval orucu (${tutulan}/6)`);
  }
  if (ayar.pazartesiPersembe && pzPe) out.push(GUN_ADI[gun]);
  return out;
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
      const today = holy.find((h) => (h.kind === 'ramazan' || h.kind === 'bayram' || h.kind === 'arefe' || h.kind === 'asure' || h.kind === 'yilbasi') && h.date === date);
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

function addDays(date: DateKey, n: number): DateKey {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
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
  const nafile = settings.nafile ?? VARSAYILAN_NAFILE;
  const cuma = settings.cumaNamazi ?? VARSAYILAN_CUMA;
  const zil: SoundId = settings.hatirlatmaSesi ?? 'zil';
  const niyetler = opts.niyetler ?? {};
  const sahurDk = ramazan.sahur.beforeMin > 0 ? ramazan.sahur.beforeMin : 45;
  const sahurSesi: SoundId = settings.ezanKapali ? 'kisa' : 'ezan';
  const sahurFor = (date: DateKey, imsak: number, tur: 'nafile' | 'kaza') => ({
    atUtcMs: toUtcMs(date, imsak - sahurDk, opts.offsetMin),
    title: `Sahur vakti · İmsak ${minutesToHHMM(imsak)}`,
    body: `İmsaka ${sahurDk} dakika var. ${tur === 'kaza' ? 'Kaza orucun için' : 'Niyet ettiğin oruç için'} sahura kalk; Allah kabul etsin.`,
    sound: sahurSesi
  });

  for (const day of days) {
    const oruc = isRamadanDay(day.date, holy);
    // Niyet edilen (Ramazan dışı) oruç: sahur alarmı
    const niyet = niyetler[day.date];
    if (niyet && !oruc) {
      const s = sahurFor(day.date, day.times.imsak, niyet);
      all.push({ id: `${day.date}-sahur`, atUtcMs: s.atUtcMs, date: day.date, kind: 'sahur', title: s.title, body: s.body, sound: s.sound, category: null });
    }
    // Nafile oruç: bir akşam önce sor
    if (!niyet) {
      const sebepler = nafileSebepleri(day.date, nafile, holy, niyetler);
      if (sebepler.length) {
        const dun = addDays(day.date, -1);
        all.push({
          id: `${day.date}-nafile`,
          atUtcMs: toUtcMs(dun, nafile.at, opts.offsetMin),
          date: day.date,
          kind: 'nafile',
          title: `Yarın ${sebepler.join(' · ')}`,
          body: 'Oruç tutmak ister misin? "Niyet ettim"e basarsan sahur alarmı kurulur.',
          sound: zil,
          category: 'oruc',
          sahur: sahurFor(day.date, day.times.imsak, 'nafile')
        });
      }
    }
    // Cuma namazı
    if (cuma.on && cuma.beforeMin > 0 && dayOfWeek(day.date) === 5) {
      all.push({
        id: `${day.date}-cuma-namazi`,
        atUtcMs: toUtcMs(day.date, day.times.ogle - cuma.beforeMin, opts.offsetMin),
        date: day.date,
        kind: 'cuma',
        title: `Cuma namazına ${cuma.beforeMin} dk`,
        body: `Cuma ezanı ${minutesToHHMM(day.times.ogle)}'de. Gusül, güzel koku ve camiye erken gitmek sünnettir.`,
        sound: zil,
        category: null
      });
    }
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
      const camide = id === 'imsak' && !oruc && (settings.sabahEzaniDk ?? 0) > 0;
      const at = camide ? sabahEzani(day, settings.sabahEzaniDk, false) : day.times[id];
      const text = iftar
        ? { title: `İftar vakti · ${minutesToHHMM(at)}`, body: 'Allah orucunuzu kabul etsin.' }
        : camide
          ? { title: `Sabah ezanı · ${minutesToHHMM(at)}`, body: `Sabah namazı vakti (imsak ${minutesToHHMM(day.times.imsak)}).` }
          : prayerText(id, at);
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
          sound: zil,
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
        sound: zil,
        category: null
      });
    }
  }

  return all
    .filter((n) => n.atUtcMs > opts.nowUtcMs)
    .sort((a, b) => a.atUtcMs - b.atUtcMs || a.id.localeCompare(b.id))
    .slice(0, limit);
}
