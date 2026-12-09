# Vakit — namaz vakitleri, Kur'an ve toplu hatim

iPhone ve Android için tek kod (Expo SDK 58 / React Native 0.88). İlk sürüm tamamen ücretsiz; hesap yok, kayıtlar telefonda kalır.

"Vakit" çalışma adıdır. Kalıcı ad seçilince `app.json` içindeki `name`, `slug`, `bundleIdentifier` ve `package` değiştirilecek (şu an `tr.vakit.app`).

## Belgeler

- [docs/KARARLAR.md](docs/KARARLAR.md): bütün sohbetlerde alınan kararlar
- [docs/plan-agac-temalar-plus.md](docs/plan-agac-temalar-plus.md): Ağacım, temalar ve Plus planı
- [CLAUDE.md](CLAUDE.md): yeni bir sohbette Claude'un önce okuyacağı notlar
- [docs/KURULUM.md](docs/KURULUM.md): Supabase, Firebase ve ezan sesi kurulumu (adım adım)
- [docs/YAYIN.md](docs/YAYIN.md): deneme APK'sı, Google Play ve App Store için gerekenler

## Neler hazır

| Bölüm | İçinde |
| --- | --- |
| Açılış | Konum izni ya da listeden il seçimi (81 il), hangi vakitte hangi sesle bildirim, bildirim ve Android alarm izni |
| Bugün | Sıradaki vakit, kıldım işaretli vakit kutucukları, günün içerikleri (hikâyeler), 8 kısayol |
| Zikirmatik | 5 zikir, sayaç, tur, günlük toplam, titreşim |
| Kıble | Pusula (titremesiz, yumuşatılmış), açı ve Mekke'ye uzaklık |
| İmsakiye | Ramazan'a geri sayım, sahur alarmı, iftar bildirimi, 29 günlük tablo, PDF; oruç takibi (tuttum / tutamadım, kaza orucu borcu) |
| Vakit takvimi | Aylık ve yıllık; PDF olarak paylaşma ve yazdırma |
| Kur'an | Sure, cüz ve yer imleri listeleri; arama (sure adı, `2:255`, `yasin 12`, Arapça kelime); ayet ayet okuma, üç yazı boyu, kaldığın yer; Arapçanın altında açılıp kapanan okunuş ve Türkçe meal (kaynak seçilebilir, inen sureler internetsiz açılır); ayet ayet dinleme (4 hafız, ayet tekrarı, telefona indirip internetsiz dinleme, kilit ekranında çalma) |
| Rehber | İnanç (imanın şartları, Amentü, İslam'ın şartları); abdest, gusül, teyemmüm, namaz, teheccüd ve tövbe adım adım, çizimlerle (namazda erkek/kadın duruşları); umre ve hac; Peygamberimizin sünnetleri; zekât, fitre ve fidye hesabı; Kur'an öğreniyorum: Elif Be ve Tecvid dersleri |
| Dualar ve sureler | Satır satır Arapça, okunuş ve Türkçe anlam (üçü ayrı açılıp kapanır); okuma listem, okudum, ezber; konulara göre |
| Mesaj görselleri | Günün ayeti, hadisi, sözü, Cuma ve kandil mesajı; 4 renk; 9:16 görsel olarak paylaşma ya da galeriye kaydetme; Kur'an'dan bir ayeti paylaşma |
| Hatim | 30 cüz; cüz alma, okundu, bırakma; telefonu olmayan biri adına cüz verme; listeyi WhatsApp'ta paylaşma; davet bağlantısıyla katılma (sunucu kurulunca) |
| Gelişim | Ağacım (7 aşama, günlük 3 görev ve bitince art arda gelen ek görevler, yapraklar, 8 kuş; gökyüzü o günün vakitlerine, ağaç mevsime göre; kandil gecesi, Ramazan mahyası, bayram süsü), namaz takibi; kaza hesabı (kadın/erkek, tarihle), günlük kaza hedefi ve bitiş tahmini, işaretlenmeyen vakitlerin gün sonunda kazaya eklenmesi |
| Daha fazla | Yazı boyutu, görünüm, 10 tema (3 açık, 7 tema kullandıkça açılır), bildirim ayarları, konum, yedek (Ağacım dahil), Kurucu rozeti |
| Vakitler | Diyanet sunucusu → imsakiyem → mtopal (ikisi de Diyanet ilçe vakitleri) → aylık Aladhan verisi → telefonun kendi hesabı; il ve ilçe seçimi; internetsiz çalışır |
| Ezan bildirimleri | Sunucusuz, telefonda önceden kurulur: Android 30 gün, iPhone 64 bildirim; arka planda günde bir yenilenir; özel ezan sesi (`assets/sounds/ezan.wav`) |
| Bulut | Supabase, misafir girişi: il/ilçe ve bildirim ayarlarının kopyası (`user_settings`, RLS) |
| Uzaktan hatırlatıcılar | Firebase Cloud Messaging, `genel_hatirlaticilar` konusu; Firebase panelinden herkese tek tıkla |

Ağacım görevleri, kullanıcı ilgili işi yapınca kendiliğinden işaretlenir (33 zikir, sabah duası, Kur'an'dan bir sayfa, namaz işaretleme, görsel paylaşma…).

## Denetimler

```bash
npm install
npm run typecheck      # uygulamanın tür denetimi
npm run test:core      # 73 çekirdek test (nafile oruç ve Cuma hatırlatmaları, niyet ve sahur, kıble yumuşatma, zekât ve fitre, oruç takibi, Kur'an sesi, tecvid, vakit hesabı, bildirim planı, Supabase satırı, Aladhan, vakit servisleri, Kur'an meal/okunuş, kaza hesabı ve gün sonu takibi, ek görevler, ibadet rehberi ve Elif Be içeriği, dualar, hatim, Ağacım…)
npm run test:server    # hatim sunucusu, taklit bir veritabanıyla uçtan uca (14 deneme)
npx expo start         # geliştirme
```

Tarayıcı önizlemesi (bildirim, konum, pusula, PDF ve görsel kaydetme hariç her şey çalışır):

```bash
VAKIT_ONIZLEME=1 npx expo export --platform web
```

Telefona kurulacak sürümler EAS ile bulutta derlenir; Mac gerekmez:

```bash
npx eas build --profile test --platform android   # kapalı test için
npx eas build --profile test --platform ios       # TestFlight için
```

## Kur'an metni

`src/data/kuran/metin.json`: Medine Mushafı'na göre Osmanî yazım (Hafs), Tanzil kökenli QUL metni, değiştirilmeden. Üç bağımsız kaynakla harf harf karşılaştırıldı; ayrıntılar ve lisans: [src/data/kuran/KAYNAK.md](src/data/kuran/KAYNAK.md). Arapça yazı tipleri Amiri ve Amiri Quran (SIL Open Font License).

## Sunucu (`server/`)

Vercel'e ayrı bir proje olarak kurulur (kök klasör: `server`).

- `api/hatim.ts`: toplu hatim. Hesap yok; telefon rastgele bir üye numarası üretir, başkalarının numarası gösterilmez. Aynı cüzü iki kişi aynı anda alamaz.
- `api/davet.ts`: `https://<sunucu>/h/<kod>` davet sayfası (WhatsApp önizlemesi ve "Uygulamada aç").
- `api/vakitler.ts`: Diyanet vakitlerini ilçe ilçe bir kez alıp saklar (Diyanet kaydı bekleniyor).
- `lib/hatim.ts`, uygulamadaki `src/core/hatim.ts`'nin kopyasıdır: `npm run sunucu:esitle` ile güncellenir, testler ikisinin aynı olduğunu denetler.

Kurulum adımları:

1. Vercel'de yeni proje, bu depo, kök klasör `server`.
2. Storage › Marketplace › "Upstash for Redis" ekle (ücretsiz plan yeter). `KV_REST_API_URL` ve `KV_REST_API_TOKEN` kendiliğinden gelir.
3. Vakitler için Blob deposu ve `DIYANET_KULLANICI`, `DIYANET_SIFRE` (Diyanet kaydından sonra).
4. Mağaza bağlantıları çıkınca `PLAY_STORE_URL` ve `APP_STORE_URL`.
5. Sunucunun adresini `app.json` › `extra.hatimSunucu` alanına yaz. Bu alan boşken hatimler yalnızca telefonda tutulur.

## Yayından önce

- [ ] `src/data/dualar.ts` ve `src/data/icerik.ts`: okunuşlar, Türkçe anlamlar, Kur'an dışı duaların Arapçası, hadis metinleri ve kaynak numaraları bir hocanın kontrolünden geçecek (kontrol edilen duada `kontrol: true`).
- [ ] Kur'an metninin bir hafız tarafından kontrolü; Tanzil kullanım koşullarının yeniden okunması.
- [ ] İbadet rehberi (`src/data/ilmihal.ts`: iman, İslam, abdest, gusül, teyemmüm, namaz, teheccüd, tövbe, umre, hac), çizimler, sünnetler (`src/data/sunnetler.ts`), Elif Be (`src/data/elifba.ts`), tecvid dersleri (`src/data/tecvid.ts`) ve zekât/fitre/fidye açıklamaları (`app/(tabs)/(bugun)/rehber/zekat.tsx`) bir hocanın kontrolünden geçecek (kontrol edilen konuda `kontrol: true`).
- [ ] Kur'an dinleme sesleri (AlQuran Cloud, hafızlar): ücretli sürümden önce izin ya da izinli kayıt.
- [ ] Hicrî ay başları (`KNOWN_MONTH_STARTS`) ve dini günler (`HOLY_DAYS`) Diyanet'in yeni yıl takvimiyle güncellenecek (Eyyâm-ı bîz ve Şevval hatırlatmaları buna bağlı).
- [ ] 2027 fitre tutarı: Diyanet açıklayınca Supabase → Table Editor → `uygulama_ayarlari` → `fitre` satırındaki `yil`, `fitre`, `fidye` değiştirilecek.
- [ ] Ezan kaydı: izinli bir kayıt `scripts/ezan-hazirla.js` ile eklenecek (`assets/sounds/README.md`).
- [ ] Okunuş ve meal kaynaklarının izinleri: Diyanet meali için Diyanet'ten yazılı izin; Açık Kuran CC BY-NC-SA 4.0 (ticari olmayan); AlQuran Cloud çevirmenleri (`src/data/kuran/KAYNAK.md`).
- [ ] Lisanslı meal (Sürüm 2) gelince günün ayetindeki anlamlar onunla değiştirilecek.
- [ ] Ezan sesi kaydı ve kâri sesi izinleri.
- [ ] Gizlilik politikası ve KVKK metni.

## Kapalı testte mutlaka denenecekler

- Ezan bildirimi Samsung, Xiaomi, Oppo ve Huawei telefonlarda dakikasında geliyor mu (özellikle telefon bir süre kullanılmadıysa).
- Uygulama kapalıyken bildirimdeki "Kıldım" takibe işleniyor mu.
- Kıble pusulası farklı telefonlarda doğru yönü gösteriyor mu.
- Kur'an'da Arapça yazı (harekeler, durak işaretleri) farklı telefonlarda düzgün görünüyor mu.
- Mesaj görseli WhatsApp durumunda net görünüyor mu; galeriye kaydediliyor mu.
- İmsakiye ve takvim PDF'i WhatsApp'ta düzgün açılıyor mu.
- En küçük ekranda ve telefonun en büyük yazı boyutunda ekranlar bozuluyor mu.
- Yedeği kaydedip başka telefona yükleme.

## Sıradaki adımlar

1. Diyanet vakit servisine kayıt; sunucunun Vercel'e kurulması (ilçe seçimi ve açık vakit servisleri hazır).
2. Hatim sunucusunun açılması (davet bağlantısıyla katılma).
3. Sürüm 2: dinleme (ayet ayet), okuma modu, "Ramazan'da Birlikte Hatim" (okunuş ve meal Sürüm 1'e alındı).
