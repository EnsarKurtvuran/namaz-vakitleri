/**
 * Arapça metin: sağdan sola, Kur'an için Amiri Quran, dualar için Amiri yazı tipi.
 * Yazı tipi yüklenmemişse telefonun Arapça yazı tipi kullanılır.
 */
import { Text, TextStyle } from 'react-native';
import { usePalette } from './theme';

/** Normal, Büyük, Çok büyük */
export const ARAPCA_BOY = [26, 31, 36];
/** Arapçanın altındaki okunuş ve Türkçe anlam/meal satırlarının boyu (aynı üç adım) */
export const OKUNUS_BOY = [17, 20, 23];
export const ANLAM_BOY = [16, 19, 22];
export const BOY_ADI = ['Normal', 'Büyük', 'Çok büyük'];

export function Arapca({ children, boy = 26, kuran = true, style, selectable }: { children: string; boy?: number; kuran?: boolean; style?: TextStyle; selectable?: boolean }) {
  const c = usePalette();
  return (
    <Text

      selectable={selectable}
      maxFontSizeMultiplier={1.4}
      style={[
        { fontFamily: kuran ? 'AmiriQuran' : 'Amiri', fontSize: boy, lineHeight: Math.round(boy * (kuran ? 2.0 : 1.8)), color: c.text, textAlign: 'right', writingDirection: 'rtl' },
        style
      ]}
    >
      {children}
    </Text>
  );
}
