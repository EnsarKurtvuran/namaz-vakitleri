// Aralık 2026 eklemeleri: kıble yumuşatma, ezan aç/kapa, Kur'an sesi, zekât/fitre, oruç takibi
const test = require('node:test');
const assert = require('node:assert/strict');

const qb = require('../build/core/qibla');
const sch = require('../build/core/scheduler');
const bk = require('../build/core/backup');
const time = require('../build/core/time');
const cal = require('../build/core/calendar');
const { calculateDay } = require('../build/core/prayerCalc');
const ks = require('../build/core/kuranSes');
const zk = require('../build/core/zekat');
const or = require('../build/core/oruc');

const USKUDAR = { lat: 41.0256, lon: 29.0153, offsetMin: 180 };

test('kıble: yumuşatma kısa yoldan döner, titreme süzülür', () => {
  // ilk ölçüm olduğu gibi
  assert.equal(qb.yumusatYon(null, 370), 10);
  // 359 → 1: ters tarafa (180 civarına) gitmez
  const a = qb.yumusatYon(359, 1);
  assert.ok(a > 359 || a < 1, String(a));
  // küçük oynama yavaş izlenir
  const b = qb.yumusatYon(100, 104);
  assert.ok(b > 100 && b < 101, String(b));
  // büyük dönüş hızlı izlenir
  assert.ok(qb.yumusatYon(0, 90) > 30);
  // gürültülü ölçümler ortalamaya yaklaşır
  let y = null;
  for (let i = 0; i < 200; i++) y = qb.yumusatYon(y, 50 + (i % 2 ? 3 : -3));
  assert.ok(Math.abs(y - 50) < 1.5, String(y));
  // dönük: girerken 4°, çıkarken 7°
  assert.equal(qb.kibleyeDonuk(false, 5), false);
  assert.equal(qb.kibleyeDonuk(false, -3.5), true);
  assert.equal(qb.kibleyeDonuk(true, 6), true);
  assert.equal(qb.kibleyeDonuk(true, -7.5), false);
});

test('ezan aç/kapa: kapalıyken vakitte kısa uyarı çalar, yedekten okunur', () => {
  const gunler = [calculateDay('2026-12-10', USKUDAR)];
  const acik = sch.planNotifications(gunler, sch.DEFAULT_SETTINGS, { nowUtcMs: 0, offsetMin: 180 });
  assert.equal(acik.find((n) => n.prayer === 'ogle' && n.kind === 'vakit').sound, 'ezan');
  const kapali = sch.planNotifications(gunler, { ...sch.DEFAULT_SETTINGS, ezanKapali: true }, { nowUtcMs: 0, offsetMin: 180 });
  const vakitler = kapali.filter((n) => n.kind === 'vakit');
  assert.ok(vakitler.length > 0);
  assert.ok(vakitler.every((n) => n.sound !== 'ezan'));
  // sessiz seçilen vakit sessiz kalır
  assert.equal(vakitler.find((n) => n.prayer === 'imsak').sound, 'kisa');
  // Ramazan'da sahur alarmı da kısa
  const ram = sch.planNotifications([calculateDay('2027-02-08', USKUDAR)], { ...sch.DEFAULT_SETTINGS, ezanKapali: true }, { nowUtcMs: 0, offsetMin: 180 });
  assert.equal(ram.find((n) => n.kind === 'ramazan').sound, 'kisa');
  const r = bk.parseBackup(JSON.stringify({ app: 'vakit', format: 1, data: { settings: { ezanKapali: true } } }));
  assert.equal(r.data.settings.ezanKapali, true);
});

