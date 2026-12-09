# Vakit — Alınan kararlar

Bu dosya, uygulamanın sahibiyle farklı sohbetlerde verilen kararları tek yerde toplar. Yeni bir sohbette koda dokunmadan önce bu dosyayı ve [plan-agac-temalar-plus.md](plan-agac-temalar-plus.md) dosyasını oku. Bir karar değişirse bu dosyayı da güncelle.

Son güncelleme: 3 Aralık 2026

## Uygulama

- Türkçe bir İslami mobil uygulama (iPhone ve Android). Çalışma adı "Vakit"; kalıcı ad "… Vakti" kalıbında aranıyor, henüz seçilmedi.
- Sürüm 1 ücretsiz ve Ramazan 2027'den (8 Şubat 2027) önce yayınlanacak.
- **İbadet özellikleri her zaman ücretsiz:** namaz vakitleri ve ezan, Kur'an, hatim, namaz ve kaza takibi, dualar, bildirimler. Ücretli olan yalnızca görünüş ve süs olabilir (bkz. Gelir).
- Kullanıcı hesap açmak zorunda değildir. Kayıtlar önce telefonda durur (internetsiz çalışır); "Yedeğimi kaydet" bir JSON dosyası verir.
- **9 Aralık 2026 (sahibinin isteği):** Profil'de misafir hesabına **Google ile bağlan** (Android ve iPhone) ve **Apple ile bağlan** (iPhone, Apple'ın kendi düğmesiyle) Sürüm 1'e alındı. Bağlanınca hatimler, ayarlar ve kurucu üyelik (`user_settings.katildi`) yeni telefonda gelir. Hesaptan çıkma ve hesabı silme (Google Play kuralı) Profil › Hesap'ta. Namaz takibi, kaza ve oruç kayıtları yine yalnızca telefonda; bulut yedeği Plus ile Sürüm 2'de.
- **3 Aralık 2026:** Yer (il, ilçe) ve vakit bildirimi ayarlarının bir kopyası Supabase'e gider. Uygulama Supabase'e "misafir" (anonymous) olarak girer; her misafir yalnızca kendi satırını görür (RLS). GPS koordinatı gönderilmez. Misafir kimliği telefon değişince kaybolur; ileride e-posta / Apple / Google girişi bağlanabilir.
- Cafe & Merge oyunu bu uygulamanın parçası değil; ayrı tutulur.
- Arayüz Instagram'a benzer sadelikte; telefon ekranına tam uymalı, yazı boyutu büyütülebilir.

## Menü

