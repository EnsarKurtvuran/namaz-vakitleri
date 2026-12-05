// Açık vakit servisleri (imsakiyem, mtopal) ve Kur'an meal/okunuş servisleri: cevap çözme
const test = require('node:test');
const assert = require('node:assert/strict');
const vs = require('../build/core/vakitServisleri');
const tk = require('../build/core/turkce');

// 2026-12-05 İstanbul (9541): iki servis de bu değerleri verdi
const IMSAKIYEM = {
  success: true,
  code: 200,
  message: 'Namaz vakitleri başarıyla getirildi.',
  data: [
    {
      _id: 'x1',
      district_id: { _id: '9541', name: 'İSTANBUL', state_id: { _id: '539', name: 'İSTANBUL' } },
      date: '2026-12-05T00:00:00.000Z',
      hijri_date: { day: 26, month: 6, month_name: 'Cemaziyelahir', year: 1448 },
      times: { imsak: '06:35', gunes: '08:06', ogle: '12:59', ikindi: '15:22', aksam: '17:43', yatsi: '19:09' }
    },
    {
      _id: 'x2',
      district_id: { _id: '9541' },
      date: '2026-12-06T00:00:00.000Z',
      times: { imsak: '06:36', gunes: '08:07', ogle: '12:59', ikindi: '15:22', aksam: '17:43', yatsi: '19:09' }
    },
    // başka ilçe: alınmaz
    { district_id: { _id: '9206' }, date: '2026-12-07T00:00:00.000Z', times: { imsak: '06:20', gunes: '07:50', ogle: '12:40', ikindi: '15:05', aksam: '17:25', yatsi: '18:50' } },
    // bozuk saat: alınmaz
    { district_id: { _id: '9541' }, date: '2026-12-08T00:00:00.000Z', times: { imsak: '06:36', gunes: '08:07', ogle: '25:00', ikindi: '15:22', aksam: '17:43', yatsi: '19:09' } },
    // sırasız: alınmaz
    { district_id: { _id: '9541' }, date: '2026-12-09T00:00:00.000Z', times: { imsak: '08:36', gunes: '08:07', ogle: '12:59', ikindi: '15:22', aksam: '17:43', yatsi: '19:09' } }
  ],
  meta: { totalCount: 5 }
};

const MTOPAL = [
  {
    Imsak: '06:35',
    Gunes: '08:06',
    Ogle: '12:59',
    Ikindi: '15:22',
    Aksam: '17:43',
    Yatsi: '19:09',
    MiladiTarihKisa: '05.12.2026',
    MiladiTarihKisaIso8601: '05.12.2026',
    MiladiTarihUzunIso8601: '2026-12-05T00:00:00.0000000+03:00',
    HicriTarihUzun: '26 Cemaziyelahir 1448',
    GreenwichOrtalamaZamani: 3
  },
  { Imsak: '06:36', Gunes: '08:07', Ogle: '12:59', Ikindi: '15:22', Aksam: '17:43', Yatsi: '19:09', MiladiTarihKisa: '06.12.2026' }
];

test('imsakiyem: günler çözülür, başka ilçe ve bozuk günler atlanır', () => {
  const g = vs.imsakiyemVakitleriniCoz(IMSAKIYEM, 9541);
  assert.equal(g.length, 2);
  assert.deepEqual(g[0], { date: '2026-12-05', times: { imsak: 395, gunes: 486, ogle: 779, ikindi: 922, aksam: 1063, yatsi: 1149 }, source: 'diyanet' });
  assert.equal(g[1].date, '2026-12-06');
  // belgedeki "districtId" adı da okunur
  const belge = { success: true, data: [{ districtId: { _id: '9541' }, date: '2026-12-05', times: IMSAKIYEM.data[0].times }] };
  assert.equal(vs.imsakiyemVakitleriniCoz(belge, 9541).length, 1);
  assert.deepEqual(vs.imsakiyemVakitleriniCoz({ success: false, data: IMSAKIYEM.data }), []);
  assert.deepEqual(vs.imsakiyemVakitleriniCoz(null), []);
});

