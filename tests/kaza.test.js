// Kaza hesabı (kadın/erkek), gün sonu kaza takibi ve Ağacım ek görevleri
const test = require('node:test');
const assert = require('node:assert/strict');
const kz = require('../build/core/kaza');
const tr = require('../build/core/tracking');
const bk = require('../build/core/backup');
const eg = require('../build/core/ekGorev');
const ag = require('../build/core/agac');

test('kaza hesabı: erkek, tarih aralığı, vitir', () => {
  const h = kz.kazaHesapla({ cinsiyet: 'erkek', baslangic: '2000-01-01', bitis: '2001-01-01', vitir: true });
  assert.equal(h.gun, 366);
  assert.equal(h.dusulen, 0);
  assert.equal(h.vakitBasina, 366);
  assert.deepEqual(h.counts, { sabah: 366, ogle: 366, ikindi: 366, aksam: 366, yatsi: 366, vitir: 366 });
  assert.equal(h.toplam, 366 * 6);
  const v = kz.kazaHesapla({ cinsiyet: 'erkek', baslangic: '2000-01-01', bitis: '2001-01-01', vitir: false });
  assert.equal(v.counts.vitir, 0);
  assert.equal(v.toplam, 366 * 5);
  // bitiş başlangıçtan önceyse kaza yok
  assert.equal(kz.kazaHesapla({ cinsiyet: 'erkek', baslangic: '2010-01-01', bitis: '2005-01-01', vitir: true }).toplam, 0);
});

test('kaza hesabı: kadında özel günler ve lohusalık düşülür, sınırlar korunur', () => {
  const bir = { cinsiyet: 'kadin', baslangic: '2010-01-01', bitis: '2011-01-01', vitir: true };
  // 365 gün ≈ 12 ay × 7 gün = 84 gün düşülür
  const h = kz.kazaHesapla({ ...bir, hayizGun: 7 });
  assert.equal(h.gun, 365);
  assert.equal(h.dusulen, 84);
  assert.equal(h.vakitBasina, 281);
  // bir doğum: 9 ay gebelikte özel gün yok, 40 gün lohusalık
  const d = kz.kazaHesapla({ ...bir, hayizGun: 7, dogumSayisi: 1, nifasGun: 40 });
  assert.equal(d.dusulen, Math.round((365 / (365.2425 / 12) - 9) * 7) + 40);
  // özel gün 3–10 arasına, lohusalık 40'a sınırlanır; varsayılan 7
  assert.equal(kz.kazaHesapla({ ...bir, hayizGun: 30 }).dusulen, kz.kazaHesapla({ ...bir, hayizGun: 10 }).dusulen);
  assert.equal(kz.kazaHesapla({ ...bir, hayizGun: 1 }).dusulen, kz.kazaHesapla({ ...bir, hayizGun: 3 }).dusulen);
  assert.equal(kz.kazaHesapla(bir).dusulen, 84);
  assert.equal(kz.kazaHesapla({ ...bir, dogumSayisi: 1, nifasGun: 90 }).dusulen, kz.kazaHesapla({ ...bir, dogumSayisi: 1, nifasGun: 40 }).dusulen);
  // aynı tarihlerde erkekten az
  assert.ok(h.toplam < kz.kazaHesapla({ ...bir, cinsiyet: 'erkek' }).toplam);
});

test('ergenlik tarihi, yaş sınırları, tarih biçimleri', () => {
  assert.equal(kz.ergenlikTarihi('1990-06-15', 15), '2005-06-15');
  assert.equal(kz.ergenlikTarihi('2000-02-29', 15), '2015-02-28');
  assert.deepEqual(kz.ergenlikYasiSiniri('erkek'), { enAz: 12, enCok: 15 });
  assert.deepEqual(kz.ergenlikYasiSiniri('kadin'), { enAz: 9, enCok: 15 });
  assert.equal(kz.ERGENLIK_YASI.varsayilan, 15);
  assert.equal(kz.tarihCoz('05.12.1995'), '1995-12-05');
  assert.equal(kz.tarihCoz('5/1/2001'), '2001-01-05');
  assert.equal(kz.tarihCoz('31.02.2001'), null);
  assert.equal(kz.tarihCoz('05.13.2001'), null);
  assert.equal(kz.tarihCoz('bozuk'), null);
  assert.equal(kz.tarihYaz('1995-12-05'), '05.12.1995');
  assert.equal(kz.tarihMaskele('05121995'), '05.12.1995');
  assert.equal(kz.tarihMaskele('051'), '05.1');
  assert.equal(kz.tarihMaskele('0a5'), '05');
});

