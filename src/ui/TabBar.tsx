/**
 * Alt menü: Bugün · Kur'an · İbadet (ortada, vurgulu) · Takip · Profil.
 * En çok kullanılan araçlar ortadaki İbadet'te, ayarlar en sağdaki Profil'de (Instagram düzeni).
 * Simgelerin altında her zaman yazı var.
 */
import type { Tabs } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from './Icon';
import { usePalette } from './theme';

type BottomTabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const TABS: Record<string, { label: string; icon: IconName }> = {
  '(bugun)': { label: 'Bugün', icon: 'ev' },
  kuran: { label: "Kur'an", icon: 'kuran' },
  ibadet: { label: 'İbadet', icon: 'ibadet' },
  takip: { label: 'Takip', icon: 'takip' },
  profil: { label: 'Profil', icon: 'kisi' }
};

export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: c.surface,
        borderTopWidth: 1,
        borderTopColor: c.border,
        paddingTop: 6,
        paddingBottom: Math.max(insets.bottom, 10),
        paddingHorizontal: 4
      }}
    >
      {state.routes.map((route, index) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const focused = state.index === index;
        const color = focused ? c.accentText : c.muted;
        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            style={{ flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 3 }}
          >
            {route.name === 'ibadet' ? (
              <View style={{ width: 46, height: 30, borderRadius: 10, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="ibadet" size={22} color={c.onAccent} strokeWidth={2} />
              </View>
            ) : (
              <Icon name={tab.icon} size={26} color={color} strokeWidth={focused ? 2 : 1.8} />
            )}
            <Text style={{ fontSize: 13, fontWeight: focused ? '700' : '500', color }} maxFontSizeMultiplier={1.3}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
