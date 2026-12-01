import { router } from 'expo-router';
import { View } from 'react-native';
import { ayetYeri } from '../core/kuran';
import { usePalette } from './theme';

/** Kur'an'ı bir ayette açar */
export function ayetAc(g: number) {
  const y = ayetYeri(g);
  router.push({ pathname: '/kuran/oku', params: { sure: String(y.sure), ayet: String(y.ayet) } });
}

/** Hatim ilerleme çubuğu: okunan (yeşil) ve okunmakta olan (sarı) cüzler */
export function HatimCubugu({ okundu, okunuyor, kalin = 8 }: { okundu: number; okunuyor: number; kalin?: number }) {
  const c = usePalette();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 30, now: okundu }}
      style={{ flexDirection: 'row', height: kalin, borderRadius: kalin / 2, overflow: 'hidden', backgroundColor: c.dark ? c.divider : '#E3E6E1' }}
    >
      <View style={{ width: `${(okundu / 30) * 100}%` as `${number}%`, backgroundColor: c.accent }} />
      <View style={{ width: `${(okunuyor / 30) * 100}%` as `${number}%`, backgroundColor: c.amber }} />
    </View>
  );
}
