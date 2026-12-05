/**
 * Açılış 1/2: konum. Ayarlardan "Konumu değiştir" ile de açılır (mod=ayar).
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { placeFromDevice } from '../../src/services/location';
import { useApp } from '../../src/state/AppState';
import { showAlert } from '../../src/ui/alert';
import { BackButton, PrimaryButton, SecondaryButton } from '../../src/ui/kit';
import { usePalette } from '../../src/ui/theme';

export default function Konum() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { setPlace, place } = useApp();
  const { mod } = useLocalSearchParams<{ mod?: string }>();
  const ayar = mod === 'ayar';
  const [busy, setBusy] = useState(false);

  const next = () => (ayar ? router.back() : router.push('/acilis/bildirim'));
  const pickIl = () => router.push({ pathname: '/il-sec', params: { mod: ayar ? 'ayar' : 'acilis' } });

  const useDevice = async () => {
    setBusy(true);
    try {
      const p = await placeFromDevice();
      if (p) {
        setPlace(p);
        next();
      } else {
        showAlert('Konum izni verilmedi', 'Sorun değil. İlini listeden seçebilirsin.', [
          { text: 'Vazgeç', style: 'cancel' },
          { text: 'İl seç', onPress: pickIl }
        ]);
      }
    } catch {
      showAlert('Konum bulunamadı', 'Konum servisi kapalı olabilir. İlini listeden seçebilirsin.', [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'İl seç', onPress: pickIl }
      ]);
    } finally {
      setBusy(false);
    }
  };

  const check = (label: string) => (
    <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={c.accentText} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <Circle cx={12} cy={12} r={10} />
        <Path d="m8 12 3 3 5-6" />
      </Svg>
      <Text style={{ flex: 1, fontSize: c.fs(15), color: c.text }}>{label}</Text>
    </View>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + (ayar ? 8 : 24), paddingHorizontal: 24, paddingBottom: insets.bottom + 24 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
        {ayar ? (
          <BackButton color={c.text} />
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Svg width={32} height={32} viewBox="0 0 32 32" fill="none">
              <Rect width={32} height={32} rx={9} fill={c.accent} />
              <Path d="M10 24V15a6 6 0 0 1 12 0v9" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
              <Path d="M16 9V6" stroke={c.amber} strokeWidth={2} strokeLinecap="round" />
            </Svg>
            <Text style={{ fontSize: c.fs(20), fontWeight: '700', color: c.text }}>Vakit</Text>
          </View>
        )}
        {!ayar && <Text style={{ fontSize: c.fs(13), fontWeight: '500', color: c.muted }}>1 / 2</Text>}
      </View>

      <View style={{ marginTop: ayar ? 16 : 40, alignItems: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Svg width={180} height={180} viewBox="0 0 200 200" fill="none">
          <Circle cx={100} cy={100} r={96} fill={c.soft} />
          <Circle cx={100} cy={100} r={64} fill={c.surface} stroke={c.border} strokeWidth={2} />
          <Path d="M72 140V100a28 28 0 0 1 56 0v40" stroke={c.accentText} strokeWidth={4} strokeLinecap="round" />
          <Path d="M100 66V56" stroke={c.amber} strokeWidth={4} strokeLinecap="round" />
          <Path d="M100 92c-8 0-14 6-14 13.5C86 116 100 128 100 128s14-12 14-22.5C114 98 108 92 100 92Z" fill={c.accentText} />
          <Circle cx={100} cy={105} r={5} fill={c.surface} />
        </Svg>
      </View>

      <Text accessibilityRole="header" style={{ marginTop: 32, fontSize: c.fs(26), lineHeight: c.fs(32), fontWeight: '700', color: c.text }}>
        {ayar ? 'Konumunu değiştir' : 'Vakitleri bulunduğun yere göre hesaplayalım'}
      </Text>
      <Text style={{ marginTop: 12, fontSize: c.fs(16), lineHeight: c.fs(24), color: c.muted }}>
        {ayar
          ? `Şu an: ${place.name}. Namaz vakitleri yeni konuma göre güncellenir.`
          : "Namaz vakitlerini Diyanet İşleri Başkanlığı'nın vakitleriyle aynı göstermek için konumuna ihtiyacımız var."}
      </Text>

      {!ayar && <View style={{ marginTop: 24, gap: 12 }}>{['Konumun telefonunda kalır, yalnızca ilçen saklanır', 'İbadet özellikleri her zaman ücretsiz', 'İnternetsiz çalışır'].map(check)}</View>}

      <View style={{ marginTop: 'auto', paddingTop: 32, gap: 12 }}>
        <PrimaryButton
          label="Konumumu kullan"
          busy={busy}
          onPress={useDevice}
          icon={
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={c.onAccent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
              <Circle cx={12} cy={9.5} r={2.5} />
            </Svg>
          }
        />
        <SecondaryButton label="Listeden il seç" onPress={pickIl} />
      </View>
    </ScrollView>
  );
}
