/**
 * Bildirimleri telefona kurar ve "Kıldım" düğmesini dinler.
 *
 * Ne zaman hangi bildirimin kurulacağı src/core/scheduler.ts'te hesaplanır;
 * burası yalnızca telefonla konuşur.
 *
 * Kapalı testte farklı marka Android telefonlarda bildirimin dakikasında
 * geldiği mutlaka kontrol edilmeli (Samsung, Xiaomi, Oppo, Huawei).
 */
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
const BACKGROUND_TASK = 'vakit-bildirim-yaniti';

/** Uygulama kapalıyken basılan "Kıldım"lar burada birikir, uygulama açılınca işlenir. */
export interface PendingKildim {
  date: string;
  namaz: NamazId;
}

const CHANNEL_FOR: Record<SoundId, string> = { ezan: 'ezan', kisa: 'kisa', sessiz: 'sessiz' };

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
    // Ezan sesi dosyası (assets/sounds/ezan.wav) hoca ile kayıt yapılınca eklenecek.
    await Notifications.setNotificationChannelAsync('ezan', {
      name: 'Ezan',
      importance: Notifications.AndroidImportance.MAX,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      vibrationPattern: [0, 400, 200, 400]
    });
    await Notifications.setNotificationChannelAsync('kisa', {
      name: 'Kısa uyarı',
      importance: Notifications.AndroidImportance.HIGH,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC
    });
    await Notifications.setNotificationChannelAsync('sessiz', {
      name: 'Sessiz',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: null
    });
  }
  await Notifications.setNotificationCategoryAsync(CATEGORY_KILDIM, [
    { identifier: ACTION_KILDIM, buttonTitle: 'Kıldım', options: { opensAppToForeground: false } },
    { identifier: ACTION_ERTELE, buttonTitle: '15 dk sonra', options: { opensAppToForeground: false } }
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
export async function sendTestNotification(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Deneme bildirimi', body: 'Bunu görüyorsan ezan bildirimleri de gelecek.', categoryIdentifier: CATEGORY_KILDIM },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 }
  });
}

/** Pil tasarrufu ayarları için uygulamanın ayar sayfası. */
export async function openAppSettings(packageName: string): Promise<void> {
  if (Platform.OS !== 'android') return;
  await IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.APPLICATION_DETAILS_SETTINGS, {
    data: 'package:' + packageName
  });
}

/** Planı telefona kurar: eskileri siler, yenileri ekler. */
export async function applyPlan(plan: PlannedNotification[]): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const n of plan) {
    await Notifications.scheduleNotificationAsync({
      identifier: n.id,
      content: {
        title: n.title,
        body: n.body,
        sound: n.sound === 'sessiz' ? false : 'default',
        categoryIdentifier: n.category ?? undefined,
        data: { kind: n.kind, prayer: n.prayer ?? null, date: n.date }
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(n.atUtcMs),
        channelId: CHANNEL_FOR[n.sound]
      }
    });
  }
}

async function handleAction(actionId: string, notification: Notifications.Notification): Promise<void> {
  const data = notification.request.content.data as { prayer?: PrayerId | null; date?: string };
  if (actionId === ACTION_KILDIM && data.prayer && data.date) {
    const namaz = PRAYER_TO_NAMAZ[data.prayer];
    if (!namaz) return;
    const pending = await loadJson<PendingKildim[]>(KEYS.pendingActions, []);
    pending.push({ date: data.date, namaz });
    await saveJson(KEYS.pendingActions, pending);
    await Notifications.dismissNotificationAsync(notification.request.identifier);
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

/** Birikmiş "Kıldım"ları alır ve kuyruğu boşaltır. */
export async function takePending(): Promise<PendingKildim[]> {
  const pending = await loadJson<PendingKildim[]>(KEYS.pendingActions, []);
  if (pending.length) await saveJson(KEYS.pendingActions, []);
  return pending;
}
