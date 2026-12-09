/**
 * Bildirimleri telefona kurar ve "Kıldım" düğmesini dinler.
 *
 * Ne zaman hangi bildirimin kurulacağı src/core/scheduler.ts'te hesaplanır;
 * burası yalnızca telefonla konuşur.
 *
 * Kapalı testte farklı marka Android telefonlarda bildirimin dakikasında
 * geldiği mutlaka kontrol edilmeli (Samsung, Xiaomi, Oppo, Huawei).
 */
import Constants from 'expo-constants';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import { PlannedNotification, SoundId } from '../core/scheduler';
import { NamazId, PRAYER_TO_NAMAZ, PrayerId } from '../core/prayer';
import { KEYS, loadJson, saveJson } from './storage';

export const CATEGORY_KILDIM = 'kildim';
export const ACTION_KILDIM = 'KILDIM';
export const ACTION_ERTELE = 'ERTELE';
/** Oruç hatırlatması: "Niyet ettim" basılınca o gecenin sahur alarmı kurulur */
export const CATEGORY_ORUC = 'oruc';
export const ACTION_NIYET = 'NIYET';
export const ACTION_VAZGEC = 'VAZGEC';
const BACKGROUND_TASK = 'vakit-bildirim-yaniti';

/** Uygulama kapalıyken basılan "Kıldım"lar burada birikir, uygulama açılınca işlenir. */
export interface PendingKildim {
  date: string;
  namaz: NamazId;
}

/**
 * Ezan sesi (uygulamanın içinde, internetsiz çalar). app.config.js dosyaları bulursa yazar:
 *   Android: ezan_tam.mp3, tam ezan; bildirim kanalının sesi olarak baştan sona çalar.
 *   iPhone:  ezan_kisa.wav, en fazla 30 sn (iPhone daha uzun bildirim sesi çalmaz).
 * Dosya yoksa telefonun kendi bildirim sesi çalar. Ezanı susturmak için bildirim kaydırılır ya da
 * "Sustur"a / "Kıldım"a basılır.
 */
const SES = ((Constants.expoConfig?.extra ?? {}) as { ezanSesi?: string | { android?: string; ios?: string } }).ezanSesi;
export const EZAN_SESI: string | null =
  (typeof SES === 'string' ? SES : Platform.OS === 'android' ? SES?.android : Platform.OS === 'ios' ? SES?.ios : SES?.android || SES?.ios) || null;
/** Yumuşak zil (assets/sounds/zil.wav); yoksa telefonun kısa uyarısı çalar */
const ZIL_SESI: string | null = ((Constants.expoConfig?.extra ?? {}) as { zilSesi?: string }).zilSesi || null;
/** Android'de tam ezan mı çalıyor (iPhone'da en fazla 30 sn) */
export const TAM_EZAN = !!EZAN_SESI && Platform.OS !== 'ios' && !/^ezan\.wav$/.test(EZAN_SESI);

/**
 * Android'de bir kanalın sesi kanal kurulduktan sonra değiştirilemez. Bu yüzden her ses dosyası için
 * ayrı kanal kurulur: "ezan" (dosya yok), "ezan_sesli" (eski kısa ezan.wav), "ezan_tam" (tam ezan).
 * Sessizdeyken de okusun denirse aynı sesle alarm akışında çalan "<kanal>_alarm" kullanılır.
 */
const EZAN_KANALI = !EZAN_SESI ? 'ezan' : TAM_EZAN ? 'ezan_tam' : 'ezan_sesli';
const EZAN_ALARM_KANALI = EZAN_KANALI + '_alarm';
const ESKI_KANALLAR = ['ezan', 'ezan_sesli', 'ezan_tam', 'ezan_alarm', 'ezan_sesli_alarm', 'ezan_tam_alarm'].filter((k) => k !== EZAN_KANALI && k !== EZAN_ALARM_KANALI);

function kanal(sound: SoundId, sessizde: boolean): string {
  if (sound === 'ezan') return sessizde ? EZAN_ALARM_KANALI : EZAN_KANALI;
  if (sound === 'zil') return ZIL_SESI ? 'zil' : 'kisa';
  return sound === 'kisa' ? 'kisa' : 'sessiz';
}

export const ACTION_SUSTUR = 'SUSTUR';

/** Firebase'den gelen zikir ve Kur'an hatırlatıcıları bu kanalda görünür (firebase.json ile aynı ad). */
export const HATIRLATICI_KANALI = 'hatirlatici';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true
  })
});

