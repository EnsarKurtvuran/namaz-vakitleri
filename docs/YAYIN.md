# Yayın: deneme APK'sı, Google Play ve App Store

Son güncelleme: 3 Aralık 2026

## 1. Deneme APK'sı (şimdi)

- APK'lar GitHub'da **Releases** bölümünde "ön sürüm" olarak yayınlanır:
  <https://github.com/EnsarKurtvuran/namaz-vakitleri/releases>
- Yeni bir APK için: Claude'a "yeni APK çıkar" demen yeterli (`apk-…` etiketi gönderilir). Ya da GitHub → **Actions** → **Android APK (deneme)** → **Run workflow**. Bu yoldan APK yalnızca Actions sayfasında indirilebilir dosya olarak çıkar, Releases'e yazılmaz.
- Derleme GitHub'ın makinelerinde yaklaşık 20–30 dakika sürer; herkese açık repoda ücretsizdir.
- **İmza:** Şimdilik APK, React Native'in herkese açık deneme anahtarıyla imzalı. Bu yalnızca deneme için uygundur. Mağaza sürümü ayrı, gizli bir anahtarla imzalanır (aşağıda EAS). Deneme APK'sını kuran, Play sürümüne geçerken önce onu silmeli; kayıtları **Yedeğimi kaydet** ile korunur.
- **2027'den sonra:** Android, mağaza dışından kurulan uygulamalarda da doğrulanmış geliştirici ve kayıtlı uygulama istemeye başlıyor (dünya genelinde 2027'de). Play Console'da kimliğini doğrulayınca Play uygulamaların kendiliğinden kaydedilir. Mağaza dışı APK dağıtmaya devam edeceksen uygulamayı kalıcı imza anahtarıyla Android Developer Console'a kaydetmek gerekecek.

## 2. İki mağaza için ortak hazırlık

| # | İş | Kim |
|---|---|---|
| 1 | **Expo hesabı** (expo.dev, ücretsiz). Mağaza derlemeleri ve gizli imza anahtarları EAS'ta tutulur. Projeyi oluşturup **proje kimliğini** Claude'a ver; **Access token** oluşturup GitHub → Settings → Secrets and variables → Actions → `EXPO_TOKEN` olarak kendin ekle. | Sen |
| 2 | Kalıcı uygulama adı, **simge** (1024×1024, saydam değil), açılış ekranı | Sen + Claude |
| 3 | **Gizlilik politikası** ve **KVKK aydınlatma metni** (web adresi gerekir; Vercel'de yayınlanabilir) | Claude taslak, sen onay |
| 4 | **Hesap silme**: Google / Apple girişi eklenince uygulamanın içinde "Hesabımı sil" ve Google Play için web'den silme isteği bağlantısı | Claude |
| 5 | Kur'an metninin bir hafız tarafından kontrolü | Sen |
| 6 | Destek e-posta adresi, ekran görüntüleri, kısa ve uzun açıklama | Sen + Claude |

## 3. Google Play

1. **Play Console geliştirici hesabı**: tek seferlik 25 $ ve kimlik doğrulama.
2. **Kapalı test şartı**: 13 Kasım 2023'ten sonra açılan kişisel hesaplar, üretime çıkmadan önce **en az 12 test kullanıcısıyla 14 gün kesintisiz** kapalı test yapmak zorunda. Test kullanıcılarının Play'deki kapalı teste katılması gerekir; GitHub'daki APK bu sayıya girmez. Şirket (kurum) hesapları bu şarttan muaf ama D-U-N-S numarası ister.
3. **Hedef Android sürümü**: Yeni uygulamalar Android 16'yı (API 36) hedeflemeli. Expo SDK 58 zaten 36'yı hedefliyor.
4. Yükleme biçimi **AAB** (EAS `production` profili) ve Play App Signing.
5. **Mağaza sayfası**: kısa ve uzun açıklama, 512×512 simge, 1024×500 öne çıkan görsel, en az 2 ekran görüntüsü.
6. **Formlar**:
   - Veri güvenliği: yaklaşık konum telefonda kalır; il/ilçe ve bildirim ayarları Supabase'e gider; bildirim için cihaz kodu Firebase'e gider.
   - İçerik derecelendirmesi, hedef kitle, "reklam yok", uygulama erişimi.
7. "Alarmlar ve hatırlatıcılar" izni ezanın dakikasında gelmesi içindir; formda bu gerekçe yazılır.

## 4. App Store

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

## 5. Ramazan 2027'ye göre sıra

Ramazan yaklaşık 8 Şubat 2027'de başlıyor. Google Play'in 14 günlük test süresi ve inceleme süresi yüzünden:

1. **Aralık**: Expo hesabı, Play Console hesabı, simge ve ad; deneme APK'sıyla ilk geri bildirimler.
2. **En geç Ocak başı**: Play'de kapalı test, 12+ kişiyle 14 gün.
3. **Ocak ortası–sonu**: Play'e üretim başvurusu; App Store'a gönderim.
4. **Şubat başı**: iki mağazada yayında.
