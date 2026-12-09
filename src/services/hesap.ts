/**
 * Hesap bağlama: uygulama Supabase'e misafir olarak girer (src/services/bulut.ts). Kullanıcı isterse Profil'den
 * bu misafir hesabına Google ya da Apple hesabını bağlar; böylece yeni telefonda aynı hesaba girer,
 * hatimleri, ayarları ve kurucu üyeliği onunla gelir. Hesap açmak zorunlu değildir.
 *
 *   Google: Android ve iPhone'da Supabase'in giriş sayfası telefonun tarayıcısında açılır (PKCE).
 *   Apple:  yalnızca iPhone'da, telefonun kendi "Apple ile giriş" penceresiyle.
 *
 * Çalışması için Supabase panelinde sahibinin yapacağı ayarlar: README › "Google ve Apple ile giriş".
 * Hiçbir parola ya da anahtar uygulamada tutulmaz.
 */
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { DateKey } from '../core/time';
import { bulutAyarli, misafirGirisi, supabase } from './bulut';

WebBrowser.maybeCompleteAuthSession();

export type Saglayici = 'google' | 'apple';

export interface HesapDurumu {
  /** Hesaba Google ya da Apple bağlı değilse misafir */
  misafir: boolean;
  saglayicilar: Saglayici[];
  eposta: string | null;
}

/**
 * tamam: bağlandı ya da girildi · vazgecti: kullanıcı pencereyi kapattı ·
 * baska-hesapta: bu Google/Apple hesabı başka bir Vakit hesabına bağlı (o hesaba geçilebilir) ·
 * kapali: bu giriş yolu henüz açılmadı (Supabase ayarı yok) · internet · hata
 */
export type HesapSonucu = 'tamam' | 'vazgecti' | 'baska-hesapta' | 'kapali' | 'internet' | 'hata';

export const HESAP_HATASI: Record<Exclude<HesapSonucu, 'tamam' | 'vazgecti'>, string> = {
  'baska-hesapta': 'Bu hesap daha önce başka bir telefonda Vakit\'e bağlanmış.',
  kapali: 'Bu giriş yolu henüz açılmadı. Yayından önce açılacak.',
  internet: 'İnternete bağlanılamadı. Biraz sonra yeniden dene.',
  hata: 'Bağlanırken bir sorun oldu. Biraz sonra yeniden dene.'
};

export const appleVar = Platform.OS === 'ios';

const yonlendirme = () => Linking.createURL('hesap');

export async function hesapDurumu(): Promise<HesapDurumu | null> {
  if (!bulutAyarli) return null;
  try {
    const { data } = await supabase().auth.getSession();
    const u = data.session?.user;
    if (!u) return { misafir: true, saglayicilar: [], eposta: null };
    const saglayicilar = (u.identities ?? []).map((i) => i.provider).filter((p): p is Saglayici => p === 'google' || p === 'apple');
    return { misafir: saglayicilar.length === 0, saglayicilar, eposta: u.email ?? null };
  } catch {
    return null;
  }
}

function hataCevir(mesaj: string | undefined | null, kod?: string | null): HesapSonucu {
  const m = `${kod ?? ''} ${mesaj ?? ''}`.toLowerCase();
  if (m.includes('already') || m.includes('identity_already_exists')) return 'baska-hesapta';
  if (m.includes('not enabled') || m.includes('manual_linking_disabled') || m.includes('manual linking') || m.includes('provider_disabled')) return 'kapali';
  if (m.includes('network') || m.includes('fetch')) return 'internet';
  return 'hata';
}

/** Tarayıcıdan dönen adresten (?code=… ya da #error=…) oturumu kurar. */
async function donusuIsle(url: string): Promise<HesapSonucu> {
  const parca = (anahtar: string) => {
    const m = new RegExp(`[?#&]${anahtar}=([^&#]+)`).exec(url);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : null;
  };
  const hata = parca('error_description') ?? parca('error');
  if (hata) return hataCevir(hata, parca('error_code'));
  const kod = parca('code');
  if (!kod) return 'hata';
  const { error } = await supabase().auth.exchangeCodeForSession(kod);
  return error ? hataCevir(error.message, error.code) : 'tamam';
}

