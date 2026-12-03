# Kurulum: Supabase, Firebase ve ezan sesi

Bu liste, uygulamayı telefonda tam çalışır hâle getirmek için senin yapman gerekenleri sırayla anlatır.
Kodda her şey hazır; aşağıdakiler yalnızca senin hesaplarınla yapılabilen adımlar.

## 1. Supabase

Proje: **Namaz Vakitleri** (`eukxdowlcalwlxmhmlnj`).

1. **Adres ve anahtar: yapıştırman gerekmiyor.** Project URL ve publishable key (eski adıyla anon key) `app.json` → `extra` içine yazıldı:
   - `supabaseUrl`: `https://eukxdowlcalwlxmhmlnj.supabase.co`
   - `supabaseAnonKey`: `sb_publishable_...`

   Başka bir projeye geçersen bu iki değeri değiştir ya da proje klasöründe `.env.example` dosyasının bir kopyasını `.env` adıyla kaydedip içine yaz. Bu iki değer herkese açıktır. **`service_role` ya da `secret` anahtarını hiçbir yere yazma.**
2. **Tablo:** `user_settings` tablosu ve güvenlik kuralları `supabase/migrations/20261203150000_user_settings.sql` dosyasında. Claude bunu senin onayınla Supabase'e kurar. İstersen kendin de kurabilirsin: Supabase → **SQL Editor** → **New query** → dosyanın içeriğini yapıştır → **Run**.
3. **Misafir girişini aç:** Supabase → **Authentication** → **Sign In / Providers** → **Allow anonymous sign-ins** anahtarını aç → **Save**. Bu açık olmazsa ayarlar buluta gitmez; uygulama yine çalışır.
4. (Önerilir, yayından önce) Kötüye kullanıma karşı: **Authentication → Attack Protection** bölümünden CAPTCHA (Cloudflare Turnstile) açılabilir; misafir girişinde IP başına saatte 30 istek sınırı zaten var.

## 2. Firebase (zikir ve Kur'an hatırlatıcıları)

1. <https://console.firebase.google.com> → **Proje ekle** (ör. "Vakit"). Google Analytics isteğe bağlı.
2. **Android uygulaması ekle**: paket adı `tr.vakit.app` → **google-services.json** dosyasını indir.
3. **iOS uygulaması ekle**: Bundle ID `tr.vakit.app` → **GoogleService-Info.plist** dosyasını indir.
4. İki dosyayı da proje klasöründeki **`firebase/`** klasörüne, adlarını değiştirmeden koy:
   - `firebase/google-services.json`
   - `firebase/GoogleService-Info.plist`
5. **iPhone için ek adım** (Apple Developer hesabı gerekir): Apple Developer → Certificates, IDs & Profiles → **Keys** → yeni anahtar, **Apple Push Notifications service (APNs)** işaretli → `.p8` dosyasını indir. Firebase → Proje ayarları → **Cloud Messaging** → **APNs Authentication Key** → yükle (Key ID ve Team ID ile). Bu olmadan iPhone'a uzaktan bildirim gitmez; Android'e gider.
6. **Gönderme:** Firebase → **Messaging** → **Yeni kampanya** → **Bildirimler** → başlık ve metni yaz → Hedef: **Konu** → `genel_hatirlaticilar` → Gönder.
   - Tek telefonda denemek için: uygulamada **Daha fazla → Bildirimler → Zikir ve Kur'an hatırlatıcıları → Deneme kodunu kopyala**, sonra Firebase'de **Test mesajı gönder** kısmına yapıştır.
   - Android'de bildirim kanalı olarak `hatirlatici` yazabilirsin (yazmazsan da o kanala düşer).

## 3. Ezan sesi

1. Kısa ezan sesini **`assets/sounds/ezan.wav`** adıyla koy.
2. Biçim: **WAV**, mono, 44.1 kHz, **30 saniyeden kısa**, 1–2 MB'ı geçmeyen. iPhone MP3'ü bildirim sesi olarak çalmaz; 30 saniyeden uzun sesi de çalmaz.
3. Dosyayı ekleyince uygulama yeniden derlenmeli (ses uygulamanın içine gömülür). Telefonun sessiz modundayken ezan çalmaz; kilit ekranında bildirim görünür.

## 4. Telefonda deneme

Firebase ve özel ezan sesi **Expo Go'da çalışmaz**; ikisi de uygulamanın içine derlenen yerel kod ister. Expo Go'da uygulamanın geri kalanı (vakitler, ezan bildirimi telefonun kendi sesiyle, Supabase) çalışır.

Tam deneme için derleme (Expo hesabıyla, bulutta):

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

Bitince gelen bağlantıdan APK'yı Android telefona kur. iPhone için `--platform ios` (Apple Developer hesabı gerekir).

## Neyi nerede bulursun

| Ne | Nerede |
|---|---|
| Supabase adresi ve anahtarı | `app.json` → `extra`, ya da `.env` |
| Tablo ve güvenlik kuralları | `supabase/migrations/` |
| Firebase dosyaları | `firebase/` |
| Ezan sesi | `assets/sounds/ezan.wav` |
| Firebase konusu | `genel_hatirlaticilar` (`src/services/fcm.native.ts`) |
| Vakit indirme (aylık) | `src/services/prayerData.ts` |
| Bildirimleri önceden kurma | `src/services/vakitPlani.ts`, `src/services/notifications.ts` |
| Ayarların bulut kopyası | `src/services/bulut.ts` |
