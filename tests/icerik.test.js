// Kur'an, dualar, günlük içerik, hatim ve Ağacım kuralları
const test = require('node:test');
const assert = require('node:assert/strict');
const kr = require('../build/core/kuran');
const meta = require('../build/data/kuran/meta');
const du = require('../build/data/dualar');
const ic = require('../build/data/icerik');
const ht = require('../build/core/hatim');
const ag = require('../build/core/agac');
const metin = require('../src/data/kuran/metin.json');

test("Kur'an: metin ve bilgiler tutarlı", () => {
  assert.equal(metin.length, 114);
  assert.equal(metin.reduce((t, s) => t + s.length, 0), 6236);
  for (const s of meta.SURELER) assert.equal(metin[s.n - 1].length, s.ayet, s.ad);
  assert.equal(meta.CUZ_BASLARI.length, 30);
  assert.equal(meta.SAYFA_BASLARI.length, 604);
  assert.ok(metin.every((s) => s.every((a) => typeof a === 'string' && a.length > 0)));
});

test("Kur'an: ayet, cüz, sayfa dönüşümleri", () => {
  assert.deepEqual(kr.ayetYeri(0), { g: 0, sure: 1, ayet: 1 });
  assert.deepEqual(kr.ayetYeri(6235), { g: 6235, sure: 114, ayet: 6 });
  const ak = kr.genelSira(2, 255);
  assert.deepEqual(kr.ayetYeri(ak), { g: ak, sure: 2, ayet: 255 });
  assert.equal(kr.genelSira(1, 8), null);
  assert.equal(kr.cuzNo(kr.genelSira(2, 141)), 1);
  assert.equal(kr.cuzNo(kr.genelSira(2, 142)), 2);
  assert.equal(kr.cuzNo(kr.genelSira(78, 1)), 30);
  assert.equal(kr.sayfaNo(0), 1);
  assert.equal(kr.sayfaNo(6235), 604);
  assert.equal(kr.sayfaNo(kr.genelSira(36, 1)), 440);
  assert.deepEqual(kr.sureAraligi(2), { bas: 7, son: 292 });
  assert.equal(kr.cuzAraligi(30).son, 6235);
  assert.deepEqual(kr.cuzSayfalari(1), { ilk: 1, son: 21 });
  assert.deepEqual(kr.cuzSayfalari(2), { ilk: 22, son: 41 });
  assert.equal(kr.ayetAdi(ak), 'Bakara 255');
  assert.equal(kr.arapRakam(255), '٢٥٥');
});

test("Kur'an: arama", () => {
  assert.equal(kr.ara('bakara')[0].sure.n, 2);
  assert.equal(kr.ara('ÂL-İ İMRAN')[0].sure.n, 3);
  assert.equal(kr.ara('ihlas')[0].sure.n, 112);
  assert.equal(kr.ara('112')[0].sure.n, 112);
  assert.deepEqual(kr.ara('2:255'), [{ tur: 'ayet', g: kr.genelSira(2, 255) }]);
  assert.deepEqual(kr.ara('yasin 12'), [{ tur: 'ayet', g: kr.genelSira(36, 12) }]);
  assert.deepEqual(kr.ara('2:999'), []);
  const ar = kr.ara('الصمد', metin);
  assert.ok(ar.some((x) => x.g === kr.genelSira(112, 2)));
});

test('dualar: veriler eksiksiz, ayet parçaları doğru', () => {
  const ids = du.DUALAR.map((d) => d.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of [...du.NAMAZ_SIRASI, ...du.VARSAYILAN_LISTE]) assert.ok(du.duaBul(id), id);
  for (const d of du.DUALAR) {
    if (d.kuranSure) continue;
    assert.ok(d.satirlar.length > 0, d.id);
    for (const s of d.satirlar) {
      const ar = du.satirArapca(s, metin);
      assert.ok(ar.length > 0 && s.ok.length > 0 && s.tr.length > 0, d.id);
    }
  }
  const rabbena = du.satirArapca(du.duaBul('rabbena-atina').satirlar[0], metin);
  assert.ok(rabbena.startsWith('رَبَّنَآ') || rabbena.normalize('NFC').startsWith('رَبَّنَآ'.normalize('NFC')), rabbena);
  assert.ok(du.satirArapca(du.duaBul('yolculuk').satirlar[0], metin).startsWith('سُبْحَـٰنَ'));
  // Surelerin Arapçası birebir Kur'an metninden
  assert.equal(du.satirArapca(du.duaBul('ihlas').satirlar[1], metin), metin[111][1]);
});

test('günün içerikleri: ayet parçaları ve sıra', () => {
  for (const a of ic.AYETLER) {
    const y = kr.ayetYeri(a.g);
    const w = metin[y.sure - 1][y.ayet - 1].split(' ').slice(a.kirp ? a.kirp.bas : 0, a.kirp ? a.kirp.son : undefined);
    assert.ok(w.length > 0, a.tr);
    assert.ok(!/^[ۖ-ۜ۞]$/.test(w[0]) && !/^[ۖ-ۜ]$/.test(w[w.length - 1]), 'durak işaretiyle başlamamalı/bitmemeli: ' + a.tr);
  }
  assert.equal(ic.gununOgesi(ic.HADISLER, '2026-12-01'), ic.gununOgesi(ic.HADISLER, '2026-12-01'));
  assert.notEqual(ic.gununOgesi(ic.HADISLER, '2026-12-01'), ic.gununOgesi(ic.HADISLER, '2026-12-02'));
});

