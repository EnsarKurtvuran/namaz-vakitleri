/**
 * Instagram düzeninde alt menü: Bugün · Kur'an · Hatim (ortada) · Gelişim · Daha fazla.
 * Simgelerin altında her zaman yazı var.
 */
import type { Tabs } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from './Icon';
import { usePalette } from './theme';

type BottomTabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const TABS: Record<string, { label: string; icon: IconName | 'dots' }> = {
  '(bugun)': { label: 'Bugün', icon: 'ev' },
  kuran: { label: "Kur'an", icon: 'kuran' },
  hatim: { label: 'Hatim', icon: 'hatim' },
  gelisim: { label: 'Gelişim', icon: 'gelisim' },
  'daha-fazla': { label: 'Daha fazla', icon: 'dots' }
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
            {route.name === 'hatim' ? (
              <View style={{ width: 46, height: 30, borderRadius: 10, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="hatim" size={22} color={c.onAccent} strokeWidth={2} />
              </View>
            ) : tab.icon === 'dots' ? (
              <Svg width={26} height={26} viewBox="0 0 24 24" fill={color}>
                <Circle cx={5} cy={12} r={focused ? 2.1 : 1.9} />
                <Circle cx={12} cy={12} r={focused ? 2.1 : 1.9} />
                <Circle cx={19} cy={12} r={focused ? 2.1 : 1.9} />
              </Svg>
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
