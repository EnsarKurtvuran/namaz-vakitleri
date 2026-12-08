/**
 * Kur'an dinleme: hafızlar ve ayet ses dosyalarının adresi.
 *
 * Sesler AlQuran Cloud'un açık ses sunucusundan (cdn.islamic.network) ayet ayet gelir.
 * Kişisel ve eğitim amaçlı kullanım serbest; kayıtların hakları hafızlarındır
 * (README → Yayından önce: uygulama ücretli olursa izin gerekir).
 */
export interface Hafiz {
  /** AlQuran Cloud ses kaydının adı */
  id: string;
  ad: string;
  not: string;
}

export const HAFIZLAR: Hafiz[] = [
  { id: 'ar.alafasy', ad: 'Mişari Raşid el-Afasi', not: 'Akıcı, orta hızda' },
  { id: 'ar.husary', ad: 'Mahmud Halil el-Husari', not: 'Ağır ve tane tane; öğrenirken uygun' },
  { id: 'ar.hudhaify', ad: 'Ali el-Huzeyfi', not: 'Sakin, Medine imamı' },
  { id: 'ar.mahermuaiqly', ad: 'Mahir el-Muaykılî', not: 'Yumuşak, Mekke imamı' }
];

export const VARSAYILAN_HAFIZ = HAFIZLAR[0].id;

export function hafizBul(id: string): Hafiz {
  return HAFIZLAR.find((h) => h.id === id) ?? HAFIZLAR[0];
}

/** Ayetin ses dosyası. g: uygulamadaki genel sıra (0–6235); sunucuda numaralar 1'den başlar. */
export function ayetSesAdresi(hafiz: string, g: number): string {
  return `https://cdn.islamic.network/quran/audio/128/${hafizBul(hafiz).id}/${Math.floor(g) + 1}.mp3`;
}

/** Ekrandaki aralıkta dinlemeye nereden başlanır: istenen ayet aralıktaysa o, değilse ilk ayet. */
export function baslangicAyeti(bas: number, son: number, istenen: number | null | undefined): number {
  return istenen != null && istenen >= bas && istenen <= son ? istenen : bas;
}