- Alt çubuk (9 Aralık 2026'da sahibi taslakları onayladı ve uygulandı): **Bugün · Kur'an · İbadet (ortada) · Takip · Profil**. Eskisi: Bugün · Kur'an · Hatim · Gelişim · Daha fazla.
- Yeni düzenin ayrıntısı (taslaklar: claude.ai'deki "Vakit — yeni arayüz taslakları" tasarım panosu): Hatim Kur'an sekmesinin içine (Oku · Dinle · Hatim), Daha fazla ikiye ayrılır: araçlar İbadet'e (12 kutu ve arama; Esmâü'l-Hüsnâ ve Dini günler dahil), ayarlar Profil'e (hesap bağlama, bildirim durumu, Uyarılar ve sesler, Konum ve vakitler, Görünüm, Yedeğim, Yardım ve öneri, Hakkında ve lisanslar). Gelişim'in adı Takip oldu (Ağacım, namaz ve kaza takibi). Bugün'de sıradaki vakit, vakitlerin yanında "kıldım" işareti, bağlama göre kart (oruç niyeti, kandil) ve Bugünüm görevleri. Sahibi kapsamı "yayından önce önemliler" olarak seçti; büyük yenilikler Sürüm 2'ye.
- Açılış ekranında üç madde: "Konumun telefonunda kalır, yalnızca ilçen saklanır", "İbadet özellikleri her zaman ücretsiz", "İnternetsiz çalışır".

## Namaz vakitleri

- **Vakitler camiyle tutmalı (sahibinin kesin isteği, 9 Aralık 2026).** Kontrol: ilçe vakitleri Diyanet'in kendi sayfasıyla dakikası dakikasına aynı. Fark çoğunlukla üç yerden gelir ve uygulamada karşılığı var: (1) sabah ezanını müftülükler mevsime göre imsakta ya da daha geç okutur → Profil › Konum ve vakitler › "Sabah ezanı" (imsakta / 30–75 dk sonra; Ramazan'da her zaman imsak; Bugün'de "Camide 07:23"); (2) il merkezi seçiliyse ilçede birkaç dakika fark → aynı ekranda uyarı ve "Vakit camiyle tutmuyor mu?" yardımı; (3) Fazilet gibi farklı yöntemli takvimler → yardımda anlatılır.
- Vakitler Diyanet'in vakitlerine tam uymalı. Kaynak, Diyanet'in awqatsalah API'si. Bu API kullanıcı adı ve şifre istiyor ve her uç nokta kullanıcı başına az sayıda isteğe izin veriyor. Bu yüzden vakitleri uygulama değil sunucu (Vercel fonksiyonu) çeker: her ilçe ve yıl için bir kez, sonra saklar.
- Sunucu hazır olana kadar (ve sunucu yoksa) vakitler **Aladhan API**'sinden Diyanet yöntemiyle (13) bu ay ve gelecek ay için iner ve telefona yazılır. Aladhan resmî Diyanet tablosu değil, aynı kurallarla yapılan hesaptır; temkin dakikaları uygulamanın kendi hesabıyla aynı ayarlandı (Diyanet'le en fazla 1–2 dk fark).
- Sahibinin isteğiyle (Aralık 2026) iki ücretsiz açık servis eklendi; ikisi de Diyanet'in vakitlerini Diyanet'in ilçe numaralarıyla verir ve şifre istemez: **ezanvakti.imsakiyem.com** (asıl, 60 gün iner; IP başına 5 dakikada 100 istek) ve **namazvakti.mtopal.dev** (yedek, yıl sonuna kadar). Kod: `src/services/prayerTimesService.ts`.
- Sıra: bizim Diyanet sunucumuz (varsa) → imsakiyem → mtopal → Aladhan (aylık, telefonda saklı) → telefonun kendi hesabı. Telefonda 31 günlük Diyanet vakti varsa hiçbir servise gidilmez; azalınca yeniden iner (yaklaşık ayda bir).
- İl ve ilçe seçimi: önce il, sonra ilçe (liste servislerden gelir, 30 gün telefonda saklanır). Konum izni verenlerde adresteki il ve ilçe listede telefonda aranır; Diyanet ilçeyi ayrı vermiyorsa (ör. İstanbul'da Üsküdar) ilin merkezi seçilir. İnternet yoksa il merkezi hesabıyla devam edilir.
- İnternet yoksa uygulama vakitleri kendisi hesaplar (Diyanet'e yakın ayarlar: imsak 18°, yatsı 17°, ikindi gölge 1 ve temkin dakikaları). Referans satırlarla en fazla 2 dakika fark ölçüldü.
- Diyanet kaydı uygulama sahibinin adına yapılır. Sunucudaki uç nokta yolları kayıttan sonra doğrulanacak.
- Ek olarak: kıble, imsakiye, aylık ve yıllık vakit takvimi (PDF), Hicri tarih.

## Takip

- Namaz takibi ("Kıldım" işaretleri), haftalık görünüm.
- Kaza namazı takibi ve "kaç yıl kılınmadı" hesaplayıcısı.

## Bildirimler

- Namaz vakti bildirimi; vakit başına ses seçimi (ezan, kısa ses, sessiz). Bildirimde "Kıldım" ve "Ertele" düğmeleri.
- Ek bildirimler (kullanıcı açıp kapatabilir): sabah duası, Cuma mesajı, günün hadisi, kandil ve mübarek gün hatırlatması.
- Bildirimler sunucusuz, telefonda önceden kurulur: Android'de 30 gün; iPhone'da 64 bekleyen bildirim sınırı yüzünden en yakın 64 bildirim (~10–12 gün). Uygulama açıldıkça ve arka planda günde bir yenilenir. Bir vakit kapatılınca, ses değişince ya da yer değişince eski plan silinip yenisi kurulur.
- **Ezan sesi** (Aralık 2026): vakit girince telefonda ezan okunur; ses uygulamanın içinde, internetsiz. Android'de tam ezan (`assets/sounds/ezan_tam.mp3`, bildirim kanalının sesi), iPhone'da ilk 29 saniye (`ezan_kisa.wav`; iPhone daha uzun bildirim sesi çalmaz). İkisi tek bir kayıttan `scripts/ezan-hazirla.js` ile üretilir. Kayıt henüz yok: sahibi izinli bir kayıt bulup gönderecek.
  - Telefon sessizdeyken: kullanıcı seçer ("Sessizdeyken de ezan oku", varsayılan kapalı; açıksa Android alarm sesiyle okur). iPhone sessizdeyken okumaz.
  - Susturmak: bildirimi kaydırmak, "Sustur", "Kıldım" ya da bildirime dokunmak. Vakitten önce hatırlatma ayrı (kısa uyarı).
  - "Vakitte ezan okunsun" anahtarı (Bildirimler → Ezan sesi; varsayılan açık): kapatılınca ezan seçili vakitlerde ve sahurda kısa uyarı çalar. Her vakit için ayrıca Ezan / Yumuşak zil / Kısa uyarı / Sessiz seçilebilir; seçenekler açıkça listelenir (dokundukça değişen gizli düğme kaldırıldı).
- **Yumuşak zil** (`assets/sounds/zil.wav`, Aralık 2026): uygulama için ffmpeg ile üretilmiş iki notalı kısa zil, telifsiz. Vakitten önce, günlük içerik, Cuma ve oruç hatırlatmalarının varsayılan sesi; "Hatırlatma sesi" ile Kısa uyarı ya da Sessiz seçilebilir. Sesli dua uyarısı: sahibi şimdilik zili seçti; izinli bir dua kaydı gelince eklenecek.
- **Cuma namazı hatırlatması** (varsayılan açık): Cuma öğle ezanından 30, 45 (varsayılan) ya da 60 dk önce; gusül, güzel koku ve erken gitme sünnetini hatırlatır.
- **Nafile oruç hatırlatmaları** (`nafileSebepleri`, `src/core/scheduler.ts`): bir akşam önce (20.00, 21.00 varsayılan ya da 22.00) "Yarın … oruç tutmak ister misin?" sorulur; bildirimdeki "Niyet ettim" o gecenin sahur alarmını kurar (imsaktan sahur ayarındaki kadar önce, yoksa 45 dk). Uygulama kapalıyken basılsa da sahur alarmı hemen kurulur, niyet uygulama açılınca oruç kaydına işlenir.
  - Pazartesi-Perşembe ve Arefe-Aşure (Kurban arefesi, Aşure ve bir önceki gün) varsayılan açık; Eyyâm-ı bîz (hicrî 13-14-15) ve Şevval'in 6 günü (Şevval'de Pazartesi-Perşembeler, 6 niyete kadar) varsayılan kapalı.
  - Ramazan'da ve bayram günlerinde sorulmaz. Eyyâm-ı bîz ve Şevval yalnızca ay başı Diyanet takviminden bilinen aylarda sorulur (`KNOWN_MONTH_STARTS`, `src/core/calendar.ts`; her yıl Diyanet'in yeni takvimiyle güncellenmeli), yanlış gün söylememek için.
  - Oruç takibi ekranında "Yarın oruç tutacak mısın?": nafile ya da kaza orucuna niyet, niyetlerim listesi, vazgeç; bu yıl tutulan nafile oruç sayısı.