test('teşvik: günde N kaza kılarsan ne zaman biter', () => {
  assert.equal(kz.sureMetni(12), '12 gün');
  assert.equal(kz.sureMetni(60), 'yaklaşık 2 ay');
  assert.equal(kz.sureMetni(430), 'yaklaşık 1 yıl 2 ay');
  assert.equal(kz.sureMetni(365), 'yaklaşık 1 yıl');
  const b = kz.kazaBitisi(300, 5, '2026-12-05');
  assert.equal(b.gun, 60);
  assert.equal(b.tarih, '2027-02-03');
  assert.equal(b.metin, 'yaklaşık 2 ay');
  assert.equal(kz.kazaBitisi(0, 5, '2026-12-05'), null);
  assert.equal(kz.kazaBitisi(7, 5, '2026-12-05').gun, 2);
});

const GIRDI = { cinsiyet: 'kadin', baslangic: '2010-01-01', bitis: '2026-12-05', vitir: true, hayizGun: 7 };
const sifir = { sabah: 0, ogle: 0, ikindi: 0, aksam: 0, yatsi: 0, vitir: 0 };

test('gün sonu: tek gün sormadan eklenir, "kıldım" deyince düşülür', () => {
  let s = tr.trackingReducer(tr.EMPTY_TRACKING, { type: 'kazaHesabiUygula', counts: { ...sifir }, bugun: '2026-12-05', girdi: GIRDI });
  assert.equal(s.kazaTakip.islenen, '2026-12-04');
  // takip başladığı gün işlenecek gün yok
  assert.deepEqual(kz.islenecekGunler(s, '2026-12-05'), []);
  s = tr.trackingReducer(s, { type: 'set', date: '2026-12-05', namaz: 'sabah', value: true });
  s = tr.trackingReducer(s, { type: 'set', date: '2026-12-05', namaz: 'ogle', value: true });
  // ertesi gün: dün 3 vakit + vitir eksik
  const g = kz.islenecekGunler(s, '2026-12-06');
  assert.deepEqual(g, [{ date: '2026-12-05', eksik: ['ikindi', 'aksam', 'yatsi', 'vitir'] }]);
  assert.equal(kz.islemeKarari(g), 'otomatik');
  s = tr.trackingReducer(s, { type: 'kazayaIsle', gunler: g, ekle: true });
  assert.deepEqual(s.kaza, { sabah: 0, ogle: 0, ikindi: 1, aksam: 1, yatsi: 1, vitir: 1 });
  assert.equal(s.kazaTakip.islenen, '2026-12-05');
  // aynı gün ikinci kez eklenmez
  assert.deepEqual(tr.trackingReducer(s, { type: 'kazayaIsle', gunler: g, ekle: true }).kaza, s.kaza);
  // dünkü yatsıyı "kıldım" deyince yatsı ve vitir düşer
  s = tr.trackingReducer(s, { type: 'set', date: '2026-12-05', namaz: 'yatsi', value: true });
  assert.deepEqual(s.kaza, { sabah: 0, ogle: 0, ikindi: 1, aksam: 1, yatsi: 0, vitir: 0 });
  assert.deepEqual(s.kazayaEklenen['2026-12-05'], ['ikindi', 'aksam']);
  // özel gündeydim: kalanlar da geri alınır
  s = tr.trackingReducer(s, { type: 'ekleneniGeriAl', date: '2026-12-05', ozelGun: true });
  assert.deepEqual(s.kaza, sifir);
  assert.equal(s.ozelGunler['2026-12-05'], true);
  assert.equal(s.kazayaEklenen['2026-12-05'], undefined);
});

