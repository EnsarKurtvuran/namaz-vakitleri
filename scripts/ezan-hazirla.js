#!/usr/bin/env node
/**
 * Ezan kaydından uygulamanın iki ses dosyasını üretir (ffmpeg gerekir):
 *
 *   node scripts/ezan-hazirla.js <kayıt dosyası> [--bas 0] [--son 0]
 *
 *   assets/sounds/ezan_tam.mp3   Android: tam ezan, tek kanal, 96 kbps, ses seviyesi dengelenmiş
 *   assets/sounds/ezan_kisa.wav  iPhone: ilk 29 saniye, sonu yumuşakça kısılır (iPhone 30 sn'den
 *                                uzun bildirim sesi çalmaz)
 *
 * --bas / --son: kaydın başından ya da sonundan kesilecek saniye (sessizlik, konuşma vb.).
 * Dosyalar uygulamanın içine gömülür; ezan internetsiz çalar. Kaydın kullanım izni alınmış olmalı.
 */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const giris = args.find((a) => !a.startsWith('--'));
const sayi = (ad) => {
  const i = args.indexOf(ad);
  return i >= 0 ? Math.max(0, Number(args[i + 1]) || 0) : 0;
};
if (!giris || !fs.existsSync(giris)) {
  console.error('Kullanım: node scripts/ezan-hazirla.js <ezan kaydı (mp3, wav, m4a…)> [--bas sn] [--son sn]');
  process.exit(1);
}

const sure = (dosya) =>
  Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', dosya]).toString().trim());

const klasor = path.join(__dirname, '..', 'assets', 'sounds');
const tam = path.join(klasor, 'ezan_tam.mp3');
const kisa = path.join(klasor, 'ezan_kisa.wav');

const toplam = sure(giris);
const bas = sayi('--bas');
const uzunluk = Math.max(1, toplam - bas - sayi('--son'));
if (uzunluk > 360) console.warn(`Uyarı: kayıt ${Math.round(uzunluk)} sn. Ezan genelde 2–5 dakikadır; fazlası kesilmeli mi?`);

const ortak = ['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(bas), '-t', String(uzunluk), '-i', giris, '-ac', '1'];
// Tam ezan: ses seviyesi dengelenir, başı ve sonu çok kısa yumuşatılır
execFileSync('ffmpeg', [...ortak, '-ar', '44100', '-af', `loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=in:d=0.2,afade=t=out:st=${Math.max(0, uzunluk - 0.6)}:d=0.6`, '-b:a', '96k', tam]);
// iPhone: ilk 29 sn, son 3 sn kısılarak biter
const kisaSure = Math.min(29, uzunluk);
execFileSync('ffmpeg', [...ortak.slice(0, 6), '-t', String(kisaSure), '-i', giris, '-ac', '1', '-ar', '22050', '-af', `loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=out:st=${Math.max(0, kisaSure - 3)}:d=3`, '-c:a', 'pcm_s16le', kisa]);

const kb = (f) => Math.round(fs.statSync(f).size / 1024);
console.log(`ezan_tam.mp3: ${Math.round(sure(tam))} sn, ${kb(tam)} KB`);
console.log(`ezan_kisa.wav: ${Math.round(sure(kisa))} sn, ${kb(kisa)} KB`);
if (sure(kisa) >= 30) {
  console.error('Hata: iPhone sesi 30 saniyeden uzun çıktı.');
  process.exit(1);
}
