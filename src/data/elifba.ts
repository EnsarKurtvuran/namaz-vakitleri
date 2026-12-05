/**
 * Kur'an öğreniyorum: Elif Be.
 *
 * Türkiye'deki elifba geleneğine göre 29 harf (Lamelif dahil), harflerin başta, ortada ve sonda
 * yazılışı, harekeler (üstün, esre, ötre), cezm, şedde, tenvin, uzatma (med) ve okuma alıştırmaları.
 * Okunuşlar Türkçe harflerle yaklaşık verilir; harflerin doğru çıkış yerleri (mahreç) için bir
 * hocadan dinlemek en iyisidir. Yayından önce bir hocanın kontrolünden geçecek (`kontrol`).
 */

export interface Harf {
  id: string;
  ad: string;
  /** Tek başına yazılışı */
  harf: string;
  /** Kendinden sonraki harfe bitişmez (elif, dal, zel, ra, ze, vav, lamelif) */
  ayrik: boolean;
  /** Kalın okunan harfler: hı, sad, dad, tı, zı, ğayn, kaf */
  kalin: boolean;
  /** Türkçe harflerle yaklaşık sesi */
  ses: string;
  /** Nasıl söylenir */
  ipucu: string;
}

const T = 'ـ'; // kâşide: harfin bitişik biçimini göstermek için

export const HARFLER: Harf[] = [
  { id: 'elif', ad: 'Elif', harf: 'ا', ayrik: true, kalin: false, ses: 'e / a', ipucu: 'Harekesiyle okunur (üstünle "e", esreyle "i", ötreyle "ü"). Harekesizse önceki harfi uzatır.' },
  { id: 'be', ad: 'Be', harf: 'ب', ayrik: false, kalin: false, ses: 'b', ipucu: 'Türkçedeki "b" gibi; dudaklar kapanıp açılır.' },
  { id: 'te', ad: 'Te', harf: 'ت', ayrik: false, kalin: false, ses: 't', ipucu: 'İnce "t"; dil ucu üst ön dişlerin dibine değer.' },
  { id: 'se', ad: 'Se', harf: 'ث', ayrik: false, kalin: false, ses: 's (peltek)', ipucu: 'Dil ucu üst ön dişlerin ucuna hafifçe değerek peltek söylenir.' },
  { id: 'cim', ad: 'Cim', harf: 'ج', ayrik: false, kalin: false, ses: 'c', ipucu: 'Türkçedeki "c" gibi.' },
  { id: 'ha', ad: 'Ha', harf: 'ح', ayrik: false, kalin: false, ses: 'h (boğazdan)', ipucu: 'Boğazın ortasından, hırıltısız ve sıcak bir nefesle çıkan "h".' },
  { id: 'hi', ad: 'Hı', harf: 'خ', ayrik: false, kalin: true, ses: 'h (hırıltılı)', ipucu: 'Gırtlağın üst kısmından hırıltılı çıkan kalın "h".' },
  { id: 'dal', ad: 'Dal', harf: 'د', ayrik: true, kalin: false, ses: 'd', ipucu: 'İnce "d"; dil ucu üst ön dişlerin dibine değer.' },
  { id: 'zel', ad: 'Zel', harf: 'ذ', ayrik: true, kalin: false, ses: 'z (peltek)', ipucu: 'Dil ucu üst ön dişlerin ucuna değerek peltek söylenen "z".' },
  { id: 'ra', ad: 'Ra', harf: 'ر', ayrik: true, kalin: false, ses: 'r', ipucu: 'Dil ucuyla, titretmeden söylenen "r". Üstün ve ötreyle kalın, esreyle ince okunur.' },
  { id: 'ze', ad: 'Ze', harf: 'ز', ayrik: true, kalin: false, ses: 'z', ipucu: 'Türkçedeki "z" gibi.' },
  { id: 'sin', ad: 'Sin', harf: 'س', ayrik: false, kalin: false, ses: 's', ipucu: 'İnce "s"; Türkçedeki "s" gibi.' },
  { id: 'sin2', ad: 'Şın', harf: 'ش', ayrik: false, kalin: false, ses: 'ş', ipucu: 'Türkçedeki "ş" gibi.' },
  { id: 'sad', ad: 'Sad', harf: 'ص', ayrik: false, kalin: true, ses: 's (kalın)', ipucu: 'Dilin gerisi yükseltilerek söylenen kalın "s".' },
  { id: 'dad', ad: 'Dad', harf: 'ض', ayrik: false, kalin: true, ses: 'd (kalın)', ipucu: 'Dilin yan kenarları azı dişlerine dayanarak söylenen kalın "d".' },
  { id: 'ti', ad: 'Tı', harf: 'ط', ayrik: false, kalin: true, ses: 't (kalın)', ipucu: 'Dilin gerisi yükseltilerek, güçlü söylenen kalın "t".' },
  { id: 'zi', ad: 'Zı', harf: 'ظ', ayrik: false, kalin: true, ses: 'z (kalın, peltek)', ipucu: 'Dil ucu üst dişlerin ucunda, kalın ve peltek söylenen "z".' },
  { id: 'ayn', ad: 'Ayn', harf: 'ع', ayrik: false, kalin: false, ses: '‘ (boğazdan)', ipucu: 'Boğazın ortası hafifçe sıkılarak çıkarılan ses; Türkçede karşılığı yoktur.' },
  { id: 'gayn', ad: 'Ğayn', harf: 'غ', ayrik: false, kalin: true, ses: 'ğ (gırtlaktan)', ipucu: 'Gırtlağın üst kısmından, gargara yapar gibi çıkan kalın "ğ".' },
  { id: 'fe', ad: 'Fe', harf: 'ف', ayrik: false, kalin: false, ses: 'f', ipucu: 'Üst dişler alt dudağa değerek söylenen "f".' },
  { id: 'kaf', ad: 'Kaf', harf: 'ق', ayrik: false, kalin: true, ses: 'k (kalın)', ipucu: 'Dilin en gerisinden söylenen kalın "k".' },
  { id: 'kef', ad: 'Kef', harf: 'ك', ayrik: false, kalin: false, ses: 'k (ince)', ipucu: 'Dilin ortasından söylenen ince "k".' },
  { id: 'lam', ad: 'Lam', harf: 'ل', ayrik: false, kalin: false, ses: 'l', ipucu: 'Türkçedeki ince "l" gibi.' },
  { id: 'mim', ad: 'Mim', harf: 'م', ayrik: false, kalin: false, ses: 'm', ipucu: 'Dudaklar kapanarak söylenen "m".' },
  { id: 'nun', ad: 'Nun', harf: 'ن', ayrik: false, kalin: false, ses: 'n', ipucu: 'Türkçedeki "n" gibi.' },
  { id: 'vav', ad: 'Vav', harf: 'و', ayrik: true, kalin: false, ses: 'v', ipucu: 'Dudaklar yuvarlanarak söylenen, "w"ye yakın "v".' },
  { id: 'he', ad: 'He', harf: 'ه', ayrik: false, kalin: false, ses: 'h (ince)', ipucu: 'Göğüsten gelen yumuşak bir nefesle söylenen ince "h".' },
  { id: 'lamelif', ad: 'Lamelif', harf: 'لا', ayrik: true, kalin: false, ses: 'lâ', ipucu: 'Lam ile Elif yan yana gelince böyle birleşik yazılır.' },
  { id: 'ye', ad: 'Ye', harf: 'ي', ayrik: false, kalin: false, ses: 'y', ipucu: 'Türkçedeki "y" gibi.' }
];