test('gün sonu: birden çok gün eksikse sorulur; özel gün ve tam kılınan gün eklenmez', () => {
  let s = tr.trackingReducer(tr.EMPTY_TRACKING, { type: 'kazaHesabiUygula', counts: { ...sifir }, bugun: '2026-12-01', girdi: { ...GIRDI, vitir: false } });
  for (const n of ['sabah', 'ogle', 'ikindi', 'aksam', 'yatsi']) s = tr.trackingReducer(s, { type: 'set', date: '2026-12-02', namaz: n, value: true });
  s = tr.trackingReducer(s, { type: 'ozelGun', date: '2026-12-03', value: true });
  const g = kz.islenecekGunler(s, '2026-12-05');
  assert.deepEqual(g.map((x) => [x.date, x.eksik.length]), [
    ['2026-12-01', 5],
    ['2026-12-02', 0],
    ['2026-12-03', 0],
    ['2026-12-04', 5]
  ]);
  assert.equal(kz.islemeKarari(g), 'sor');
  assert.deepEqual(kz.eksikToplami(g), { gun: 2, vakit: 10 });
  // "ekleme" denirse yalnızca işlendi sayılır
  const hayir = tr.trackingReducer(s, { type: 'kazayaIsle', gunler: g, ekle: false });
  assert.deepEqual(hayir.kaza, sifir);
  assert.equal(hayir.kazaTakip.islenen, '2026-12-04');
  const evet = tr.trackingReducer(s, { type: 'kazayaIsle', gunler: g, ekle: true });
  assert.equal(evet.kaza.sabah, 2);
  assert.equal(evet.kaza.vitir, 0);
  // takip kapalıysa hiçbir şey eklenmez
  assert.deepEqual(kz.islenecekGunler(tr.trackingReducer(s, { type: 'kazaTakipKapat' }), '2026-12-05'), []);
});

test('kaza kıldım gün gün sayılır; hedef sınırlı', () => {
  let s = tr.trackingReducer(tr.EMPTY_TRACKING, { type: 'kazaAyarla', counts: { sabah: 3 } });
  s = tr.trackingReducer(s, { type: 'kazaKildim', id: 'sabah', date: '2026-12-05' });
  s = tr.trackingReducer(s, { type: 'kazaKildim', id: 'sabah', date: '2026-12-05' });
  assert.equal(s.kazaGunleri['2026-12-05'], 2);
  assert.equal(s.kazaDone, 2);
  assert.equal(tr.trackingReducer(s, { type: 'kazaHedef', gunluk: 500 }).kazaHedef, 100);
});

test('yedek: kaza takibi geri gelir, ergenlik girdileri ve özel günler yedeğe yazılmaz', () => {
  let s = tr.trackingReducer(tr.EMPTY_TRACKING, { type: 'kazaHesabiUygula', counts: { ...sifir, sabah: 10 }, bugun: '2026-12-05', girdi: GIRDI });
  s = tr.trackingReducer(s, { type: 'ozelGun', date: '2026-12-05', value: true });
  s = tr.trackingReducer(s, { type: 'kazaHedef', gunluk: 10 });
  const json = bk.createBackup({ tracking: s, settings: require('../build/core/scheduler').DEFAULT_SETTINGS }, new Date('2026-12-05T10:00:00Z'));
  assert.ok(!json.includes('ozelGunler'));
  assert.ok(!json.includes('2010-01-01'));
  const r = bk.parseBackup(json);
  assert.equal(r.ok, true);
  assert.equal(r.data.tracking.kazaTakip.cinsiyet, 'kadin');
  assert.equal(r.data.tracking.kazaTakip.islenen, '2026-12-04');
  assert.equal(r.data.tracking.kazaHedef, 10);
  assert.equal(r.data.tracking.kaza.sabah, 10);
  // asıl kayıt değişmedi
  assert.equal(s.ozelGunler['2026-12-05'], true);
  assert.ok(s.kazaTakip.girdi);
});

const VERI = { namazlar: ['sabah'], siradakiNamaz: 'ogle', siradakiGirdi: false, zikir: 150, kuranSayfa: 0, kaza: 0, kazaBorcu: 0, dua: 0 };

