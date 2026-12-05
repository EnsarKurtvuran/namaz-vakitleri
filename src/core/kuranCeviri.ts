/**
 * Kur'an'ın Latin harfleriyle okunuşu ve Türkçe meali: türler, kaynak listesi, gösterim ayarı
 * ve servis cevaplarını çözme. Ağa çıkmaz (testlerde denenir); indirme: src/services/quranService.ts
 *
 * Arapça metin her zaman uygulamanın içindeki doğrulanmış metindir (src/data/kuran, Tanzil).
 * Servislerden yalnızca okunuş ve meal alınır; Arapça metin servisten gelmez, değişmez.
 *
 *   Açık Kuran (api.acikkuran.com): sade Türkçe okunuş ve birçok meal. Lisans CC BY-NC-SA 4.0.
 *   AlQuran Cloud (api.alquran.cloud/v1): Türkçe mealler ve çeviriyazı (Muhammet Abay).
 */

export type KuranSaglayici = 'acikkuran' | 'alquran';
export type KatmanTuru = 'okunus' | 'meal';

/** Açık Kuran'ın adresi (kendi sitesinin kullandığı adres); olmazsa /v1 de denenir. */
export const ACIK_KURAN_ADRESLERI = ['https://api.acikkuran.com', 'https://api.acikkuran.com/v1'];
export const ALQURAN_ADRESI = 'https://api.alquran.cloud/v1';

export interface Dipnot {
  numara: number;
  metin: string;
}

/** Ekranda bir ayet: Arapça her zaman; okunuş ve meal ayara ve indirilmiş olmasına göre. */
export interface Ayet {
  sure: number;
  /** Sure içindeki ayet numarası (1'den başlar) */
  ayet: number;
  /** Genel sıra (0–6235) */
  g: number;
  arapca: string;
  okunus: string | null;
  meal: string | null;
  dipnotlar: Dipnot[];
}

/** Bir surenin tek bir kaynaktan okunuşu ya da meali (telefonda böyle saklanır). */
export interface SureKatmani {
  sure: number;
  tur: KatmanTuru;
  /** İstenen kaynağın kimliği ("alquran:tr.diyanet") */
  kaynak: string;
  /** Gerçekte gelen kaynağın adı (yedeğe geçildiyse farklı olabilir): "Diyanet İşleri" */
  ad: string;
  /** Ayet sırasıyla: metinler[ayet - 1] */
  metinler: string[];
  dipnotlar?: Dipnot[][];
  /** İndiği an (ms) */
  indi: number;
}

export interface KaynakBilgisi {
  /** "alquran:tr.diyanet", "acikkuran:okunus", "acikkuran:105" */
  id: string;
  saglayici: KuranSaglayici;
  /** AlQuran Cloud'da baskı adı ("tr.diyanet"); Açık Kuran'da yazar numarası ya da "okunus" */
  kod: string;
  tur: KatmanTuru;
  ad: string;
  /** Kaynak ve lisans notu (ekranın altında gösterilir) */
  not: string;
}

const ALQURAN_NOT = 'AlQuran Cloud (alquran.cloud)';
const ACIK_KURAN_NOT = 'Açık Kuran (acikkuran.com) · CC BY-NC-SA 4.0';

export const OKUNUS_KAYNAKLARI: KaynakBilgisi[] = [
  { id: 'acikkuran:okunus', saglayici: 'acikkuran', kod: 'okunus', tur: 'okunus', ad: 'Sade okunuş', not: ACIK_KURAN_NOT },
  { id: 'alquran:tr.transliteration', saglayici: 'alquran', kod: 'tr.transliteration', tur: 'okunus', ad: 'Çeviriyazı (Muhammet Abay)', not: ALQURAN_NOT }
];

/** AlQuran Cloud'daki Türkçe mealler. Açık Kuran'ın mealleri servisten liste olarak gelir (acikkuran:<yazar no>). */
export const MEAL_KAYNAKLARI: KaynakBilgisi[] = [
  ['tr.diyanet', 'Diyanet İşleri'],
  ['tr.vakfi', 'Diyanet Vakfı'],
  ['tr.yazir', 'Elmalılı Hamdi Yazır'],
  ['tr.ates', 'Süleyman Ateş'],
  ['tr.yildirim', 'Suat Yıldırım'],
  ['tr.golpinarli', 'Abdulbakî Gölpınarlı'],
  ['tr.bulac', 'Ali Bulaç']
].map(([kod, ad]) => ({ id: `alquran:${kod}`, saglayici: 'alquran' as const, kod, tur: 'meal' as const, ad, not: ALQURAN_NOT }));

