/**
 * Vakit sunucusu (Vercel fonksiyonu)
 *
 * GET /api/vakitler?ilce=<Diyanet ilçe no>&yil=2027
 *
 * Neden var: Diyanet'in vakit servisi (awqatsalah.diyanet.gov.tr) kullanıcı
 * başına çok az istek kabul ediyor ve şifre gerektiriyor. Telefonlar Diyanet'e
 * doğrudan bağlanırsa sınır hemen dolar ve şifre uygulamanın içinde açığa çıkar.
 * Bu fonksiyon bir ilçenin bir yıllık vakitlerini Diyanet'ten BİR KEZ alır,
 * kalıcı depoya yazar ve sonraki herkese oradan verir.
 *
 * Kurulum (ağ erişimi açılınca):
 *   - Vercel projesi, Blob deposu
 *   - Ortam değişkenleri: DIYANET_KULLANICI, DIYANET_SIFRE, BLOB_READ_WRITE_TOKEN
 *
 * ÖNEMLİ: Diyanet servisinin tam yol adları ve alan adları, kayıt olunca
 * verilen belgelerden doğrulanmalı. Aşağıdaki DIYANET_YOLLARI ve normalize()
 * o belgelere göre güncellenecek.
 */
import { head, put } from '@vercel/blob';

const DIYANET = 'https://awqatsalah.diyanet.gov.tr';

const DIYANET_YOLLARI = {
  giris: '/Auth/Login', // DOĞRULANACAK
  yillik: (ilce: number) => `/api/PrayerTime/Yearly/${ilce}` // DOĞRULANACAK
};

type Vakitler = { imsak: number; gunes: number; ogle: number; ikindi: number; aksam: number; yatsi: number };

const dk = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Diyanet cevabındaki bir günü bizim biçimimize çevirir. Alan adları DOĞRULANACAK. */
function normalize(gun: Record<string, string>): { date: string; times: Vakitler } | null {
  const tarih = gun.gregorianDateShortIso ?? gun.gregorianDateShort; // "15.11.2026" ya da ISO
  if (!tarih) return null;
  const iso = tarih.includes('.') ? tarih.split('.').reverse().join('-') : tarih.slice(0, 10);
  try {
    return {
      date: iso,
      times: {
        imsak: dk(gun.fajr),
        gunes: dk(gun.sunrise),
        ogle: dk(gun.dhuhr),
        ikindi: dk(gun.asr),
        aksam: dk(gun.maghrib),
        yatsi: dk(gun.isha)
      }
    };
  } catch {
    return null;
  }
}

async function diyanetToken(): Promise<string> {
  const res = await fetch(DIYANET + DIYANET_YOLLARI.giris, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: process.env.DIYANET_KULLANICI, password: process.env.DIYANET_SIFRE })
  });
  if (!res.ok) throw new Error('Diyanet girişi başarısız: ' + res.status);
  const body = (await res.json()) as { data?: { accessToken?: string } };
  const token = body.data?.accessToken;
  if (!token) throw new Error('Diyanet jetonu yok');
  return token;
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const ilce = Number(url.searchParams.get('ilce'));
  const yil = Number(url.searchParams.get('yil'));
  if (!Number.isInteger(ilce) || ilce <= 0 || !Number.isInteger(yil) || yil < 2026 || yil > 2100) {
    return Response.json({ hata: 'ilce ve yil gerekli' }, { status: 400 });
  }
  const anahtar = `vakitler/${ilce}/${yil}.json`;
  const onbellek = { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' };

  // 1) Daha önce alındıysa depodan ver
  try {
    const kayit = await head(anahtar);
    const icerik = await fetch(kayit.url);
    if (icerik.ok) return new Response(await icerik.text(), { headers: { 'Content-Type': 'application/json', ...onbellek } });
  } catch {
    // depoda yok, Diyanet'ten alınacak
  }

  // 2) Diyanet'ten bir kez al
  const token = await diyanetToken();
  const res = await fetch(DIYANET + DIYANET_YOLLARI.yillik(ilce), { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) return Response.json({ hata: 'Diyanet cevap vermedi', kod: res.status }, { status: 502 });
  const body = (await res.json()) as { data?: Record<string, string>[] };
  const days = (body.data ?? [])
    .map(normalize)
    .filter((d): d is { date: string; times: Vakitler } => !!d && d.date.startsWith(String(yil)));
  if (days.length < 300) return Response.json({ hata: 'Eksik veri', gun: days.length }, { status: 502 });

  const json = JSON.stringify({ ilce, yil, kaynak: 'Diyanet İşleri Başkanlığı', days });
  await put(anahtar, json, { access: 'public', contentType: 'application/json', addRandomSuffix: false });
  return new Response(json, { headers: { 'Content-Type': 'application/json', ...onbellek } });
}