- 2027 dini günlerine Hicrî yılbaşı (6 Haziran), Aşure (15 Haziran), Mevlid Kandili (13 Ağustos) ve Miraç Kandili (24 Aralık) eklendi.
- Uzaktan genel hatırlatıcılar: Firebase Cloud Messaging; her telefon `genel_hatirlaticilar` konusuna abone olur, Firebase panelinden herkese gönderilir.
- iPhone'da aynı anda en fazla 64 bekleyen bildirim olabilir. Android 14'te tam zamanlı alarm izni ayrıca istenir.
- **Kaza hesabı** (Aralık 2026, `src/core/kaza.ts`, ekran `app/kaza-hesap.tsx`): erkek ya da kadın seçilir; namazın farz olduğu tarih (ya da doğum tarihi ve ergenlik yaşı) ile düzenli kılmaya başlanan tarih arasındaki her gün için her vakitten bir kaza (vitir isteğe bağlı, varsayılan açık).
  - Ergenlik yaşı varsayılanı herkese 15 (Diyanet: belirti yoksa 15); kişi erkekte 12, kadında 9'a kadar indirebilir.
  - Kadınlarda özel günler (kişinin ortalaması, 3–10 gün, varsayılan 7) ve lohusalık (doğum başına en çok 40 gün) düşülür; gebelik ayları özel gün hesabından çıkarılır. Ekranda "yaklaşıktır, bir hocaya danışabilirsin" yazar.
  - Teşvik: günlük hedef (3, 5, 10, 20) seçilir; "Günde 5 kaza kılarsan kazaların yaklaşık 2 ayda biter" gibi hesap ve bugünkü ilerleme gösterilir.
