/**
 * Ezan bildirimlerini önceden telefona kurar (sunucuya hiç yük bindirmez).
 *
 * Android'de 30 günün, iPhone'da 64 bildirimlik sınır içinde yaklaşık 10–12 günün bildirimi
 * kurulur. Kullanıcı bir vaktin bildirimini kapatınca, sesini değiştirince ya da yer değişince
 * plan baştan hesaplanır; eski bildirimler silinip yenileri kurulur (notifications.ts → applyPlan).
 *
 * Hem uygulama açıkken (AppState) hem de arka plandaki günlük yenilemede (arkaPlan.ts) kullanılır.
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Niyetler, NotificationSettings, planNotifications, planPenceresi } from '../core/scheduler';
import { toLocal } from '../core/time';
import { orucKaydi } from '../state/kayitlar';
import { applyPlan, peekPendingNiyet } from './notifications';
import { getDays, Place } from './prayerData';

export async function bildirimleriKur(place: Place, settings: NotificationSettings): Promise<number> {
  if (Platform.OS === 'web') return 0;
  if (!(await Notifications.getPermissionsAsync()).granted) return 0;
  const { gun, limit } = planPenceresi(Platform.OS);
  const now = Date.now();
  const today = toLocal(now, place.coords.offsetMin).date;
  const days = getDays(place, today, gun);
  // Niyet edilen oruçlar (bildirimden basılıp henüz işlenmemişler dahil): sahur alarmları silinmesin
  const niyetler: Niyetler = { ...(await orucKaydi.hazir()).niyetler };
  for (const p of await peekPendingNiyet()) if (!niyetler[p.date]) niyetler[p.date] = 'nafile';
  const plan = planNotifications(days, settings, { nowUtcMs: now, offsetMin: place.coords.offsetMin, limit, niyetler });
  await applyPlan(plan, { ezanSessizde: settings.ezanSessizde });
  return plan.length;
}
