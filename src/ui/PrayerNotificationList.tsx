/**
 * Hangi vakitte, hangi sesle bildirim gelsin: açılışın 2. adımında ve
 * Daha fazla › Bildirimler › Namaz vakitleri ekranında aynı liste.
 */
import { Pressable, Text, View } from 'react-native';
import { PRAYER_IDS, PRAYER_NAMES } from '../core/prayer';
import { NotificationSettings, SoundId } from '../core/scheduler';
import { minutesToHHMM } from '../core/time';
import { useApp } from '../state/AppState';
import { Card, Chip, Toggle } from './kit';
import { usePalette } from './theme';

export const SOUND_ORDER: SoundId[] = ['ezan', 'kisa', 'sessiz'];
export const SOUND_NAMES: Record<SoundId, string> = { ezan: 'Ezan', kisa: 'Kısa uyarı', sessiz: 'Sessiz' };

export function summarizePrayers(s: NotificationSettings): string {
  const on = PRAYER_IDS.filter((id) => s.prayers[id].on);
  const ezan = on.some((id) => s.prayers[id].sound === 'ezan');
  return `6 vakitten ${on.length}'${suffix(on.length)} açık${ezan ? ' · ezan sesiyle' : ''}`;
}

/** Türkçe sayı eki: 5'i, 6'sı, 4'ü, 3'ü, 2'si, 1'i, 0'ı */
function suffix(n: number): string {
  return ['ı', 'i', 'si', 'ü', 'ü', 'i', 'sı'][n] ?? 'i';
}

export function PrayerNotificationList() {
  const c = usePalette();
  const { settings, setSettings, getDay, now } = useApp();
  const today = getDay(now.date);

  const update = (next: Partial<NotificationSettings>) => setSettings({ ...settings, ...next });

  return (
    <View style={{ gap: 12 }}>
      <Card>
        {PRAYER_IDS.map((id, i) => {
          const p = settings.prayers[id];
          const name = PRAYER_NAMES[id];
          const nextSound = SOUND_ORDER[(SOUND_ORDER.indexOf(p.sound) + 1) % SOUND_ORDER.length];
          return (
            <View
              key={id}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 14, borderBottomWidth: i < PRAYER_IDS.length - 1 ? 1 : 0, borderBottomColor: c.divider }}
            >
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{name}</Text>
                <Text style={{ fontSize: c.fs(13), color: c.muted }}>{minutesToHHMM(today.times[id])}</Text>
              </View>
              <Chip
                tone="outline"
                label={SOUND_NAMES[p.sound]}
                accessibilityLabel={`${name} bildirim sesi: ${SOUND_NAMES[p.sound]}. Değiştirmek için dokun.`}
                onPress={() => update({ prayers: { ...settings.prayers, [id]: { ...p, sound: nextSound } } })}
              />
              <Toggle value={p.on} label={`${name} bildirimi`} onChange={(on) => update({ prayers: { ...settings.prayers, [id]: { ...p, on } } })} />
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
