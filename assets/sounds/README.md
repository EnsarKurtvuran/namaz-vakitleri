# Ezan sesi

Vakit girince telefonda ezan okunur. Ses uygulamanın içine gömülür, internetsiz çalar.

## İki dosya

| Dosya | Telefon | Ne |
|---|---|---|
| `ezan_tam.mp3` | Android | Tam ezan. Bildirim kanalının sesi olarak baştan sona çalar. |
| `ezan_kisa.wav` | iPhone | İlk 29 saniye. iPhone 30 saniyeden uzun bildirim sesi çalmaz. |

İkisini elle hazırlamana gerek yok. Elindeki ezan kaydından (mp3, wav, m4a…) şu komut üretir
(bilgisayarda ffmpeg kurulu olmalı):

```bash
node scripts/ezan-hazirla.js ~/Desktop/ezan.mp3
# başta ya da sonda fazlalık varsa:
node scripts/ezan-hazirla.js ~/Desktop/ezan.mp3 --bas 2 --son 4
```

Kaydı sohbette Claude'a göndermen de yeterli; o hazırlayıp ekler.

## İzin

Kaydın uygulamada kullanılması için **okuyan müezzinden ya da kaydın sahibinden izin** alınmalı
(README → Yayından önce).

## Davranış

- Telefon sessizdeyken: Bildirimler ayarında "Sessizdeyken de ezan oku" açıksa Android alarm sesiyle okur;
  kapalıysa yalnızca bildirim görünür. iPhone sessizdeyken okumaz.
- Susturmak: bildirimi kaydırmak, "Sustur"a ya da "Kıldım"a basmak, bildirime dokunmak.
- Vakitten önce hatırlatma: Bildirimler → Namaz vakitleri → "Vakitten önce hatırlat" (kısa uyarı sesiyle).
- Eski düzen: yalnızca `ezan.wav` (30 sn'den kısa) varsa iki telefonda da o çalar.

Dosyaları ekledikten sonra uygulama yeniden derlenmeli (APK / mağaza sürümü).

## Yumuşak zil (`zil.wav`)

Vakitten önce, Cuma, oruç ve günlük hatırlatmaların sesi. Bu uygulama için ffmpeg ile üretildi (iki notalı, 2,6 sn, 22 kHz mono); telif sorunu yok. Değiştirmek istersen aynı adla 30 saniyeden kısa bir WAV koy. Android'de kanal sesi kurulduktan sonra değişmez: yeni bir zil için kanal adını da değiştirmek gerekir (`src/services/notifications.ts`).
