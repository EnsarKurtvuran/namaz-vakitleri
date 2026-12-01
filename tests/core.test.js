// Çekirdek mantığın testleri. Çalıştırmak için: npm run test:core
const test = require('node:test');
const assert = require('node:assert/strict');

const time = require('../build/core/time');
const { calculateDay } = require('../build/core/prayerCalc');
const prayer = require('../build/core/prayer');
const cal = require('../build/core/calendar');
const sch = require('../build/core/scheduler');
const tr = require('../build/core/tracking');
const bk = require('../build/core/backup');
const th = require('../build/core/themes');
const qb = require('../build/core/qibla');
const zk = require('../build/core/zikir');
const tk = require('../build/core/takvim');
const tree = require('../build/core/tree');
const sc = require('../build/core/scene');
const refs = require('./refs');

const IDS = ['imsak', 'gunes', 'ogle', 'ikindi', 'aksam', 'yatsi'];
const USKUDAR = { lat: 41.0256, lon: 29.0153, offsetMin: 180 };

test('tarih yardımcıları', () => {
  assert.equal(time.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(time.addDays('2027-03-01', -1), '2027-02-28');
  assert.equal(time.diffDays('2027-02-08', '2026-11-30'), 70);
  assert.equal(time.dayOfWeek('2026-12-11'), 5); // Cuma
  assert.equal(time.minutesToHHMM(17 * 60 + 46), '17:46');
  assert.equal(time.hhmmToMinutes('06:05'), 365);
  assert.equal(time.formatRemaining(72), '1 sa 12 dk');
  assert.equal(time.formatRemaining(0.5), "1 dk'dan az");
  const local = time.toLocal(Date.UTC(2026, 10, 30, 21, 30), 180);
  assert.deepEqual(local, { date: '2026-12-01', minutes: 30 });
  assert.equal(time.toUtcMs('2026-12-01', 30, 180), Date.UTC(2026, 10, 30, 21, 30));
});

test('yedek hesap Diyanet vakitlerine en fazla 2 dakika uzak', () => {
  let exact = 0;
  let total = 0;
  for (const r of refs) {
    const d = calculateDay(r.date, { lat: r.lat, lon: r.lon, offsetMin: 180 });
    IDS.forEach((id, k) => {
      const diff = d.times[id] - time.hhmmToMinutes(r.t[k]);
      assert.ok(Math.abs(diff) <= 2, `${r.place} ${r.date} ${id}: ${diff} dk fark`);
      if (diff === 0) exact++;
      total++;
    });
  }
  assert.ok(exact / total >= 0.6, `birebir tutan oran düşük: ${exact}/${total}`);
});

test('sıradaki vakit ve ilerleme', () => {
  const get = (d) => calculateDay(d, USKUDAR);
  const day = get('2026-11-15');
  const next = prayer.findNextPrayer('2026-11-15', day.times.ikindi + 10, get);
  assert.equal(next.id, 'aksam');
  assert.equal(next.remaining, day.times.aksam - day.times.ikindi - 10);
  assert.ok(next.progress > 0 && next.progress < 1);
  const night = prayer.findNextPrayer('2026-11-15', 23 * 60, get);
  assert.equal(night.id, 'imsak');
  assert.equal(night.date, '2026-11-16');
  assert.ok(prayer.hasEntered(day, 'ogle', '2026-11-15', day.times.ogle));
  assert.ok(!prayer.hasEntered(day, 'aksam', '2026-11-15', day.times.ogle));
});

test('Hicri tarih Diyanet takvimiyle uyumlu', () => {
  const f = (d) => cal.formatHijri(cal.hijriDate(d));
  assert.equal(f('2026-12-10'), '1 Receb 1448');
  assert.equal(f('2027-01-04'), '26 Receb 1448'); // Miraç
  assert.equal(f('2027-01-22'), '14 Şaban 1448'); // Berat
  assert.equal(f('2027-02-08'), '1 Ramazan 1448');
  assert.equal(f('2027-03-05'), '26 Ramazan 1448'); // Kadir
  assert.equal(f('2027-03-09'), '1 Şevval 1448');
  assert.equal(f('2027-05-16'), '10 Zilhicce 1448');
  assert.equal(cal.daysUntilRamadan('2026-11-30'), 70);
});

function days(from, n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(calculateDay(time.addDays(from, i), USKUDAR));
  return out;
}

test('bildirim planı: sıralı, geçmiş yok, 64 sınırı', () => {
  const now = time.toUtcMs('2026-12-01', 12 * 60, 180);
  const plan = sch.planNotifications(days('2026-12-01', 14), sch.DEFAULT_SETTINGS, { nowUtcMs: now, offsetMin: 180 });
  assert.equal(plan.length, 64);
  for (let i = 1; i < plan.length; i++) assert.ok(plan[i].atUtcMs >= plan[i - 1].atUtcMs);
  assert.ok(plan.every((n) => n.atUtcMs > now));
  assert.equal(new Set(plan.map((n) => n.id)).size, plan.length);
});

test('bildirim planı: Kıldım düğmesi yalnızca namaz vakitlerinde', () => {
  const settings = { ...sch.DEFAULT_SETTINGS, prayers: { ...sch.DEFAULT_SETTINGS.prayers, gunes: { on: true, sound: 'sessiz' } } };
  const plan = sch.planNotifications(days('2026-12-01', 1), settings, { nowUtcMs: 0, offsetMin: 180 });
  const gunes = plan.find((n) => n.prayer === 'gunes');
  const aksam = plan.find((n) => n.prayer === 'aksam' && n.kind === 'vakit');
  assert.equal(gunes.category, null);
  assert.equal(aksam.category, 'kildim');
  assert.match(aksam.title, /^Akşam ezanı · \d\d:\d\d$/);
});

test('bildirim planı: Cuma mesajı, kandil, günde en fazla 2 ek', () => {
  // 9 Aralık: ertesi gün Regaip Kandili. 11 Aralık: Cuma.
  const plan = sch.planNotifications(days('2026-12-09', 3), sch.DEFAULT_SETTINGS, { nowUtcMs: 0, offsetMin: 180, limit: 200 });
  const extrasOn = (d) => plan.filter((n) => n.kind === 'ek' && n.date === d);
  assert.ok(extrasOn('2026-12-09').some((n) => n.title === 'Regaip Kandili'));
  assert.ok(extrasOn('2026-12-11').some((n) => n.extra === 'cumaMesaji'));
  for (const d of ['2026-12-09', '2026-12-10', '2026-12-11']) assert.ok(extrasOn(d).length <= 2, d);
  assert.ok(!extrasOn('2026-12-10').some((n) => n.extra === 'cumaMesaji'));
});

test('bildirim planı: vakitten önce hatırlatma', () => {
  const settings = { ...sch.DEFAULT_SETTINGS, remindBeforeMin: 15 };
  const day = days('2026-12-01', 1);
  const plan = sch.planNotifications(day, settings, { nowUtcMs: 0, offsetMin: 180, limit: 200 });
  const before = plan.find((n) => n.kind === 'onceden' && n.prayer === 'ogle');
  const at = plan.find((n) => n.kind === 'vakit' && n.prayer === 'ogle');
  assert.equal(at.atUtcMs - before.atUtcMs, 15 * 60000);
  assert.ok(!plan.some((n) => n.kind === 'onceden' && n.prayer === 'gunes'));
});

test('namaz takibi', () => {
  let s = tr.EMPTY_TRACKING;
  s = tr.trackingReducer(s, { type: 'toggle', date: '2026-12-01', namaz: 'sabah' });
  s = tr.trackingReducer(s, { type: 'toggle', date: '2026-12-01', namaz: 'ogle' });
  assert.equal(tr.prayedCount(s, '2026-12-01'), 2);
  s = tr.trackingReducer(s, { type: 'toggle', date: '2026-12-01', namaz: 'ogle' });
  assert.equal(tr.prayedCount(s, '2026-12-01'), 1);
  s = tr.trackingReducer(s, { type: 'set', date: '2026-12-01', namaz: 'sabah', value: false });
  assert.deepEqual(s.days, {});
  const week = tr.weekSummary(s, '2026-12-07');
  assert.equal(week.length, 7);
  assert.equal(week[0].date, '2026-12-01');
});

test('kaza: tahmin, kıldım, sıfırın altına inmez', () => {
  const est = tr.estimateKaza({ years: 2, months: 0, days: 0, includeVitir: true });
  assert.equal(est.sabah, 730);
  assert.equal(est.vitir, 730);
  const noVitir = tr.estimateKaza({ years: 1, months: 0, days: 0, includeVitir: false, excludedDaysPerMonth: 7 });
  assert.equal(noVitir.ogle, 365 - 84);
  assert.equal(noVitir.vitir, 0);
  let s = tr.trackingReducer(tr.EMPTY_TRACKING, { type: 'kazaAyarla', counts: { sabah: 1 } });
  s = tr.trackingReducer(s, { type: 'kazaKildim', id: 'sabah' });
  s = tr.trackingReducer(s, { type: 'kazaKildim', id: 'sabah' });
  assert.equal(s.kaza.sabah, 0);
  assert.equal(s.kazaDone, 1);
  s = tr.trackingReducer(s, { type: 'kazaDegistir', id: 'ogle', delta: -5 });
  assert.equal(s.kaza.ogle, 0);
});

test('yedek: kaydet ve geri yükle', () => {
  let tracking = tr.trackingReducer(tr.EMPTY_TRACKING, { type: 'set', date: '2026-12-01', namaz: 'aksam', value: true });
  tracking = tr.trackingReducer(tracking, { type: 'kazaAyarla', counts: { yatsi: 40 } });
  const text = bk.createBackup({ tracking, settings: sch.DEFAULT_SETTINGS, themeId: 'lale', unlockedThemes: ['lale'] }, new Date('2026-12-01T10:00:00Z'));
  const back = bk.parseBackup(text);
  assert.ok(back.ok);
  assert.deepEqual(back.data.tracking, tracking);
  assert.equal(back.data.themeId, 'lale');
  assert.equal(bk.backupFileName(new Date('2026-12-01T10:00:00Z')), 'vakit-yedek-2026-12-01.json');
});

test('yedek: bozuk ve yabancı dosyalar reddedilir, kötü kayıtlar ayıklanır', () => {
  assert.deepEqual(bk.parseBackup('{bozuk'), { ok: false, reason: 'okunamadi' });
  assert.deepEqual(bk.parseBackup('{"app":"baska","data":{}}'), { ok: false, reason: 'baska-dosya' });
  assert.deepEqual(bk.parseBackup('{"app":"vakit","format":99,"data":{}}'), { ok: false, reason: 'yeni-surum' });
  const messy = JSON.stringify({
    app: 'vakit', format: 1, exportedAt: 'x',
    data: { tracking: { days: { '2026-12-01': { sabah: true, uydurma: true }, 'tarih-degil': { ogle: true } }, kaza: { sabah: -3, ogle: 12 } }, settings: { remindBeforeMin: 999 } }
  });
  const r = bk.parseBackup(messy);
  assert.ok(r.ok);
  assert.deepEqual(r.data.tracking.days, { '2026-12-01': { sabah: true } });
  assert.equal(r.data.tracking.kaza.sabah, 0);
  assert.equal(r.data.tracking.kaza.ogle, 12);
  assert.equal(r.data.settings.remindBeforeMin, 0);
});

test('tema kilitleri: 3 açık, 7 yolculuk teması', () => {
  const base = { today: '2026-12-01', joinedOn: '2026-12-01', invites: 0, activeDays: 1, treeStage: 'tohum', alreadyUnlocked: [] };
  const byId = (id) => th.THEMES.find((t) => t.id === id);
  assert.equal(th.THEMES.length, 10);
  assert.deepEqual(th.THEMES.filter((t) => th.isUnlocked(t, { ...base, joinedOn: '2027-03-01', today: '2027-03-01' }) && t.unlock.type === 'acik').map((t) => t.id), ['zumrut', 'lacivert', 'bordo']);
  assert.ok(th.isUnlocked(byId('zumrut'), base));
  assert.ok(!th.isUnlocked(byId('zeytin'), base));
  assert.ok(!th.isUnlocked(byId('zeytin'), { ...base, activeDays: 6 }));
  assert.ok(th.isUnlocked(byId('zeytin'), { ...base, activeDays: 7 }));
  assert.ok(!th.isUnlocked(byId('kandil'), base));
  assert.ok(th.isUnlocked(byId('kandil'), { ...base, today: '2026-12-10' }));
  assert.ok(!th.isUnlocked(byId('kandil'), { ...base, today: '2027-01-10', joinedOn: '2027-01-05' }));
  assert.ok(th.isUnlocked(byId('ebru'), base));
  assert.ok(!th.isUnlocked(byId('ebru'), { ...base, joinedOn: '2027-02-09', today: '2027-02-09' }));
  assert.ok(th.isUnlocked(byId('firuze'), { ...base, invites: 3 }));
  assert.ok(th.isUnlocked(byId('seher'), { ...base, activeDays: 30 }));
  assert.ok(!th.isUnlocked(byId('lale'), { ...base, treeStage: th.treeStage(149) }));
  assert.ok(th.isUnlocked(byId('lale'), { ...base, treeStage: th.treeStage(150) }));
  assert.ok(th.isUnlocked(byId('lale'), { ...base, treeStage: 'asirlik' }));
  assert.ok(th.isUnlocked(byId('hurma'), { ...base, today: '2027-02-08' }));
  assert.ok(th.isUnlocked(byId('seher'), { ...base, alreadyUnlocked: ['seher'] }));
  assert.deepEqual(th.newlyUnlocked({ ...base, joinedOn: '2027-03-01', today: '2027-03-01' }).map((t) => t.id), ['hurma']);
});

test('ağaç: 7 aşama ve eşikler', () => {
  assert.equal(tree.TREE_STAGES.length, 7);
  assert.deepEqual(tree.TREE_STAGES.map((s) => s.min), [0, 15, 60, 150, 300, 480, 700]);
  assert.equal(tree.treeStage(0), 'tohum');
  assert.equal(tree.treeStage(14), 'tohum');
  assert.equal(tree.treeStage(15), 'filiz');
  assert.equal(tree.treeStage(299), 'genc');
  assert.equal(tree.treeStage(700), 'asirlik');
  assert.equal(tree.treeStage(5000), 'asirlik');
  const p = tree.treeProgress(100);
  assert.equal(p.stage.id, 'fidan');
  assert.equal(p.next.id, 'genc');
  assert.equal(p.toNext, 50);
  assert.ok(Math.abs(p.ratio - 40 / 90) < 1e-9);
  const top = tree.treeProgress(720);
  assert.equal(top.next, null);
  assert.equal(top.ratio, 1);
  // En hızlı tempo: 22 Ocak'ta başlayan, her gün 15 yaprakla Asırlık ağaca 9 Mart'ta (bayramın 1. günü) ulaşır
  const days = Math.ceil(700 / tree.DAILY_LEAF_MAX);
  assert.equal(time.addDays('2027-01-22', days - 1), '2027-03-09');
});

test('yapraklar: alan başına günde en fazla 5, aynı gün geri alınır, biten gün kalıcı', () => {
  const R = tree.leafReducer;
  let s = R(tree.EMPTY_LEAVES, { type: 'namaz', today: '2027-01-10', count: 2 });
  assert.equal(tree.totalLeaves(s), 2);
  s = R(s, { type: 'kaza', today: '2027-01-10' });
  s = R(s, { type: 'kaza', today: '2027-01-10' });
  s = R(s, { type: 'namaz', today: '2027-01-10', count: 5 });
  assert.equal(tree.dayLeaves(s).namaz, 5); // 5 vakit + 2 kaza, sınır 5
  s = R(s, { type: 'zikir', today: '2027-01-10' });
  s = R(s, { type: 'zikir', today: '2027-01-10' });
  assert.equal(tree.dayLeaves(s).zikir, 5);
  s = R(s, { type: 'okuma', today: '2027-01-10' });
  assert.equal(tree.totalLeaves(s), 15);
  assert.equal(tree.todayLeaves(s, '2027-01-10').total, 15);
  assert.equal(tree.todayLeaves(s, '2027-01-11').total, 0);
  // Aynı gün geri alınan "Kıldım" yaprağı geri alır (kaza ile hâlâ sınırda kalabilir)
  s = R(s, { type: 'namaz', today: '2027-01-10', count: 2 });
  assert.equal(tree.dayLeaves(s).namaz, 4);
  assert.equal(tree.totalLeaves(s), 14);
  // Yeni gün: önceki gün bankaya yazılır, bugün sıfırdan başlar
  s = R(s, { type: 'namaz', today: '2027-01-11', count: 1 });
  assert.equal(s.banked, 14);
  assert.equal(s.day, '2027-01-11');
  assert.equal(tree.totalLeaves(s), 15);
  // Ara verilen günler cezasız: yaprak azalmaz
  s = R(s, { type: 'namaz', today: '2027-01-20', count: 0 });
  assert.equal(tree.totalLeaves(s), 15);
});

test('yapraklar: kayıttan yükleme, eski sürümden taşıma, yedekten geri yükleme', () => {
  const R = tree.leafReducer;
  assert.equal(tree.totalLeaves(R(tree.EMPTY_LEAVES, { type: 'yukle', state: null, legacy: 42 })), 42);
  assert.equal(tree.totalLeaves(R(tree.EMPTY_LEAVES, { type: 'yukle', state: 'bozuk' })), 0);
  const bad = R(tree.EMPTY_LEAVES, { type: 'yukle', state: { version: 1, banked: -5, day: 'dün', namaz: 99, kaza: 'x', okuma: 1, zikir: 0 } });
  assert.deepEqual(bad, { version: 1, banked: 0, day: null, namaz: 5, kaza: 0, okuma: 1, zikir: 0 });
  const g = R(tree.EMPTY_LEAVES, { type: 'geriYukle', leaves: 320, today: '2027-02-01', namazToday: 3 });
  assert.equal(tree.totalLeaves(g), 320);
  assert.equal(tree.treeStage(tree.totalLeaves(g)), 'olgun');
});

test('sahne: gökyüzü vakitle, ağaç mevsimle değişir; kandil ve Ramazan', () => {
  const t = { imsak: 400, gunes: 480, ogle: 760, ikindi: 900, aksam: 1040, yatsi: 1120 };
  assert.equal(sc.skyPhase(t, 100), 'gece');
  assert.equal(sc.skyPhase(t, 400), 'safak');
  assert.equal(sc.skyPhase(t, 480), 'gunduz');
  assert.equal(sc.skyPhase(t, 800), 'gunduz');
  assert.equal(sc.skyPhase(t, 950), 'ikindi');
  assert.equal(sc.skyPhase(t, 1100), 'aksam');
  assert.equal(sc.skyPhase(t, 1120), 'gece');
  assert.equal(sc.season('2027-01-15'), 'kis');
  assert.equal(sc.season('2027-04-01'), 'ilkbahar');
  assert.equal(sc.season('2027-07-01'), 'yaz');
  assert.equal(sc.season('2026-12-01'), 'kis');
  assert.equal(sc.season('2026-10-01'), 'sonbahar');
  // Regaip Kandili 10 Aralık akşamı başlar, 11 Aralık imsakta biter
  assert.ok(!sc.sceneFor('2026-12-10', 900, t).kandil);
  assert.ok(sc.sceneFor('2026-12-10', 1100, t).kandil);
  assert.ok(sc.sceneFor('2026-12-11', 300, t).kandil);
  assert.ok(!sc.sceneFor('2026-12-11', 500, t).kandil);
  assert.ok(sc.sceneFor('2027-02-20', 600, t).ramazan);
  assert.ok(!sc.sceneFor('2027-03-09', 600, t).ramazan);
  assert.ok(sc.sceneFor('2027-03-09', 600, t).bayram);
  assert.deepEqual(['tohum', 'fidan', 'genc', 'asirlik'].map(sc.birdCount), [0, 0, 1, 4]);
});

test('kıble: yön, uzaklık, açı farkı', () => {
  // İstanbul'dan kıble yaklaşık 151–152 derece, Mekke'ye yaklaşık 2.400 km
  const b = qb.qiblaBearing(USKUDAR.lat, USKUDAR.lon);
  assert.ok(b > 150.5 && b < 152.5, String(b));
  assert.equal(qb.directionName(b), 'Güneydoğu');
  const km = qb.distanceToKaabaKm(USKUDAR.lat, USKUDAR.lon);
  assert.ok(km > 2300 && km < 2450, String(km));
  assert.equal(qb.formatKm(2387), '2.390');
  // Van'dan kıble yaklaşık 191 derece (güney), Edirne'den güneydoğuda
  const van = qb.qiblaBearing(38.4891, 43.4089);
  assert.ok(van > 190 && van < 193, String(van));
  assert.equal(qb.directionName(van), 'Güney');
  assert.equal(qb.directionName(qb.qiblaBearing(41.6818, 26.5623)), 'Güneydoğu');
  assert.equal(qb.angleDiff(350, 10), 20);
  assert.equal(qb.angleDiff(10, 350), -20);
  assert.equal(qb.normalizeDeg(-30), 330);
});

test('zikirmatik: tur, günlük toplam, yeni gün', () => {
  let s = zk.emptyZikir('2026-12-01');
  for (let i = 0; i < 32; i++) s = zk.zikirReducer(s, { type: 'tap', date: '2026-12-01' });
  assert.equal(s.count, 32);
  const before = s;
  s = zk.zikirReducer(s, { type: 'tap', date: '2026-12-01' });
  assert.equal(s.count, 0);
  assert.equal(s.tur, 2);
  assert.ok(zk.completedRound(before, s));
  assert.equal(zk.todayTotal(s, '2026-12-01'), 33);
  s = zk.zikirReducer(s, { type: 'pick', idx: 3 });
  assert.equal(zk.ZIKIRS[s.idx].target, 100);
  assert.equal(s.tur, 1);
  // Ertesi gün sayaç sıfırlanır, dünkü toplam kalır
  s = zk.zikirReducer(s, { type: 'tap', date: '2026-12-02' });
  assert.equal(s.count, 1);
  assert.equal(zk.todayTotal(s, '2026-12-02'), 1);
  assert.equal(zk.todayTotal(s, '2026-12-01'), 33);
  // Bozuk kayıt güvenli yüklenir
  const loaded = zk.zikirReducer(zk.emptyZikir('2026-12-02'), { type: 'yukle', state: { idx: 99, count: -4, totals: null }, date: '2026-12-02' });
  assert.equal(loaded.idx, 0);
  assert.equal(loaded.count, 0);
});

test('Ramazan aralığı ve imsakiye', () => {
  const r = cal.ramadanFor('2026-12-01');
  assert.deepEqual([r.start, r.end, r.days, r.hijriYear], ['2027-02-08', '2027-03-08', 29, 1448]);
  assert.ok(cal.isRamadanDay('2027-02-08'));
  assert.ok(cal.isRamadanDay('2027-03-08'));
  assert.ok(!cal.isRamadanDay('2027-03-09'));
  assert.ok(!cal.isRamadanDay('2027-02-07'));
  assert.equal(cal.ramadanFor('2027-03-20'), null);
  const getDay = (d) => calculateDay(d, USKUDAR);
  const im = tk.imsakiye(getDay, '2026-12-01');
  assert.equal(im.rows.length, 29);
  assert.equal(im.rows[0].label, '8 Şub Pzt');
  assert.equal(im.rows.find((x) => x.date === '2027-03-05').holy, 'Kadir');
  assert.match(im.rows[0].iftar, /^1[78]:\d\d$/);
});

test('vakit takvimi: ay, yıl, kandiller, PDF', () => {
  const getDay = (d) => calculateDay(d, USKUDAR);
  const dec = tk.monthRows(getDay, 2026, 12);
  assert.equal(dec.length, 31);
  assert.equal(dec[9].holy, 'Regaip');
  assert.equal(dec[0].weekday, 'Sal');
  assert.equal(tk.monthRows(getDay, 2027, 2).length, 28);
  assert.equal(tk.yearSummary(getDay, 2027).length, 12);
  const html = tk.calendarHtml({ placeName: 'İstanbul <Üsküdar>', months: [{ title: 'Aralık 2026', rows: dec }], sourceNote: 'Hesaplanan vakitler', appName: 'Vakit' });
  assert.ok(html.includes('&lt;Üsküdar&gt;'));
  // Aralık'ta yalnızca Regaip (Üç aylar başlangıcıyla aynı gün, tek satır)
  assert.equal((html.match(/<tr class="h">/g) || []).length, 1);
});

test('bildirim planı: Ramazan sahur ve iftar', () => {
  const plan = sch.planNotifications(days('2027-02-07', 3), sch.DEFAULT_SETTINGS, { nowUtcMs: 0, offsetMin: 180, limit: 200 });
  const sahur = plan.filter((n) => n.kind === 'ramazan');
  assert.deepEqual(sahur.map((n) => n.date), ['2027-02-08', '2027-02-09']);
  const imsak = plan.find((n) => n.date === '2027-02-08' && n.prayer === 'imsak');
  assert.equal(imsak.atUtcMs - sahur[0].atUtcMs, 45 * 60000);
  const iftar = plan.find((n) => n.date === '2027-02-08' && n.prayer === 'aksam');
  assert.match(iftar.title, /^İftar vakti · /);
  const normal = plan.find((n) => n.date === '2027-02-07' && n.prayer === 'aksam');
  assert.match(normal.title, /^Akşam ezanı/);
  // Akşam bildirimi kapalı olsa da iftar gelir; iftar kapalıysa gelmez
  const off = { ...sch.DEFAULT_SETTINGS, prayers: { ...sch.DEFAULT_SETTINGS.prayers, aksam: { on: false, sound: 'ezan' } } };
  const p2 = sch.planNotifications(days('2027-02-07', 2), off, { nowUtcMs: 0, offsetMin: 180, limit: 200 });
  assert.ok(!p2.some((n) => n.date === '2027-02-07' && n.prayer === 'aksam'));
  assert.ok(p2.some((n) => n.date === '2027-02-08' && n.prayer === 'aksam'));
  const noIftar = { ...off, ramazan: { sahur: { on: false, beforeMin: 45 }, iftar: { on: false } } };
  const p3 = sch.planNotifications(days('2027-02-08', 1), noIftar, { nowUtcMs: 0, offsetMin: 180, limit: 200 });
  assert.ok(!p3.some((n) => n.prayer === 'aksam' || n.kind === 'ramazan'));
  // Eski yedeklerde Ramazan ayarı yoksa varsayılan kullanılır
  const r = bk.parseBackup(JSON.stringify({ app: 'vakit', format: 1, data: { settings: { remindBeforeMin: 10 } } }));
  assert.equal(r.data.settings.ramazan.sahur.beforeMin, 45);
});
