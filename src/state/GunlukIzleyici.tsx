/**
 * Uygulama açık olduğu sürece arka planda çalışan küçük izleyici (ekranda bir şey çizmez):
 *   1. Ağacım'ın günlük görevlerini, başka ekranlarda yapılanlara göre kendiliğinden işaretler.
 *   2. Ek görevlerden gelen bugünkü yaprağı yazar (günde en çok 10).
 *   3. Kaza takibi açıksa, işaretlenmeyen vakitleri gün sonunda kazaya ekler: tek günse sormadan
 *      (Bugün ekranında geri alınabilir), birden çok günse Bugün ekranında sorar (KazaKarti).
 */
import { useEffect } from 'react';
import { ekYaprakYaz } from '../core/agac';
import { islemeKarari, islenecekGunler } from '../core/kaza';
import { useApp } from './AppState';
import { duaKaydi, gorevTamamla } from './kayitlar';
import { useEkGorevler } from './useEkGorevler';

export function GunlukIzleyici() {
  const { ready, now, tracking, dispatch } = useApp();
  const { veri, ek, agac, setAgac, agacHazir } = useEkGorevler();
  const d = now.date;

  // 1. Günlük görevler
  const zikir33 = veri.zikir >= 33;
  useEffect(() => {
    if (!ready) return;
    if (veri.namazlar.length > 0) gorevTamamla('namazIsaret', d);
    const okunan = duaKaydi.get().okunan[d] ?? [];
    if (okunan.includes('sabah')) gorevTamamla('sabahDuasi', d);
    if (okunan.includes('aksam')) gorevTamamla('aksamDuasi', d);
    if (okunan.includes('ayetelkursi')) gorevTamamla('ayetelkursi', d);
    if (veri.kuranSayfa > 0) gorevTamamla('kuranSayfa', d);
    if (zikir33) gorevTamamla('zikir33', d);
  }, [ready, d, veri.namazlar.length, veri.dua, veri.kuranSayfa, zikir33]);

  // 2. Ek görev yaprakları (yalnızca bugünün kaydı değişir)
  const kayitli = agac.ek?.[d] ?? 0;
  useEffect(() => {
    if (!ready || !agacHazir || kayitli === ek.yaprak) return;
    setAgac((k) => ekYaprakYaz(k, d, ek.yaprak));
  }, [ready, agacHazir, d, kayitli, ek.yaprak, setAgac]);

  // 3. Kaza: gün sonu
  const takip = tracking.kazaTakip;
  useEffect(() => {
    if (!ready || !takip) return;
    const gunler = islenecekGunler(tracking, d);
    if (islemeKarari(gunler) === 'otomatik') dispatch({ type: 'kazayaIsle', gunler, ekle: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, d, takip?.islenen, takip?.baslangic]);

  return null;
}
