/**
 * Supabase: kullanıcının ayarlarının bulutta bir kopyası.
 *
 * Kullanıcı hesap açmaz. Uygulama ilk açılışta Supabase'e "misafir" (anonymous) olarak girer;
 * misafirin kimliği telefonda saklanır. Her misafir yalnızca kendi satırını görebilir
 * (tablo ve güvenlik kuralları: supabase/migrations/).
 *
 * Uygulama internetsiz önce çalışır: ayarlar her zaman telefonda durur, buraya yalnızca kopyası gider.
 * İnternet yoksa ya da Supabase ayarlanmamışsa sessizce vazgeçilir, bir sonraki açılışta yeniden denenir.
 *
 * Misafir kimliği uygulama silinince ya da başka telefona geçince kaybolur. Kullanıcı Profil'den misafir
 * hesabına Google ya da Apple bağlarsa aynı hesaba yeni telefonda da girebilir (src/services/hesap.ts).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import { AppState, Platform } from 'react-native';
import { AyarSatiri, ayarSatiri, satirImzasi, YerBilgisi } from '../core/bulutAyar';
import { NotificationSettings } from '../core/scheduler';
import { KEYS, loadJson, saveJson } from './storage';

const extra = (Constants.expoConfig?.extra ?? {}) as { supabaseUrl?: string; supabaseAnonKey?: string };
const URL = (extra.supabaseUrl ?? '').trim();
const KEY = (extra.supabaseAnonKey ?? '').trim();

export const bulutAyarli = !!(URL && KEY);

let istemci: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!istemci) {
    istemci = createClient(URL, KEY, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        // Google ile bağlanmada tarayıcıdan dönen kod uygulamada oturuma çevrilir (src/services/hesap.ts)
        flowType: 'pkce'
      }
    });
    if (Platform.OS !== 'web') {
      // Oturum anahtarı yalnızca uygulama öndeyken yenilensin.
      AppState.addEventListener('change', (s) => {
        if (s === 'active') istemci?.auth.startAutoRefresh();
        else istemci?.auth.stopAutoRefresh();
      });
    }
  }
  return istemci;
}

/** Misafir oturumunu açar (varsa var olanı kullanır). Kullanıcı numarasını döndürür. */
export async function misafirGirisi(): Promise<string | null> {
  const c = supabase();
  const { data } = await c.auth.getSession();
  if (data.session?.user) return data.session.user.id;
  const { data: yeni, error } = await c.auth.signInAnonymously();
  if (error) return null;
  return yeni.user?.id ?? null;
}

/**
 * Ayarları buluta yazar. Son gönderilenle aynıysa istek atmaz.
 * Başarılıysa true; internet yoksa, Supabase ayarlanmamışsa ya da reddedilirse false.
 */
export async function ayarlariGonder(yer: YerBilgisi, settings: NotificationSettings): Promise<boolean> {
  if (!bulutAyarli) return false;
  const satir: AyarSatiri = ayarSatiri(yer, settings);
  const imza = satirImzasi(satir);
  if ((await loadJson<string>(KEYS.bulutImzasi, '')) === imza) return true;
  try {
    const uid = await misafirGirisi();
    if (!uid) return false;
    const { error } = await supabase().from('user_settings').upsert({ user_id: uid, ...satir }, { onConflict: 'user_id' });
    if (error) return false;
    await saveJson(KEYS.bulutImzasi, imza);
    return true;
  } catch {
    return false;
  }
}

/** Buluttaki satırı okur (ileride hesap bağlanınca geri yüklemek için). */
export async function ayarlariOku(): Promise<Partial<AyarSatiri> | null> {
  if (!bulutAyarli) return null;
  try {
    const uid = await misafirGirisi();
    if (!uid) return null;
    const { data, error } = await supabase().from('user_settings').select('*').eq('user_id', uid).maybeSingle();
    if (error) return null;
    return (data as Partial<AyarSatiri> | null) ?? null;
  } catch {
    return null;
  }
}

/**
 * Uzaktan güncellenen bir ayarı okur (`uygulama_ayarlari` tablosu, herkes okuyabilir).
 * Supabase ayarlanmamışsa, internet yoksa ya da satır yoksa null.
 */
export async function bulutAyariOku(anahtar: string): Promise<unknown | null> {
  if (!bulutAyarli) return null;
  try {
    const { data, error } = await supabase().from('uygulama_ayarlari').select('deger').eq('anahtar', anahtar).maybeSingle();
    if (error || !data) return null;
    return (data as { deger: unknown }).deger ?? null;
  } catch {
    return null;
  }
}
