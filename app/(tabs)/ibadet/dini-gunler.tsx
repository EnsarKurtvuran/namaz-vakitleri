/**
 * Dini günler: kandiller, Ramazan, bayramlar, Hicrî yılbaşı ve Aşure; yaklaşanlar üstte.
 * Kandiller listelenen günün akşamı başlayan gecedir. Tarihler: src/core/calendar.ts (Diyanet takvimi).
 */
import { Text, View } from 'react-native';
import { HOLY_DAYS } from '../../../src/core/calendar';
import { diffDays, formatLongDate } from '../../../src/core/time';
import { useApp } from '../../../src/state/AppState';
import { Card, Page } from '../../../src/ui/kit';
import { usePalette } from '../../../src/ui/theme';

export default function DiniGunler() {
  const c = usePalette();
  const { now } = useApp();
  const gelecek = HOLY_DAYS.filter((h) => h.date >= now.date).sort((a, b) => (a.date < b.date ? -1 : 1));
  return (
    <Page title="Dini günler" subtitle="Diyanet takvimine göre">
      {gelecek.length === 0 ? (
        <Text style={{ fontSize: c.fs(15), color: c.muted }}>Takvim güncellenince yeni yılın günleri burada görünecek.</Text>
      ) : (
        <Card>
          {gelecek.map((h, i) => {
            const kalan = diffDays(h.date, now.date);
            return (
              <View key={h.date + h.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 14, paddingVertical: 8, borderBottomWidth: i === gelecek.length - 1 ? 0 : 1, borderBottomColor: c.divider }}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{h.name}</Text>
                  <Text style={{ fontSize: c.fs(13), color: c.muted }}>
                    {formatLongDate(h.date)}
                    {h.kind === 'kandil' ? ' · akşamı kandil gecesi' : ''}
                  </Text>
                </View>
                <View style={{ paddingHorizontal: 10, height: 28, borderRadius: 14, justifyContent: 'center', backgroundColor: kalan === 0 ? c.accent : c.soft }}>
                  <Text style={{ fontSize: c.fs(13), fontWeight: '700', color: kalan === 0 ? c.onAccent : c.accentText }}>{kalan === 0 ? 'Bugün' : kalan === 1 ? 'Yarın' : `${kalan} gün`}</Text>
                </View>
              </View>
            );
          })}
        </Card>
      )}
    </Page>
  );
}