/** Kaynak kimliğini çözer: "alquran:tr.diyanet" → { saglayici: 'alquran', kod: 'tr.diyanet' } */
export function kaynakCoz(id: string): { saglayici: KuranSaglayici; kod: string } | null {
  const m = /^(acikkuran|alquran):([a-z0-9._-]+)$/i.exec(id);
  return m ? { saglayici: m[1] as KuranSaglayici, kod: m[2] } : null;
}

/** Listede olan ya da Açık Kuran yazar numarası olan kaynaklar geçerlidir. */
export function kaynakGecerli(id: unknown, tur: KatmanTuru): id is string {
  if (typeof id !== 'string') return false;
  const liste = tur === 'okunus' ? OKUNUS_KAYNAKLARI : MEAL_KAYNAKLARI;
  if (liste.some((k) => k.id === id)) return true;
  return tur === 'meal' && /^acikkuran:\d{1,4}$/.test(id);
}

// ---------------------------------------------------------------------------
// Gösterim ayarı (okuma ekranında okunuş ve meal açık mı, hangi kaynaktan)

export interface KuranGosterimAyari {
  okunusGoster: boolean;
  mealGoster: boolean;
  okunusKaynagi: string;
  mealKaynagi: string;
}

export const VARSAYILAN_GOSTERIM: KuranGosterimAyari = {
  okunusGoster: true,
  mealGoster: true,
  okunusKaynagi: 'acikkuran:okunus',
  mealKaynagi: 'alquran:tr.diyanet'
};

/** Telefondaki kaydı doğrular; bozuk alanlar varsayılana döner. */
export function gosterimDuzelt(ham: unknown): KuranGosterimAyari {
  const h = (ham ?? {}) as Partial<KuranGosterimAyari>;
  return {
    okunusGoster: typeof h.okunusGoster === 'boolean' ? h.okunusGoster : VARSAYILAN_GOSTERIM.okunusGoster,
    mealGoster: typeof h.mealGoster === 'boolean' ? h.mealGoster : VARSAYILAN_GOSTERIM.mealGoster,
    okunusKaynagi: kaynakGecerli(h.okunusKaynagi, 'okunus') ? h.okunusKaynagi : VARSAYILAN_GOSTERIM.okunusKaynagi,
    mealKaynagi: kaynakGecerli(h.mealKaynagi, 'meal') ? h.mealKaynagi : VARSAYILAN_GOSTERIM.mealKaynagi
  };
}

/** Açık olan katmanlar ve kaynakları (indirilecekler) */
export function gerekenKatmanlar(a: KuranGosterimAyari): { tur: KatmanTuru; kaynak: string }[] {
  const out: { tur: KatmanTuru; kaynak: string }[] = [];
  if (a.okunusGoster) out.push({ tur: 'okunus', kaynak: a.okunusKaynagi });
  if (a.mealGoster) out.push({ tur: 'meal', kaynak: a.mealKaynagi });
  return out;
}

// ---------------------------------------------------------------------------
// Adresler

export function alquranSureAdresi(sure: number, baskilar: string[]): string {
  return `${ALQURAN_ADRESI}/surah/${sure}/editions/${baskilar.join(',')}`;
}

/** yazar verilmezse Açık Kuran kendi varsayılan mealini koyar (okunuş her cevapta var). */
export function acikKuranSureAdresi(taban: string, sure: number, yazar?: string): string {
  return `${taban}/surah/${sure}${yazar && /^\d+$/.test(yazar) ? `?author=${yazar}` : ''}`;
}

export function acikKuranYazarAdresi(taban: string): string {
  return `${taban}/authors`;
}

// ---------------------------------------------------------------------------
// Cevapları çözme

const temiz = (s: unknown): string | null => {
  if (typeof s !== 'string') return null;
  const t = s.replace(/﻿/g, '').replace(/\s+/g, ' ').trim();
  return t || null;
};

export interface CozulenKatman {
  ad: string;
  metinler: string[];
  dipnotlar?: Dipnot[][];
}

/**
 * AlQuran Cloud: tek baskıda data bir nesne, birden çok baskıda dizi:
 * { code: 200, data: [{ number, numberOfAyahs, edition: { identifier, name }, ayahs: [{ numberInSurah, text }] }] }
 * Ayet sayısı uygulamadaki metinle tutmayan baskı alınmaz.
 */
