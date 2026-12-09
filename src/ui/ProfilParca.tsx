/** Profil ekranlarında ortak satır: simge kutusu, başlık, alt yazı, ok. */
import { Pressable, Text, View } from 'react-native';
import { Icon, IconName } from './Icon';
import { usePalette } from './theme';

export function ProfilSatiri({ icon, label, detail, onPress, last }: { icon: IconName; label: string; detail?: string; onPress: () => void; last?: boolean }) {
  const c = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 14, backgroundColor: pressed ? c.soft : 'transparent', borderBottomWidth: last ? 0 : 1, borderBottomColor: c.divider })}
    >
      <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={20} color={c.accentText} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ fontSize: c.fs(16), fontWeight: '500', color: c.text }}>{label}</Text>
        {!!detail && (
          <Text style={{ fontSize: c.fs(13), color: c.muted }} numberOfLines={1}>
            {detail}
          </Text>
        )}
      </View>
      <Icon name="ileri" size={20} color={c.muted} strokeWidth={2} />
    </Pressable>
  );
}
