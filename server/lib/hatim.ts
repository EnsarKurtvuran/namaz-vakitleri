/**
 * BU DOSYA src/core/hatim.ts'NİN KOPYASIDIR; elle değiştirmeyin.
 * Güncellemek için: npm run sunucu:esitle (testler iki dosyanın aynı olduğunu denetler).
 *
 * Toplu hatim kuralları. Aynı kurallar telefonda (yerel hatim) ve sunucuda kullanılır.
 *
 * Bir hatimde 30 cüz vardır. Her cüz boşta, okunuyor ya da okundu olur.
 * Hesap yoktur: kişiyi telefonun ürettiği rastgele bir üye numarası ve
 * yazdığı ad tanımlar. Ad yalnızca o hatimde görünür.
 *
 * Herkese açık hatimlerde (hatim arkadaşı) ad tutulmaz: okuyan "Bir kardeşin" olarak, isterse
 * iliyle görünür. Sunucudaki kurallar: supabase/migrations/20261209110000_toplu_hatim.sql
 */
/** YYYY-MM-DD */
type DateKey = string;

export type CuzDurum = 'bos' | 'okunuyor' | 'okundu';

export interface Cuz {
  durum: CuzDurum;
  /** Okuyan kişinin adı */
  kim?: string;
  /** Okuyanın üye numarası (bu telefonun ise benim cüzüm) */
  uye?: string;
  /** Açık hatimde okuyanın (isterse gösterdiği) ili */
  il?: string;
}

export interface Hatim {
  id: string;
  ad: string;
  olusturan: string;
  /** Başlatanın üye numarası: başlatan cüzleri başkasına verebilir, boşa çıkarabilir */
  yonetici: string;
  hedef: DateKey | null;
  hedefAdi?: string;
  olusturuldu: DateKey;
  cuzler: Cuz[];
  /** Sunucudaki hatim mi (davet bağlantısıyla katılınabilir) */
  uzak: boolean;
  /** Hatim tamamlanınca yeni hatme geçildi mi */
  arsiv?: boolean;
  /** Herkese açık hatim (hatim arkadaşı): adlar gösterilmez */
  acik?: boolean;
  /** Açık hatmin niyeti */
  niyet?: HatimNiyeti;
}

export type HatimNiyeti = 'genel' | 'sifa' | 'merhum' | 'hayirli-is' | 'ramazan' | 'kandil';

export const NIYETLER: { id: HatimNiyeti; ad: string }[] = [
  { id: 'genel', ad: 'Allah rızası için' },
  { id: 'sifa', ad: 'Hastalara şifa' },
  { id: 'merhum', ad: 'Ahirete göçenler için' },
  { id: 'hayirli-is', ad: 'Hayırlı işler için' },
  { id: 'ramazan', ad: 'Ramazan hatmi' },
  { id: 'kandil', ad: 'Kandil hatmi' }
];

/** Açık hatimde okuyanın görünen adı: "Bir kardeşin" ya da "Bir kardeşin · Konya" */
export function kardesAdi(c: Cuz): string {
  return c.il ? `Bir kardeşin · ${c.il}` : 'Bir kardeşin';
}

export const AD_EN_COK = 30;

export function adDuzelt(ad: string): string {
  return ad.replace(/\s+/g, ' ').trim().slice(0, AD_EN_COK);
}

export function yeniHatim(o: { id: string; ad: string; olusturan: string; uye: string; hedef: DateKey | null; hedefAdi?: string; bugun: DateKey; uzak: boolean }): Hatim {
  return {
    id: o.id,
    ad: adDuzelt(o.ad) || 'Hatim',
    olusturan: adDuzelt(o.olusturan) || 'Ben',
    yonetici: o.uye,
    hedef: o.hedef,
    hedefAdi: o.hedefAdi,
    olusturuldu: o.bugun,
    cuzler: Array.from({ length: 30 }, () => ({ durum: 'bos' as CuzDurum })),
    uzak: o.uzak
  };
}

export type HatimHata = 'cuz-yok' | 'cuz-dolu' | 'yetki-yok' | 'ad-yok';

export type HatimSonuc = { ok: true; hatim: Hatim } | { ok: false; hata: HatimHata };

function degistir(h: Hatim, n: number, c: Cuz): Hatim {
  const cuzler = h.cuzler.slice();
  cuzler[n - 1] = c;
  return { ...h, cuzler };
}

const gecerli = (n: number) => Number.isInteger(n) && n >= 1 && n <= 30;

/** Boştaki cüzü al. Başlatan, cüzü başkası adına da alabilir (uye boş). */
export function cuzAl(h: Hatim, n: number, kim: string, uye: string | undefined): HatimSonuc {
  if (!gecerli(n)) return { ok: false, hata: 'cuz-yok' };
  if (h.cuzler[n - 1].durum !== 'bos') return { ok: false, hata: 'cuz-dolu' };
  const ad = adDuzelt(kim);
  if (!ad) return { ok: false, hata: 'ad-yok' };
  return { ok: true, hatim: degistir(h, n, { durum: 'okunuyor', kim: ad, uye }) };
}