test('ek görevler: üç görev bitmeden görünmez, bitince zincirler sırayla gelir', () => {
  assert.deepEqual(eg.ekGorevDurumu(VERI, false), { gorunen: [], biten: 0, yaprak: 0, hepsiBitti: false });
  const d = eg.ekGorevDurumu(VERI, true);
  assert.deepEqual(d.gorunen.map((g) => g.ad), ['Öğle namazını kıl', '400 zikir çek', "2 sayfa Kur'an oku"]);
  assert.equal(d.gorunen[0].durum, 'Vakti girince');
  assert.equal(d.gorunen[1].durum, '150 / 400');
  assert.equal(d.biten, 2); // 1 namaz + 100 zikir
  assert.equal(d.yaprak, 2);
  // kaza borcu varsa kaza zinciri de sırasını alır; Kur'an bitince kaza görünür
  const k = eg.ekGorevDurumu({ ...VERI, kuranSayfa: 20, kazaBorcu: 50, kaza: 3 }, true);
  assert.deepEqual(k.gorunen.map((g) => g.id), ['namaz:2', 'zikir:400', 'kaza:5']);
  // günde en çok 10 ek yaprak
  const cok = eg.ekGorevDurumu({ ...VERI, namazlar: ['sabah', 'ogle', 'ikindi', 'aksam', 'yatsi'], siradakiNamaz: null, zikir: 1000, kuranSayfa: 20, dua: 6 }, true);
  assert.equal(cok.biten, 5 + 3 + 4 + 3);
  assert.equal(cok.yaprak, 10);
  assert.equal(cok.hepsiBitti, true);
});

test('sıradaki namaz: işaretlenmemiş ve vakti çıkmamış ilk vakit', () => {
  const cikanlar = ['sabah'];
  const r = eg.siradakiNamaz([], (n) => n === 'sabah' || n === 'ogle', (n) => cikanlar.includes(n));
  assert.deepEqual(r, { namaz: 'ogle', girdi: true });
  assert.deepEqual(eg.siradakiNamaz(['sabah', 'ogle', 'ikindi', 'aksam', 'yatsi'], () => true, () => false), { namaz: null, girdi: false });
});

test('Ağacım: ek yapraklar sayılır, bugün değişir, birleştirmede kaybolmaz', () => {
  let k = ag.agacDuzelt({ gunler: { '2026-12-05': ['zikir33', 'sabahDuasi', 'sozGonder'] } });
  assert.equal(ag.yapraklar(k), 15);
  k = ag.ekYaprakYaz(k, '2026-12-05', 4);
  assert.equal(ag.yapraklar(k), 19);
  k = ag.ekYaprakYaz(k, '2026-12-05', 99);
  assert.equal(k.ek['2026-12-05'], 10);
  assert.equal(ag.ekYaprakYaz(k, '2026-12-05', 10), k);
  const b = ag.agacBirlestir(k, ag.agacDuzelt({ gunler: {}, ek: { '2026-12-04': 3, '2026-12-05': 2 } }));
  assert.equal(b.ek['2026-12-05'], 10);
  assert.equal(b.ek['2026-12-04'], 3);
  assert.deepEqual(ag.agacDuzelt({ gunler: {}, ek: { bozuk: 5, '2026-12-01': -2, '2026-12-02': 50 } }).ek, { '2026-12-02': 10 });
});

test('sayı biçimi', () => {
  assert.equal(kz.sayiYaz(27936), '27.936');
  assert.equal(kz.sayiYaz(999), '999');
  assert.equal(kz.sayiYaz(1234567), '1.234.567');
});

test('Cuma mesajı: Perşembe akşam ezanından Cuma akşam ezanına kadar', () => {
  const cm = require('../build/core/cuma');
  const AKSAM = 17 * 60 + 43;
  // 10 Aralık 2026 Perşembe, 11 Aralık Cuma
  assert.deepEqual(cm.cumaDurumu('2026-12-10', AKSAM - 1, AKSAM), { acik: false, cuma: null });
  assert.deepEqual(cm.cumaDurumu('2026-12-10', AKSAM, AKSAM), { acik: true, cuma: '2026-12-11' });
  assert.deepEqual(cm.cumaDurumu('2026-12-11', 9 * 60, AKSAM), { acik: true, cuma: '2026-12-11' });
  assert.deepEqual(cm.cumaDurumu('2026-12-11', AKSAM, AKSAM), { acik: false, cuma: null });
  assert.equal(cm.cumaDurumu('2026-12-09', 20 * 60, AKSAM).acik, false);
  // Perşembe akşamı ve Cuma günü aynı mesaj; ertesi hafta başka
  const l = ['a', 'b', 'c'];
  assert.equal(cm.haftaninOgesi(l, '2026-12-11'), cm.haftaninOgesi(l, '2026-12-11'));
  assert.notEqual(cm.haftaninOgesi(l, '2026-12-11'), cm.haftaninOgesi(l, '2026-12-18'));
  const ic = require('../build/data/icerik');
  assert.ok(ic.CUMA_MESAJLARI.length >= 20);
});
