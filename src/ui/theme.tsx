/**
 * Renkler ve yazı boyutu. Tasarımdaki paletle aynı.
 */
import { useColorScheme } from 'react-native';
import { THEMES } from '../core/themes';
import { useApp } from '../state/AppState';

export interface Palette {
  dark: boolean;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  divider: string;
  accent: string; // dolgu (kart, düğme)
  accentText: string; // yazı ve simge rengi olarak vurgu
  onAccent: string;
  soft: string; // vurgu renginin açık tonu
  amber: string;
  amberText: string;
  fs: (size: number) => number; // yazı boyutu çarpanı
}

function mix(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift: number) => Math.round(((pa >> shift) & 255) * (1 - t) + ((pb >> shift) & 255) * t);
  const hex = (n: number) => n.toString(16).padStart(2, '0');
  return '#' + hex(ch(16)) + hex(ch(8)) + hex(ch(0));
}

const FONT_STEPS = [1, 1.2, 1.4];

export function usePalette(): Palette {
  const { prefs } = useApp();
  const system = useColorScheme();
  const dark = prefs.appearance === 'auto' ? system === 'dark' : prefs.appearance === 'dark';
  const accent = (THEMES.find((t) => t.id === prefs.themeId) ?? THEMES[0]).accent;
  const scale = FONT_STEPS[prefs.fontStep] ?? 1;
  const fs = (size: number) => Math.round(size * scale);
  if (dark) {
    return {
      dark,
      bg: '#0E1714',
      surface: '#16221D',
      text: '#EEF3F0',
      muted: '#A9B6AF',
      border: '#26352E',
      divider: '#1F2C26',
      accent,
      accentText: mix(accent, '#FFFFFF', 0.55),
      onAccent: '#FFFFFF',
      soft: mix(accent, '#0E1714', 0.6),
      amber: '#E8A33D',
      amberText: '#F4C77C',
      fs
    };
  }
  return {
    dark,
    bg: '#F5F5F0',
    surface: '#FFFFFF',
    text: '#14201B',
    muted: '#55605B',
    border: '#E2E4DF',
    divider: '#EEF0EC',
    accent,
    accentText: accent,
    onAccent: '#FFFFFF',
    soft: mix(accent, '#FFFFFF', 0.88),
    amber: '#E8A33D',
    amberText: '#8A5A0F',
    fs
  };
}
