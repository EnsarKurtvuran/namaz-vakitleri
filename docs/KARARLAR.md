# Vakit — Alınan kararlar

Bu dosya, uygulamanın sahibiyle farklı sohbetlerde verilen kararları tek yerde toplar. Yeni bir sohbette koda dokunmadan önce bu dosyayı ve [plan-agac-temalar-plus.md](plan-agac-temalar-plus.md) dosyasını oku. Bir karar değişirse bu dosyayı da güncelle.

Son güncelleme: 2 Aralık 2026

## Uygulama

- Türkçe bir İslami mobil uygulama (iPhone ve Android). Çalışma adı "Vakit"; kalıcı ad "… Vakti" kalıbında aranıyor, henüz seçilmedi.
- Sürüm 1 ücretsiz ve Ramazan 2027'den (8 Şubat 2027) önce yayınlanacak.
- **İbadet özellikleri her zaman ücretsiz:** namaz vakitleri ve ezan, Kur'an, hatim, namaz ve kaza takibi, dualar, bildirimler. Ücretli olan yalnızca görünüş ve süs olabilir (bkz. Gelir).
- Sürüm 1'de hesap yok. Kayıtlar telefonda kalır; "Yedeğimi kaydet" bir JSON dosyası verir, kullanıcı bunu kendisi saklar.
- Arayüz Instagram'a benzer sadelikte; telefon ekranına tam uymalı, yazı boyutu büyütülebilir.

## Menü

- Alt çubuk: **Bugün · Kur'an · Hatim (ortada, öne çıkan) · Gelişim · Daha fazla**.
- Açılış ekranında üç madde: "Konumun yalnızca telefonunda kalır", "İbadet özellikleri her zaman ücretsiz", "İnternetsiz çalışır".

## Namaz vakitleri

