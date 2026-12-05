/**
 * Namaz vakitleri servisi: Diyanet vakitlerini ücretsiz açık servislerden indirir, telefona
 * yazar (AsyncStorage) ve ezan bildirimlerini kurar.
 *
 * Bir ilçenin vakitleri şu sırayla aranır:
 *   1. bizim sunucumuz (app.json → extra.vakitSunucu doluysa; bir yıllık)
 *   2. ezanvakti.imsakiyem.com (60 gün)
 *   3. namazvakti.mtopal.dev (bugünden yıl sonuna kadar)
 *   4. Aladhan: Diyanet yöntemiyle hesap (ilçe numarası yoksa ya da üçü de çalışmazsa; aylık)
 *   5. internet hiç yoksa telefonun kendi hesabı (prayerData.getDay)
 * Telefonda 31 günlük Diyanet vakti varsa hiçbir servise gidilmez; azalınca yeniden iner
 * (yaklaşık ayda bir). İnternet yokken her şey telefondaki kayıttan okunur.
 *
 * İl ve ilçe listeleri de aynı servislerden gelir ve 30 gün telefonda saklanır.
 */
import { NotificationSettings } from '../core/scheduler';
import { addDays, DateKey, toLocal } from '../core/time';
import {
  ilBul,
  ilceBul,
  ilceListesiAdresi,
  ilListesiAdresi,
  KonumOgesi,
  konumListesiniCoz,
  VAKIT_SERVISLERI,
  vakitAdresi,
  VakitServisi,
  vakitleriCoz
} from '../core/vakitServisleri';
import { DayTimes } from '../core/prayer';
import {
  aladhanAyiIndir,
  aladhanAyiVar,
  API_BASE,
  diyanetGunuVar,
  diyanetKapsami,
  fetchYear,
  Place,
  storeDiyanetYear,
  warmUp,
  zamanAsimiylaGetir
} from './prayerData';
import { KEYS, loadJson, saveJson } from './storage';
import { bildirimleriKur } from './vakitPlani';

export type { KonumOgesi, VakitServisi } from '../core/vakitServisleri';

/** Telefonda en az bu kadar günlük Diyanet vakti olmalı (Android'de 30 günlük bildirim kurulur). */
export const GEREKEN_GUN = 31;
/** Bir indirmede istenen gün sayısı */
export const INDIRILEN_GUN = 60;

