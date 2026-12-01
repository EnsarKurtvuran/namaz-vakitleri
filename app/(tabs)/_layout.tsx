import { Redirect, Tabs } from 'expo-router';
import { View } from 'react-native';
import { useApp } from '../../src/state/AppState';
import { TabBar } from '../../src/ui/TabBar';
import { usePalette } from '../../src/ui/theme';

export default function TabsLayout() {
  const { ready, prefs } = useApp();
  const c = usePalette();
  // Kayıtlar yüklenene kadar boş zemin (bir an); ilk açılışta konum ve bildirim adımları.
  if (!ready) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!prefs.onboarded) return <Redirect href="/acilis" />;
  return (
    <Tabs backBehavior="history" screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="(bugun)" />
      <Tabs.Screen name="kuran" />
      <Tabs.Screen name="hatim" />
      <Tabs.Screen name="gelisim" />
      <Tabs.Screen name="daha-fazla" />
    </Tabs>
  );
}