test('mtopal: iki tarih biçimi de okunur, imsakiyem ile aynı sonuç', () => {
  const m = vs.mtopalVakitleriniCoz(MTOPAL);
  const i = vs.imsakiyemVakitleriniCoz(IMSAKIYEM, 9541);
  assert.deepEqual(m, i);
  assert.deepEqual(vs.mtopalVakitleriniCoz({ hata: 1 }), []);
});

test('servis adresleri', () => {
  assert.equal(vs.vakitAdresi('imsakiyem', 9541, '2026-12-05', '2027-02-02'), 'https://ezanvakti.imsakiyem.com/api/prayer-times/9541/range?startDate=2026-12-05&endDate=2027-02-02');
  assert.equal(vs.vakitAdresi('mtopal', 9541, '2026-12-05', '2027-02-02'), 'https://namazvakti.mtopal.dev/vakitler/9541');
  assert.equal(vs.ilListesiAdresi('imsakiyem'), 'https://ezanvakti.imsakiyem.com/api/locations/states?countryId=2');
  assert.equal(vs.ilceListesiAdresi('mtopal', 539), 'https://namazvakti.mtopal.dev/ilceler/539');
});

test('il ve ilçe listeleri: iki servis, eşleştirme ve merkez ilçe', () => {
  const iller = vs.konumListesiniCoz('imsakiyem', 'il', {
    success: true,
    data: [
      { _id: '539', name: 'İSTANBUL', country_id: '2' },
      { _id: '502', name: 'AFYONKARAHİSAR', country_id: '2' },
      { _id: '541', name: 'KAHRAMANMARAŞ' },
      { _id: 'bozuk', name: 'X' }
    ]
  });
  assert.equal(iller.length, 3);
  assert.equal(vs.ilBul('Afyonkarahisar', iller).id, 502);
  assert.equal(vs.ilBul('Istanbul', iller).id, 539);
  assert.equal(vs.ilBul('Kahramanmaraş', iller).id, 541);
  assert.equal(vs.ilBul('Atlantis', iller), null);

  const mIller = vs.konumListesiniCoz('mtopal', 'il', [{ SehirAdi: 'ADANA', SehirAdiEn: 'ADANA', SehirID: '500', BagliOlduguUlkeID: '2' }]);
  assert.deepEqual(mIller, [{ id: 500, ad: 'ADANA' }]);

  const ilceler = vs.konumListesiniCoz('mtopal', 'ilce', [
    { IlceAdi: 'KARTAL', IlceID: '9542' },
    { IlceAdi: 'İSTANBUL', IlceID: '9541' },
    { IlceAdi: 'ŞİLE', IlceID: '9547' },
    { IlceAdi: 'ŞİLE', IlceID: '9547' }
  ]);
  assert.equal(ilceler.length, 3);
  assert.equal(vs.merkezIlce('İstanbul', ilceler).id, 9541);
  assert.equal(vs.ilceBul('İstanbul', 'Kartal', ilceler).id, 9542);
  assert.equal(vs.ilceBul('İstanbul', 'Sile', ilceler).id, 9547);
  // Diyanet Üsküdar'ı ayrı vermez: merkez ilçe
  assert.equal(vs.ilceBul('İstanbul', 'Üsküdar', ilceler).id, 9541);
  assert.equal(vs.ilceBul('İstanbul', null, ilceler).id, 9541);
  const imsIlce = vs.konumListesiniCoz('imsakiyem', 'ilce', { data: [{ _id: '9535', name: 'ARNAVUTKOY', state_id: '539' }] });
  assert.equal(vs.ilceBul('İstanbul', 'Arnavutköy', imsIlce).id, 9535);
});

test('Türkçe başlık ve arama anahtarı', () => {
  assert.equal(tk.turkceBaslik('BÜYÜKÇEKMECE'), 'Büyükçekmece');
  assert.equal(tk.turkceBaslik('İSTANBUL'), 'İstanbul');
  assert.equal(tk.turkceBaslik('ISPARTA'), 'Isparta');
  assert.equal(tk.turkceBaslik('ŞEHİT KAMİL'), 'Şehit Kamil');
  assert.equal(tk.turkceBaslik('AFŞİN-ELBİSTAN'), 'Afşin-Elbistan');
  assert.equal(tk.aramaAnahtari('Çorum'), tk.aramaAnahtari('CORUM'));
  assert.equal(tk.aramaAnahtari('İstanbul'), tk.aramaAnahtari('ISTANBUL'));
});