- Vakitler Diyanet'in vakitlerine tam uymalı. Kaynak, Diyanet'in awqatsalah API'si. Bu API kullanıcı adı ve şifre istiyor ve her uç nokta kullanıcı başına az sayıda isteğe izin veriyor. Bu yüzden vakitleri uygulama değil sunucu (Vercel fonksiyonu) çeker: her ilçe ve yıl için bir kez, sonra saklar.
- İnternet yoksa uygulama vakitleri kendisi hesaplar (Diyanet'e yakın ayarlar: imsak 18°, yatsı 17°, ikindi gölge 1 ve temkin dakikaları). Referans satırlarla en fazla 2 dakika fark ölçüldü.
- Diyanet kaydı uygulama sahibinin adına yapılır. Sunucudaki uç nokta yolları kayıttan sonra doğrulanacak.
- Ek olarak: kıble, imsakiye, aylık ve yıllık vakit takvimi (PDF), Hicri tarih.

## Takip

- Namaz takibi ("Kıldım" işaretleri), haftalık görünüm.
- Kaza namazı takibi ve "kaç yıl kılınmadı" hesaplayıcısı.

## Bildirimler

- Namaz vakti bildirimi; vakit başına ses seçimi (ezan, kısa ses, sessiz). Bildirimde "Kıldım" ve "Ertele" düğmeleri.
- Ek bildirimler (kullanıcı açıp kapatabilir): sabah duası, Cuma mesajı, günün hadisi, kandil ve mübarek gün hatırlatması.
- iPhone'da aynı anda en fazla 64 bekleyen bildirim olabilir; plan buna göre yapılır. Android 14'te tam zamanlı alarm izni ayrıca istenir.

## Kur'an, dualar ve sesler

- Kur'an metni ve lisansı: [src/data/kuran/KAYNAK.md](../src/data/kuran/KAYNAK.md). Yayından önce metin bir hafıza kontrol ettirilecek.
- Dualar ve sureler: Arapça, okunuş ve Türkçe anlam birlikte; okuma listesi, okudum, ezber.
- Kur'an'ı sesli dinleme (huzur veren bir hocanın sesiyle) isteniyor. Kaynağı ve lisansı henüz seçilmedi.

## Ağacım

Ayrıntılar: [plan-agac-temalar-plus.md](plan-agac-temalar-plus.md).

- Ağaç bir oyundur. Cennet ağacı olarak sunulmaz, hurma ağacı kullanılmaz.
- Hiç solmaz, kurumaz, küçülmez. Seri (art arda gün) şartı, sıralama ve kıyas yok.
- 7 aşama: Tohum 0, Filiz 15, Fidan 60, Genç ağaç 150, Olgun ağaç 300, Ulu ağaç 480, Asırlık ağaç 700 yaprak.
- Her gün 3 küçük görev, her biri 5 yaprak (günde en fazla 15). Görevler 8 görevlik listeden sırayla değişir.
- Sahne: gökyüzü o günün gerçek vakitlerine göre (şafak, gündüz, ikindi, gün batımı, gece), ağaç gerçek mevsime göre değişir. Kandil gecelerinde kandiller yanar, Ramazan akşamlarında mahya çıkar, bayramda süs gelir.
- 8 kuş ücretsiz. Nadir kuşlar ve Bahçem'deki ağaç türleri Sürüm 2'de Plus ile gelir. Ağacın büyümesi ve bütün aşamaları her zaman ücretsiz.
- Ağaç yedek dosyasına dahildir.

## Temalar

- Sürüm 1'de 10 tema: 3 tema baştan açık (Zümrüt, Lâcivert, Bordo), 7 tema kullandıkça açılır (Zeytin, Kandil, Hurma, Firuze, Lale, Seher, Ebru). Bu 7 tema hiçbir zaman ücretli olmaz.
- Ebru, Ramazan'dan önce katılan Kurucu kullanıcılara özel.
- Sürüm 2'de Osmanlı ve Selçuklu esintili Plus temaları: Çini, Hat, Selçuklu, Tezhip, Lale Devri, Kalem İşi, Yıldızlı Gece, Kâğıt. Desenler sıfırdan çizilir, var olan eserler kopyalanmaz. Hat temasında ayet ya da esma yazısı süs olarak kullanılmaz.

## Gelir (Sürüm 2)

- Reklam yok.
- "Plus" paketi: ana seçenek yıllık abonelik (7 gün ücretsiz deneme), yanında tek seferlik "Ömür boyu Plus". Aylık seçenek ilk etapta yok.
- Plus yalnızca görünüş ve süs içerir: Osmanlı esintili temalar, Bahçem'de ağaç türleri ve süsler, nadir kuşlar, kendi fotoğrafıyla hareketli hikâye, uygulama simgeleri, widget stilleri.
- Satış ekranı açılışta çıkmaz; yalnızca kilitli bir şeye dokununca görünür.
- Fiyatlar henüz belirlenmedi. Vergi için mali müşavire danışılacak (GVK mükerrer 20/B).

## Sürümler

- **Sürüm 1** (ücretsiz, Ramazan 2027 öncesi): vakitler, bildirimler, takip, Kur'an, dualar, hatim, mesaj görselleri, Ağacım, 3 + 7 tema.
- **Sürüm 2**: Plus, Bahçem, satın alma ve geri yükleme.
- **Sürüm 3**: isteğe bağlı hesap ve bulut yedeği; şükür günlüğü ve güzel davranış hedefi.

## Güvenlik ve hesaplar

- Apple Developer, Google Play, GitHub, Expo, Vercel ve Diyanet hesapları uygulama sahibinin kendi adına ve kendi kartıyla açılır.
- Şifreler kimseyle paylaşılmaz; sohbette de yazılmaz.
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
- Kur'an sesi için kaynak ve lisans.
- Ağaç, kuş ve tema çizimleri için çizer.
- Tasarım panosunun 7 aşama ve 3 + 7 temaya göre güncellenmesi.
- Plus fiyatları.
