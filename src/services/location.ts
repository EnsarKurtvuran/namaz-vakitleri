/**
 * Konum: yalnızca yaklaşık konum istenir ve telefonda kalır.
 * Adresteki il ve ilçe, Diyanet'in ilçe listesinde telefonda aranır (servise yalnızca il numarası gider);
 * bulunursa vakitler Diyanet'ten gelir.
 */
import * as Location from 'expo-location';
import { Place } from './prayerData';
import { adrestenIlce } from './prayerTimesService';

/** İlçe eşleştirmesi en fazla bu kadar bekler; olmazsa konum yine de kullanılır. */
const ESLESTIRME_SURESI = 8000;

function sureli<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]).catch(() => null);
}

export async function placeFromDevice(): Promise<Place | null> {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (perm.status !== 'granted') return null;
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
  let name = 'Konumum';
  let diyanetId: number | null = null;
  try {
    const [addr] = await Location.reverseGeocodeAsync({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    if (addr) {
      const ilce = addr.subregion ?? addr.city ?? null;
      name = [addr.region, ilce].filter(Boolean).join(', ') || name;
      if (addr.region && (addr.isoCountryCode ?? 'TR') === 'TR') {
        const k = await sureli(adrestenIlce(addr.region, ilce), ESLESTIRME_SURESI);
        if (k) diyanetId = k.id;
      }
    }
  } catch {
    // Adres bulunamazsa koordinatla devam edilir (Aladhan ya da telefonun hesabı).
  }
  return {
    diyanetId,
    name,
    coords: {
      lat: pos.coords.latitude,
      lon: pos.coords.longitude,
      offsetMin: -new Date().getTimezoneOffset()
    }
  };
}