/** Harfin başta, ortada ve sonda yazılışı (yazı tipi bitişik biçimi kendisi çizer) */
export function harfBicimleri(h: Harf): { yalniz: string; basta: string; ortada: string; sonda: string } {
  if (h.ayrik) return { yalniz: h.harf, basta: h.harf, ortada: T + h.harf, sonda: T + h.harf };
  return { yalniz: h.harf, basta: h.harf + T, ortada: T + h.harf + T, sonda: T + h.harf };
}

export interface OkumaOrnegi {
  arapca: string;
  okunus: string;
}

export interface ElifbaDersi {
  id: string;
  ad: string;
  /** İşaretin kendisi (ör. üstün ◌َ) */
  isaret?: string;
  aciklama: string;
  ornekler: OkumaOrnegi[];
}

/** Harekeler ve okuma işaretleri, kolaydan zora */
export const DERSLER: ElifbaDersi[] = [
  {
    id: 'ustun',
    ad: 'Üstün',
    isaret: 'َ',
    aciklama: 'Harfin üstüne konan eğik çizgidir. İnce harfleri "e", kalın harfleri "a" sesiyle okutur.',
    ornekler: [
      { arapca: 'بَ', okunus: 'be' },
      { arapca: 'تَ', okunus: 'te' },
      { arapca: 'لَ', okunus: 'le' },
      { arapca: 'قَ', okunus: 'ka' },
      { arapca: 'صَ', okunus: 'sa' },
      { arapca: 'أَ', okunus: 'e' }
    ]
  },
  {
    id: 'esre',
    ad: 'Esre',
    isaret: 'ِ',
    aciklama: 'Harfin altına konan eğik çizgidir. İnce harfleri "i", kalın harfleri "ı" sesiyle okutur.',
    ornekler: [
      { arapca: 'بِ', okunus: 'bi' },
      { arapca: 'تِ', okunus: 'ti' },
      { arapca: 'لِ', okunus: 'li' },
      { arapca: 'قِ', okunus: 'kı' },
      { arapca: 'صِ', okunus: 'sı' },
      { arapca: 'إِ', okunus: 'i' }
    ]
  },
  {
    id: 'otre',
    ad: 'Ötre',
    isaret: 'ُ',
    aciklama: 'Harfin üstüne konan küçük vav biçimidir. İnce harfleri "ü", kalın harfleri "u" sesiyle okutur.',
    ornekler: [
      { arapca: 'بُ', okunus: 'bü' },
      { arapca: 'تُ', okunus: 'tü' },
      { arapca: 'لُ', okunus: 'lü' },
      { arapca: 'قُ', okunus: 'ku' },
      { arapca: 'صُ', okunus: 'su' },
      { arapca: 'أُ', okunus: 'ü' }
    ]
  },
  {
    id: 'cezm',
    ad: 'Cezm (sükûn)',
    isaret: 'ْ',
    aciklama: 'Harfin üstündeki küçük yuvarlaktır. Harfi harekesiz okutur; harf kendinden önceki harekeli harfe bağlanır.',
    ornekler: [
      { arapca: 'أَبْ', okunus: 'eb' },
      { arapca: 'مِنْ', okunus: 'min' },
      { arapca: 'قُلْ', okunus: 'kul' },
      { arapca: 'لَمْ', okunus: 'lem' }
    ]
  },
  {
    id: 'sedde',
    ad: 'Şedde',
    isaret: 'ّ',
    aciklama: 'Harfin üstündeki küçük "w" biçimidir. Harfi iki kez okutur: önce cezimli, sonra harekeli.',
    ornekler: [
      { arapca: 'إِنَّ', okunus: 'inne' },
      { arapca: 'ثُمَّ', okunus: 'sümme' },
      { arapca: 'رَبِّ', okunus: 'rabbi' },
      { arapca: 'حَقَّ', okunus: 'hakka' }
    ]
  },
  {
    id: 'tenvin',
    ad: 'Tenvin',
    isaret: 'ً',
    aciklama: 'Çift hareke (iki üstün, iki esre, iki ötre) kelimenin sonunda "en", "in", "ün" diye okunur.',
    ornekler: [
      { arapca: 'بً', okunus: 'ben' },
      { arapca: 'بٍ', okunus: 'bin' },
      { arapca: 'بٌ', okunus: 'bün' },
      { arapca: 'أَحَدٌ', okunus: 'ehadün' }
    ]
  },
  {
    id: 'med',
    ad: 'Uzatma (med)',
    aciklama: 'Üstünden sonra gelen elif, esreden sonra gelen ye, ötreden sonra gelen vav harfi uzatır: "â", "î", "û".',
    ornekler: [
      { arapca: 'بَا', okunus: 'bâ' },
      { arapca: 'بِي', okunus: 'bî' },
      { arapca: 'بُو', okunus: 'bû' },
      { arapca: 'قَالَ', okunus: 'kâle' },
      { arapca: 'قِيلَ', okunus: 'kîle' },
      { arapca: 'يَقُولُ', okunus: 'yekûlü' }
    ]
  }
];

