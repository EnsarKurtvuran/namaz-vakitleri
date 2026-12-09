import { Text } from 'react-native';
import { Page } from '../../../src/ui/kit';
import { PrayerNotificationList } from '../../../src/ui/PrayerNotificationList';
import { usePalette } from '../../../src/ui/theme';

export default function VakitBildirimleri() {
  const c = usePalette();
  return (
    <Page title="Namaz vakitleri">
      <PrayerNotificationList />
      <Text style={{ marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
        Ses düğmesine dokununca Ezan, Yumuşak zil, Kısa uyarı ve Sessiz arasından seçersin. Ezan sesi kaydı eklenene kadar ezan yerine telefonun bildirim sesi çalar.
      </Text>
    </Page>
  );
}
