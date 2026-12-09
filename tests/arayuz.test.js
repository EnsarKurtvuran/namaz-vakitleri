// Aralık 2026 (2): sabah ezanı ayarı, Esmâü'l-Hüsnâ, günün sözleri
const test = require('node:test');
const assert = require('node:assert/strict');

const sch = require('../build/core/scheduler');
const bk = require('../build/core/backup');
const { ESMA, hitap, gununIsmi } = require('../build/data/esma');
const { SOZLER, gununOgesi } = require('../build/data/icerik');
const { calculateDay } = require('../build/core/prayerCalc');

const USKUDAR = { lat: 41.0256, lon: 29.0153, offsetMin: 180 };

test('sabah ezanı: imsaktan sonra, güneşe 20 dk kala durur, Ramazan\'da imsak', () => {
  const g = calculateDay('2026-12-09', USKUDAR);
  assert.equal(sch.sabahEzani(g, 0, false), g.times.imsak);
  assert.equal(sch.sabahEzani(g, undefined, false), g.times.imsak);
  assert.equal(sch.sabahEzani(g, 30, false), g.times.imsak + 30);
  assert.equal(sch.sabahEzani(g, 30, true), g.times.imsak);
  // 120 dk sonrası güneşi geçerdi: güneşten 20 dk önceye çekilir
  assert.equal(sch.sabahEzani(g, 120, false), g.times.gunes - 20);
});

test('sabah ezanı: plan sabah bildirimini cami ezanına göre kurar, Ramazan\'da imsakta', () => {
  const days = ['2026-12-09', '2027-02-10'].map((d) => calculateDay(d, USKUDAR));
  const s = { ...sch.DEFAULT_SETTINGS, sabahEzaniDk: 45 };
  const plan = sch.planNotifications(days, s, { offsetMin: 180, nowUtcMs: 0 });
  const kis = plan.find((p) => p.id === '2026-12-09-vakit-imsak');
  assert.ok(kis.title.startsWith('Sabah ezanı'));
  const ramazan = plan.find((p) => p.id === '2027-02-10-vakit-imsak');
  assert.ok(ramazan.title.startsWith('İmsak'));
});

test('yedek: sabah ezanı ayarı okunur, bozuk değer atılır', () => {
  const r = bk.parseBackup(JSON.stringify({ app: 'vakit', format: 1, data: { settings: { sabahEzaniDk: 45 } } }));
  assert.equal(r.data.settings.sabahEzaniDk, 45);
  const k = bk.parseBackup(JSON.stringify({ app: 'vakit', format: 1, data: { settings: { sabahEzaniDk: 999 } } }));
  assert.equal(k.data.settings.sabahEzaniDk, undefined);
});

test("Esmâü'l-Hüsnâ: 99 isim, tekrarsız, hitaplar", () => {
  assert.equal(ESMA.length, 99);
  assert.equal(new Set(ESMA.map((i) => i.okunus)).size, 99);
  assert.equal(new Set(ESMA.map((i) => i.ar)).size, 99);
  assert.ok(ESMA.every((i) => i.anlam.length > 5 && /[؀-ۿ]/.test(i.ar)));
  assert.equal(ESMA[0].okunus, 'Allah');
  assert.equal(ESMA[98].okunus, 'es-Sabûr');
  assert.equal(hitap(ESMA[1]), 'Yâ Rahmân');
  assert.equal(hitap(ESMA[0]), 'Yâ Allah');
  assert.equal(hitap(ESMA[83]), "Yâ Mâlike'l-mülk");
  assert.ok(gununIsmi('2026-12-09').n >= 1);
});

test('günün sözü: âlimler ve Yunus Emre karışık, art arda iki gün aynı kişi çıkmaz', () => {
  assert.ok(SOZLER.length >= 20);
  const yunus = SOZLER.filter((s) => s.kaynak === 'Yunus Emre').length;
  assert.ok(yunus < SOZLER.length / 2);
  for (let i = 0; i < SOZLER.length; i++) assert.notEqual(SOZLER[i].kaynak, SOZLER[(i + 1) % SOZLER.length].kaynak);
  assert.ok(gununOgesi(SOZLER, '2026-12-09').metin.length > 0);
});

test('pil rehberi: marka Android adından bulunur, her markada adım var', () => {
  const pil = require('../build/core/pilAyari');
  assert.equal(pil.markaBul('Xiaomi', 'Redmi'), 'xiaomi');
  assert.equal(pil.markaBul('samsung', 'samsung'), 'samsung');
  assert.equal(pil.markaBul('HONOR', ''), 'huawei');
  assert.equal(pil.markaBul('OnePlus', 'OnePlus'), 'oppo');
  assert.equal(pil.markaBul('', ''), 'diger');
  assert.equal(pil.markaBul(null, undefined), 'diger');
  for (const m of Object.keys(pil.PIL_REHBERI)) assert.ok(pil.pilRehberi(m).adimlar.length >= 3);
});