- **Gün sonu kaza takibi**: kaza hesabı yazıldıktan sonra "kıldım" işaretlenmeyen vakitler o gün bitince kazaya eklenir (yatsı eksikse vitir de). Tek günse sormadan eklenir ve ertesi gün "kıldıysan dokun" kartıyla geri alınabilir; uygulama birkaç gün açılmadıysa önce sorulur (sahibinin kararı). Kadınlar "Bugün özel günümdeyim" diyebilir; o günün vakitleri eklenmez. Takip kapatılabilir.
  - Ergenlik girdileri ve özel günler yedek dosyasına yazılmaz.

- **Kıble pusulası**: ölçümler yumuşatılır (kısa yoldan, 359°→1° geçişinde sıçramaz), 0,7°'den küçük oynamalar ekrana yansımaz; gerçek kuzey bir kez gelince arada gelen manyetik ölçümler atlanır. Titreşim girerken ±4°, çıkarken ±7° (sınırda tekrar tekrar titreşmesin).
- Paylaşılan görsellerin altında ev simgesi yerine uygulamanın logosu (hilal ve ağaç, `src/ui/Logo.tsx`).

## Kur'an, dualar ve sesler

- Kur'an metni ve lisansı: [src/data/kuran/KAYNAK.md](../src/data/kuran/KAYNAK.md). Yayından önce metin bir hafıza kontrol ettirilecek.
- Dualar ve sureler: Arapça, okunuş ve Türkçe anlam birlikte; okuma listesi, okudum, ezber.
- **İbadet rehberi** (sahibinin isteğiyle, Aralık 2026; `src/data/ilmihal.ts`, ekran `/rehber`): abdest, gusül, teyemmüm ve namazın kılınışı. Diyanet İlmihal'ine göre, Hanefî mezhebi esas alınarak kendi cümlelerimizle kısaca yazıldı (metin kopyalanmadı): farzlar, adım adım yapılış, bozan şeyler; namazda rekâtlar, 12 farz, iki rekâtlı namaz adım adım (tekbir, tesbihler ve selamın Arapçası, okunuşu ve anlamı; Sübhâneke, Fâtiha, Ettehiyyâtü gibi dualara bağlantı), üç-dört rekâtlı namazlar, vitir ve kadınlarda farklar. Yayından önce bir hocanın kontrolünden geçecek.
- **Kur'an öğreniyorum: Elif Be** (`src/data/elifba.ts`, ekran `/kuran/elifba`): 29 harf (Lamelif dahil) başta, ortada, sonda yazılışı ve söylenişiyle; harekeler, cezm, şedde, tenvin, uzatma; okuma alıştırmaları (önce kendin oku, sonra dokunup bak). Öğrenilen harfler telefonda saklanır. Ses yok; harflerin söylenişi için hocadan dinlemek önerilir. Yayından önce hoca kontrolü.
- Bugün ekranındaki "Görseller" kısayolunun yerine "Rehber" geldi (görseller hikâye halkalarından zaten açılıyor).
- **Dualar** (Aralık 2026): Okuma listem bütün dua ve sureleri konu başlıkları altında gösterir (Her gün okuduklarım, Namaz duaları ve sureleri, Sabah-akşam, Yemek, Yolculuk, Şifa, Ramazan, Diğer sureler); her birine "okudum" işareti konur, namaz dualarında ezber durumu görünür.
- **Kur'an sekmesi**: ilk girişte "Kur'an-ı Kerim'i okuyabiliyor musun?" diye sorulur. Okuyabiliyorsa sureler ve cüzler açılır. Öğrenmek istiyorsa sekmede Elif Be açılır; 29 harfin hepsi "öğrendim" denince (ya da "Okumayı biliyorum, Kur'an'a geç" ile) Kur'an listesi gelir.
- **Tövbe** rehbere eklendi: hükmü, üç şartı, kul hakkı, kılınmayan ibadetler, adım adım (tövbe namazı, istiğfar, Seyyidü'l-istiğfar Arapça/okunuş/anlam).
- **Peygamberimizin sünnetleri** (`src/data/sunnetler.ts`, `/rehber/sunnetler`): yemek, temizlik, uyku, insanlarla ve ibadet başlıklarında 28 sünnet; açıklama, hadisin özü (kendi cümlelerimizle) ve kaynağı (hadis kitabı ve bölümü); "Bugün uyguladım" ve günün sünneti. Hoca kontrolü bekliyor.
- **Rehber** (Aralık 2026) üç başlıkta: İnanç (imanın şartları ve Amentü, İslam'ın şartları), Temizlik ve namaz (abdest, gusül, teyemmüm, namaz, teheccüd, tövbe), Hac ve umre (umre adım adım, ihram yasakları; hac farzları, vacipleri, çeşitleri ve temettü haccı gün gün). Altında Zekât ve fitre, Oruç takibi, Elif Be ve Tecvid dersleri.
- **Tecvid dersleri** (`src/data/tecvid.ts`, ekran `/kuran/tecvid`): 8 ders (tecvid nedir, medler, tenvin ve sakin nun, sakin mim, ğunne, kalkale, ra ve Allah lafzı, durma işaretleri); her kuralın harfleri ve Arapça örnekleri okunuşuyla. Öğrenilen dersler işaretlenir. Elif Be bitince Kur'an sekmesinde önerilir. Hoca kontrolü bekliyor.
- **Zekât ve fitre** (`src/core/zekat.ts`, ekran `/rehber/zekat`): fitre (kişi sayısı), fidye (gün sayısı), zekât (varlıklar − borçlar; nisab 80,18 gram altın, kırkta bir). Fitre ve fidye tutarı Supabase'deki `uygulama_ayarlari` tablosunun "fitre" satırından gelir; sahibi her yıl Diyanet açıklayınca panelden değiştirir (internet yoksa son bilinen: 2026, 240 TL). Yazılan tutarlar hiçbir yere kaydedilmez.
- **Oruç takibi** (`src/core/oruc.ts`, ekran `/oruc`): Ramazan günlerine tuttum / tutamadım işareti; tutamadıklar kaza orucu borcuna eklenir. Önceki yıllardan kalan borç yazılır, tutulan kaza orucu işaretlenir. İmsakiyeden ve Daha fazla → Öğren'den açılır.
- **Rehber çizimleri**: fotoğraf yerine sade, yüzsüz çizimler (fotoğrafta gerçek kişi ve telif sorunu olur). Namazda 8 duruş (kıble sağda), erkek ve kadın için ayrı (kadında başörtüsü, uzun elbise; tekbir, kıyam, rükû, secde ve oturuştaki farklar). Abdest ve gusülde yıkanan yer mavi, meshedilen yer turuncu; teyemmümde ellerin toprağa konması.
- Kur'an okuma ekranında okunuş ve Türkçe meal (sahibinin isteğiyle Sürüm 1'e alındı): Arapçanın altında ikisi ayrı ayrı açılıp kapatılır, kaynakları seçilir. Arapça metin her zaman uygulamanın içindeki doğrulanmış metindir; servislerden yalnızca okunuş ve meal gelir. Sure sure iner, telefonda saklanır, sonra internetsiz açılır. Kod: `src/services/quranService.ts`, ayar: `kuranGosterimKaydi`.
  - Varsayılan okunuş: Açık Kuran (sade Türkçe okunuş); yedeği AlQuran Cloud çeviriyazısı (Muhammet Abay).
  - Varsayılan meal: Diyanet İşleri (AlQuran Cloud üzerinden). Listede Diyanet Vakfı, Elmalılı, Süleyman Ateş, Suat Yıldırım, Gölpınarlı, Ali Bulaç ve Açık Kuran'daki Türkçe mealler de var.
  - **Yayından önce lisans**: Açık Kuran verisi CC BY-NC-SA 4.0 (ticari olmayan kullanım; Plus gelince sorun olabilir). Diyanet mealinin uygulamada kullanımı için Diyanet'ten yazılı izin istenecek. AlQuran Cloud'daki meallerin ve çeviriyazının hakları çevirmenlerindedir. Kaynak notları ekranın altında gösteriliyor.
- **Kur'an dinleme** (Aralık 2026; `src/ui/KuranOynatici.tsx`, `src/core/kuranSes.ts`): okuma ekranındaki ses düğmesi ya da ayetteki ▶ ile ayet ayet dinlenir; çalan ayet vurgulanır ve ekran onu izler. Hafız seçilir (Afasi, Husari, Huzeyfi, Muaykılî), ayet tekrar ettirilebilir, ekrandaki sure ya da cüz telefona indirilip internetsiz dinlenir, telefon kilitliyken de çalar. Sesler AlQuran Cloud'un açık ses sunucusundan (cdn.islamic.network) gelir.
  - **Yayından önce lisans**: AlQuran Cloud koşullarına göre kişisel ve eğitim amaçlı kullanım serbest, kayıtların hakları hafızlarda; ücretli bir üründe hafızlar kaldırılmasını isteyebilir. Plus gelmeden önce izin alınacak ya da izinli kayıtlar kullanılacak.

## Ağacım

Ayrıntılar: [plan-agac-temalar-plus.md](plan-agac-temalar-plus.md).

- Ağaç bir oyundur. Cennet ağacı olarak sunulmaz, hurma ağacı kullanılmaz.
- Hiç solmaz, kurumaz, küçülmez. Seri (art arda gün) şartı, sıralama ve kıyas yok.
- 7 aşama: Tohum 0, Filiz 15, Fidan 60, Genç ağaç 150, Olgun ağaç 300, Ulu ağaç 480, Asırlık ağaç 700 yaprak.
- Her gün 3 küçük görev, her biri 5 yaprak (günde en fazla 15). Görevler 8 görevlik listeden sırayla değişir.
- Üç görev bitince art arda ek görevler gelir (sahibinin kararı, Aralık 2026): sıradaki namaz (sabah → öğle → ikindi → akşam → yatsı), zikir 100 → 400 → 1000, Kur'an 2 → 5 → 10 → 20 sayfa, kaza 1 → 3 → 5 → 10 (kaza borcu varsa), dua 2 → 4 → 6. Aynı anda en çok 3 görev görünür; biri bitince sıradaki gelir. Her ek görev 1 yaprak, günde en çok 10 ek yaprak (günlük toplam en çok 25). Görevler o günün kayıtlarından kendiliğinden işaretlenir. Kod: `src/core/ekGorev.ts`.
- Sahne: gökyüzü o günün gerçek vakitlerine göre (şafak, gündüz, ikindi, gün batımı, gece), ağaç gerçek mevsime göre değişir. Kandil gecelerinde kandiller yanar, Ramazan akşamlarında mahya çıkar, bayramda süs gelir.
- 8 kuş ücretsiz. Nadir kuşlar ve Bahçem'deki ağaç türleri Sürüm 2'de Plus ile gelir. Ağacın büyümesi ve bütün aşamaları her zaman ücretsiz.
- Ağaç yedek dosyasına dahildir.

## Cuma mesajı

- Cuma mesajı Perşembe akşam ezanıyla görünür, Cuma akşam ezanında kalkar (hicrî gün akşamla başlar; sahibinin kararı). Bugün ekranındaki hikâye halkası ve mesaj görselleri ekranındaki sekme yalnızca bu arada görünür; kandil yakınsa yerine kandil mesajı gelir.
- Mesajlar anlamlı, biraz iğneleyici ama güzel (26 mesaj, `src/data/icerik.ts`); her hafta sıradaki gelir, Perşembe akşamı ve Cuma günü aynı mesaj kalır.

## Temalar

- Sürüm 1'de 10 tema: 3 tema baştan açık (Zümrüt, Lâcivert, Bordo), 7 tema kullandıkça açılır (Zeytin, Kandil, Hurma, Firuze, Lale, Seher, Ebru). Bu 7 tema hiçbir zaman ücretli olmaz.
- Ebru, Ramazan'dan önce katılan Kurucu kullanıcılara özel.
- Sürüm 2'de Osmanlı ve Selçuklu esintili Plus temaları: Çini, Hat, Selçuklu, Tezhip, Lale Devri, Kalem İşi, Yıldızlı Gece, Kâğıt. Desenler sıfırdan çizilir, var olan eserler kopyalanmaz. Hat temasında ayet ya da esma yazısı süs olarak kullanılmaz.

## Gelir (Sürüm 2)

- Reklam yok. Sahibi Aralık 2026'da yeniden sordu; reklamsız + Plus kararı aynen kaldı (reklam ağları veri toplar ve "Konumun telefonunda kalır" sözüyle çelişir; Türkiye'de reklam geliri düşük).
- "Plus" paketi: ana seçenek yıllık abonelik (7 gün ücretsiz deneme), yanında tek seferlik "Ömür boyu Plus". Aylık seçenek ilk etapta yok.
- Plus yalnızca görünüş ve süs içerir: Osmanlı esintili temalar, Bahçem'de ağaç türleri ve süsler, nadir kuşlar, kendi fotoğrafıyla hareketli hikâye, uygulama simgeleri, widget stilleri.
- Satış ekranı açılışta çıkmaz; yalnızca kilitli bir şeye dokununca görünür.
- Fiyatlar henüz belirlenmedi. Vergi için mali müşavire danışılacak (GVK mükerrer 20/B).

