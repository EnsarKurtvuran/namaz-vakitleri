/**
 * Kur'an-ı Kerim okunuş ve meal servisi.
 *
 * Arapça metin uygulamanın içinde (src/data/kuran) ve doğrulanmış; internetten gelmez.
 * Okunuş ve Türkçe meal sure sure iner, telefona yazılır (AsyncStorage) ve bir kez indikten
 * sonra internetsiz açılır.
 *
 *   Okunuş: Açık Kuran (sade Türkçe okunuş) · yedeği AlQuran Cloud çeviriyazısı
 *   Meal:   AlQuran Cloud (Diyanet İşleri, Diyanet Vakfı, Elmalılı …) ya da Açık Kuran yazarları
 *           · seçilen meal gelmezse yedek olarak Diyanet İşleri, o da gelmezse Açık Kuran'ın varsayılan meali
 *
 * Hangi katmanın gösterileceği kullanıcının ayarıdır: src/state/kayitlar.ts → kuranGosterimKaydi.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sure as sureBilgisi } from '../core/kuran';
import {
  ACIK_KURAN_ADRESLERI,
  acikKuranCoz,
  acikKuranSureAdresi,
  acikKuranYazarAdresi,
  acikKuranYazarlariniCoz,
  alquranCoz,
  alquranSureAdresi,
  Ayet,
  ayetleriBirlestir,
  gerekenKatmanlar,
  kaynakCoz,
  KaynakBilgisi,
  KatmanTuru,
  KuranGosterimAyari,
  OKUNUS_KAYNAKLARI,
  SureKatmani,
  VARSAYILAN_GOSTERIM
} from '../core/kuranCeviri';
import { METIN } from '../data/kuran';
import { zamanAsimiylaGetir } from './prayerData';
import { KEYS, loadJson, saveJson } from './storage';

export type { Ayet, Dipnot, KaynakBilgisi, KuranGosterimAyari, SureKatmani } from '../core/kuranCeviri';

/** Seçilen meal gelmezse sırayla denenenler ("varsayilan": Açık Kuran'ın kendi seçtiği meal) */
const MEAL_YEDEKLERI = [VARSAYILAN_GOSTERIM.mealKaynagi, 'acikkuran:varsayilan'];

const YAZAR_ANAHTARI = `${KEYS.kuranCeviriOnEki}.yazarlar`;
const YAZAR_OMRU = 30 * 24 * 60 * 60 * 1000;

const anahtar = (tur: KatmanTuru, kaynak: string, sure: number) => `${KEYS.kuranCeviriOnEki}.${tur}.${kaynak}.${sure}`;

const bellek = new Map<string, SureKatmani>();
const suruyor = new Map<string, Promise<SureKatmani | null>>();

