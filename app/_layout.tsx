import { Amiri_400Regular } from '@expo-google-fonts/amiri/400Regular';
import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran/400Regular';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '../src/state/AppState';
import { GunlukIzleyici } from '../src/state/GunlukIzleyici';
import { usePalette } from '../src/ui/theme';

function Shell() {
  const c = usePalette();
  return (
    <>
      <StatusBar style={c.dark ? 'light' : 'dark'} />
      <GunlukIzleyici />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }} />
    </>
  );
}

export default function RootLayout() {
  // Arapça yazı tipleri arka planda yüklenir; yüklenene kadar telefonun yazı tipi kullanılır.
  useFonts({ AmiriQuran: AmiriQuran_400Regular, Amiri: Amiri_400Regular });
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Shell />
      </AppProvider>
    </SafeAreaProvider>
  );
}