## Sürümler

- **Sürüm 1** (ücretsiz, Ramazan 2027 öncesi): vakitler, bildirimler, takip, Kur'an, dualar, hatim, mesaj görselleri, Ağacım, 3 + 7 tema.
- **Sürüm 2**: Plus, Bahçem, satın alma ve geri yükleme.
- **Sürüm 3**: şükür günlüğü ve güzel davranış hedefi. (İsteğe bağlı Google/Apple hesabı Sürüm 1'e alındı; bulut yedeği Plus ile Sürüm 2'de.)

## Güvenlik ve hesaplar

- Apple Developer, Google Play, GitHub, Expo, Vercel ve Diyanet hesapları uygulama sahibinin kendi adına ve kendi kartıyla açılır.
- Şifreler kimseyle paylaşılmaz; sohbette de yazılmaz.
- Supabase'in Project URL'si ve publishable (anon) anahtarı herkese açıktır, `app.json`'da durur; veriyi RLS korur. `service_role` / `secret` anahtarı hiçbir yere yazılmaz.
- Firebase dosyaları (`google-services.json`, `GoogleService-Info.plist`) gizli değildir, `firebase/` klasöründe durur.
- Gizli bilgiler (Diyanet kullanıcı adı ve şifresi, veritabanı anahtarları) repoya ya da uygulamaya konmaz; yalnızca sunucunun ortam değişkenlerine sahibi tarafından girilir (örneğin `DIYANET_KULLANICI`, `DIYANET_SIFRE`).
- Repo şu an herkese açık (public).

