/**
 * Hangi vakitte, hangi sesle bildirim gelsin: açılışın 2. adımında ve
 * Daha fazla › Bildirimler › Namaz vakitleri ekranında aynı liste.
 */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { PRAYER_IDS, PRAYER_NAMES, PrayerId } from '../core/prayer';
import { NotificationSettings, SoundId } from '../core/scheduler';
import { minutesToHHMM } from '../core/time';
import { iyelikEki } from '../core/turkce';
import { useApp } from '../state/AppState';
import { Card, Chip, Toggle } from './kit';
import { usePalette } from './theme';

export const SOUND_ORDER: SoundId[] = ['ezan', 'zil', 'kisa', 'sessiz'];
export const SOUND_NAMES: Record<SoundId, string> = { ezan: 'Ezan', zil: 'Yumuşak zil', kisa: 'Kısa uyarı', sessiz: 'Sessiz' };

export function summarizePrayers(s: NotificationSettings): string {
  const on = PRAYER_IDS.filter((id) => s.prayers[id].on);
  const ezan = on.some((id) => s.prayers[id].sound === 'ezan');
  return `6 vakitten ${on.length}'${iyelikEki(on.length)} açık${ezan ? ' · ezan sesiyle' : ''}`;
}

export function PrayerNotificationList() {
  const c = usePalette();
  const { settings, setSettings, getDay, now } = useApp();
  const today = getDay(now.date);

  const update = (next: Partial<NotificationSettings>) => setSettings({ ...settings, ...next });
  const [acik, setAcik] = useState<PrayerId | null>(null);

  return (
    <View style={{ gap: 12 }}>
      <Card>
        {PRAYER_IDS.map((id, i) => {
          const p = settings.prayers[id];
          const name = PRAYER_NAMES[id];
          return (
            <View key={id} style={{ borderBottomWidth: i < PRAYER_IDS.length - 1 ? 1 : 0, borderBottomColor: c.divider }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 14 }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{name}</Text>
                <Text style={{ fontSize: c.fs(13), color: c.muted }}>{minutesToHHMM(today.times[id])}</Text>
              </View>
              <Chip
                tone="outline"
                label={`${SOUND_NAMES[p.sound]} ▾`}
                accessibilityLabel={`${name} bildirim sesi: ${SOUND_NAMES[p.sound]}. Seçenekleri ${acik === id ? 'kapat' : 'aç'}.`}
                onPress={() => setAcik(acik === id ? null : id)}
              />
              <Toggle value={p.on} label={`${name} bildirimi`} onChange={(on) => update({ prayers: { ...settings.prayers, [id]: { ...p, on } } })} />
            </View>
            {acik === id && (
              <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 14, paddingBottom: 12 }}>
                {SOUND_ORDER.map((ses) => (
                  <Chip
                    key={ses}
                    label={SOUND_NAMES[ses]}
                    tone={p.sound === ses ? 'soft' : 'outline'}
                    accessibilityLabel={`${name}: ${SOUND_NAMES[ses]}${p.sound === ses ? ', seçili' : ''}`}
                    onPress={() => {
                      update({ prayers: { ...settings.prayers, [id]: { ...p, sound: ses } } });
                      setAcik(null);
                    }}
                  />
                ))}
              </View>
            )}
            </View>
          );
        })}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 10, paddingHorizontal: 14 }}>
          <Text style={{ flex: 1, fontSize: c.fs(15), fontWeight: '500', color: c.text }}>Vakitten önce hatırlat</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Stepper sign="−" label="Azalt" onPress={() => update({ remindBeforeMin: Math.max(0, settings.remindBeforeMin - 5) })} />
            <Text style={{ minWidth: 56, textAlign: 'center', fontSize: c.fs(15), fontWeight: '600', color: c.text }}>
              {settings.remindBeforeMin === 0 ? 'Kapalı' : `${settings.remindBeforeMin} dk`}
            </Text>
            <Stepper sign="+" label="Artır" onPress={() => update({ remindBeforeMin: Math.min(60, settings.remindBeforeMin + 5) })} />
          </View>
        </View>
      </Card>
    </View>
  );
}

function Stepper({ sign, label, onPress }: { sign: string; label: string; onPress: () => void }) {
  const c = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: c.dark ? c.border : '#D5D9D3', backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text style={{ fontSize: 20, color: c.text, lineHeight: 22 }}>{sign}</Text>
    </Pressable>
  );
}
