/**
 * Ekranlarda ortak kullanılan parçalar: başlık, kart, anahtar, düğmeler.
 * Ölçüler tasarım tuvalindeki ekranlarla aynı.
 */
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleProp, Text, View, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, usePalette } from './theme';

export function goBack(fallback: string = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback as never);
}

export function BackButton({ onPress, color }: { onPress?: () => void; color: string }) {
  return (
    <Pressable
      onPress={onPress ?? (() => goBack())}
      accessibilityRole="button"
      accessibilityLabel="Geri"
      hitSlop={6}
      style={{ width: 44, height: 44, marginLeft: -10, alignItems: 'center', justifyContent: 'center' }}
    >
      <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <Path d="m15 5-7 7 7 7" />
      </Svg>
    </Pressable>
  );
}

/** Geri düğmeli başlık; isteğe bağlı alt yazı ve sağda bir düğme. */
export function Header({ title, subtitle, right, onBack }: { title: string; subtitle?: string; right?: ReactNode; onBack?: () => void }) {
  const c = usePalette();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <BackButton color={c.text} onPress={onBack} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text accessibilityRole="header" style={{ fontSize: c.fs(22), fontWeight: '700', color: c.text }} numberOfLines={2}>
          {title}
        </Text>
        {!!subtitle && <Text style={{ fontSize: c.fs(13), color: c.muted }}>{subtitle}</Text>}
      </View>
      {right}
    </View>
  );
}

/** Kaydırılabilir sayfa: güvenli alan, kenar boşlukları, başlık. */
export function Page({
  title,
  subtitle,
  right,
  children,
  gap = 12,
  scroll = true,
  onBack
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  gap?: number;
  scroll?: boolean;
  onBack?: () => void;
}) {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const header = <Header title={title} subtitle={subtitle} right={right} onBack={onBack} />;
  if (!scroll) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 12, gap }}>
        {header}
        {children}
      </View>
    );
  }
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 24, gap }}>
      {header}
      {children}
    </ScrollView>
  );
}

export function Card({ children, style, padded = false }: { children: ReactNode; style?: StyleProp<ViewStyle>; padded?: boolean }) {
  const c = usePalette();
  return (
    <View style={[{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 16, overflow: 'hidden' }, padded && { padding: 14 }, style]}>
      {children}
    </View>
  );
}

/** Açık/kapalı anahtarı (52×32), ekran okuyucuda "anahtar" olarak okunur. */
export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  const c = usePalette();
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      hitSlop={6}
      style={{
        width: 52,
        height: 32,
        borderRadius: 16,
        padding: 3,
        flexDirection: 'row',
        justifyContent: value ? 'flex-end' : 'flex-start',
        backgroundColor: value ? c.accent : c.dark ? '#3A4A43' : '#C7CCC5'
      }}
    >
      <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFFFFF' }} />
    </Pressable>
  );
}

/** Başlık + açıklama + sağda anahtar olan satır. */
export function ToggleRow({ title, detail, value, onChange, last }: { title: string; detail?: string; value: boolean; onChange: (v: boolean) => void; last?: boolean }) {
  const c = usePalette();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 14, paddingVertical: 6, borderBottomWidth: last ? 0 : 1, borderBottomColor: c.divider }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{title}</Text>
        {!!detail && <Text style={{ fontSize: c.fs(13), color: c.muted }}>{detail}</Text>}
      </View>
      <Toggle value={value} onChange={onChange} label={title} />
    </View>
  );
}

export function PrimaryButton({ label, onPress, icon, busy, disabled }: { label: string; onPress: () => void; icon?: ReactNode; busy?: boolean; disabled?: boolean }) {
  const c = usePalette();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }}
      style={({ pressed }) => ({
        minHeight: 54,
        borderRadius: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingHorizontal: 16,
        backgroundColor: c.accent,
        opacity: disabled ? 0.5 : pressed ? 0.85 : 1
      })}
    >
      {busy ? <ActivityIndicator color={c.onAccent} /> : icon}
      <Text style={{ color: c.onAccent, fontSize: c.fs(16), fontWeight: '600', textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress, icon }: { label: string; onPress: () => void; icon?: ReactNode }) {
  const c = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        minHeight: 54,
        borderRadius: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingHorizontal: 16,
        backgroundColor: c.surface,
        borderWidth: 1,
        borderColor: c.dark ? c.border : '#D5D9D3',
        opacity: pressed ? 0.85 : 1
      })}
    >
      {icon}
      <Text style={{ color: c.text, fontSize: c.fs(16), fontWeight: '600', textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

/** Yuvarlak, açık zeminli küçük düğme ("Dinle", "Deneme gönder" gibi). */
export function Chip({ label, onPress, tone = 'soft', accessibilityLabel }: { label: string; onPress?: () => void; tone?: 'soft' | 'outline'; accessibilityLabel?: string }) {
  const c = usePalette();
  const soft = tone === 'soft';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={4}
      style={{
        minHeight: 36,
        paddingHorizontal: 12,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: soft ? c.soft : c.bg,
        borderWidth: soft ? 0 : 1,
        borderColor: c.dark ? c.border : '#D5D9D3'
      }}
    >
      <Text style={{ fontSize: c.fs(13), fontWeight: soft ? '600' : '500', color: soft ? c.accentText : c.text }}>{label}</Text>
    </Pressable>
  );
}

export function Segment<T extends string | number>({ options, value, onChange }: { options: [T, string][]; value: T; onChange: (v: T) => void }) {
  const c = usePalette();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 14, backgroundColor: c.dark ? c.divider : '#E8EBE6' }}>
      {options.map(([v, label]) => {
        const on = v === value;
        return (
          <Pressable
            key={String(v)}
            onPress={() => onChange(v)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={{ flex: 1, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.surface : 'transparent' }}
          >
            <Text style={{ fontSize: c.fs(15), fontWeight: on ? '600' : '500', color: on ? c.text : c.muted }}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function sectionTitle(c: Palette) {
  return { marginLeft: 4, marginBottom: 8, fontSize: c.fs(14), fontWeight: '600' as const, color: c.muted };
}
