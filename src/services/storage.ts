/**
 * Telefonda kalıcı kayıt (AsyncStorage). Uygulama internetsiz çalışır; bütün kayıtlar önce burada durur.
 * Ayarların bir kopyası misafir girişiyle Supabase'e de gider (src/services/bulut.ts).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export const KEYS = {
  tracking: 'vakit.tracking.v1',
  settings: 'vakit.settings.v1',
  place: 'vakit.place.v1',
  prefs: 'vakit.prefs.v1',
  diyanetCache: 'vakit.diyanet.v1',
  pendingActions: 'vakit.pending.v1',
  /** Bildirimdeki "Niyet ettim" (uygulama kapalıyken basılanlar) */
  pendingNiyet: 'vakit.pendingniyet.v1',
  zikir: 'vakit.zikir.v1',
  /** Aladhan'dan inen aylık vakitler */
  aylikVakit: 'vakit.aylik.v1',
  /** Telefona en son kurulan bildirim planının imzası */
  planImzasi: 'vakit.planimza.v1',
  /** Supabase'e en son gönderilen ayarların imzası */
  bulutImzasi: 'vakit.bulutimza.v1',
  /** Firebase (FCM) cihaz kodu */
  fcmToken: 'vakit.fcmtoken.v1',
  /** Diyanet il ve ilçe listeleri (vakit servislerinden, 30 gün saklanır) */
  konumListeleri: 'vakit.konumlar.v1',
  /** Kur'an okunuş ve meali: sure sure, sonuna kaynak ve sure numarası eklenir */
  kuranCeviriOnEki: 'vakit.kuran.ceviri.v1'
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