test("Kur'an sesi: ayet numarası 1'den başlar, hafız bulunur", () => {
  assert.equal(ks.ayetSesAdresi('ar.husary', 0), 'https://cdn.islamic.network/quran/audio/128/ar.husary/1.mp3');
  assert.equal(ks.ayetSesAdresi('ar.alafasy', 6235), 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/6236.mp3');
  // tanınmayan hafız ilkine döner
  assert.match(ks.ayetSesAdresi('xx', 6), /ar\.alafasy\/7\.mp3$/);
  assert.equal(new Set(ks.HAFIZLAR.map((h) => h.id)).size, ks.HAFIZLAR.length);
  assert.equal(ks.baslangicAyeti(7, 292, 100), 100);
  assert.equal(ks.baslangicAyeti(7, 292, 5000), 7);
  assert.equal(ks.baslangicAyeti(7, 292, null), 7);
});

test('fitre ve fidye: buluttan gelen tutar doğrulanır', () => {
  assert.equal(zk.fitreToplami(4, 240), 960);
  assert.equal(zk.fitreToplami(-1, 240), 0);
  assert.deepEqual(zk.fitreDuzelt(null), zk.SON_FITRE);
  assert.deepEqual(zk.fitreDuzelt({ yil: 2026, fitre: 'çok' }), zk.SON_FITRE);
  assert.deepEqual(zk.fitreDuzelt({ yil: 2025, fitre: 200 }), zk.SON_FITRE);
  const y = zk.fitreDuzelt({ yil: 2027, fitre: 300 });
  assert.equal(y.yil, 2027);
  assert.equal(y.fitre, 300);
  assert.equal(y.fidye, 300);
  assert.equal(zk.fitreDuzelt({ yil: 2027, fitre: 300, fidye: 320, kaynak: 'Diyanet' }).fidye, 320);
});

test('zekât: 80,18 gram altın nisabı, borçlar düşülür, kırkta bir', () => {
  assert.equal(zk.tutarOku('1.234,50'), 1234.5);
  assert.equal(zk.tutarOku('250.000'), 250000);
  assert.equal(zk.tutarOku('6000.5'), 6000.5);
  assert.equal(zk.tutarOku('12 500 TL'), 12500);
  assert.equal(zk.tutarOku(''), 0);
  assert.equal(zk.tutarOku('abc'), 0);
  const bos = { altinFiyati: 6000, nakit: 0, doviz: 0, altinGram: 0, diger: 0, alacak: 0, borc: 0 };
  // nisab: 80,18 × 6000 = 481.080
  const az = zk.zekatHesapla({ ...bos, nakit: 400000 });
  assert.equal(Math.round(az.nisab), 481080);
  assert.equal(az.farz, false);
  assert.equal(az.zekat, 0);
  const cok = zk.zekatHesapla({ ...bos, nakit: 500000, altinGram: 20, borc: 20000 });
  assert.equal(cok.varlik, 620000);
  assert.equal(cok.net, 600000);
  assert.equal(cok.farz, true);
  assert.equal(cok.zekat, 15000);
  // altın fiyatı yazılmadan hesap yapılmaz
  assert.equal(zk.zekatHesapla({ ...bos, altinFiyati: 0, nakit: 1e7 }).farz, false);
  assert.equal(zk.tlYaz(1234567.891), '1.234.567,89 TL');
});

test('oruç: tuttum / tutamadım, kaza borcu', () => {
  const r = cal.ramadanFor('2027-01-01');
  assert.ok(r && r.days >= 29 && r.days <= 30);
  const gunler = or.ramazanGunleri(r);
  assert.equal(gunler.length, r.days);
  assert.equal(gunler[0], r.start);
  assert.equal(gunler[gunler.length - 1], r.end);
  let k = or.BOS_ORUC;
  k = or.gunuDegistir(k, gunler[0]); // tuttum
  k = or.gunuDegistir(k, gunler[1]);
  k = or.gunuDegistir(k, gunler[1]); // tutamadım
  k = or.gunuDegistir(k, gunler[2]);
  k = or.gunuDegistir(k, gunler[2]);
  k = or.gunuDegistir(k, gunler[2]); // boş
  assert.deepEqual(k.gunler, { [gunler[0]]: 'tuttum', [gunler[1]]: 'tutamadim' });
  assert.deepEqual(or.orucOzeti({ ...k, oncekiBorc: 5, tutulanKaza: 2 }), { tutulan: 1, tutulamayan: 1, borc: 4 });
  assert.equal(or.orucOzeti({ ...k, tutulanKaza: 9 }).borc, 0);
  assert.deepEqual(or.ramazanOzeti(k, r), { tutulan: 1, tutulamayan: 1, isaretsiz: r.days - 2 });
  // bozuk kayıt düzeltilir
  const d = or.orucDuzelt({ gunler: { '2027-02-08': 'tuttum', yanlis: 'tuttum', '2027-02-09': 'belki' }, oncekiBorc: -3, tutulanKaza: 2 });
  assert.deepEqual(d, { gunler: { '2027-02-08': 'tuttum' }, oncekiBorc: 0, tutulanKaza: 2 });
  // Ramazan'dan sonraki gün bayramdır
  assert.ok(cal.holyDaysOn(time.addDays(r.end, 1)).some((h) => h.kind === 'bayram'));
});
