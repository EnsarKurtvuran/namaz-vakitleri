/**
 * Günün içerikleri ve mesaj görselleri: günün ayeti, hadisi, sözü; kandil mesajı ya da
 * (Perşembe akşam ezanından Cuma akşam ezanına kadar) Cuma mesajı.
 * Görsel 9:16 (WhatsApp durumu, Instagram hikâyesi) olarak paylaşılır ya da galeriye kaydedilir.
 * Karta dokununca arka plan sıradaki renge geçer (Instagram hikâyesi gibi); son seçilen renk hatırlanır.
 * Kur'an ekranından bir ayetle de açılır (?ayet=<genel sıra>).
 */
import { useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { HostInstance, Pressable, ScrollView, Text, View } from 'react-native';
import { yakinKandil } from '../../../src/core/calendar';
import { ayetAdi, ayetYeri } from '../../../src/core/kuran';
import { cumaDurumu, haftaninOgesi } from '../../../src/core/cuma';
import { AYETLER, CUMA_MESAJLARI, gununOgesi, HADISLER, kandilMesaji, SOZLER } from '../../../src/data/icerik';
import { ayetMetni } from '../../../src/data/kuran';
import { gorselKaydet, gorselPaylas } from '../../../src/services/device';
import { useApp } from '../../../src/state/AppState';
import { gorevTamamla, paylasRenkKaydi } from '../../../src/state/kayitlar';
import { tapHaptic } from '../../../src/services/device';
import { showAlert } from '../../../src/ui/alert';
import { Arapca } from '../../../src/ui/Arapca';
import { Icon } from '../../../src/ui/Icon';
import { Page, PrimaryButton, SecondaryButton } from '../../../src/ui/kit';
import { Logo } from '../../../src/ui/Logo';
import { usePalette } from '../../../src/ui/theme';

interface Icerik {
  sekme: string;
  ust: string;
  ar?: string;
  ana: string;
  kaynak: string;
  buyuk: boolean;
}

/** Arka planlar: düz renkler ve geçişli renkler (üstten alta). `ince`: başlık, kaynak ve logo rengi. */
const RENKLER: { ad: string; bg: [string, string]; fg: string; ince: string }[] = [
  { ad: 'Zümrüt', bg: ['#0F5A44', '#0F5A44'], fg: '#FFFFFF', ince: '#CFE5DC' },
  { ad: 'Gün doğumu', bg: ['#F4A259', '#B23A6E'], fg: '#FFFFFF', ince: '#FCE3D3' },
  { ad: 'Gece mavisi', bg: ['#1D2B4A', '#1D2B4A'], fg: '#FFFFFF', ince: '#C9D3EA' },
  { ad: 'Deniz', bg: ['#2C8C99', '#0E2954'], fg: '#FFFFFF', ince: '#D2ECEF' },
  { ad: 'Kum', bg: ['#EFE4CF', '#EFE4CF'], fg: '#14201B', ince: '#5B4E36' },
  { ad: 'Lavanta', bg: ['#9B8AD0', '#4A3B78'], fg: '#FFFFFF', ince: '#ECE6FA' },
  { ad: 'Mürdüm', bg: ['#4A2340', '#4A2340'], fg: '#FFFFFF', ince: '#E7CFE0' },
  { ad: 'Orman', bg: ['#3F8F5B', '#123524'], fg: '#FFFFFF', ince: '#D8EEDD' },
  { ad: 'Altın', bg: ['#F3D9A4', '#D49A3E'], fg: '#2B1D07', ince: '#5E4115' },
  { ad: 'Gece', bg: ['#2E3359', '#0B0E1F'], fg: '#FFFFFF', ince: '#C9CDEB' }
];

export default function Paylas() {
  const c = usePalette();
  const { now, getDay } = useApp();
  const p = useLocalSearchParams<{ sekme?: string; ayet?: string }>();
  const kart = useRef<HostInstance>(null);
  const [renkHam, setRenk] = paylasRenkKaydi.use();
  const renk = renkHam % RENKLER.length;
  const sonrakiRenk = () => {
    tapHaptic();
    setRenk((renk + 1) % RENKLER.length);
  };
  const [mesgul, setMesgul] = useState(false);

  const ozelAyet = p.ayet != null && p.ayet !== '' ? Number(p.ayet) : null;
  const gunAyet = gununOgesi(AYETLER, now.date);
  const hadis = gununOgesi(HADISLER, now.date);
  const soz = gununOgesi(SOZLER, now.date);
  const kandil = yakinKandil(now.date);
  const cuma = cumaDurumu(now.date, now.minutes, getDay(now.date).times.aksam);

  const ayetIcerik = (): Icerik => {
    if (ozelAyet != null && Number.isFinite(ozelAyet)) {
      const y = ayetYeri(ozelAyet);
      const bilinen = AYETLER.find((a) => a.g === y.g && !a.kirp);
      return { sekme: 'Ayet', ust: 'Kur\'an-ı Kerim', ar: ayetMetni(y.sure, y.ayet), ana: bilinen?.tr ?? '', kaynak: ayetAdi(y.g), buyuk: false };
    }
    const y = ayetYeri(gunAyet.g);
    return { sekme: 'Günün ayeti', ust: 'Günün ayeti', ar: ayetMetni(y.sure, y.ayet, gunAyet.kirp), ana: gunAyet.tr, kaynak: ayetAdi(y.g), buyuk: false };
  };

  // Dördüncü sekme: yakında kandil varsa kandil mesajı; Perşembe akşamından Cuma akşamına kadar Cuma mesajı; yoksa hiç.
  const ozel: Icerik | null = kandil
    ? { sekme: 'Kandil mesajı', ust: 'Kandil', ana: kandilMesaji(kandil).baslik, kaynak: kandilMesaji(kandil).metin, buyuk: true }
    : cuma.acik && cuma.cuma
      ? { sekme: 'Cuma mesajı', ust: 'Hayırlı Cumalar', ana: haftaninOgesi(CUMA_MESAJLARI, cuma.cuma), kaynak: '', buyuk: true }
      : null;
  const icerikler: Icerik[] = [
    ayetIcerik(),
    { sekme: 'Günün hadisi', ust: 'Günün hadisi', ana: hadis.metin, kaynak: hadis.kaynak, buyuk: true },
    { sekme: 'Günün sözü', ust: 'Günün sözü', ana: soz.metin, kaynak: soz.kaynak, buyuk: true },
    ...(ozel ? [ozel] : [])
  ];
  // Bugün'deki hikâyeden gelinince o sekme açılır ("0" = Günün ayeti; eskiden 0 boş sayılıp kandil açılıyordu)
  const istenen = p.sekme != null && p.sekme !== '' && Number.isFinite(Number(p.sekme)) ? Number(p.sekme) : null;
  const [sira, setSira] = useState(() => Math.max(0, Math.min(icerikler.length - 1, istenen ?? (ozel && ozelAyet == null ? 3 : 0))));
  const it = icerikler[Math.min(sira, icerikler.length - 1)];
  const r = RENKLER[renk];
  const uzunAr = (it.ar?.length ?? 0) > 120;

  const paylas = async () => {
    setMesgul(true);
    try {
      const ok = await gorselPaylas(kart.current);
      if (ok) gorevTamamla('sozGonder', now.date);
      else showAlert('Görsel paylaşma', 'Görsel paylaşma telefonda çalışır.');
    } catch {
      showAlert('Paylaşılamadı', 'Görsel hazırlanırken bir sorun oldu.');
    } finally {
      setMesgul(false);
    }
  };

  const kaydet = async () => {
    try {
      const ok = await gorselKaydet(kart.current);
      showAlert(ok ? 'Galeriye kaydedildi' : 'Kaydedilemedi', ok ? undefined : 'Galeriye kaydetmek için izin gerekiyor (tarayıcı önizlemesinde çalışmaz).');
    } catch {
      showAlert('Kaydedilemedi', 'Görsel hazırlanırken bir sorun oldu.');
    }
  };

  return (
    <Page title={it.sekme}>
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 6 }}>
        {icerikler.map((x, i) => (
          <Pressable
            key={x.sekme}
            onPress={() => setSira(i)}
            accessibilityRole="tab"
            accessibilityState={{ selected: i === sira }}
            accessibilityLabel={x.sekme}
            style={{ flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2, backgroundColor: i === sira ? c.accent : c.surface, borderWidth: i === sira ? 0 : 1, borderColor: c.border }}
          >
            <Text numberOfLines={2} style={{ fontSize: 12, fontWeight: '600', textAlign: 'center', color: i === sira ? c.onAccent : c.text }} maxFontSizeMultiplier={1.2}>
              {x.sekme}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={sonrakiRenk} accessibilityRole="button" accessibilityHint="Arka plan rengini değiştirir" style={{ alignItems: 'center' }}>
        <View
          ref={kart}
          collapsable={false}
          accessibilityRole="image"
          accessibilityLabel={`${it.sekme} görseli: ${it.ana || it.kaynak}. Rengi değiştirmek için dokun.`}
          style={{ width: 270, height: 480, borderRadius: 22, overflow: 'hidden', backgroundColor: r.bg[1], paddingHorizontal: 24, paddingTop: 56, paddingBottom: 52, justifyContent: 'center', alignItems: 'center' }}
        >
          <LinearGradient colors={r.bg} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          <Text style={{ position: 'absolute', top: 24, fontSize: 12, fontWeight: '700', letterSpacing: 1.5, color: r.ince }} maxFontSizeMultiplier={1}>
            {it.ust.toLocaleUpperCase('tr-TR')}
          </Text>
          {!!it.ar && (
            <Arapca boy={uzunAr ? 17 : 24} style={{ color: r.fg, textAlign: 'center', lineHeight: uzunAr ? 32 : 44, marginBottom: 12 }}>
              {it.ar}
            </Arapca>
          )}
          {!!it.ana && (
            <Text style={{ fontSize: it.buyuk ? (it.ana.length > 90 ? 20 : 24) : 17, lineHeight: it.buyuk ? (it.ana.length > 90 ? 28 : 33) : 25, fontWeight: it.buyuk ? '700' : '500', color: r.fg, textAlign: 'center' }} maxFontSizeMultiplier={1}>
              {it.ana}
            </Text>
          )}
          {!!it.kaynak && (
            <Text style={{ marginTop: 12, fontSize: 13, lineHeight: 19, color: r.ince, textAlign: 'center' }} maxFontSizeMultiplier={1}>
              {it.kaynak}
            </Text>
          )}
          <View style={{ position: 'absolute', bottom: 18, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Logo size={20} color={r.ince} id="paylas-logo" />
            <Text style={{ fontSize: 12, fontWeight: '600', color: r.ince }} maxFontSizeMultiplier={1}>
              Vakit uygulaması
            </Text>
          </View>
        </View>
      </Pressable>
      <Text style={{ marginTop: -4, fontSize: c.fs(13), color: c.muted, textAlign: 'center' }}>Rengi değiştirmek için karta dokun</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 4, alignItems: 'center' }}>
        {RENKLER.map((x, i) => (
          <Pressable
            key={x.ad}
            onPress={() => setRenk(i)}
            accessibilityRole="radio"
            accessibilityState={{ checked: i === renk }}
            accessibilityLabel={x.ad}
            style={{ width: 40, height: 40, borderRadius: 20, overflow: 'hidden', borderWidth: i === renk ? 3 : 1, borderColor: i === renk ? c.amber : c.border }}
          >
            <LinearGradient colors={x.bg} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ flex: 1 }} />
          </Pressable>
        ))}
      </ScrollView>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 3 }}>
          <PrimaryButton label="Paylaş" busy={mesgul} onPress={paylas} icon={<Icon name="whatsapp" size={20} color={c.onAccent} strokeWidth={2} />} />
        </View>
        <View style={{ flex: 2 }}>
          <SecondaryButton label="Kaydet" onPress={kaydet} />
        </View>
      </View>
      <Text style={{ marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted, textAlign: 'center' }}>
        Paylaş'a dokununca WhatsApp'ı seçip "Durum"a ya da bir kişiye gönderebilirsin.
      </Text>
    </Page>
  );
}
