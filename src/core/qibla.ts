/**
 * Kıble yönü ve Mekke'ye uzaklık.
 *
 * Kıble açısı, bulunulan yerden Kâbe'ye giden en kısa yolun (büyük daire)
 * başlangıç yönüdür; gerçek kuzeyden saat yönünde derece olarak verilir.
 */

export const KAABA = { lat: 21.422487, lon: 39.826206 };

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** 0–360 arasına getirir. */
export function normalizeDeg(a: number): number {
  const r = a % 360;
  return r < 0 ? r + 360 : r;
}

/** Gerçek kuzeyden saat yönünde kıble açısı (0–360). */
export function qiblaBearing(lat: number, lon: number): number {
  const p1 = rad(lat);
  const p2 = rad(KAABA.lat);
  const dl = rad(KAABA.lon - lon);
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return normalizeDeg(deg(Math.atan2(y, x)));
}

/** İki nokta arası kuş uçuşu uzaklık (km). */
export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function distanceToKaabaKm(lat: number, lon: number): number {
  return distanceKm(lat, lon, KAABA.lat, KAABA.lon);
}

const YONLER = ['Kuzey', 'Kuzeydoğu', 'Doğu', 'Güneydoğu', 'Güney', 'Güneybatı', 'Batı', 'Kuzeybatı'];

/** 151 → "Güneydoğu" */
export function directionName(bearing: number): string {
  return YONLER[Math.round(normalizeDeg(bearing) / 45) % 8];
}

/** a'dan b'ye en kısa dönüş (−180, 180]. Pozitif: saat yönünde. */
export function angleDiff(a: number, b: number): number {
  let d = normalizeDeg(b - a);
  if (d > 180) d -= 360;
  return d;
}

/** 2387 → "2.390" (onlara yuvarlanmış, Türkçe binlik ayracıyla) */
export function formatKm(km: number): string {
  const rounded = km >= 100 ? Math.round(km / 10) * 10 : Math.round(km);
  return String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Pusula titremesini azaltır. Yeni ölçümü bir öncekine kısa yoldan yaklaştırır
 * (359° → 1° geçişinde ters tarafa dönmez). Küçük oynamalar yavaş, büyük dönüşler hızlı izlenir.
 */
export function yumusatYon(onceki: number | null, yeni: number, alfa = 0.15): number {
  if (onceki == null || !Number.isFinite(onceki)) return normalizeDeg(yeni);
  const d = angleDiff(onceki, yeni);
  const a = Math.abs(d) > 25 ? 0.45 : alfa;
  return normalizeDeg(onceki + d * a);
}

/** Kıbleye dönük mü? Sınırda titreşim tekrar etmesin diye girerken ±4°, çıkarken ±7°. */
export function kibleyeDonuk(oncedenDonuk: boolean, sapma: number): boolean {
  const m = Math.abs(sapma);
  return oncedenDonuk ? m <= 7 : m <= 4;
}
