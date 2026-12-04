/**
 * Firebase Cloud Messaging (FCM): Firebase panelinden ara sıra gönderilen
 * "Zikir çek, Kur'an oku" gibi genel hatırlatıcılar.
 *
 * Uygulama açılınca telefon "genel_hatirlaticilar" konusuna abone olur. Firebase panelinde
 * Messaging → yeni kampanya → hedef olarak bu konuyu seçince herkese tek tıkla gider.
 *
 * Bu dosya yalnızca telefonda çalışır (web için fcm.ts).
 *
 * ÖNEMLİ: Firebase dosyaları (firebase/google-services.json, firebase/GoogleService-Info.plist) olmadan
 * derlenen uygulamada Firebase'e HİÇ dokunulmaz. Android'de Firebase kurulmadan messaging modülüne
 * erişmek, JavaScript'in yakalayamadığı yerel bir hatayla uygulamayı açılışta çökertir
 * (FirebaseMessaging.getInstance → "Default FirebaseApp is not initialized"). Bu yüzden:
 *   1. app.config.js, Firebase eklentisi açıksa extra.firebase = true yazar; burada önce o okunur.
 *   2. react-native.config.js, dosya yokken Firebase'in yerel kodunu uygulamaya hiç eklemez.
 * Expo Go'da da Firebase yoktur; orada da her şey sessizce atlanır.
 */
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { HATIRLATICI_KANALI } from './notifications';
import { KEYS, saveJson } from './storage';

export const FCM_KONU = 'genel_hatirlaticilar';

type MessagingModulu = typeof import('@react-native-firebase/messaging');

/** Bu derlemede Firebase kurulu mu (app.config.js yazar). */
export const firebaseKurulu = (Constants.expoConfig?.extra as { firebase?: boolean } | undefined)?.firebase === true;

function modul(): MessagingModulu | null {
  if (!firebaseKurulu) return null;
  try {
    // Firebase eklenmemiş derlemede ya da Expo Go'da burası hata verir.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('@react-native-firebase/messaging') as MessagingModulu;
  } catch {
    return null;
  }
}

function messaging() {
  const m = modul();
  if (!m) return null;
  try {
    return { m, msg: m.getMessaging() };
  } catch {
    return null; // "No Firebase App" → google-services dosyası yok
  }
}

/**
 * Uygulama kapalıyken gelen veri mesajları için dinleyici. Bildirim mesajlarını (Firebase panelinden
 * gönderilenler) telefon zaten kendisi gösterir; bu dinleyici yalnızca Firebase'in uyarı vermemesi için.
 * index.ts'ten, uygulamadan önce çağrılır.
 */
export function fcmArkaPlanDinleyicisi(): void {
  const f = messaging();
  if (!f) return;
  try {
    f.m.setBackgroundMessageHandler(f.msg, async () => {});
  } catch {
    // yok say
  }
}

export interface FcmDurumu {
  hazir: boolean;
  token: string | null;
  konu: string | null;
}

let dinleyici: (() => void) | null = null;

/**
 * İzin ister (iPhone), cihaz kodunu (token) alır, genel konuya abone olur ve uygulama açıkken gelen
 * bildirimleri gösterir. Uygulama her açıldığında çağrılabilir.
 */
export async function fcmBaslat(): Promise<FcmDurumu> {
  const f = messaging();
  if (!f) return { hazir: false, token: null, konu: null };
  const { m, msg } = f;
  try {
    if (Platform.OS === 'ios') {
      // iPhone'da bildirim izni (açılış ekranında zaten sorulduysa yeniden sormaz).
      const durum = await m.requestPermission(msg);
      if (durum !== m.AuthorizationStatus.AUTHORIZED && durum !== m.AuthorizationStatus.PROVISIONAL) {
        return { hazir: false, token: null, konu: null };
      }
    }
    const token = await m.getToken(msg);
    await saveJson(KEYS.fcmToken, token);
    await m.subscribeToTopic(msg, FCM_KONU);

    if (!dinleyici) {
      const birak = m.onMessage(msg, async (mesaj) => {
        // iPhone'da uygulama açıkken bildirimi expo-notifications zaten gösterir.
        // Android'de Firebase uygulama açıkken bildirimi göstermez; biz gösteririz.
        if (Platform.OS !== 'android' || !mesaj.notification) return;
        await Notifications.scheduleNotificationAsync({
          content: {
            title: mesaj.notification.title ?? '',
            body: mesaj.notification.body ?? '',
            data: { ...(mesaj.data ?? {}), kaynak: 'fcm' }
          },
          trigger: { channelId: HATIRLATICI_KANALI }
        });
      });
      const yenile = m.onTokenRefresh(msg, async (yeni) => {
        await saveJson(KEYS.fcmToken, yeni);
        await m.subscribeToTopic(msg, FCM_KONU).catch(() => {});
      });
      dinleyici = () => {
        birak();
        yenile();
      };
    }
    return { hazir: true, token, konu: FCM_KONU };
  } catch {
    return { hazir: false, token: null, konu: null };
  }
}
