# Vakit — uygulama kodu

Namaz vakitleri, toplu hatim ve manevi takip uygulaması. iPhone ve Android için tek kod (Expo SDK 58 / React Native 0.88).

"Vakit" çalışma adıdır. Kalıcı ad seçilince `app.json` içindeki `name`, `slug`, `bundleIdentifier` ve `package` değiştirilecek (şu an `tr.vakit.app`).

## Şu an neler hazır

Kod Expo 58 ile derleniyor (`tsc` hatasız, Android ve web paketleri oluşuyor) ve 22 çekirdek test geçiyor.

Ağaç, temalar ve Plus planı: [`docs/plan-agac-temalar-plus.md`](docs/plan-agac-temalar-plus.md). Planın Sürüm 1 maddeleri koda işlendi (aşağıda).

**Çekirdek (test edildi):** `src/core/`
- `prayerCalc.ts`: internetsiz yedek vakit hesabı. 12 ilçe-günde Diyanet vakitleriyle karşılaştırıldı; 72 vakitten 47'si dakikası dakikasına aynı, en büyük fark 2 dakika.
- `prayer.ts`: sıradaki vakit, kalan süre, ilerleme.
- `scheduler.ts`: bildirim planı (namaz vakitleri, vakitten önce hatırlatma, sabah duası, Cuma mesajı, günün hadisi, kandiller, Ramazan'da sahur alarmı ve iftar bildirimi). iPhone'un 64 bildirim sınırına uyar; namaz dışı hatırlatma günde en çok 2.
- `tracking.ts`: namaz ve kaza takibi, kaza tahmini.
- `backup.ts`: "Yedeğimi kaydet" ve "Yedekten geri yükle"; bozuk ya da yabancı dosyaları reddeder.
- `themes.ts`: 10 tema: 3 tema baştan açık, 7 tema yolculukla açılır (7 gün, kandil, Ramazan, 3 davet, Genç ağaç, 30 gün, Kurucu).
- `tree.ts`: Ağacım'ın 7 aşaması (0 / 15 / 60 / 150 / 300 / 480 / 700 yaprak) ve günlük yaprak kuralları: namaz, okuma, zikir; her biri günde en fazla 5. Yaprak yalnızca o günün işaretleriyle gelir, ağaç hiç küçülmez.
- `scene.ts`: Ağacım sahnesi. Gökyüzü o günün gerçek vakitlerine göre (şafak, gündüz, ikindi, gün batımı, gece), ağaç gerçek mevsime göre değişir; kandil gecesi kandiller, Ramazan'da mahya, bayramda süs.
- `calendar.ts`: 2026–27 dini günler, Hicri tarih, Ramazan aralığı.
- `qibla.ts`: kıble açısı, Mekke'ye uzaklık, yön adı.
- `zikir.ts`: zikirmatik sayacı, tur, günlük toplam.
- `takvim.ts`: aylık/yıllık vakit takvimi, imsakiye, PDF için HTML.

**Ekranlar:** `app/`
- Açılış (ilk açılışta): konum izni ya da listeden il seçimi (81 il), hangi vakitte hangi sesle bildirim, bildirim ve Android alarm izni.
- Bugün: sıradaki vakit kartı, kıldım işaretlenebilen vakit kutucukları, hikâyeler, 8 kısayol (büyük yazıda 3 sütun).
- Zikirmatik: 5 zikir, büyük sayaç, tur, günlük toplam, titreşim, Tirmizî hadisi.
- Kıble: pusula (Kâbe tepeye gelince titreşir), açı ve uzaklık; pusulası olmayan cihazda açı yazıyla.
- İmsakiye: Ramazan'a geri sayım, sahur alarmı ve iftar bildirimi anahtarları, 29 günlük tablo, PDF paylaşma.
- Vakit takvimi: aylık (kandiller işaretli) ve yıllık; PDF olarak paylaşma ve yazdırma.
- Gelişim: Ağacım (sahne, aşama, sıradaki aşamaya kalan yaprak, bugünün yaprakları), bugünün namazları, bu hafta, kaza takibi ve hesaplayıcı. Okuma yaprağı Kur'an ve dualar bölümü gelince bağlanacak (`earnLeaf('okuma')`).
- Daha fazla: yazı boyutu, görünüm, temalar (kilitli olanlar dahil), Bildirimler (önizleme, namaz vakitleri, diğer bildirimler, izin kontrolü, deneme bildirimi), konum, vakit takvimi, yedek.
- Kur'an ve Hatim: yer tutucu.

**Bildirimler:** `src/services/notifications.ts`. Ezan bildiriminde "Kıldım" ve "15 dk sonra" düğmeleri. Uygulama kapalıyken basılan "Kıldım" sıraya yazılır, uygulama açılınca işlenir. Android'de "tam vaktinde alarm" izni Expo 58'in kendi işleviyle istenir.

**Veri:** `src/data/iller.ts`: 81 il ve il merkezi koordinatları (memleketim-tr-cities, MIT Lisansı, © 2026 Oğuz Kaan Atıcı & ATICI Bilişim). İl seçenler için şimdilik il merkezinin vakti hesaplanır.

**Sunucu:** `server/api/vakitler.ts`. Diyanet vakitlerini ilçe ilçe bir kez alıp saklayan küçük fonksiyon. Diyanet'in yol ve alan adları kayıt olunca doğrulanacak.

## Çalıştırmak için

```bash
npm install
npm run test:core          # çekirdek testler
npm run typecheck          # tür denetimi
npx expo start             # geliştirme
```

Tarayıcı önizlemesi (bildirim, konum ve pusula hariç her şey çalışır):

```bash
VAKIT_ONIZLEME=1 npx expo export --platform web
```

Telefona kurulacak sürümler EAS ile bulutta derlenir; Mac gerekmez:

```bash
npx eas build --profile test --platform android   # kapalı test için
npx eas build --profile test --platform ios       # TestFlight için
```

## Kapalı testte mutlaka denenecekler
- Ezan bildirimi Samsung, Xiaomi, Oppo ve Huawei telefonlarda dakikasında geliyor mu (özellikle telefon bir süre kullanılmadıysa).
- Uygulama kapalıyken bildirimdeki "Kıldım" takibe işleniyor mu.
- Kıble pusulası farklı telefonlarda doğru yönü gösteriyor mu (bilinen bir caminin kıblesiyle karşılaştır).
- İmsakiye ve takvim PDF'i WhatsApp'ta düzgün açılıyor mu.
- En küçük ekranda ve telefonun en büyük yazı boyutunda ekranlar bozuluyor mu.
- Yedeği kaydedip başka telefona yükleme.

## Sıradaki adımlar
1. Diyanet vakit servisine kullanıcı adı başvurusu ve sunucunun kurulması (Vercel). Sonra ilçe seçimi.
2. Kur'an: sure ve cüz listesi, Arapça metin (Tanzil, kaynak gösterilerek). Çalışma alanından tanzil.net'e erişim kapalı; metin dosyası dışarıdan eklenecek.
3. Toplu hatim (sunucu ile).
4. Dualar ve sureler, mesaj görselleri, Ağacım, ezan sesi kaydı.