export async function setupNotifications(): Promise<void> {
  if (Platform.OS === 'web') return; // tarayıcı önizlemesinde bildirim yok
  if (Platform.OS === 'android') {
    // Ezan: en yüksek önem, kilit ekranında tam görünür. Ses dosyası varsa onu (Android'de tam ezan) çalar.
    // Bu kanal bildirim ses akışını kullanır: telefon sessizdeyken çalmaz.
    await Notifications.setNotificationChannelAsync(EZAN_KANALI, {
      name: 'Ezan',
      description: 'Namaz vakti girince ezan okunur',
      importance: Notifications.AndroidImportance.MAX,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      vibrationPattern: [0, 400, 200, 400],
      ...(EZAN_SESI ? { sound: EZAN_SESI } : {})
    });
    // "Sessizdeyken de ezan oku": aynı ses, alarm ses akışında (telefon sessizdeyken de çalar).
    await Notifications.setNotificationChannelAsync(EZAN_ALARM_KANALI, {
      name: 'Ezan (sessizdeyken de)',
      description: 'Telefon sessizdeyken de ezan okunur',
      importance: Notifications.AndroidImportance.MAX,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      vibrationPattern: [0, 400, 200, 400],
      audioAttributes: { usage: Notifications.AndroidAudioUsage.ALARM, contentType: Notifications.AndroidAudioContentType.SONIFICATION },
      ...(EZAN_SESI ? { sound: EZAN_SESI } : {})
    });
    for (const k of ESKI_KANALLAR) await Notifications.deleteNotificationChannelAsync(k).catch(() => {});
    await Notifications.setNotificationChannelAsync('kisa', {
      name: 'Kısa uyarı',
      importance: Notifications.AndroidImportance.HIGH,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC
    });
    if (ZIL_SESI) {
      await Notifications.setNotificationChannelAsync('zil', {
        name: 'Yumuşak zil',
        description: 'Vakitten önce, Cuma ve oruç hatırlatmaları',
        importance: Notifications.AndroidImportance.HIGH,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        sound: ZIL_SESI
      });
    }
    await Notifications.setNotificationChannelAsync('sessiz', {
      name: 'Sessiz',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: null
    });
    await Notifications.setNotificationChannelAsync(HATIRLATICI_KANALI, {
      name: "Zikir ve Kur'an hatırlatıcıları",
      description: 'Ara sıra gönderilen genel hatırlatmalar',
      importance: Notifications.AndroidImportance.HIGH,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC
    });
  }
  await Notifications.setNotificationCategoryAsync(CATEGORY_KILDIM, [
    { identifier: ACTION_KILDIM, buttonTitle: 'Kıldım', options: { opensAppToForeground: false } },
    { identifier: ACTION_ERTELE, buttonTitle: '15 dk sonra', options: { opensAppToForeground: false } },
    { identifier: ACTION_SUSTUR, buttonTitle: 'Sustur', options: { opensAppToForeground: false } }
  ]);
  await Notifications.setNotificationCategoryAsync(CATEGORY_ORUC, [
    { identifier: ACTION_NIYET, buttonTitle: 'Niyet ettim', options: { opensAppToForeground: false } },
    { identifier: ACTION_VAZGEC, buttonTitle: 'Bu sefer değil', options: { opensAppToForeground: false } }
  ]);
  if (!TaskManager.isTaskDefined(BACKGROUND_TASK)) {
    TaskManager.defineTask(BACKGROUND_TASK, async ({ data }) => {
      const response = (data as { actionIdentifier?: string; notification?: Notifications.Notification } | undefined) ?? {};
      if (response.actionIdentifier && response.notification) {
        await handleAction(response.actionIdentifier, response.notification);
      }
    });
  }
  try {
    await Notifications.registerTaskAsync(BACKGROUND_TASK);
  } catch {
    // Arka plan görevi desteklenmiyorsa ön planda dinleyici yeterli olur.
  }
}

export async function requestPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

export async function hasNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  return (await Notifications.getPermissionsAsync()).granted;
}

/** Android 12+: bildirimin dakikasında gelmesi için "Alarmlar ve hatırlatıcılar" izni. iPhone'da hep açık. */
export async function hasExactAlarmPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    return (await Notifications.getExactAlarmPermissionsAsync()).granted;
  } catch {
    return true;
  }
}