// ---------------------------------------------------------------------------
// Kur'an okunuş ve meal
const kc = require('../build/core/kuranCeviri');

// AlQuran Cloud, Fâtiha (7 ayet), iki baskı birden (ilk ayetin başında görünmez BOM var)
const fatihaAyetleri = (metinler) => metinler.map((text, i) => ({ number: i + 1, text, numberInSurah: i + 1, juz: 1, page: 1, sajda: false }));
const ALQURAN = {
  code: 200,
  status: 'OK',
  data: [
    {
      number: 1,
      numberOfAyahs: 7,
      edition: { identifier: 'tr.transliteration', language: 'tr', name: 'Çeviriyazı', type: 'transliteration' },
      ayahs: fatihaAyetleri(['﻿bismi-llâhi-rraḥmâni-rraḥîm.', 'elḥamdü lillâhi rabbi-l`âlemîn.', 'c', 'd', 'e', 'f', 'g'])
    },
    {
      number: 1,
      numberOfAyahs: 7,
      edition: { identifier: 'tr.diyanet', language: 'tr', name: 'Diyanet İşleri', type: 'translation' },
      ayahs: fatihaAyetleri(["Rahman ve Rahim olan Allah'ın adıyla:", "Hamd, Alemlerin Rabbi Allah'a mahsustur.", '3', '4', '5', '6', '7'])
    },
    // ayet sayısı tutmuyor: alınmaz
    { number: 1, edition: { identifier: 'tr.eksik', name: 'Eksik' }, ayahs: fatihaAyetleri(['a', 'b']) }
  ]
};

test('AlQuran Cloud: baskılar ayrılır, BOM temizlenir, ayet sayısı tutmayan alınmaz', () => {
  const c = kc.alquranCoz(ALQURAN, 1, 7);
  assert.deepEqual(Object.keys(c).sort(), ['tr.diyanet', 'tr.transliteration']);
  assert.equal(c['tr.transliteration'].metinler[0], 'bismi-llâhi-rraḥmâni-rraḥîm.');
  assert.equal(c['tr.diyanet'].ad, 'Diyanet İşleri');
  assert.equal(c['tr.diyanet'].metinler[1], "Hamd, Alemlerin Rabbi Allah'a mahsustur.");
  // tek baskı istenince data nesne olarak gelir
  assert.deepEqual(Object.keys(kc.alquranCoz({ code: 200, data: ALQURAN.data[1] }, 1, 7)), ['tr.diyanet']);
  // başka sure ya da bozuk cevap
  assert.deepEqual(kc.alquranCoz(ALQURAN, 2, 7), {});
  assert.deepEqual(kc.alquranCoz({ code: 404, data: 'yok' }, 1, 7), {});
  assert.equal(kc.alquranSureAdresi(1, ['tr.transliteration', 'tr.diyanet']), 'https://api.alquran.cloud/v1/surah/1/editions/tr.transliteration,tr.diyanet');
});

// Açık Kuran, İhlâs (4 ayet)
const ihlas = (yazar) => ({
  data: {
    id: 112,
    name: 'İhlas',
    verse_count: 4,
    zero: { id: 1, verse_number: 1, transcription: 'Bismillâhirrahmânirrahîm' },
    verses: [4, 2, 3, 1].map((n) => ({
      id: 6220 + n,
      verse_number: n,
      verse: 'عربي',
      transcription: `okunuş ${n}`,
      translation: { id: 9000 + n, author: { id: yazar, name: 'Örnek Yazar', language: 'tr' }, text: `meal ${n}`, footnotes: n === 2 ? [{ id: 1, number: 1, text: 'dipnot' }] : null }
    }))
  }
});