/** Okuyan kişi ya da başlatan "okundu" diyebilir. */
export function cuzOkundu(h: Hatim, n: number, uye: string): HatimSonuc {
  if (!gecerli(n)) return { ok: false, hata: 'cuz-yok' };
  const c = h.cuzler[n - 1];
  if (c.durum === 'bos') {
    if (uye !== h.yonetici) return { ok: false, hata: 'yetki-yok' };
    return { ok: true, hatim: degistir(h, n, { durum: 'okundu', kim: h.olusturan, uye }) };
  }
  if (c.uye && c.uye !== uye && uye !== h.yonetici) return { ok: false, hata: 'yetki-yok' };
  return { ok: true, hatim: degistir(h, n, { ...c, durum: 'okundu' }) };
}

/** Cüzü boşa çıkar (okuyan bırakır ya da başlatan geri alır). Okunmuş cüz "okunuyor"a döner. */
export function cuzBirak(h: Hatim, n: number, uye: string): HatimSonuc {
  if (!gecerli(n)) return { ok: false, hata: 'cuz-yok' };
  const c = h.cuzler[n - 1];
  if (c.uye && c.uye !== uye && uye !== h.yonetici) return { ok: false, hata: 'yetki-yok' };
  if (!c.uye && uye !== h.yonetici) return { ok: false, hata: 'yetki-yok' };
  if (c.durum === 'okundu') return { ok: true, hatim: degistir(h, n, { ...c, durum: 'okunuyor' }) };
  return { ok: true, hatim: degistir(h, n, { durum: 'bos' }) };
}

export interface HatimOzet {
  okundu: number;
  okunuyor: number;
  bos: number;
  alinan: number;
  bitti: boolean;
  kisiler: number;
}

export function ozet(h: Hatim): HatimOzet {
  const okundu = h.cuzler.filter((c) => c.durum === 'okundu').length;
  const okunuyor = h.cuzler.filter((c) => c.durum === 'okunuyor').length;
  const kisiler = new Set(h.cuzler.filter((c) => c.durum !== 'bos').map((c) => c.uye ?? 'ad:' + c.kim)).size;
  return { okundu, okunuyor, bos: 30 - okundu - okunuyor, alinan: okundu + okunuyor, bitti: okundu === 30, kisiler };
}

export function benimCuzlerim(h: Hatim, uye: string): number[] {
  return h.cuzler.map((c, i) => (c.uye === uye ? i + 1 : 0)).filter((n) => n > 0);
}

export function bosCuzler(h: Hatim): number[] {
  return h.cuzler.map((c, i) => (c.durum === 'bos' ? i + 1 : 0)).filter((n) => n > 0);
}

/** "Ayşe Yılmaz" → "AY", "Sen" için ayrı gösterilir */
export function basHarfler(ad: string): string {
  const parca = adDuzelt(ad).split(' ').filter(Boolean);
  const h = parca.length >= 2 ? parca[0][0] + parca[parca.length - 1][0] : (parca[0] ?? '?').slice(0, 2);
  return h.toLocaleUpperCase('tr-TR');
}

/** Bir cüz yaklaşık 20 sayfa; günde x sayfayla kaç günde biter */
export function bitisGunu(gundeSayfa: number): number {
  return Math.ceil(20 / Math.max(1, gundeSayfa));
}

/** Başkalarının (başlatan dışındaki) adları: davet sayısı için */
export function digerKatilimcilar(h: Hatim, uye: string): string[] {
  const adlar = h.cuzler.filter((c) => c.durum !== 'bos' && c.uye !== uye && c.kim).map((c) => c.uye ?? 'ad:' + c.kim);
  return Array.from(new Set(adlar));
}

const DURUM_SIMGE: Record<CuzDurum, string> = { okundu: '✅', okunuyor: '📖', bos: '⬜' };

/** WhatsApp'ta paylaşılacak liste (sunucusuz hatim için) */
export function listeMetni(h: Hatim): string {
  const o = ozet(h);
  const satirlar = h.cuzler.map((c, i) => `${DURUM_SIMGE[c.durum]} ${i + 1}. cüz${c.kim ? ' · ' + c.kim : ''}`);
  const hedef = h.hedefAdi ?? h.hedef;
  return [
    `📿 ${h.ad}`,
    hedef ? `Hedef: ${hedef}` : null,
    `${o.okundu} cüz okundu · ${o.okunuyor} cüz okunuyor · ${o.bos} cüz boşta`,
    '',
    ...satirlar,
    '',
    o.bos > 0 ? 'Boştaki cüzlerden birini almak istersen bana yaz.' : 'Bütün cüzler alındı. Allah kabul etsin.'
  ]
    .filter((x) => x !== null)
    .join('\n');
}

/** Sunuculu hatim için davet mesajı */
export function davetMetni(h: Hatim, link: string): string {
  const o = ozet(h);
  const hedef = h.hedefAdi ?? h.hedef;
  return [
    `${h.acik ? 'Vakit uygulamasında herkese açık bir hatim var' : `${h.olusturan} seni "${h.ad}" hatmine davet ediyor`}.${hedef ? ' Hedef: ' + hedef + '.' : ''} ${o.bos} cüz boşta.`,
    `Katılmak için Vakit uygulamasında Kur'an › Hatim › "Davet kodun mu var?" bölümüne bu kodu yaz: ${h.id}`,
    `Uygulama telefonunda yüklüyse: ${link}`
  ].join('\n');
}