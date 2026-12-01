import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Placeholder } from '../src/ui/Placeholder';
import { usePalette } from '../src/ui/theme';

export default function Yakinda() {
  const { ne } = useLocalSearchParams<{ ne?: string }>();
  const c = usePalette();
  return (
    <View style={{ flex: 1 }}>
      <Placeholder title={ne ?? 'Yakında'} />
      <Pressable onPress={() => router.back()} accessibilityRole="button" style={{ position: 'absolute', bottom: 40, left: 16, right: 16, height: 52, borderRadius: 14, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: c.onAccent, fontSize: 16, fontWeight: '600' }}>Geri dön</Text>
      </Pressable>
    </View>
  );
}
