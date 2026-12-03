# Firebase dosyaları

Firebase panelinden indirdiğin iki dosyayı **bu klasöre**, adlarını değiştirmeden koy:

| Dosya | Nereden | Ne işe yarar |
|---|---|---|
| `google-services.json` | Firebase → Proje ayarları → Android uygulaması (`tr.vakit.app`) | Android'de FCM |
| `GoogleService-Info.plist` | Firebase → Proje ayarları → iOS uygulaması (`tr.vakit.app`) | iPhone'da FCM |

Dosyalar yokken uygulama Firebase'siz derlenir; ezan bildirimleri yine çalışır, yalnızca
uzaktan gönderilen zikir ve Kur'an hatırlatıcıları gelmez.

Bu dosyalar gizli değildir (içlerindeki anahtarlar uygulamanın içine zaten gömülür), GitHub'a gönderilebilir.
