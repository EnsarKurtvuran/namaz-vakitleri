import { Stack } from 'expo-router';
import { usePalette } from '../../../src/ui/theme';

/** Bu sekmenin alt ekranları; alt menü görünür kalır. */
export default function SekmeYigini() {
  const c = usePalette();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }} />;
}