async function jsonGetir(url: string): Promise<unknown | null> {
  try {
    const res = await zamanAsimiylaGetir(url, 20000);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

/** Telefonda kayıtlı katman (yoksa null). İnternete çıkmaz. */
export async function kayitliKatman(tur: KatmanTuru, kaynak: string, sure: number): Promise<SureKatmani | null> {
  const k = anahtar(tur, kaynak, sure);
  const b = bellek.get(k);
  if (b) return b;
  const kayit = await loadJson<SureKatmani | null>(k, null);
  if (kayit && Array.isArray(kayit.metinler) && kayit.metinler.length === sureBilgisi(sure).ayet) {
    bellek.set(k, kayit);
    return kayit;
  }
  return null;
}

async function kaydet(k: SureKatmani): Promise<void> {
  const a = anahtar(k.tur, k.kaynak, k.sure);
  bellek.set(a, k);
  await saveJson(a, k);
}

/** Bir surenin bir katmanını tek bir kaynaktan indirir ve kaydeder. Olmazsa null. */
async function indir(tur: KatmanTuru, kaynak: string, sure: number): Promise<SureKatmani | null> {
  const k = kaynakCoz(kaynak);
  if (!k) return null;
  const ayetSayisi = sureBilgisi(sure).ayet;

  if (k.saglayici === 'alquran') {
    const json = await jsonGetir(alquranSureAdresi(sure, [k.kod]));
    const c = json ? alquranCoz(json, sure, ayetSayisi)[k.kod] : undefined;
    if (!c) return null;
    const sonuc: SureKatmani = { sure, tur, kaynak, ad: c.ad, metinler: c.metinler, indi: Date.now() };
    await kaydet(sonuc);
    return sonuc;
  }

  // Açık Kuran: okunuş da meal de aynı cevaptan çıkar
  for (const taban of ACIK_KURAN_ADRESLERI) {
    const json = await jsonGetir(acikKuranSureAdresi(taban, sure, tur === 'meal' ? k.kod : undefined));
    if (json == null) continue;
    const c = acikKuranCoz(json, sure, ayetSayisi);
    const parca = tur === 'okunus' ? c.okunus : c.meal;
    if (!parca) continue;
    const sonuc: SureKatmani = { sure, tur, kaynak, ad: parca.ad, metinler: parca.metinler, dipnotlar: parca.dipnotlar, indi: Date.now() };
    await kaydet(sonuc);
    return sonuc;
  }
  return null;
}

function tekSefer(tur: KatmanTuru, kaynak: string, sure: number): Promise<SureKatmani | null> {
  const k = anahtar(tur, kaynak, sure);
  let p = suruyor.get(k);
  if (!p) {
    p = indir(tur, kaynak, sure).finally(() => suruyor.delete(k));
    suruyor.set(k, p);
  }
  return p;
}

/**
 * Bir surenin okunuşu ya da meali: önce telefondaki kayıt, yoksa internet. Seçilen kaynak
 * gelmezse yedek kaynaklar denenir (önce telefonda kayıtlıysa o, yoksa internet).
 * Hiçbiri yoksa null (internet yok ve daha önce inmemiş).
 */
export async function sureKatmani(tur: KatmanTuru, kaynak: string, sure: number, yedekle = true): Promise<SureKatmani | null> {
  const kayitli = await kayitliKatman(tur, kaynak, sure);
  if (kayitli) return kayitli;
  const yeni = await tekSefer(tur, kaynak, sure);
  if (yeni || !yedekle) return yeni;
  const yedekler = (tur === 'okunus' ? OKUNUS_KAYNAKLARI.map((x) => x.id) : MEAL_YEDEKLERI).filter((x) => x !== kaynak);
  for (const y of yedekler) {
    const k = (await kayitliKatman(tur, y, sure)) ?? (await tekSefer(tur, y, sure));
    if (k) return k;
  }
  return null;
}

export interface SureCevirisi {
  sure: number;
  okunus: SureKatmani | null;
  meal: SureKatmani | null;
  /** Açık olan bir katman gelmediyse true (internet yok ve daha önce inmemiş) */
  eksik: boolean;
}

/** Bir sure için ayardaki açık katmanları hazırlar (kapalı katmanlar indirilmez). */
export async function sureCevirisi(sure: number, ayar: KuranGosterimAyari): Promise<SureCevirisi> {
  const [okunus, meal] = await Promise.all([
    ayar.okunusGoster ? sureKatmani('okunus', ayar.okunusKaynagi, sure) : Promise.resolve(null),
    ayar.mealGoster ? sureKatmani('meal', ayar.mealKaynagi, sure) : Promise.resolve(null)
  ]);
  return { sure, okunus, meal, eksik: (ayar.okunusGoster && !okunus) || (ayar.mealGoster && !meal) };
}

/** Bir surenin ekranda gösterilecek ayetleri: Arapça + (açıksa) okunuş + (açıksa) meal. */
export function sureAyetleri(sure: number, ceviri?: Pick<SureCevirisi, 'okunus' | 'meal'> | null): Ayet[] {
  return ayetleriBirlestir(sure, sureBilgisi(sure).bas, METIN[sure - 1], ceviri?.okunus ?? null, ceviri?.meal ?? null);
}

/**
 * İnternetsiz okumak için açık katmanların 114 suresini indirir (zaten inmiş olanlar atlanır).
 * Toplam yaklaşık 1–1,5 MB (her katman). Başarıyla hazır olan sure sayısını döner.
 */
export async function tumunuIndir(ayar: KuranGosterimAyari, ilerleme?: (bitti: number, toplam: number) => void, durdur?: { durdur: boolean }): Promise<number> {
  const katmanlar = gerekenKatmanlar(ayar);
  let hazir = 0;
  for (let s = 1; s <= 114; s++) {
    if (durdur?.durdur) break;
    const sonuc = await Promise.all(katmanlar.map((k) => sureKatmani(k.tur, k.kaynak, s, false)));
    if (sonuc.every(Boolean)) hazir++;
    ilerleme?.(s, 114);
  }
  return hazir;
}

/** Ayarda artık kullanılmayan kaynakların telefondaki kayıtlarını siler (kaynak değişince çağrılır). */
export async function eskiKayitlariSil(ayar: KuranGosterimAyari): Promise<number> {
  const tut = new Set([ayar.okunusKaynagi, ayar.mealKaynagi, ...OKUNUS_KAYNAKLARI.map((x) => x.id), ...MEAL_YEDEKLERI]);
  try {
    const hepsi = await AsyncStorage.getAllKeys();
    const sil = hepsi.filter((k) => {
      if (!k.startsWith(KEYS.kuranCeviriOnEki + '.') || k === YAZAR_ANAHTARI) return false;
      const kaynak = k.slice(KEYS.kuranCeviriOnEki.length + 1).split('.').slice(1, -1).join('.');
      return !tut.has(kaynak);
    });
    if (sil.length) await AsyncStorage.multiRemove(sil);
    for (const k of sil) bellek.delete(k);
    return sil.length;
  } catch {
    return 0;
  }
}

// ---------------------------------------------------------------------------
// Açık Kuran'daki Türkçe mealler (seçim listesi için; 30 gün telefonda saklanır)

export async function acikKuranMealleri(): Promise<KaynakBilgisi[]> {
  const eski = await loadJson<{ liste: KaynakBilgisi[]; indi: number } | null>(YAZAR_ANAHTARI, null);
  if (eski && Date.now() - eski.indi < YAZAR_OMRU) return eski.liste;
  for (const taban of ACIK_KURAN_ADRESLERI) {
    const json = await jsonGetir(acikKuranYazarAdresi(taban));
    const liste = json ? acikKuranYazarlariniCoz(json) : [];
    if (liste.length) {
      await saveJson(YAZAR_ANAHTARI, { liste, indi: Date.now() });
      return liste;
    }
  }
  return eski?.liste ?? [];
}