/** İzin ayar sayfasını açar; kullanıcı geri dönünce sonucu verir. */
export async function requestExactAlarmPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    return (await Notifications.requestExactAlarmPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

/** Ekranda görünmesi için birkaç saniye sonra deneme bildirimi kurar. */
/** Ezanı denemek için 5 sn sonra ezan kanalında bir bildirim kurar. */
export async function sendTestEzan(sessizde: boolean): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Ezan denemesi',
      body: EZAN_SESI ? 'Susturmak için bildirimi kaydır ya da "Sustur"a dokun.' : 'Ezan kaydı eklenene kadar telefonun bildirim sesi çalar.',
      sound: EZAN_SESI ?? 'default',
      categoryIdentifier: CATEGORY_KILDIM,
      data: { kind: 'deneme' }
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: kanal('ezan', sessizde && Platform.OS === 'android') }
  });
}

export async function sendTestNotification(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Deneme bildirimi', body: 'Bunu görüyorsan ezan bildirimleri de gelecek.', categoryIdentifier: CATEGORY_KILDIM },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 }
  });
}

/** Telefonun pil optimizasyonu listesi (Vakit'i "optimize etme" olarak işaretlemek için). */
export async function openBatterySettings(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    await IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
  } catch {
    // bazı telefonlarda bu sayfa yok
  }
}

/** Telefonun üreticisi ve markası (Android; diğerlerinde boş) */
export function telefonUreticisi(): { uretici: string; marka: string } {
  const k = (Platform.constants ?? {}) as { Manufacturer?: string; Brand?: string };
  return { uretici: k.Manufacturer ?? '', marka: k.Brand ?? '' };
}

/** Pil tasarrufu ayarları için uygulamanın ayar sayfası. */
export async function openAppSettings(packageName: string): Promise<void> {
  if (Platform.OS !== 'android') return;
  await IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.APPLICATION_DETAILS_SETTINGS, {
    data: 'package:' + packageName
  });
}

/** Bildirimin çalacağı ses: özel ezan dosyası, telefonun sesi ya da sessiz. */
function sesFor(sound: SoundId): string | boolean {
  if (sound === 'sessiz') return false;
  if (sound === 'ezan' && EZAN_SESI) return EZAN_SESI;
  if (sound === 'zil' && ZIL_SESI) return ZIL_SESI;
  return 'default';
}

function planImzasi(plan: PlannedNotification[], sessizde: boolean): string {
  return `${EZAN_KANALI}|${sessizde ? 'alarm' : 'bildirim'}|` + plan.map((n) => `${n.id}@${n.atUtcMs}:${n.sound}:${n.title}`).join(';');
}

/**
 * Planı telefona kurar: eskileri siler, yenileri ekler.
 * Plan değişmediyse ve telefonda hepsi duruyorsa hiçbir şeye dokunmaz (her açılışta 150 bildirimi
 * silip yeniden kurmamak için).
 */
export async function applyPlan(plan: PlannedNotification[], secenek: { ezanSessizde?: boolean } = {}): Promise<void> {
  if (Platform.OS === 'web') return;
  const sessizde = !!secenek.ezanSessizde && Platform.OS === 'android';
  const imza = planImzasi(plan, sessizde);
  const eski = await loadJson<string>(KEYS.planImzasi, '');
  if (eski === imza) {
    const kurulu = await Notifications.getAllScheduledNotificationsAsync();
    const ids = new Set(kurulu.map((k) => k.identifier));
    const simdi = Date.now();
    if (plan.every((n) => n.atUtcMs <= simdi || ids.has(n.id))) return;
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const n of plan) {
    await Notifications.scheduleNotificationAsync({
      identifier: n.id,
      content: {
        title: n.title,
        body: n.body,
        sound: sesFor(n.sound),
        priority: n.kind === 'vakit' ? Notifications.AndroidNotificationPriority.MAX : undefined,
        categoryIdentifier: n.category ?? undefined,
        data: { kind: n.kind, prayer: n.prayer ?? null, date: n.date, sahur: n.sahur ?? null }
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(n.atUtcMs),
        channelId: kanal(n.sound, sessizde)
      }
    });
  }
  await saveJson(KEYS.planImzasi, imza);
}

/** Uygulama kapalıyken basılan "Niyet ettim"ler; uygulama açılınca oruç kaydına işlenir. */
export interface PendingNiyet {
  date: string;
}