async function jsonGetir(url: string): Promise<unknown | null> {
  try {
    const res = await zamanAsimiylaGetir(url, 15000);
    if (!res.ok) return null; // 429: istek sınırı doldu, sıradaki servise geçilir
    return await res.json();
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Vakitler

export interface IndirilenVakitler {
  servis: VakitServisi;
  gunler: DayTimes[];
}

/**
 * Bir ilçenin vakitlerini açık servislerden indirir (önce imsakiyem, olmazsa mtopal).
 * Telefona yazmaz; bunu vakitleriHazirla yapar. Hiçbiri çalışmazsa null.
 */
export async function ilceVakitleriniIndir(diyanetId: number, bugun: DateKey, gun = INDIRILEN_GUN): Promise<IndirilenVakitler | null> {
  const son = addDays(bugun, gun - 1);
  for (const servis of VAKIT_SERVISLERI) {
    const json = await jsonGetir(vakitAdresi(servis, diyanetId, bugun, son));
    if (json == null) continue;
    const gunler = vakitleriCoz(servis, json, diyanetId).filter((g) => g.date >= bugun && g.date <= son);
    // Bugünü içermeyen ya da boş cevap işe yaramaz; sıradaki servise geçilir.
    if (gunler.length > 0 && gunler[0].date === bugun) return { servis, gunler };
  }
  return null;
}

/** Bir ayın bugünden sonraki bütün günleri için Diyanet vakti var mı? */
function ayDiyanetleDolu(diyanetId: number, ay: string, bugun: DateKey): boolean {
  const [y, m] = ay.split('-').map(Number);
  const gunSayisi = new Date(Date.UTC(y, m, 0)).getUTCDate();
  for (let d = 1; d <= gunSayisi; d++) {
    const tarih = `${ay}-${String(d).padStart(2, '0')}`;
    if (tarih >= bugun && !diyanetGunuVar(diyanetId, tarih)) return false;
  }
  return true;
}

/**
 * Vakitleri hazırlar: uygulama açılınca, yer değişince, gün dönünce ve arka planda günde bir çağrılır.
 * Yeni veri indiyse true döner (ekranlar ve bildirim planı yenilenir).
 */
export async function vakitleriHazirla(place: Place, bugun: DateKey): Promise<boolean> {
  await warmUp();
  let yeni = false;
  const id = place.diyanetId;

  // 1–3. Diyanet vakitleri (ilçe numarası biliniyorsa)
  if (id != null && diyanetKapsami(id, bugun, GEREKEN_GUN) < GEREKEN_GUN) {
    let oldu = false;
    if (API_BASE) {
      const yil = Number(bugun.slice(0, 4));
      oldu = await fetchYear(place, yil);
      if (oldu && addDays(bugun, GEREKEN_GUN).slice(0, 4) !== bugun.slice(0, 4)) await fetchYear(place, yil + 1);
      oldu = oldu && diyanetKapsami(id, bugun, GEREKEN_GUN) >= GEREKEN_GUN;
    }
    if (!oldu) {
      const inen = await ilceVakitleriniIndir(id, bugun);
      if (inen) {
        await storeDiyanetYear(id, inen.gunler, bugun);
        oldu = true;
      }
    }
    yeni = oldu;
  }

  // 4. Diyanet vaktiyle dolmayan aylar için Aladhan (bu ay ve gelecek ay)
  const [y, m] = bugun.split('-').map(Number);
  const aylar: [number, number][] = [
    [y, m],
    m === 12 ? [y + 1, 1] : [y, m + 1]
  ];
  for (const [yy, mm] of aylar) {
    const ay = `${yy}-${String(mm).padStart(2, '0')}`;
    if (id != null && ayDiyanetleDolu(id, ay, bugun)) continue;
    if (aladhanAyiVar(place, ay)) continue;
    if (await aladhanAyiIndir(place, yy, mm)) yeni = true;
  }
  return yeni;
}

/**
 * Vakitleri hazırlar ve ezan bildirimlerini (5 vakit ve güneş, kullanıcının açtıkları) telefona kurar.
 * Bildirim izni yoksa yalnızca vakitler iner. Arka plandaki günlük yenileme bunu çağırır.
 */
export async function vakitleriGuncelle(place: Place, settings: NotificationSettings, bugun?: DateKey): Promise<{ yeni: boolean; bildirim: number }> {
  const gun = bugun ?? toLocal(Date.now(), place.coords.offsetMin).date;
  const yeni = await vakitleriHazirla(place, gun);
  const bildirim = await bildirimleriKur(place, settings);
  return { yeni, bildirim };
}

// ---------------------------------------------------------------------------
// İl ve ilçe listeleri

interface Liste {
  liste: KonumOgesi[];
  indi: number;
}
interface KonumOnbellegi {
  iller?: Liste;
  ilceler: Record<string, Liste>;
}

const LISTE_OMRU = 30 * 24 * 60 * 60 * 1000;
let konumlar: KonumOnbellegi | null = null;

async function konumOnbellegi(): Promise<KonumOnbellegi> {
  if (!konumlar) konumlar = await loadJson<KonumOnbellegi>(KEYS.konumListeleri, { ilceler: {} });
  if (!konumlar.ilceler) konumlar.ilceler = {};
  return konumlar;
}

async function listeIndir(tur: 'il' | 'ilce', ilNo?: number): Promise<KonumOgesi[] | null> {
  for (const servis of VAKIT_SERVISLERI) {
    const json = await jsonGetir(tur === 'il' ? ilListesiAdresi(servis) : ilceListesiAdresi(servis, ilNo!));
    if (json == null) continue;
    const liste = konumListesiniCoz(servis, tur, json);
    if (liste.length > 0) return liste;
  }
  return null;
}

/** Türkiye'nin 81 ili (Diyanet numaralarıyla). İnternet yoksa telefondaki eski liste; o da yoksa null. */
export async function illeriGetir(): Promise<KonumOgesi[] | null> {
  const c = await konumOnbellegi();
  if (c.iller && Date.now() - c.iller.indi < LISTE_OMRU) return c.iller.liste;
  const liste = await listeIndir('il');
  if (!liste) return c.iller?.liste ?? null;
  c.iller = { liste, indi: Date.now() };
  await saveJson(KEYS.konumListeleri, c);
  return liste;
}

/** Bir ilin ilçeleri (Diyanet numaralarıyla). İnternet yoksa telefondaki eski liste; o da yoksa null. */
export async function ilceleriGetir(ilNo: number): Promise<KonumOgesi[] | null> {
  const c = await konumOnbellegi();
  const eski = c.ilceler[String(ilNo)];
  if (eski && Date.now() - eski.indi < LISTE_OMRU) return eski.liste;
  const liste = await listeIndir('ilce', ilNo);
  if (!liste) return eski?.liste ?? null;
  c.ilceler[String(ilNo)] = { liste, indi: Date.now() };
  // Telefonda en fazla 5 ilin ilçe listesi kalır
  const iller = Object.keys(c.ilceler).sort((a, b) => c.ilceler[b].indi - c.ilceler[a].indi);
  for (const k of iller.slice(5)) delete c.ilceler[k];
  await saveJson(KEYS.konumListeleri, c);
  return liste;
}

/** Uygulamadaki il adına ("Afyonkarahisar") göre ilin Diyanet kaydı. */
export async function ilDiyanetKaydi(ilAdi: string): Promise<KonumOgesi | null> {
  const iller = await illeriGetir();
  return iller ? ilBul(ilAdi, iller) : null;
}

/**
 * Telefonun bulduğu adresi ("İstanbul", "Kadıköy") Diyanet ilçesine çevirir. Diyanet o ilçeyi ayrı
 * vermiyorsa ilin merkez ilçesi döner. İnternet yoksa ya da il bulunamazsa null.
 */
export async function adrestenIlce(ilAdi: string, ilceAdi: string | null): Promise<KonumOgesi | null> {
  const il = await ilDiyanetKaydi(ilAdi);
  if (!il) return null;
  const ilceler = await ilceleriGetir(il.id);
  return ilceler ? ilceBul(il.ad, ilceAdi, ilceler) : null;
}
