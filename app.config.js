/**
 * Uygulama ayarlarının son hâli (app.json'ın üstüne eklenir).
 *
 * 1. Supabase adresi ve herkese açık anahtarı: .env dosyası varsa oradan, yoksa app.json → extra'dan.
 * 2. Ezan sesi: assets/sounds/ezan_tam.mp3 (Android, tam ezan) ve ezan_kisa.wav (iPhone, 30 sn'den kısa)
 *    varsa uygulamaya gömülür (bkz. assets/sounds/README.md, scripts/ezan-hazirla.js).
 * 3. Firebase: firebase/google-services.json (Android) ve firebase/GoogleService-Info.plist (iPhone)
 *    varsa Firebase eklentileri açılır. Dosyalar yokken uygulama Firebase'siz derlenir
 *    (yerel kodu da eklenmez: react-native.config.js).
 * 4. Tarayıcı önizlemesi: VAKIT_ONIZLEME=1 iken web'de bütün ekranlar tek dosyada toplanır.
 */
const fs = require('fs');
const path = require('path');

const var_ = (p) => fs.existsSync(path.join(__dirname, p));

const EZAN_TAM = 'assets/sounds/ezan_tam.mp3';
const EZAN_KISA = 'assets/sounds/ezan_kisa.wav';
/** Eski düzen: tek bir kısa ezan.wav (iki telefonda da) */
const EZAN_ESKI = 'assets/sounds/ezan.wav';
const FIREBASE_ANDROID = 'firebase/google-services.json';
const FIREBASE_IOS = 'firebase/GoogleService-Info.plist';

const PROGUARD_KURALLARI = [
  '# Room / WorkManager: yansıma ile oluşturulan veritabanı sınıfları silinmesin',
  '-keep class * extends androidx.room.RoomDatabase { <init>(); }',
  '-keep class androidx.work.impl.WorkDatabase_Impl { *; }'
].join('\n');

module.exports = ({ config }) => {
  const extra = { ...(config.extra ?? {}) };
  extra.supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || extra.supabaseUrl || '';
  extra.supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || extra.supabaseAnonKey || '';

  let plugins = [...(config.plugins ?? [])];
  const android = { ...(config.android ?? {}) };
  const ios = { ...(config.ios ?? {}) };

  // Derleme makinesi sürüm numarası verirse (GitHub Actions), Android güncellemeleri sırayla kurulabilsin.
  const kod = Number(process.env.VAKIT_SURUM_KODU);
  if (Number.isInteger(kod) && kod > 0) android.versionCode = kod;

  // Ezan sesi: Android tam ezanı bildirim kanalının sesi olarak çalar; iPhone en fazla 30 sn çalar.
  const tam = var_(EZAN_TAM) ? EZAN_TAM : var_(EZAN_ESKI) ? EZAN_ESKI : null;
  const kisa = var_(EZAN_KISA) ? EZAN_KISA : var_(EZAN_ESKI) ? EZAN_ESKI : null;
  extra.ezanSesi = { android: tam ? path.basename(tam) : '', ios: kisa ? path.basename(kisa) : '' };
  // Yumuşak zil: vakitten önce, Cuma ve oruç hatırlatmalarının sesi (uygulama için üretildi, telifsiz)
  const ZIL = 'assets/sounds/zil.wav';
  extra.zilSesi = var_(ZIL) ? path.basename(ZIL) : '';
  const sesler = [...new Set([tam, kisa, var_(ZIL) ? ZIL : null].filter(Boolean))].map((f) => './' + f);
  plugins = plugins.map((p) => (Array.isArray(p) && p[0] === 'expo-notifications' ? ['expo-notifications', { ...(p[1] ?? {}), sounds: sesler }] : p));

  // Firebase (FCM). EAS Build hangi telefon için derlediğini EAS_BUILD_PLATFORM ile söyler.
  const fbAndroid = var_(FIREBASE_ANDROID);
  const fbIos = var_(FIREBASE_IOS);
  if (fbAndroid) android.googleServicesFile = './' + FIREBASE_ANDROID;
  if (fbIos) ios.googleServicesFile = './' + FIREBASE_IOS;
  const platform = process.env.EAS_BUILD_PLATFORM;
  const firebaseAcik = platform === 'android' ? fbAndroid : platform === 'ios' ? fbIos : fbAndroid && fbIos;
  if (firebaseAcik) plugins.push('@react-native-firebase/app', '@react-native-firebase/messaging');
  extra.firebase = !!firebaseAcik;

  // Android: R8 küçültmesi WorkManager'ın veritabanı sınıfının yapıcısını siliyordu; uygulama açılışta
  // "NoSuchMethodException: androidx.work.impl.WorkDatabase_Impl.<init>" ile çöküyordu (4 Aralık 2026,
  // emülatör kaydı). Room veritabanı sınıfları korunur.
  // iPhone: Firebase'in kütüphanesi dinamik framework ister; Firebase yokken gerek yok.
  plugins.push([
    'expo-build-properties',
    {
      android: { extraProguardRules: PROGUARD_KURALLARI },
      ...(fbIos ? { ios: { useFrameworks: 'dynamic' } } : {})
    }
  ]);

  if (process.env.VAKIT_ONIZLEME === '1') {
    plugins = plugins.map((p) => (p === 'expo-router' ? ['expo-router', { asyncRoutes: false }] : p));
  }

  return { ...config, android, ios, plugins, extra };
};