/** Niyet edilen orucun sahur alarmını kurar (aynı kimlikle plan da kurar; çift olmaz). */
async function sahurKur(date: string, sahur: { atUtcMs: number; title: string; body: string; sound: SoundId }, sessizde: boolean): Promise<void> {
  if (sahur.atUtcMs <= Date.now()) return;
  await Notifications.scheduleNotificationAsync({
    identifier: `${date}-sahur`,
    content: { title: sahur.title, body: sahur.body, sound: sesFor(sahur.sound), data: { kind: 'sahur', prayer: null, date } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(sahur.atUtcMs), channelId: kanal(sahur.sound, sessizde) }
  });
}

async function handleAction(actionId: string, notification: Notifications.Notification): Promise<void> {
  const data = notification.request.content.data as {
    prayer?: PrayerId | null;
    date?: string;
    sahur?: { atUtcMs: number; title: string; body: string; sound: SoundId } | null;
  };
  if (actionId === ACTION_NIYET && data.date) {
    const pending = await loadJson<PendingNiyet[]>(KEYS.pendingNiyet, []);
    if (!pending.some((p) => p.date === data.date)) pending.push({ date: data.date });
    await saveJson(KEYS.pendingNiyet, pending);
    const ayar = await loadJson<{ ezanSessizde?: boolean }>(KEYS.settings, {});
    if (data.sahur) await sahurKur(data.date, data.sahur, !!ayar?.ezanSessizde && Platform.OS === 'android').catch(() => {});
    await Notifications.dismissNotificationAsync(notification.request.identifier);
    return;
  }
  if (actionId === ACTION_VAZGEC) {
    await Notifications.dismissNotificationAsync(notification.request.identifier);
    return;
  }
  if (actionId === ACTION_KILDIM && data.prayer && data.date) {
    const namaz = PRAYER_TO_NAMAZ[data.prayer];
    if (!namaz) return;
    const pending = await loadJson<PendingKildim[]>(KEYS.pendingActions, []);
    pending.push({ date: data.date, namaz });
    await saveJson(KEYS.pendingActions, pending);
    await Notifications.dismissNotificationAsync(notification.request.identifier);
  } else if (actionId === ACTION_SUSTUR || actionId === Notifications.DEFAULT_ACTION_IDENTIFIER) {
    // Bildirim kalkınca Android ezan sesini de durdurur.
    if ((notification.request.content.data as { kind?: string })?.kind === 'vakit' || actionId === ACTION_SUSTUR) {
      await Notifications.dismissNotificationAsync(notification.request.identifier);
    }
  } else if (actionId === ACTION_ERTELE) {
    const c = notification.request.content;
    await Notifications.scheduleNotificationAsync({
      content: { title: c.title ?? '', body: c.body ?? '', categoryIdentifier: CATEGORY_KILDIM, data: c.data },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 15 * 60 }
    });
    await Notifications.dismissNotificationAsync(notification.request.identifier);
  }
}

/** Uygulama açıkken basılan düğmeler. */
export function listenForActions(onChange: () => void): () => void {
  if (Platform.OS === 'web') return () => {};
  const sub = Notifications.addNotificationResponseReceivedListener(async (response) => {
    await handleAction(response.actionIdentifier, response.notification);
    onChange();
  });
  return () => sub.remove();
}

/** Birikmiş "Niyet ettim"leri alır ve kuyruğu boşaltır. */
export async function takePendingNiyet(): Promise<PendingNiyet[]> {
  const pending = await loadJson<PendingNiyet[]>(KEYS.pendingNiyet, []);
  if (pending.length) await saveJson(KEYS.pendingNiyet, []);
  return pending;
}

/** Kuyruktaki niyetlere bakar ama boşaltmaz (plan kurulurken sahur alarmı silinmesin diye). */
export async function peekPendingNiyet(): Promise<PendingNiyet[]> {
  return loadJson<PendingNiyet[]>(KEYS.pendingNiyet, []);
}

/** Yumuşak zili dener */
export async function sendTestZil(): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Yumuşak zil', body: 'Hatırlatmalar bu sesle gelir.', sound: sesFor('zil') },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 3, channelId: kanal('zil', false) }
  });
}

/** Birikmiş "Kıldım"ları alır ve kuyruğu boşaltır. */
export async function takePending(): Promise<PendingKildim[]> {
  const pending = await loadJson<PendingKildim[]>(KEYS.pendingActions, []);
  if (pending.length) await saveJson(KEYS.pendingActions, []);
  return pending;
}
