/**
 * Açılış 2/2: hangi vakitlerde haber verelim? Sonra bildirim ve (Android'de)
 * tam vaktinde alarm izni istenir.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { requestExactAlarmPermission, requestPermission } from '../../src/services/notifications';
import { useApp } from '../../src/state/AppState';
import { showAlert } from '../../src/ui/alert';
import { Icon } from '../../src/ui/Icon';
import { BackButton, PrimaryButton } from '../../src/ui/kit';
import { PrayerNotificationList } from '../../src/ui/PrayerNotificationList';
import { usePalette } from '../../src/ui/theme';

export default function BildirimSecimi() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { place, setPrefs, refreshNotifications } = useApp();
  const [busy, setBusy] = useState(false);

  const finish = () => {
    setPrefs({ onboarded: true });
    router.replace('/');
  };

  const start = async () => {
    setBusy(true);
    try {
      const granted = await requestPermission();
      if (granted && Platform.OS === 'android') {
        await new Promise<void>((resolve) =>
          showAlert('Ezan tam vaktinde gelsin', 'Açılacak ekranda Vakit için "Alarmlar ve hatırlatıcılar" iznini aç, sonra geri dön.', [
            { text: 'Tamam', onPress: () => resolve() }
          ])
        );
        await requestExactAlarmPermission();
      }
      if (granted) await refreshNotifications();
      else if (Platform.OS !== 'web') showAlert('Bildirimler kapalı', 'İstediğin zaman Daha fazla › Bildirimler bölümünden açabilirsin.');
    } finally {
      setBusy(false);
      finish();
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: insets.bottom + 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <BackButton color={c.text} />
        <Text style={{ fontSize: c.fs(13), fontWeight: '500', color: c.muted }}>2 / 2</Text>
      </View>
      <Text accessibilityRole="header" style={{ marginTop: 8, fontSize: c.fs(24), lineHeight: c.fs(30), fontWeight: '700', color: c.text }}>
        Hangi vakitlerde haber verelim?
      </Text>
      <View style={{ marginTop: 12, marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Icon name="konum" size={16} color={c.accentText} strokeWidth={2} />
        <Text style={{ fontSize: c.fs(14), color: c.muted }}>{place.name}</Text>
        <Pressable onPress={() => router.back()} accessibilityRole="button" hitSlop={8}>
          <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.accentText }}>Değiştir</Text>
        </Pressable>
      </View>

      <PrayerNotificationList />

      <Text style={{ marginTop: 12, marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
        Android'de ezanın tam vaktinde gelmesi için bir izin daha isteyeceğiz. Ezan sesi kaydı eklenene kadar telefonun bildirim sesi çalar.
      </Text>

      <View style={{ marginTop: 'auto', paddingTop: 24, gap: 4 }}>
        <PrimaryButton label="Bildirimlere izin ver ve başla" busy={busy} onPress={start} />
        <Pressable onPress={finish} accessibilityRole="button" style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: c.muted }}>Şimdilik bildirimsiz başla</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
