/**
 * Ezan zamanında gelsin: telefonun markasına göre pil ve bildirim ayarları (src/core/pilAyari.ts),
 * izin durumu ve deneme bildirimi. Xiaomi, Samsung, Huawei, Oppo, Vivo bildirimleri en çok geciktiren telefonlar.
 */
import Constants from 'expo-constants';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { markaBul, PIL_REHBERI, pilRehberi, TelefonMarkasi } from '../../../src/core/pilAyari';
import {
  hasExactAlarmPermission,
  hasNotificationPermission,
  openAppSettings,
  openBatterySettings,
  requestExactAlarmPermission,
  requestPermission,
  sendTestNotification,
  telefonUreticisi
} from '../../../src/services/notifications';
import { useApp } from '../../../src/state/AppState';
import { showAlert } from '../../../src/ui/alert';
import { Icon } from '../../../src/ui/Icon';
import { Card, Page, PrimaryButton, SecondaryButton, sectionTitle } from '../../../src/ui/kit';
import { usePalette } from '../../../src/ui/theme';

const PACKAGE = Constants.expoConfig?.android?.package ?? 'tr.vakit.app';

export default function Pil() {
  const c = usePalette();
  const { refreshNotifications } = useApp();
  const [perm, setPerm] = useState<{ notif: boolean; alarm: boolean } | null>(null);
  const bulunan = markaBul(telefonUreticisi().uretici, telefonUreticisi().marka);
  const [marka, setMarka] = useState<TelefonMarkasi>(bulunan);
  const rehber = pilRehberi(marka);

  const kontrol = useCallback(() => {
    Promise.all([hasNotificationPermission(), hasExactAlarmPermission()]).then(([notif, alarm]) => setPerm({ notif, alarm }));
  }, []);
  useFocusEffect(kontrol);

  const deneme = async () => {
    if (Platform.OS === 'web') return showAlert('Deneme bildirimi', 'Telefonda dene.');
    if (!perm?.notif) {
      const ok = await requestPermission();
      if (ok) await refreshNotifications();
      kontrol();
      if (!ok) return showAlert('Bildirim izni kapalı', 'Telefonun Ayarlar › Bildirimler bölümünden Vakit için izni aç.');
    }
    await sendTestNotification();
    showAlert('Deneme bildirimi', '5 saniye içinde gelecek. Telefonu kilitleyip bekle; gelmezse aşağıdaki adımları uygula.');
  };

  const satir = (ok: boolean, metin: string, duzelt?: () => void) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 }}>
      <Icon name={ok ? 'tik' : 'uyari'} size={18} color={ok ? c.accentText : c.amberText} strokeWidth={2.4} />
      <Text style={{ flex: 1, fontSize: c.fs(15), color: c.text }}>{metin}</Text>
      {duzelt && (
        <Pressable onPress={duzelt} accessibilityRole="button" hitSlop={8}>
          <Text style={{ fontSize: c.fs(15), fontWeight: '700', color: c.accentText }}>Düzelt</Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <Page title="Ezan zamanında gelsin" subtitle="Bildirim ve pil ayarları">
      <Card padded style={{ gap: 4 }}>
        {Platform.OS === 'web' ? (
          <Text style={{ fontSize: c.fs(14), color: c.muted }}>Bu bölüm telefonda çalışır.</Text>
        ) : perm ? (
          <>
            {satir(perm.notif, perm.notif ? 'Bildirim izni açık' : 'Bildirim izni kapalı', perm.notif ? undefined : deneme)}
            {Platform.OS === 'android' &&
              satir(perm.alarm, perm.alarm ? 'Tam zamanlı alarm izni açık' : 'Alarm izni kapalı: ezan gecikebilir', perm.alarm ? undefined : async () => {
                await requestExactAlarmPermission();
                kontrol();
              })}
          </>
        ) : null}
      </Card>

      <PrimaryButton label="Deneme bildirimi gönder" onPress={deneme} icon={<Icon name="zil" size={20} color={c.onAccent} strokeWidth={2} />} />

      {Platform.OS !== 'ios' && (
        <View>
          <Text style={sectionTitle(c)}>Telefonuna göre ayarlar</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            {(Object.keys(PIL_REHBERI) as TelefonMarkasi[]).map((m) => {
              const on = m === marka;
              return (
                <Pressable
                  key={m}
                  onPress={() => setMarka(m)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  style={{ minHeight: 40, paddingHorizontal: 12, borderRadius: 20, justifyContent: 'center', backgroundColor: on ? c.accent : c.surface, borderWidth: on ? 0 : 1, borderColor: c.border }}
                >
                  <Text style={{ fontSize: c.fs(13), fontWeight: '600', color: on ? c.onAccent : c.text }}>
                    {PIL_REHBERI[m].ad}
                    {m === bulunan && m !== 'diger' ? ' (seninki)' : ''}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Card padded style={{ gap: 10 }}>
            {rehber.adimlar.map((a, i) => (
              <View key={a} style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
                  <Text style={{ fontSize: c.fs(13), fontWeight: '700', color: c.accentText }}>{i + 1}</Text>
                </View>
                <Text style={{ flex: 1, fontSize: c.fs(15), lineHeight: c.fs(22), color: c.text }}>{a}</Text>
              </View>
            ))}
            <Text style={{ fontSize: c.fs(13), color: c.muted }}>Menü adları telefonun sürümüne göre biraz farklı olabilir.</Text>
          </Card>
          <View style={{ gap: 8, marginTop: 10 }}>
            <SecondaryButton label="Vakit'in ayarlarını aç" onPress={() => openAppSettings(PACKAGE)} />
            <SecondaryButton label="Pil optimizasyonu listesini aç" onPress={openBatterySettings} />
          </View>
        </View>
      )}
    </Page>
  );
}