test('Açık Kuran: okunuş ve meal aynı cevaptan, sıraya konur; dipnotlar ayete bağlı', () => {
  const c = kc.acikKuranCoz(ihlas(105), 112, 4);
  assert.deepEqual(c.okunus.metinler, ['okunuş 1', 'okunuş 2', 'okunuş 3', 'okunuş 4']);
  assert.deepEqual(c.meal.metinler, ['meal 1', 'meal 2', 'meal 3', 'meal 4']);
  assert.equal(c.meal.ad, 'Örnek Yazar');
  assert.equal(c.meal.yazar, 105);
  assert.deepEqual(c.meal.dipnotlar[1], [{ numara: 1, metin: 'dipnot' }]);
  assert.deepEqual(c.meal.dipnotlar[0], []);
  // ayet sayısı tutmazsa ya da başka sure gelirse hiçbiri alınmaz
  assert.deepEqual(kc.acikKuranCoz(ihlas(105), 112, 5), { okunus: null, meal: null });
  assert.deepEqual(kc.acikKuranCoz(ihlas(105), 113, 4), { okunus: null, meal: null });
  assert.equal(kc.acikKuranSureAdresi('https://api.acikkuran.com', 112, '105'), 'https://api.acikkuran.com/surah/112?author=105');
  assert.equal(kc.acikKuranSureAdresi('https://api.acikkuran.com', 112, 'varsayilan'), 'https://api.acikkuran.com/surah/112');
  assert.equal(kc.acikKuranSureAdresi('https://api.acikkuran.com', 112), 'https://api.acikkuran.com/surah/112');
});

test('Açık Kuran yazar listesi: yalnızca Türkçe olanlar', () => {
  const l = kc.acikKuranYazarlariniCoz({
    data: [
      { id: 105, name: 'Erhan Aktaş', language: 'tr' },
      { id: 102, name: 'The Monotheist Group', language: 'en' },
      { id: 8, name: 'Bayraktar Bayraklı', language: 'tr' }
    ]
  });
  assert.deepEqual(l.map((x) => x.id), ['acikkuran:8', 'acikkuran:105']);
});

test("Gösterim ayarı: varsayılan, bozuk kayıt düzeltilir, açık katmanlar", () => {
  assert.deepEqual(kc.gosterimDuzelt(null), kc.VARSAYILAN_GOSTERIM);
  const a = kc.gosterimDuzelt({ okunusGoster: false, mealGoster: 'evet', okunusKaynagi: 'x:y', mealKaynagi: 'acikkuran:105' });
  assert.equal(a.okunusGoster, false);
  assert.equal(a.mealGoster, true);
  assert.equal(a.okunusKaynagi, kc.VARSAYILAN_GOSTERIM.okunusKaynagi);
  assert.equal(a.mealKaynagi, 'acikkuran:105');
  assert.equal(kc.gosterimDuzelt({ mealKaynagi: 'alquran:tr.yazir' }).mealKaynagi, 'alquran:tr.yazir');
  assert.equal(kc.gosterimDuzelt({ mealKaynagi: 'alquran:en.sahih' }).mealKaynagi, kc.VARSAYILAN_GOSTERIM.mealKaynagi);
  assert.deepEqual(kc.gerekenKatmanlar(a), [{ tur: 'meal', kaynak: 'acikkuran:105' }]);
  assert.deepEqual(kc.gerekenKatmanlar({ ...a, mealGoster: false }), []);
  assert.deepEqual(kc.kaynakCoz('alquran:tr.diyanet'), { saglayici: 'alquran', kod: 'tr.diyanet' });
  assert.equal(kc.kaynakCoz('bozuk'), null);
});

test('Ayetler birleşir: Arapça her zaman, okunuş ve meal varsa', () => {
  const ok = { sure: 112, tur: 'okunus', kaynak: 'acikkuran:okunus', ad: 'x', metinler: ['o1', 'o2', 'o3', 'o4'], indi: 0 };
  const ayetler = kc.ayetleriBirlestir(112, 6221, ['a1', 'a2', 'a3', 'a4'], ok, null);
  assert.equal(ayetler.length, 4);
  assert.deepEqual(ayetler[3], { sure: 112, ayet: 4, g: 6224, arapca: 'a4', okunus: 'o4', meal: null, dipnotlar: [] });
});
