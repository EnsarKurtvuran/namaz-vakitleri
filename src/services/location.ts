/**
 * Konum: yalnızca yaklaşık konum istenir ve telefonda kalır.
 */
import * as Location from 'expo-location';
import { Place } from './prayerData';

export async function placeFromDevice(): Promise<Place | null> {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (perm.status !== 'granted') return null;
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
  let name = 'Konumum';
  try {
    const [addr] = await Location.reverseGeocodeAsync({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    if (addr) name = [addr.region, addr.subregion ?? addr.city].filter(Boolean).join(', ') || name;
  } catch {
    // Adres bulunamazsa koordinatla devam edilir.
  }
  return {
    diyanetId: null, // il/ilçe eşleştirmesi Diyanet listesi gelince yapılacak
    name,
    coords: {
      lat: pos.coords.latitude,
      lon: pos.coords.longitude,
      offsetMin: -new Date().getTimezoneOffset()
    }
  };
}
