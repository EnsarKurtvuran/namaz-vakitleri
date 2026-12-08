/**
 * Kur'an dinleme: ayet seslerini telefona indirme ve dinleme listesini hazırlama.
 * İndirilen ayetler internetsiz çalınır; indirilmemişler sunucudan akar.
 */
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { ayetSesAdresi } from '../core/kuranSes';

function klasor(hafiz: string): Directory | null {
  if (Platform.OS === 'web') return null;
  try {
    return new Directory(Paths.document, 'kuran-ses', hafiz);
  } catch {
    return null;
  }
}

function dosya(hafiz: string, g: number): File | null {
  const k = klasor(hafiz);
  return k ? new File(k, `${g + 1}.mp3`) : null;
}

function varMi(f: File | null): boolean {
  try {
    return !!f && f.exists;
  } catch {
    return false;
  }
}

/** Dinleme listesi: indirilmiş ayet için telefondaki dosya, değilse sunucu adresi. */
export function dinlemeKaynaklari(hafiz: string, ayetler: number[]): string[] {
  return ayetler.map((g) => {
    const f = dosya(hafiz, g);
    return varMi(f) ? f!.uri : ayetSesAdresi(hafiz, g);
  });
}

/** Aralıktaki ayetlerden kaçı telefonda. */
export function indirilenSayisi(hafiz: string, ayetler: number[]): number {
  if (Platform.OS === 'web') return 0;
  return ayetler.reduce((n, g) => n + (varMi(dosya(hafiz, g)) ? 1 : 0), 0);
}

/**
 * Ayetleri sırayla indirir. İptal edilirse ya da internet giderse kalanlar sonra devam eder;
 * inmiş olanlar silinmez. Dönen değer: telefondaki ayet sayısı.
 */
export async function ayetleriIndir(
  hafiz: string,
  ayetler: number[],
  ilerleme: (inen: number, toplam: number) => void,
  iptal: () => boolean
): Promise<number> {
  const k = klasor(hafiz);
  if (!k) return 0;
  if (!k.exists) k.create({ intermediates: true, idempotent: true });
  let inen = 0;
  for (const g of ayetler) {
    if (iptal()) break;
    const f = dosya(hafiz, g)!;
    if (!varMi(f)) {
      try {
        await File.downloadFileAsync(ayetSesAdresi(hafiz, g), f);
      } catch {
        break;
      }
    }
    inen++;
    ilerleme(inen, ayetler.length);
  }
  return indirilenSayisi(hafiz, ayetler);
}

/** Bir hafızın bütün indirilmiş seslerini siler (yer açmak için). */
export function hafizSesleriniSil(hafiz: string): void {
  const k = klasor(hafiz);
  try {
    if (k?.exists) k.delete();
  } catch {
    // silinemediyse bir sonraki denemede tekrar denenir
  }
}
