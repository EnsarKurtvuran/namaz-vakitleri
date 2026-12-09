/** Yedeğim: bütün kayıtları dosyaya kaydet ya da dosyadan geri yükle. */
import { Text, View } from 'react-native';
import { RESTORE_MESSAGES } from '../../../src/core/backup';
import { pickBackup, saveBackup } from '../../../src/services/backup';
import { useApp } from '../../../src/state/AppState';
import { agacKaydi } from '../../../src/state/kayitlar';
import { showAlert } from '../../../src/ui/alert';
import { Card, Page } from '../../../src/ui/kit';
import { ProfilSatiri } from '../../../src/ui/ProfilParca';
import { usePalette } from '../../../src/ui/theme';

export default function Yedek() {
  const c = usePalette();
  const app = useApp();
  const { prefs } = app;

  const onSave = async () => {
    const ok = await saveBackup({ tracking: app.tracking, settings: app.settings, themeId: prefs.themeId, unlockedThemes: prefs.unlockedThemes, agac: agacKaydi.get() });
    if (!ok) showAlert('Yedek', 'Bu telefonda paylaşım açılamadı.');
  };
  const onRestore = async () => {
    const r = await pickBackup();
    if (!r) return;
    if (!r.ok) {
      showAlert('Yedek yüklenemedi', RESTORE_MESSAGES[r.reason]);
      return;
    }
    showAlert('Yedekten geri yükle', 'Bu telefondaki kayıtların yerine yedektekiler gelecek.', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Geri yükle', onPress: () => app.replaceAll(r.data) }
    ]);
  };

  return (
    <Page title="Yedeğim">
      <Card>
        <ProfilSatiri icon="indir" label="Yedeğimi kaydet" detail="Namaz takibi, kaza, ayarlar, ağaç" onPress={onSave} />
        <ProfilSatiri icon="yukle" label="Yedekten geri yükle" onPress={onRestore} last />
      </Card>
      <View style={{ marginHorizontal: 4, gap: 6 }}>
        <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }}>
          Kayıtların bu telefonda durur. Yedeği WhatsApp'tan kendine gönderebilir ya da Drive'a kaydedebilirsin; yeni telefonda "Yedekten geri yükle" ile açılır.
        </Text>
        <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }}>Kendiliğinden bulut yedeği Sürüm 2'de geliyor.</Text>
      </View>
    </Page>
  );
}
