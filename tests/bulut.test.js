// Supabase ayar satırı, Aladhan aylık vakitleri ve bildirim planı penceresi
const test = require('node:test');
const assert = require('node:assert/strict');
const ba = require('../build/core/bulutAyar');
const al = require('../build/core/aladhan');
const sch = require('../build/core/scheduler');
const pc = require('../build/core/prayerCalc');
const tm = require('../build/core/time');
const refs = require('./refs');

test('Supabase satırı: il/ilçe ayrılır, 6 vakit açık/kapalı ve ses, GPS yok', () => {
  assert.deepEqual(ba.yerAyir('İstanbul, Üsküdar'), { il: 'İstanbul', ilce: 'Üsküdar' });
  assert.deepEqual(ba.yerAyir('Konumum'), { il: 'Konumum', ilce: null });
  assert.deepEqual(ba.yerAyir(''), { il: null, ilce: null });
  const s = JSON.parse(JSON.stringify(sch.DEFAULT_SETTINGS));
  s.prayers.ogle = { on: false, sound: 'kisa' };
  s.remindBeforeMin = 500;
  const r = ba.ayarSatiri({ name: 'Ankara, Çankaya', diyanetId: 9206 }, s);
  assert.equal(r.il, 'Ankara');
  assert.equal(r.ilce, 'Çankaya');
  assert.equal(r.diyanet_ilce_id, 9206);
  assert.equal(r.ogle_acik, false);
  assert.equal(r.ogle_ses, 'kisa');
  assert.equal(r.aksam_acik, true);
  assert.equal(r.aksam_ses, 'ezan');
  assert.equal(r.once_hatirlat_dk, 120);
  assert.ok(!('lat' in r) && !('lon' in r));
  // Tablo sütunlarıyla birebir aynı alanlar
  const sutunlar = ['il', 'ilce', 'diyanet_ilce_id', 'once_hatirlat_dk'];
  for (const v of ['imsak', 'gunes', 'ogle', 'ikindi', 'aksam', 'yatsi']) sutunlar.push(`${v}_acik`, `${v}_ses`);
  assert.deepEqual(Object.keys(r).sort(), sutunlar.sort());
  // Geri çevirme
  const geri = ba.satirdanAyar(r, sch.DEFAULT_SETTINGS);
  assert.deepEqual(geri.prayers.ogle, { on: false, sound: 'kisa' });
  assert.equal(geri.remindBeforeMin, 120);
  assert.equal(ba.satirdanAyar({ ogle_ses: 'davul' }, sch.DEFAULT_SETTINGS).prayers.ogle.sound, 'ezan');
  assert.equal(ba.satirImzasi(r), ba.satirImzasi({ ...r }));
});

test('Aladhan: aylık cevap çözülür; Fajr = Diyanet imsakı; bozuk günler atlanır', () => {
  const gun = (d, t) => ({ timings: { Fajr: t[0] + ' (+03)', Sunrise: t[1] + ' (+03)', Dhuhr: t[2], Asr: t[3], Maghrib: t[4], Isha: t[5], Imsak: '05:00' }, date: { gregorian: { date: d } } });
  const json = {
    code: 200,
    data: [
      gun('15-11-2026', ['06:16', '07:44', '12:54', '15:29', '17:53', '19:16']),
      gun('16-11-2026', ['06:17', '07:45', '12:54', '15:28', '17:52', 'bozuk']),
      gun('17-11-2026', ['06:18', '05:00', '12:54', '15:28', '17:52', '19:15']),
      { timings: {}, date: {} }
    ]
  };
  const g = al.aladhanAyiCoz(json);
  assert.equal(g.length, 1);
  assert.equal(g[0].date, '2026-11-15');
  assert.equal(g[0].source, 'aladhan');
  assert.deepEqual(Object.values(g[0].times).map(tm.minutesToHHMM), ['06:16', '07:44', '12:54', '15:29', '17:53', '19:16']);
  assert.deepEqual(al.aladhanAyiCoz(null), []);
  const url = al.aladhanAyUrl(41.0256, 29.0153, 2026, 11, 180);
  assert.ok(url.startsWith('https://api.aladhan.com/v1/calendar/2026/11?'));
  assert.ok(url.includes('method=13'));
  assert.ok(url.includes('tune=0,0,-7,5,4,8,8,1,0'));
  assert.ok(url.includes('timezonestring=Europe%2FIstanbul'));
});

test('Aladhan ayarı telefonun hesabıyla aynı: temkin dakikaları eşleşir', () => {
  // Aladhan tune sırası: Imsak, Fajr, Sunrise, Dhuhr, Asr, Maghrib, Sunset, Isha, Midnight
  const t = al.ALADHAN_TUNE.split(',').map(Number);
  const p = pc.DIYANET_PARAMS.temkin;
  assert.deepEqual([t[1], t[2], t[3], t[4], t[5], t[7]], [p.imsak, p.gunes, p.ogle, p.ikindi, p.aksam, p.yatsi]);
  // 3 Aralık'ta Aladhan'dan (method=13, bu tune) okunan iki gün, Diyanet referansıyla en fazla 1 dk fark
  const okunan = {
    'İstanbul Üsküdar 2026-11-15': ['06:16', '07:44', '12:54', '15:29', '17:53', '19:16'],
    'Şanlıurfa Hilvan 2026-08-30': ['04:20', '05:46', '12:30', '16:10', '19:05', '20:24']
  };
  for (const r of refs) {
    const a = okunan[`${r.place} ${r.date}`];
    if (!a) continue;
    a.forEach((v, i) => assert.ok(Math.abs(tm.hhmmToMinutes(v) - tm.hhmmToMinutes(r.t[i])) <= 1, `${r.place} ${i}`));
  }
});

test('Bildirim penceresi: Android 30 gün, iPhone 64 bildirim sınırı', () => {
  assert.deepEqual(sch.planPenceresi('android'), { gun: 30, limit: 400 });
  assert.deepEqual(sch.planPenceresi('ios'), { gun: 14, limit: 64 });
  const yer = { lat: 41.0256, lon: 29.0153, offsetMin: 180 };
  const gunler = (n) => Array.from({ length: n }, (_, i) => pc.calculateDay(tm.addDays('2026-12-04', i), yer));
  const nowUtcMs = Date.parse('2026-12-03T21:00:00Z'); // 4 Aralık 00:00 (İstanbul)
  const a = sch.planPenceresi('android');
  const android = sch.planNotifications(gunler(a.gun), sch.DEFAULT_SETTINGS, { nowUtcMs, offsetMin: 180, limit: a.limit });
  const vakitGunleri = new Set(android.filter((n) => n.kind === 'vakit').map((n) => n.date));
  assert.equal(vakitGunleri.size, 30);
  assert.ok(android.length <= 400);
  const i = sch.planPenceresi('ios');
  const ios = sch.planNotifications(gunler(i.gun), sch.DEFAULT_SETTINGS, { nowUtcMs, offsetMin: 180, limit: i.limit });
  assert.equal(ios.length, 64);
  // En yakın bildirimler kalır (sıralı)
  assert.ok(ios.every((n, k) => k === 0 || ios[k - 1].atUtcMs <= n.atUtcMs));
  // Kapatılan vakit planda yer almaz
  const s = JSON.parse(JSON.stringify(sch.DEFAULT_SETTINGS));
  s.prayers.yatsi.on = false;
  const kapali = sch.planNotifications(gunler(3), s, { nowUtcMs, offsetMin: 180, limit: 400 });
  assert.ok(!kapali.some((n) => n.prayer === 'yatsi' && n.kind === 'vakit'));
});
