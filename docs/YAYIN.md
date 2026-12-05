# Yayın: deneme APK'sı, Google Play ve App Store

Son güncelleme: 4 Aralık 2026

## 1. Deneme APK'sı (şimdi)

- APK'lar GitHub'da **Releases** bölümünde "ön sürüm" olarak yayınlanır:
  <https://github.com/EnsarKurtvuran/namaz-vakitleri/releases>
- Yeni bir APK için: Claude'a "yeni APK çıkar" demen yeterli (kod `apk-yayin` dalına gönderilir). Ya da GitHub → **Actions** → **Android APK (deneme)** → **Run workflow**. İki yoldan da APK Releases'e yazılır.
- Derleme GitHub'ın makinelerinde yaklaşık 20–30 dakika sürer; herkese açık repoda ücretsizdir.
- **İmza:** Şimdilik APK, React Native'in herkese açık deneme anahtarıyla imzalı. Bu yalnızca deneme için uygundur. Mağaza sürümü ayrı, gizli bir anahtarla imzalanır (aşağıda EAS). Deneme APK'sını kuran, Play sürümüne geçerken önce onu silmeli; kayıtları **Yedeğimi kaydet** ile korunur.
- **2027'den sonra:** Android, mağaza dışından kurulan uygulamalarda da doğrulanmış geliştirici ve kayıtlı uygulama istemeye başlıyor (dünya genelinde 2027'de). Play Console'da kimliğini doğrulayınca Play uygulamaların kendiliğinden kaydedilir. Mağaza dışı APK dağıtmaya devam edeceksen uygulamayı kalıcı imza anahtarıyla Android Developer Console'a kaydetmek gerekecek.

## 2. Mağazaya yüklenecek dosyalar (AAB ve IPA)

Google Play **AAB**, App Store **IPA** dosyası ister. İkisi de uygulama sahibine ait **gizli bir imza anahtarıyla** imzalanmalı:
- Play, deneme anahtarıyla imzalı dosyayı kabul etmez.
- iPhone dosyası yalnızca Apple Developer üyeliğinin sertifikasıyla imzalanabilir.

Bu anahtarlar senin hesaplarında oluşturulur ve saklanır; Claude onları göremez ve görmemeli. Expo'nun bulut derleme hizmeti (EAS) bu işi senin yerine yapar. Bir kez bilgisayarından şu adımlar gerekir.

**Bir kez yapılacaklar (yaklaşık 15 dakika):**

1. <https://expo.dev> → ücretsiz hesap aç → **Create a project** → adı `vakit`. Proje sayfasındaki **Project ID** ile kullanıcı adını Claude'a gönder. Bunlar gizli değil; Claude ikisini `app.json`'a yazar.
2. Bilgisayarına Node.js (LTS) kur: <https://nodejs.org>
3. Bir klasörde terminal aç ve sırayla yaz:

   ```bash
   git clone https://github.com/EnsarKurtvuran/namaz-vakitleri
   cd namaz-vakitleri
   npm ci
   npx eas-cli@latest login
   npx eas-cli@latest build --platform android --profile production
   ```

   "Generate a new Android Keystore?" sorusuna **Yes** de. Anahtar Expo'da şifreli saklanır.
4. Derleme bitince ekranda ve expo.dev'de **.aab indirme bağlantısı** çıkar. Bu dosya Play Console'a yüklenir.
5. **iPhone** (Apple Developer üyeliği açıldıktan sonra):

   ```bash
   npx eas-cli@latest build --platform ios --profile production
   npx eas-cli@latest submit --platform ios --latest
   ```

   Apple hesabınla giriş yap; sertifika sorularına **Yes** de. İlk komut IPA'yı derler, ikincisi App Store Connect'e (TestFlight) gönderir.
6. Sonraki derlemelerin GitHub'dan kendiliğinden yapılması için: expo.dev → Account settings → **Access tokens** → yeni token oluştur. Bunu GitHub → repo → Settings → Secrets and variables → Actions → **New repository secret** sayfasına `EXPO_TOKEN` adıyla kendin ekle.

## 3. İki mağaza için ortak hazırlık

