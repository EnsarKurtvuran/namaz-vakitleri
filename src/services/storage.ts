/**
 * Telefonda kalıcı kayıt. Hesap yok; her şey bu cihazda durur.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export const KEYS = {
  tracking: 'vakit.tracking.v1',
  settings: 'vakit.settings.v1',
  place: 'vakit.place.v1',
  prefs: 'vakit.prefs.v1',
  diyanetCache: 'vakit.diyanet.v1',
  pendingActions: 'vakit.pending.v1',
  zikir: 'vakit.zikir.v1',
  leaves: 'vakit.leaves.v1'
} as const;

export async function loadJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function saveJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Depolama doluysa ya da hata verirse uygulama çalışmaya devam eder.
  }
}