/** Okuma alıştırmaları: önce kısa kelimeler, sonra Kur'an'dan kelimeler */
export const ALISTIRMALAR: { baslik: string; ornekler: OkumaOrnegi[] }[] = [
  {
    baslik: 'Kısa kelimeler',
    ornekler: [
      { arapca: 'كَتَبَ', okunus: 'ketebe' },
      { arapca: 'خَلَقَ', okunus: 'haleka' },
      { arapca: 'ذَهَبَ', okunus: 'zehebe' },
      { arapca: 'نَصَرَ', okunus: 'nasara' },
      { arapca: 'جَعَلَ', okunus: 'ce‘ale' },
      { arapca: 'سَمِعَ', okunus: 'semi‘a' }
    ]
  },
  {
    baslik: "Kur'an'dan kelimeler",
    ornekler: [
      { arapca: 'بِسْمِ', okunus: 'bismi' },
      { arapca: 'اللَّهِ', okunus: 'Allâhi' },
      { arapca: 'الرَّحْمَٰنِ', okunus: 'er-rahmâni' },
      { arapca: 'الرَّحِيمِ', okunus: 'er-rahîm' },
      { arapca: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', okunus: 'Bismillâhirrahmânirrahîm' },
      { arapca: 'الْحَمْدُ لِلَّهِ', okunus: 'Elhamdü lillâh' },
      { arapca: 'رَبِّ الْعَالَمِينَ', okunus: "Rabbi'l-âlemîn" },
      { arapca: 'قُلْ هُوَ اللَّهُ أَحَدٌ', okunus: 'Kul hüvallâhü ehad' }
    ]
  }
];

export const ELIFBA_KONTROL = false;
