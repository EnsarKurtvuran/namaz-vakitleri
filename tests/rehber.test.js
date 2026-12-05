// İbadet rehberi (abdest, gusül, teyemmüm, namaz) ve Elif Be: içerik bütünlüğü
const test = require('node:test');
const assert = require('node:assert/strict');
const il = require('../build/data/ilmihal');
const eb = require('../build/data/elifba');
const du = require('../build/data/dualar');

const ARAPCA = /^[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿\s]+$/;
const bolum = (id, baslik) => il.rehberKonusu(id).bolumler.find((b) => b.baslik.startsWith(baslik));

test('rehber: beş konu, farz sayıları Hanefî ilmihale göre', () => {
  assert.deepEqual(il.REHBER.map((k) => k.id), ['abdest', 'gusul', 'teyemmum', 'namaz', 'tovbe']);
  assert.equal(bolum('tovbe', 'Tövbenin şartları').maddeler.length, 3);
  assert.equal(bolum('abdest', 'Abdestin farzları').maddeler.length, 4);
  assert.equal(bolum('gusul', 'Guslün farzları').maddeler.length, 3);
  assert.equal(bolum('teyemmum', 'Teyemmümün farzları').maddeler.length, 2);
  assert.equal(bolum('namaz', 'Namazın farzları').maddeler.length, 12);
  assert.equal(bolum('namaz', 'Vakitler').maddeler.length, 6);
  // her konunun kaynağı var, henüz hoca kontrolünden geçmedi
  for (const k of il.REHBER) {
    assert.ok(k.kaynak.includes('Diyanet'));
    assert.equal(k.kontrol, false);
  }
});

test('rehber: bağlanan dualar Dualar bölümünde var; Arapça ifadeler yalnızca Arap harfi', () => {
  for (const k of il.REHBER) {
    for (const b of k.bolumler) {
      for (const a of b.adimlar ?? []) {
        for (const d of a.dualar ?? []) assert.ok(du.duaBul(d), `${k.id}: ${d} duası yok`);
        if (a.ifade) {
          assert.match(a.ifade.arapca, ARAPCA, `${k.id} / ${a.baslik}`);
          assert.ok(a.ifade.okunus.length > 3);
        }
      }
    }
  }
});

test('Elif Be: 29 harf, ayrık ve kalın harfler doğru', () => {
  assert.equal(eb.HARFLER.length, 29);
  assert.equal(new Set(eb.HARFLER.map((h) => h.id)).size, 29);
  assert.deepEqual(eb.HARFLER.filter((h) => h.ayrik).map((h) => h.ad), ['Elif', 'Dal', 'Zel', 'Ra', 'Ze', 'Vav', 'Lamelif']);
  assert.deepEqual(eb.HARFLER.filter((h) => h.kalin).map((h) => h.ad), ['Hı', 'Sad', 'Dad', 'Tı', 'Zı', 'Ğayn', 'Kaf']);
  for (const h of eb.HARFLER) {
    assert.match(h.harf, ARAPCA);
    assert.equal([...h.harf].length, h.id === 'lamelif' ? 2 : 1, h.ad);
  }
  assert.equal(eb.HARFLER[0].harf, 'ا');
  assert.equal(eb.HARFLER[28].harf, 'ي');
});

test('Elif Be: başta, ortada, sonda yazılış', () => {
  const be = eb.harfBicimleri(eb.HARFLER.find((h) => h.id === 'be'));
  assert.deepEqual(be, { yalniz: 'ب', basta: 'بـ', ortada: 'ـبـ', sonda: 'ـب' });
  const dal = eb.harfBicimleri(eb.HARFLER.find((h) => h.id === 'dal'));
  assert.deepEqual(dal, { yalniz: 'د', basta: 'د', ortada: 'ـد', sonda: 'ـد' });
});

test('Elif Be: her dersin örnekleri o dersin işaretini taşır', () => {
  const isaret = { ustun: 'َ', esre: 'ِ', otre: 'ُ', cezm: 'ْ', sedde: 'ّ' };
  for (const d of eb.DERSLER) {
    assert.ok(d.ornekler.length >= 4, d.id);
    for (const o of d.ornekler) {
      assert.match(o.arapca, ARAPCA, `${d.id}: ${o.okunus}`);
      if (isaret[d.id]) assert.ok(o.arapca.includes(isaret[d.id]), `${d.id}: ${o.okunus}`);
      if (d.id === 'tenvin') assert.ok(/[ً-ٍ]/.test(o.arapca), o.okunus);
    }
  }
  for (const a of eb.ALISTIRMALAR) for (const o of a.ornekler) assert.match(o.arapca, ARAPCA, o.okunus);
});

test('rehber çizimleri: her adımın çizimi tanınan bir çizim', () => {
  const DURUS = ['tekbir', 'kiyam', 'ruku', 'kavme', 'secde', 'celse', 'kade', 'selam'];
  const BOLGE = ['eller', 'agiz', 'burun', 'yuz', 'kollar', 'bas', 'kulak', 'ayak', 'beden', 'omuzlar'];
  let sayi = 0;
  for (const k of il.REHBER)
    for (const b of k.bolumler)
      for (const a of b.adimlar ?? []) {
        if (!a.cizim) continue;
        sayi++;
        const [tur, ad] = a.cizim.split(':');
        if (a.cizim === 'darp') continue;
        if (tur === 'durus') assert.ok(DURUS.includes(ad), a.cizim);
        else assert.ok((tur === 'yika' || tur === 'mesh') && BOLGE.includes(ad), a.cizim);
      }
  assert.equal(sayi, 27);
  // namazın bütün adımları çizimli
  assert.ok(bolum('namaz', 'İki rekâtlı').adimlar.every((a) => a.cizim && a.cizim.startsWith('durus:')));
});

test('sünnetler: benzersiz, kaynaklı; dua bağlantıları var', () => {
  const sn = require('../build/data/sunnetler');
  assert.ok(sn.SUNNETLER.length >= 25);
  assert.equal(new Set(sn.SUNNETLER.map((s) => s.id)).size, sn.SUNNETLER.length);
  for (const s of sn.SUNNETLER) {
    assert.ok(s.kaynak.length > 3 && s.hadis.length > 10 && s.aciklama.length > 10, s.id);
    if (s.dua) assert.ok(du.duaBul(s.dua), `${s.id}: ${s.dua}`);
  }
  assert.equal(sn.gununSunneti(0).id, sn.SUNNETLER[0].id);
  assert.equal(sn.gununSunneti(sn.SUNNETLER.length + 2).id, sn.SUNNETLER[2].id);
});

test('okuma listesi: her dua ve sure bir kez, konu konu', () => {
  const g = du.okumaGruplari([du.duaBul('sabah')]);
  assert.equal(g[0].id, 'hergun');
  assert.deepEqual(g[0].dualar.map((d) => d.id), ['sabah']);
  const geri = g.slice(1).flatMap((x) => x.dualar.map((d) => d.id));
  assert.equal(geri.length, du.DUALAR.length);
  assert.equal(new Set(geri).size, du.DUALAR.length);
  assert.equal(g[1].id, 'namaz');
  assert.equal(g[1].dualar[0].id, du.NAMAZ_SIRASI[0]);
});
