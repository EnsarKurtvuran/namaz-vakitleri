/**
 * Okuma ekranı için okunuş ve meal durumu: kullanıcının gösterim ayarı (aç/kapa, kaynak)
 * ve ekrandaki surelerin inen katmanları.
 *
 *   const { ayar, setAyar, ceviriler, yukleniyor, eksik } = useKuranCevirisi([2]);
 *   ceviriler[2]?.meal?.metinler[254]  // Bakara 255'in meali
 */
import { useEffect, useMemo, useState } from 'react';
import { sureCevirisi, SureCevirisi } from '../services/quranService';
import { kuranGosterimKaydi } from './kayitlar';

export function useKuranCevirisi(sureler: number[]) {
  const [ayar, setAyar, hazir] = kuranGosterimKaydi.use();
  const [ceviriler, setCeviriler] = useState<Record<number, SureCevirisi>>({});
  const [yukleniyor, setYukleniyor] = useState(false);

  const sureAnahtari = sureler.join(',');
  const ayarAnahtari = `${ayar.okunusGoster}|${ayar.mealGoster}|${ayar.okunusKaynagi}|${ayar.mealKaynagi}`;

  useEffect(() => {
    if (!hazir) return;
    let iptal = false;
    setCeviriler({});
    if (!ayar.okunusGoster && !ayar.mealGoster) {
      setYukleniyor(false);
      return;
    }
    setYukleniyor(true);
    (async () => {
      // Sırayla: ilk sure hemen görünsün
      for (const s of sureAnahtari.split(',').map(Number).filter(Boolean)) {
        const c = await sureCevirisi(s, ayar);
        if (iptal) return;
        setCeviriler((x) => ({ ...x, [s]: c }));
      }
      if (!iptal) setYukleniyor(false);
    })().catch(() => !iptal && setYukleniyor(false));
    return () => {
      iptal = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hazir, sureAnahtari, ayarAnahtari]);

  const eksik = useMemo(() => Object.values(ceviriler).some((c) => c.eksik), [ceviriler]);
  /** Ekranda gerçekten kullanılan kaynakların adları (yedeğe geçildiyse onlar) */
  const kaynakAdlari = useMemo(() => {
    const ok = new Set<string>();
    const meal = new Set<string>();
    for (const c of Object.values(ceviriler)) {
      if (c.okunus) ok.add(c.okunus.ad);
      if (c.meal) meal.add(c.meal.ad);
    }
    return { okunus: [...ok], meal: [...meal] };
  }, [ceviriler]);

  return { ayar, setAyar, hazir, ceviriler, yukleniyor, eksik, kaynakAdlari };
}