## Diğer belgeler (claude.ai, yalnızca sahibine açık)

- [Tasarım panosu](https://claude.ai/artifact/NmN65KjDGw9u7NWTmSHGcs)
- [Sürüm planı](https://claude.ai/artifact/DGob5CzedtBabMELPaxJhZ)
- [Ağacım, Temalar ve Plus planı](https://claude.ai/artifact/VSdi6mzBKLCfVptuShwAuF)

## Açık işler

- Kalıcı uygulama adı.
- Diyanet kaydı ve sunucudaki uç nokta yollarının doğrulanması.
- GitHub, Vercel ve Expo kurulumu; mağaza hesapları.
- Kur'an sesi: AlQuran Cloud (hafızlar); ücretli sürümden önce izin.
- Supabase'te Google ve Apple girişinin açılması (README › "Google ve Apple ile giriş"); hesap silme fonksiyonunun (`hesabimi_sil`) uygulanması.
- Destek e-postası ve gizlilik politikası adresi (`app.json` › `extra.destekEposta`, `extra.gizlilikAdresi`).
- Okunuş ve meal kaynaklarının kullanım izinleri (Diyanet meali, Açık Kuran CC BY-NC-SA, AlQuran Cloud çevirmenleri).
- Ağaç, kuş ve tema çizimleri için çizer.
- Tasarım panosunun 7 aşama ve 3 + 7 temaya göre güncellenmesi.
- Plus fiyatları.
- Supabase'de misafir girişinin açılması; Firebase projesi, iki dosya ve iPhone için APNs anahtarı; ezan ses kaydı (bkz. [KURULUM.md](KURULUM.md)).

## Toplu hatim ve hatim arkadaşı (9 Aralık 2026)

- Hatimler artık Vercel sunucusunda değil, zaten çalışan **Supabase**'te (`supabase/migrations/20261209110000_toplu_hatim.sql`). Tablolara doğrudan erişim kapalı; her işlem kuralları sunucuda denetleyen fonksiyonlardan geçer (`hatim_olustur`, `hatim_getir`, `hatim_cuz_al`, `hatim_cuz_okundu`, `hatim_cuz_birak`, `acik_hatimler`, `acik_cuz_ver`). Vercel'deki `server/api/hatim.ts` artık uygulama tarafından kullanılmıyor.
- Davet: hatmin 8 harfli kodu WhatsApp'ta paylaşılır; karşı taraf Kur'an › Hatim › "Davet kodun mu var?"a yazar ya da `vakit://kuran/hatim/katil?id=<kod>` bağlantısına dokunur. İnternet yokken hatim telefonda başlatılabilir.
- **Hatim arkadaşı** (sahibinin isteği): çevresi olmayanlar başkalarının herkese açık hatimlerine katılır. "Bana bir cüz ver" tamamlanmaya en yakın hatimden boştaki cüzü verir; "Herkese açık hatim başlat" niyet seçilerek açılır (Allah rızası, şifa, ahirete göçenler, hayırlı işler, Ramazan, kandil).
- **Gizlilik kararı:** açık hatimlerde okuyanların adı hiç tutulmaz; herkes "Bir kardeşin" olarak görünür, isteyen yalnızca ilini gösterir (81 il adından biri, sunucuda denetlenir). Hatmin adı niyetten üretilir, serbest yazı yok (küfür, reklam girilemez). Gerekçe: ameli gizlemek ihlâsa yakın; yabancılara isim göstermek gizlilik riski; serbest alan denetim yükü getirir. Aile ve arkadaş (davetli) hatimlerinde isimler eskisi gibi görünür.
- Sınırlar: aynı anda en fazla 3 açık-hatim cüzü, günde 5 hatim, kişi başı 2 açık hatim, toplam 500 açık hatim. Alınıp 10 gün okunmayan cüz boşa düşer.

## İçerik (9 Aralık 2026)

- **Esmâü'l-Hüsnâ:** 99 isim (Tirmizî sırası), Arapça, okunuş, kısa anlam ve dua hitabı ("Yâ Rahmân"); İbadet sekmesinde, aramada da çıkar. Anlamlar bu proje için yazıldı; hoca kontrolü bekliyor.
- **Günün sözü:** Yunus Emre (14. yüzyıl; telif süresi çoktan dolmuş) ve büyük âlimlerden (Hz. Ömer, Hasan-ı Basrî, Ebû Hanîfe, İmam Mâlik, İmam Şâfiî, Ahmed b. Hanbel, Süfyân-ı Sevrî, Abdullah b. Mübârek, Fudayl b. Iyâz, Ömer b. Abdülazîz, Gazâlî, İbn Atâullah, İbnü'l-Kayyim, Mevlânâ) 22 söz. Türkçeleri bu proje için yazıldı (başkasının çevirisi kopyalanmadı). Kime ait olduğu tartışmalı sözler ("Gel ne olursan ol", "Yaratılanı hoş gör") bilerek alınmadı.
- **Mesaj görselleri:** karta dokununca arka plan sıradaki renge geçer (Instagram hikâyesi gibi); 10 renk (düz ve geçişli), son seçilen hatırlanır. Hata düzeltildi: Bugün'deki "Günün ayeti" hikâyesi kandil yaklaşınca yanlışlıkla kandil mesajını açıyordu.
