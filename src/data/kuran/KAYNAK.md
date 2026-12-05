# Kur'an metni: kaynak ve lisans

**Arapça metin (`metin.json`)**: Medine Mushafı'na göre Osmanî (Uthmani) yazım, Hafs rivayeti.
Quranic Universal Library (QUL, Tarteel) "Uthmani (ayet ayet)" metni; `quran-validator` 1.3.0
paketi (MIT) aracılığıyla alındı. Bu metin Tanzil Projesi'nin Osmanî metnine dayanır.

Tanzil Quran Text, Copyright (C) 2008 Tanzil Project, License: Creative Commons Attribution 3.0.
Metin değiştirilmeden kullanılır; uygulamada kaynak olarak tanzil.net gösterilir.

**Doğrulama** (`scripts/kuran_karsilastir.py`): Metin iki bağımsız kaynakla karşılaştırıldı:
- Kur'an Ansiklopedisi (quranenc.com) Osmanî metni (`quran-json` 3.1.2)
- Kral Fahd Kur'an Basım Kompleksi Hafs metni, UthmanicHafs v3.0 (`@quran.ws/text` 0.1.0)

Hareke ve durak işaretleri atılınca 6236 ayetin tamamı üç kaynakta harf harf aynı.
Harekelerde iki kaynak arasında 325.343 harften 554'ünde fark var; hepsi iklâb ve sükûnun
farklı kodlanmasından kaynaklanan yazım alışkanlığı farkı.

**Sure, cüz ve sayfa bilgileri (`meta.ts`)**: `@quran.ws/text` 0.1.0 veri setinden (CC BY 4.0),
Medine Mushafı düzeni (604 sayfa). Sure adlarının Arapçası Tanzil verisinden (`@muslims-community/quran`).

**Yayından önce**: Metin bir hafız tarafından kontrol edilecek ve Tanzil'in kullanım koşulları
(tanzil.net/docs/text_license) yeniden okunacak.

## Okunuş ve meal (internetten, isteğe bağlı)

Okuma ekranında Arapçanın altında gösterilen okunuş ve Türkçe meal uygulamanın içinde gelmez;
sure sure internetten iner ve telefonda saklanır (`src/services/quranService.ts`). Arapça metin
bu servislerden alınmaz.

| Katman | Kaynak | Lisans / not |
|---|---|---|
| Okunuş (varsayılan) | Açık Kuran, `api.acikkuran.com` → `transcription` | CC BY-NC-SA 4.0 (ticari olmayan) |
| Okunuş (yedek) | AlQuran Cloud `tr.transliteration` (Muhammet Abay) | Hakları sahibinde; koşulları okunacak |
| Meal (varsayılan) | AlQuran Cloud `tr.diyanet` (Diyanet İşleri) | Diyanet'ten yazılı izin istenecek |
| Diğer mealler | AlQuran Cloud `tr.vakfi`, `tr.yazir`, `tr.ates`, `tr.yildirim`, `tr.golpinarli`, `tr.bulac`; Açık Kuran yazarları | Hakları çevirmenlerinde |

**Yayından önce**: Bu tablodaki her kaynağın kullanım koşulları okunacak, gereken izinler alınacak.
Plus (ücretli sürüm) gelirse Açık Kuran'ın "ticari olmayan" şartı yeniden değerlendirilecek.
