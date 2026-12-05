/**
 * Sayıdan sonra gelen iyelik eki: 1'i, 2'si, 3'ü, 6'sı, 10'u, 20'si, 40'ı …
 * ("6 vakitten 5'i açık", "19 dua ve sureden 7'si ezberinde")
 */
export function iyelikEki(n: number): string {
  const son = Math.abs(n) % 10;
  const BIRLER = ['', 'i', 'si', 'ü', 'ü', 'i', 'sı', 'si', 'i', 'u'];
  if (son !== 0) return BIRLER[son];
  const onlar = Math.floor(Math.abs(n) / 10) % 10;
  if (n === 0) return 'ı';
  const ONLAR = ['', 'u', 'si', 'u', 'ı', 'si', 'ı', 'i', 'i', 'ı'];
  if (onlar !== 0) return ONLAR[onlar];
  return Math.abs(n) % 1000 === 0 ? 'i' : 'ü'; // 100'ü, 1000'i
}

/**
 * Arama ve eşleştirme anahtarı: büyük/küçük harf ve Türkçe harf farkı gözetmez.
 * "İstanbul", "ISTANBUL", "istanbul" aynı; "Çorum" ile "corum" aynı.
 */
export function aramaAnahtari(s: string): string {
  return s
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase()
    .replace(/[çc]/g, 'c')
    .replace(/[ğg]/g, 'g')
    .replace(/[ıiîİ]/g, 'i')
    .replace(/[öo]/g, 'o')
    .replace(/[şs]/g, 's')
    .replace(/[üuû]/g, 'u')
    .replace(/[âa]/g, 'a')
    .trim();
}

const kucuk = (s: string) => s.replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase();
const buyuk = (s: string) => s.replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase();

/** "BÜYÜKÇEKMECE" → "Büyükçekmece", "ŞEHİTKAMİL" → "Şehitkamil", "KAHRAMANMARAŞ" → "Kahramanmaraş" */
export function turkceBaslik(s: string): string {
  return kucuk(s.trim().replace(/\s+/g, ' '))
    .split(/([ -])/)
    .map((p) => (p === ' ' || p === '-' || !p ? p : buyuk(p[0]) + p.slice(1)))
    .join('');
}