test('hatim: cüz alma, okuma, bırakma ve yetki', () => {
  let h = ht.yeniHatim({ id: 'x', ad: '  Ramazan   hatmi ', olusturan: 'Ayşe', uye: 'A', hedef: '2027-03-05', hedefAdi: 'Kadir Gecesi', bugun: '2026-12-01', uzak: false });
  assert.equal(h.ad, 'Ramazan hatmi');
  assert.equal(ht.ozet(h).bos, 30);
  let r = ht.cuzAl(h, 11, 'Ayşe', 'A');
  assert.ok(r.ok); h = r.hatim;
  assert.deepEqual(ht.cuzAl(h, 11, 'Zeynep', 'Z'), { ok: false, hata: 'cuz-dolu' });
  assert.deepEqual(ht.cuzAl(h, 31, 'Zeynep', 'Z'), { ok: false, hata: 'cuz-yok' });
  assert.deepEqual(ht.cuzAl(h, 12, '   ', 'Z'), { ok: false, hata: 'ad-yok' });
  h = ht.cuzAl(h, 12, 'Zeynep Kaya', 'Z').hatim;
  // Başkası Zeynep'in cüzünü okundu yapamaz, başlatan yapabilir
  assert.deepEqual(ht.cuzOkundu(h, 12, 'M'), { ok: false, hata: 'yetki-yok' });
  assert.ok(ht.cuzOkundu(h, 12, 'A').ok);
  h = ht.cuzOkundu(h, 11, 'A').hatim;
  // Başlatan, telefonu olmayan biri adına cüz verebilir (üye yok)
  h = ht.cuzAl(h, 13, 'Babaannem', undefined).hatim;
  assert.deepEqual(ht.cuzBirak(h, 13, 'Z'), { ok: false, hata: 'yetki-yok' });
  const o = ht.ozet(h);
  assert.deepEqual([o.okundu, o.okunuyor, o.bos, o.kisiler], [1, 2, 27, 3]);
  assert.deepEqual(ht.benimCuzlerim(h, 'Z'), [12]);
  assert.equal(ht.bosCuzler(h).length, 27);
  h = ht.cuzBirak(h, 11, 'A').hatim;
  assert.equal(h.cuzler[10].durum, 'okunuyor');
  assert.equal(ht.basHarfler('ayşe yılmaz'), 'AY');
  assert.equal(ht.basHarfler('İsmail'), 'İS');
  assert.equal(ht.bitisGunu(2), 10);
  assert.deepEqual(ht.digerKatilimcilar(h, 'A').length, 2);
  const liste = ht.listeMetni(h);
  assert.ok(liste.includes('12. cüz · Zeynep Kaya'));
  assert.ok(liste.includes('Hedef: Kadir Gecesi'));
  assert.ok(ht.davetMetni(h, 'https://ornek/h/x').includes('https://ornek/h/x'));
});

test('Ağacım: görevler, yapraklar, kuşlar, mevsim', () => {
  const g = ag.bugununGorevleri('2026-12-01');
  assert.equal(g.length, 3);
  assert.equal(new Set(g.map((x) => x.id)).size, 3);
  let k = ag.BOS_AGAC;
  k = ag.gorevDegistir(k, '2026-12-01', g[0].id, true);
  k = ag.gorevDegistir(k, '2026-12-01', g[0].id, true);
  assert.equal(ag.yapraklar(k), 5);
  const baska = ['zikir33', 'sabahDuasi', 'sozGonder', 'kuranSayfa', 'ayetelkursi', 'namazIsaret', 'aksamDuasi', 'hatimOku'].find((id) => !g.some((x) => x.id === id));
  assert.equal(ag.gorevDegistir(k, '2026-12-01', baska, true), k);
  k = ag.gorevDegistir(k, '2026-12-01', g[0].id, false);
  assert.equal(ag.yapraklar(k), 0);
  // 5 farklı gün (art arda olmak zorunda değil) → kumru gelir
  for (const d of ['2026-12-01', '2026-12-03', '2026-12-07', '2026-12-20', '2027-01-02']) k = ag.gorevDegistir(k, d, ag.bugununGorevleri(d)[0].id, true);
  const ku = ag.kuslar(k);
  assert.deepEqual(ku.map((x) => x.geldi), [true, true, false, false]);
  assert.deepEqual(ag.ilerleme(123), { asama: 'genc', sira: 2, yuzde: 57, kalan: 47, sonraki: 'Ulu ağaca' });
  assert.equal(ag.ilerleme(30).yuzde, 50);
  assert.equal(ag.mevsim('2026-12-01'), 'kis');
  assert.ok(ag.kandilGecesi('2026-12-10'));
  assert.ok(!ag.kandilGecesi('2026-12-11'));
  assert.deepEqual(ag.agacDuzelt({ gunler: { '2026-12-01': ['zikir33', 'yok'], bozuk: ['x'] } }).gunler, { '2026-12-01': ['zikir33'] });
});

test('sunucudaki hatim kuralları uygulamadakiyle aynı', () => {
  const fs = require('fs');
  const path = require('path');
  const { beklenen } = require('../scripts/sunucu-esitle.js');
  const sunucu = fs.readFileSync(path.join(__dirname, '../server/lib/hatim.ts'), 'utf8');
  assert.equal(sunucu, beklenen, 'server/lib/hatim.ts eski: npm run sunucu:esitle');
});