/** Google girişini tarayıcıda açar. `gecis`: başka hesaba geçmek için (bağlamak yerine giriş yapar). */
async function googleAkisi(gecis: boolean): Promise<HesapSonucu> {
  const redirectTo = yonlendirme();
  const istek = gecis
    ? await supabase().auth.signInWithOAuth({ provider: 'google', options: { redirectTo, skipBrowserRedirect: true } })
    : await supabase().auth.linkIdentity({ provider: 'google', options: { redirectTo, skipBrowserRedirect: true } });
  if (istek.error || !istek.data?.url) return hataCevir(istek.error?.message, istek.error?.code);
  const sonuc = await WebBrowser.openAuthSessionAsync(istek.data.url, redirectTo);
  if (sonuc.type !== 'success') return 'vazgecti';
  return donusuIsle(sonuc.url);
}

/** iPhone'un kendi Apple ile giriş penceresi; kimlik belgesi Supabase'e verilir. */
async function appleAkisi(gecis: boolean): Promise<HesapSonucu> {
  if (!appleVar || !(await AppleAuthentication.isAvailableAsync())) return 'kapali';
  const nonce = Crypto.randomUUID();
  const ozet = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, nonce);
  let kimlik: AppleAuthentication.AppleAuthenticationCredential;
  try {
    kimlik = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
      nonce: ozet
    });
  } catch (e) {
    return (e as { code?: string })?.code === 'ERR_REQUEST_CANCELED' ? 'vazgecti' : 'hata';
  }
  if (!kimlik.identityToken) return 'hata';
  const giris = { provider: 'apple' as const, token: kimlik.identityToken, nonce };
  const { error } = gecis ? await supabase().auth.signInWithIdToken(giris) : await supabase().auth.linkIdentity(giris);
  return error ? hataCevir(error.message, error.code) : 'tamam';
}

/** Misafir hesabına Google ya da Apple bağlar (kayıtlar aynı hesapta kalır). */
export async function hesabiBagla(s: Saglayici): Promise<HesapSonucu> {
  if (!bulutAyarli) return 'kapali';
  try {
    if (!(await misafirGirisi())) return 'internet';
    return s === 'google' ? await googleAkisi(false) : await appleAkisi(false);
  } catch {
    return 'internet';
  }
}

/**
 * Bu Google/Apple hesabı başka bir Vakit hesabına bağlıysa (eski telefon) o hesaba geçer.
 * Bu telefondaki kayıtlar silinmez; bulutta tutulan hatimler ve kurucu üyelik eski hesaptan gelir.
 */
export async function hesabaGec(s: Saglayici): Promise<HesapSonucu> {
  if (!bulutAyarli) return 'kapali';
  try {
    return s === 'google' ? await googleAkisi(true) : await appleAkisi(true);
  } catch {
    return 'internet';
  }
}

/**
 * Kurucu üyelik: buluttaki katılma günü ile telefondakinden erken olanı geçerlidir.
 * Telefondaki daha erkense buluta yazılır. Geçerli günü döndürür (internet yoksa telefondakini).
 */
export async function katilmaGunuEsitle(telefondaki: DateKey): Promise<DateKey> {
  if (!bulutAyarli) return telefondaki;
  try {
    const uid = await misafirGirisi();
    if (!uid) return telefondaki;
    const { data } = await supabase().from('user_settings').select('katildi').eq('user_id', uid).maybeSingle();
    const buluttaki = (data as { katildi?: string | null } | null)?.katildi ?? null;
    const erken = buluttaki && buluttaki < telefondaki ? buluttaki : telefondaki;
    if (buluttaki !== erken) await supabase().from('user_settings').upsert({ user_id: uid, katildi: erken }, { onConflict: 'user_id' });
    return erken;
  } catch {
    return telefondaki;
  }
}

/** Hesabı ve buluttaki bütün verileri siler; telefondaki kayıtlar kalır. Uygulama yeni bir misafir hesabıyla devam eder. */
export async function hesabiSil(): Promise<boolean> {
  if (!bulutAyarli) return false;
  try {
    const { error } = await supabase().rpc('hesabimi_sil');
    if (error) return false;
    await supabase().auth.signOut({ scope: 'local' });
    return true;
  } catch {
    return false;
  }
}

/** Hesaptan çıkar; uygulama yeni bir misafir hesabıyla devam eder. */
export async function hesaptanCik(): Promise<void> {
  try {
    await supabase().auth.signOut({ scope: 'local' });
  } catch {
    // internet yoksa oturum telefonda silinir
  }
}
