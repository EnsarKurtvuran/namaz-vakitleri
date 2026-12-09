import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Dua } from '../data/dualar';
import { Icon } from './Icon';
import { usePalette } from './theme';

/** Duayı açar; uzun sureler Kur'an sekmesinde açılır */
export function duaAc(d: Dua) {
  if (d.kuranSure) router.push({ pathname: '/oku', params: { sure: String(d.kuranSure) } });
  else router.push({ pathname: '/ibadet/dualar/[id]', params: { id: d.id } });
}

/** Yuvarlak işaret kutusu (okundu) */
export function Isaret({ on, label, onPress }: { on: boolean; label: string; onPress: () => void }) {
  const c = usePalette();
  return (
    <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={label} hitSlop={8} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: 14,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: on ? c.accent : c.surface,
          borderWidth: on ? 0 : 2,
          borderColor: c.dark ? '#5A6862' : '#A3AAA4'
        }}
      >
        {on && <Icon name="tik" size={16} color="#FFFFFF" strokeWidth={3} />}
      </View>
    </Pressable>
  );
}

/** Liste satırı: ad, alt yazı, sağda durum */
export function DuaSatiri({ d, durum, last, onPress }: { d: Dua; durum?: { metin: string; renk: string }; last?: boolean; onPress?: () => void }) {
  const c = usePalette();
  return (
    <Pressable
      onPress={onPress ?? (() => duaAc(d))}
      accessibilityRole="button"
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingHorizontal: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: c.divider }}
    >
      <View style={{ flex: 1, paddingVertical: 8 }}>
        <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{d.ad}</Text>
        <Text style={{ fontSize: c.fs(13), color: c.muted }}>{d.alt}</Text>
      </View>
      {durum && <Text style={{ fontSize: c.fs(12), fontWeight: '600', color: durum.renk }}>{durum.metin}</Text>}
      <Icon name="ileri" size={18} color={c.muted} strokeWidth={2} />
    </Pressable>
  );
}
