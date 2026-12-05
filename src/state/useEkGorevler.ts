/**
 * Ağacım'ın günlük ve ek görevleri: bugünün kayıtlarından hesaplanır.
 * Yaprakların yazılması ve görevlerin kendiliğinden işaretlenmesi GunlukIzleyici'de (bütün uygulama boyunca).
 */
import { bugununGorevleri, GorevId } from '../core/agac';
import { ekGorevDurumu, GunVerisi, siradakiNamaz } from '../core/ekGorev';
import { NAMAZ_IDS, NamazId, PrayerId } from '../core/prayer';
import { kazaTotal } from '../core/tracking';
import { useApp } from './AppState';
import { agacKaydi, duaKaydi, kuranKaydi } from './kayitlar';
import { useZikirToplami } from './zikirOzeti';

/** Bir namazın vakti hangi vakitle girer, hangisiyle çıkar (yatsı gün içinde çıkmaz) */
const VAKIT_ARALIGI: Record<NamazId, [PrayerId, PrayerId | null]> = {
  sabah: ['imsak', 'gunes'],
  ogle: ['ogle', 'ikindi'],
  ikindi: ['ikindi', 'aksam'],
  aksam: ['aksam', 'yatsi'],
  yatsi: ['yatsi', null]
};

export function useEkGorevler() {
  const { now, tracking, getDay } = useApp();
  const [agac, setAgac, agacHazir] = agacKaydi.use();
  const [kuran] = kuranKaydi.use();
  const [dua] = duaKaydi.use();
  const zikir = useZikirToplami(now.date);

  const temel = bugununGorevleri(now.date);
  const yapilan: GorevId[] = agac.gunler[now.date] ?? [];
  const temelBitti = temel.every((g) => yapilan.includes(g.id));

  const times = getDay(now.date).times;
  const isaretli = NAMAZ_IDS.filter((n) => tracking.days[now.date]?.[n]);
  const sira = siradakiNamaz(
    isaretli,
    (n) => now.minutes >= times[VAKIT_ARALIGI[n][0]],
    (n) => {
      const son = VAKIT_ARALIGI[n][1];
      return son != null && now.minutes >= times[son];
    }
  );

  const veri: GunVerisi = {
    namazlar: isaretli,
    siradakiNamaz: sira.namaz,
    siradakiGirdi: sira.girdi,
    zikir,
    kuranSayfa: kuran.bugun.tarih === now.date ? kuran.bugun.sayfalar.length : 0,
    kaza: tracking.kazaGunleri?.[now.date] ?? 0,
    kazaBorcu: kazaTotal(tracking),
    dua: dua.okunan[now.date]?.length ?? 0
  };

  return { temel, yapilan, temelBitti, veri, ek: ekGorevDurumu(veri, temelBitti), agac, setAgac, agacHazir };
}
