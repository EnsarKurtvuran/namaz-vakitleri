/**
 * Günlük arka plan yenilemesi: uygulama hiç açılmasa da günde yaklaşık bir kez
 * (telefonun uygun gördüğü bir saatte) eksilen vakitleri indirir ve ezan bildirimlerini yeniler.
 * Özellikle iPhone'da önemli: orada aynı anda yalnızca ~10–12 günün bildirimi kurulabiliyor.
 *
 * Görev tanımı modülün en üstünde olmalı; bu dosya index.ts'ten, uygulamadan önce yüklenir.
 */
import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import { DEFAULT_SETTINGS, NotificationSettings } from '../core/scheduler';
import { toLocal } from '../core/time';
import { DEFAULT_PLACE, Place } from './prayerData';
import { vakitleriGuncelle } from './prayerTimesService';
import { KEYS, loadJson } from './storage';

export const GUNLUK_GOREV = 'vakit-gunluk-yenileme';

if (Platform.OS !== 'web' && !TaskManager.isTaskDefined(GUNLUK_GOREV)) {
  TaskManager.defineTask(GUNLUK_GOREV, async () => {
    try {
      const place = await loadJson<Place>(KEYS.place, DEFAULT_PLACE);
      const settings = await loadJson<NotificationSettings>(KEYS.settings, DEFAULT_SETTINGS);
      await vakitleriGuncelle(place, settings, toLocal(Date.now(), place.coords.offsetMin).date);
      return BackgroundTask.BackgroundTaskResult.Success;
    } catch {
      return BackgroundTask.BackgroundTaskResult.Failed;
    }
  });
}

/** Uygulama açılınca bir kez çağrılır; görev zaten kayıtlıysa bir şey yapmaz. */
export async function gunlukYenilemeyiKaydet(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const durum = await BackgroundTask.getStatusAsync();
    if (durum !== BackgroundTask.BackgroundTaskStatus.Available) return;
    if (await TaskManager.isTaskRegisteredAsync(GUNLUK_GOREV)) return;
    await BackgroundTask.registerTaskAsync(GUNLUK_GOREV, { minimumInterval: 12 * 60 });
  } catch {
    // Arka plan görevleri kapalıysa uygulama açıldıkça yenileme yeterli olur.
  }
}