export function alquranCoz(json: unknown, sure: number, ayetSayisi: number): Record<string, CozulenKatman> {
  const data = (json as { code?: number; data?: unknown })?.data;
  const baskilar = Array.isArray(data) ? data : data ? [data] : [];
  const out: Record<string, CozulenKatman> = {};
  for (const b of baskilar as Record<string, unknown>[]) {
    const ed = b?.edition as { identifier?: unknown; name?: unknown } | undefined;
    const id = typeof ed?.identifier === 'string' ? ed.identifier : null;
    if (!id || b.number !== sure || !Array.isArray(b.ayahs) || b.ayahs.length !== ayetSayisi) continue;
    const metinler: string[] = [];
    let ok = true;
    (b.ayahs as Record<string, unknown>[]).forEach((a, i) => {
      const t = temiz(a?.text);
      if (!t || a?.numberInSurah !== i + 1) ok = false;
      else metinler.push(t);
    });
    if (ok) out[id] = { ad: temiz(ed?.name) ?? id, metinler };
  }
  return out;
}

/**
 * Açık Kuran: { data: { id, verse_count, verses: [{ verse_number, transcription, translation: { text, author: { id, name }, footnotes } }] } }
 * Okunuş (transcription) ve meal (translation) aynı cevaptan çıkar. Ayet sayısı tutmazsa ikisi de null.
 */
export function acikKuranCoz(json: unknown, sure: number, ayetSayisi: number): { okunus: CozulenKatman | null; meal: (CozulenKatman & { yazar: number | null }) | null } {
  const d = (json as { data?: Record<string, unknown> })?.data;
  const bos = { okunus: null, meal: null };
  if (!d || (d.id != null && Number(d.id) !== sure) || !Array.isArray(d.verses)) return bos;
  const ayetler = (d.verses as Record<string, unknown>[]).filter((v) => Number(v?.verse_number) >= 1).sort((a, b) => Number(a.verse_number) - Number(b.verse_number));
  if (ayetler.length !== ayetSayisi || ayetler.some((v, i) => Number(v.verse_number) !== i + 1)) return bos;

  const okunuslar = ayetler.map((v) => temiz(v.transcription));
  const ceviriler = ayetler.map((v) => (v.translation ?? null) as { text?: unknown; author?: { id?: unknown; name?: unknown }; footnotes?: unknown } | null);
  const mealler = ceviriler.map((t) => temiz(t?.text));
  const yazar = ceviriler[0]?.author;
  const dipnotlar: Dipnot[][] = ceviriler.map((t) =>
    Array.isArray(t?.footnotes)
      ? (t!.footnotes as Record<string, unknown>[])
          .map((f) => ({ numara: Number(f?.number), metin: temiz(f?.text) ?? '' }))
          .filter((f) => Number.isInteger(f.numara) && f.metin)
      : []
  );

  return {
    okunus: okunuslar.every((x): x is string => !!x) ? { ad: 'Açık Kuran okunuşu', metinler: okunuslar } : null,
    meal: mealler.every((x): x is string => !!x)
      ? {
          ad: temiz(yazar?.name) ?? 'Açık Kuran meali',
          yazar: Number.isInteger(Number(yazar?.id)) ? Number(yazar?.id) : null,
          metinler: mealler,
          dipnotlar: dipnotlar.some((x) => x.length) ? dipnotlar : undefined
        }
      : null
  };
}

/** Açık Kuran yazar listesi: { data: [{ id, name, language }] } → yalnızca Türkçe mealler */
export function acikKuranYazarlariniCoz(json: unknown): KaynakBilgisi[] {
  const d = (json as { data?: unknown })?.data;
  if (!Array.isArray(d)) return [];
  const out: KaynakBilgisi[] = [];
  for (const y of d as Record<string, unknown>[]) {
    const id = Number(y?.id);
    const ad = temiz(y?.name);
    if (!Number.isInteger(id) || id <= 0 || !ad || y?.language !== 'tr') continue;
    out.push({ id: `acikkuran:${id}`, saglayici: 'acikkuran', kod: String(id), tur: 'meal', ad, not: ACIK_KURAN_NOT });
  }
  return out.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
}

/** Okuma ekranı için ayetleri birleştirir: Arapça + (varsa) okunuş + (varsa) meal. */
export function ayetleriBirlestir(
  sure: number,
  ilkGenelSira: number,
  arapca: string[],
  okunus: SureKatmani | null,
  meal: SureKatmani | null
): Ayet[] {
  return arapca.map((ar, i) => ({
    sure,
    ayet: i + 1,
    g: ilkGenelSira + i,
    arapca: ar,
    okunus: okunus?.metinler[i] ?? null,
    meal: meal?.metinler[i] ?? null,
    dipnotlar: meal?.dipnotlar?.[i] ?? []
  }));
}
