/**
 * Kur'an dinleme çubuğu (okuma ekranının altında).
 * Ayetler sırayla çalar; çalan ayet okuma ekranında vurgulanır. Hafız seçilebilir,
 * ayet tekrar ettirilebilir, ekrandaki sure ya da cüz telefona indirilip internetsiz dinlenebilir.
 * Telefon kilitliyken de çalmaya devam eder.
 */
import { setAudioModeAsync, useAudioPlaylist, useAudioPlaylistStatus } from 'expo-audio';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ayetYeri, sure } from '../core/kuran';
import { HAFIZLAR, hafizBul } from '../core/kuranSes';
import { ayetleriIndir, dinlemeKaynaklari, indirilenSayisi } from '../services/kuranSesService';
import { kuranSesKaydi } from '../state/kayitlar';
import { Icon, IconName } from './Icon';
import { usePalette } from './theme';

export interface DinlemeIstegi {
  /** Başlanacak ayet (genel sıra) */
  g: number;
  /** Aynı ayete tekrar dokunulunca da başa sarsın diye her istekte değişir */
  n: number;
}

export function KuranOynatici({
  ayetler,
  istek,
  baslik,
  onAyet,
  kapat
}: {
  ayetler: number[];
  istek: DinlemeIstegi;
  baslik: string;
  onAyet: (g: number | null) => void;
  kapat: () => void;
}) {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const [ses, setSes] = kuranSesKaydi.use();
  const [surum, setSurum] = useState(0);
  const [hafizSecimi, setHafizSecimi] = useState(false);
  const [indirme, setIndirme] = useState<{ inen: number; toplam: number } | null>(null);
  const iptal = useRef(false);

  const kaynaklar = useMemo(() => dinlemeKaynaklari(ses.hafiz, ayetler), [ses.hafiz, ayetler, surum]);
  const liste = useAudioPlaylist({ sources: kaynaklar, updateInterval: 400 });
  const durum = useAudioPlaylistStatus(liste);
  const hedef = useRef(Math.max(0, ayetler.indexOf(istek.g)));
  const caliyordu = useRef(true);
  const telefonda = useMemo(() => indirilenSayisi(ses.hafiz, ayetler), [ses.hafiz, ayetler, surum]);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
    return () => {
      iptal.current = true;
    };
  }, []);

  // Liste her kurulduğunda (açılış, hafız değişimi, indirme sonrası) kalınan ayetten devam
  useEffect(() => {
    liste.skipTo(Math.min(hedef.current, Math.max(0, ayetler.length - 1)));
    if (caliyordu.current) liste.play();
    try {
      liste.setActiveForLockScreen(true, { title: baslik, artist: hafizBul(ses.hafiz).ad, albumTitle: "Kur'an-ı Kerim" });
    } catch {
      // kilit ekranı denetimi olmayan cihazlarda sorun değil
    }
    return () => {
      try {
        liste.setActiveForLockScreen(false);
      } catch {
        // liste zaten kapanmış olabilir
      }
    };
  }, [liste]);

  useEffect(() => {
    liste.loop = ses.tekrar ? 'single' : 'none';
  }, [liste, ses.tekrar]);

  // Okuma ekranında başka bir ayetin "dinle" düğmesine basıldı
  useEffect(() => {
    const i = ayetler.indexOf(istek.g);
    if (i < 0) return;
    hedef.current = i;
    caliyordu.current = true;
    liste.skipTo(i);
    liste.play();
  }, [istek.n]);

  const index = durum.trackCount > 0 ? durum.currentIndex : hedef.current;
  useEffect(() => {
    if (durum.trackCount > 0) hedef.current = durum.currentIndex;
    onAyet(ayetler[index] ?? null);
  }, [index]);

  useEffect(() => () => onAyet(null), []);

  const sonda = index >= ayetler.length - 1;
  const bitti = !durum.playing && durum.didJustFinish && sonda && !ses.tekrar;
  const yukleniyor = durum.playing && (durum.isBuffering || !durum.isLoaded);
  const y = ayetYeri(ayetler[index] ?? ayetler[0] ?? 0);

  const oynatDuraklat = () => {
    if (durum.playing) {
      caliyordu.current = false;
      liste.pause();
    } else {
      caliyordu.current = true;
      if (bitti) liste.skipTo(0);
      liste.play();
    }
  };

  const indir = async () => {
    if (indirme) {
      iptal.current = true;
      return;
    }
    iptal.current = false;
    setIndirme({ inen: 0, toplam: ayetler.length });
    await ayetleriIndir(ses.hafiz, ayetler, (inen, toplam) => setIndirme({ inen, toplam }), () => iptal.current);
    setIndirme(null);
    caliyordu.current = durum.playing;
    setSurum((s) => s + 1);
  };

  const tamami = telefonda >= ayetler.length;
  const durumYazisi = indirme
    ? `İniyor: ${indirme.inen} / ${indirme.toplam} ayet`
    : bitti
      ? 'Bitti'
      : yukleniyor
        ? 'Yükleniyor… (indirilmemiş ayetler için internet gerekir)'
        : tamami
          ? 'Telefonda, internetsiz çalar'
          : telefonda > 0
            ? `${telefonda} / ${ayetler.length} ayet telefonda`
            : hafizBul(ses.hafiz).ad;

  const dugme = (ad: IconName, etiket: string, onPress: () => void, secili = false, buyuk = false) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={etiket}
      accessibilityState={{ selected: secili }}
      hitSlop={4}
      style={{
        width: buyuk ? 58 : 46,
        height: buyuk ? 58 : 46,
        borderRadius: 29,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: buyuk ? c.accent : secili ? c.soft : 'transparent'
      }}
    >
      <Icon name={ad} size={buyuk ? 26 : 22} color={buyuk ? c.onAccent : secili ? c.accentText : c.text} strokeWidth={2} />
    </Pressable>
  );

  return (
    <View
      accessibilityLabel="Kur'an dinleme"
      style={{ borderTopWidth: 1, borderColor: c.border, backgroundColor: c.surface, paddingHorizontal: 14, paddingTop: 10, paddingBottom: insets.bottom + 10, gap: 6 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ fontSize: c.fs(15), fontWeight: '700', color: c.text }}>
            {sure(y.sure).ad} · {y.ayet}. ayet
          </Text>
          <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {(yukleniyor || !!indirme) && <ActivityIndicator size="small" color={c.accentText} />}
            <Text numberOfLines={1} style={{ flex: 1, fontSize: c.fs(13), color: c.muted }}>
              {durumYazisi}
            </Text>
          </View>
        </View>
        <Pressable
          onPress={() => setHafizSecimi(true)}
          accessibilityRole="button"
          accessibilityLabel={`Hafız: ${hafizBul(ses.hafiz).ad}. Değiştir`}
          style={{ minHeight: 40, paddingHorizontal: 12, borderRadius: 20, justifyContent: 'center', backgroundColor: c.soft }}
        >
          <Text style={{ fontSize: c.fs(13), fontWeight: '600', color: c.accentText }}>Hafız ▾</Text>
        </Pressable>
        <Pressable onPress={kapat} accessibilityRole="button" accessibilityLabel="Dinlemeyi kapat" hitSlop={6} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="kapat" size={20} color={c.muted} />
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {dugme('tekrar', ses.tekrar ? 'Ayet tekrarı açık' : 'Ayeti tekrarla', () => setSes((s) => ({ ...s, tekrar: !s.tekrar })), ses.tekrar)}
        {dugme('onceki', 'Önceki ayet', () => {
          caliyordu.current = true;
          liste.skipTo(Math.max(0, index - 1));
          liste.play();
        })}
        {dugme(durum.playing ? 'duraklat' : 'oynat', durum.playing ? 'Durdur' : 'Dinle', oynatDuraklat, false, true)}
        {dugme('sonraki', 'Sonraki ayet', () => {
          if (sonda) return;
          caliyordu.current = true;
          liste.skipTo(index + 1);
          liste.play();
        })}
        {Platform.OS === 'web'
          ? <View style={{ width: 46 }} />
          : dugme(tamami ? 'tik' : 'indir', indirme ? 'İndirmeyi durdur' : tamami ? 'Telefona indirildi' : 'İnternetsiz dinlemek için indir', tamami && !indirme ? () => {} : indir, tamami || !!indirme)}
      </View>

      <Modal visible={hafizSecimi} animationType="slide" transparent onRequestClose={() => setHafizSecimi(false)}>
        <Pressable accessibilityLabel="Kapat" onPress={() => setHafizSecimi(false)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' }} />
        <View style={{ backgroundColor: c.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: insets.bottom + 12 }}>
          <Text accessibilityRole="header" style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 6, fontSize: c.fs(18), fontWeight: '700', color: c.text }}>
            Hafız seç
          </Text>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingBottom: 8 }}>
            {HAFIZLAR.map((h) => {
              const on = h.id === ses.hafiz;
              return (
                <Pressable
                  key={h.id}
                  onPress={() => {
                    caliyordu.current = durum.playing;
                    setSes((s) => ({ ...s, hafiz: h.id }));
                    setHafizSecimi(false);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, borderWidth: on ? 2 : 1, borderColor: on ? c.accentText : c.border, backgroundColor: c.surface }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: c.fs(15), fontWeight: on ? '700' : '600', color: c.text }}>{h.ad}</Text>
                    <Text style={{ fontSize: c.fs(13), color: c.muted }}>{h.not}</Text>
                  </View>
                  {on && <Icon name="tik" size={18} color={c.accentText} strokeWidth={2.4} />}
                </Pressable>
              );
            })}
            <Text style={{ marginTop: 4, fontSize: c.fs(12), lineHeight: c.fs(17), color: c.muted }}>
              Sesler ayet ayet AlQuran Cloud'dan (cdn.islamic.network) gelir. İndirdiğin sureler telefonda kalır ve internetsiz çalar.
            </Text>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