| # | İş | Kim |
|---|---|---|
| 1 | Kalıcı uygulama adı. Geçici simge ve açılış ekranı hazır (`assets/`); istersen tasarımcıya yeniletebilirsin. | Sen |
| 2 | **Gizlilik politikası** ve **KVKK aydınlatma metni** (web adresi gerekir; Vercel'de yayınlanabilir) | Claude taslak, sen onay |
| 3 | **Hesap silme**: Google / Apple girişi eklenince uygulamanın içinde "Hesabımı sil" ve Google Play için web'den silme isteği bağlantısı | Claude |
| 4 | Kur'an metninin bir hafız tarafından kontrolü | Sen |
| 5 | Destek e-posta adresi, ekran görüntüleri, kısa ve uzun açıklama | Sen + Claude |

## 4. Google Play

1. **Play Console geliştirici hesabı**: tek seferlik 25 $ ve kimlik doğrulama.
2. **Kapalı test şartı**: 13 Kasım 2023'ten sonra açılan kişisel hesaplar, üretime çıkmadan önce **en az 12 test kullanıcısıyla 14 gün kesintisiz** kapalı test yapmak zorunda. Test kullanıcılarının Play'deki kapalı teste katılması gerekir; GitHub'daki APK bu sayıya girmez. Şirket (kurum) hesapları bu şarttan muaf ama D-U-N-S numarası ister.
3. **Hedef Android sürümü**: Yeni uygulamalar Android 16'yı (API 36) hedeflemeli. Expo SDK 58 zaten 36'yı hedefliyor.
4. Yükleme biçimi **AAB** (EAS `production` profili) ve Play App Signing.
5. **Mağaza sayfası**: kısa ve uzun açıklama, 512×512 simge, 1024×500 öne çıkan görsel, en az 2 ekran görüntüsü.
6. **Formlar**:
   - Veri güvenliği: yaklaşık konum telefonda kalır; il/ilçe ve bildirim ayarları Supabase'e gider; bildirim için cihaz kodu Firebase'e gider.
   - İçerik derecelendirmesi, hedef kitle, "reklam yok", uygulama erişimi.
7. "Alarmlar ve hatırlatıcılar" izni ezanın dakikasında gelmesi içindir; formda bu gerekçe yazılır.

## 5. App Store

1. **Apple Developer Program**: yılda 99 $. Bireysel hesapta D-U-N-S gerekmez; mağazada satıcı olarak kendi adın görünür. İki adımlı doğrulama açık bir Apple hesabı gerekir.
2. **Mac gerekmez**: EAS iPhone uygulamasını bulutta derler ve App Store Connect'e gönderir.
3. **Giriş seçenekleri**: Google girişi eklenirse, verilen bilgiyi ad ve e-postayla sınırlayan, e-postayı gizlemeye izin veren eşdeğer bir giriş de sunulmalı (Sign in with Apple bunu karşılar).
4. **Hesap silme**: Hesap açmaya izin veren uygulamalar, hesabın uygulamanın içinden silinmesine de izin vermeli.
5. App Store Connect:
   - iPhone ekran görüntüleri, gizlilik etiketleri ve yaş derecelendirmesi
   - destek ve gizlilik politikası adresleri
   - şifreleme beyanı (uygulamada ayarlandı: yalnızca standart HTTPS)
6. Firebase için **APNs anahtarı** (bkz. [KURULUM.md](KURULUM.md)).
7. Avrupa Birliği'nde de dağıtılacaksa App Store Connect'te tüccar (trader) beyanı istenir.

## 6. Ramazan 2027'ye göre sıra

Ramazan yaklaşık 8 Şubat 2027'de başlıyor. Google Play'in 14 günlük test süresi ve inceleme süresi yüzünden:

1. **Aralık**: Expo hesabı, Play Console hesabı, simge ve ad; deneme APK'sıyla ilk geri bildirimler.
2. **En geç Ocak başı**: Play'de kapalı test, 12+ kişiyle 14 gün.
3. **Ocak ortası–sonu**: Play'e üretim başvurusu; App Store'a gönderim.
4. **Şubat başı**: iki mağazada yayında.
