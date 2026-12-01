import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePalette } from './theme';

/** Henüz kodlanmamış ekranlar için geçici sayfa. Tasarımı tasarım tuvalinde hazır. */
export function Placeholder({ title, note }: { title: string; note?: string }) {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top + 12, paddingHorizontal: 16 }}>
      <Text style={{ fontSize: c.fs(26), fontWeight: '700', color: c.text }}>{title}</Text>
      <Text style={{ marginTop: 8, fontSize: c.fs(15), lineHeight: c.fs(22), color: c.muted }}>{note ?? 'Bu ekran sıradaki adımda kodlanacak.'}</Text>
    </View>
  );
}
