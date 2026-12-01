/**
 * İl seçimi (konum izni vermeyenler için). Şimdilik il merkezinin vakitleri
 * hesaplanır; ilçe adımı Diyanet'in ilçe listesi gelince eklenecek.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TURKIYE_OFFSET_MIN } from '../src/core/time';
import { Il, ILLER } from '../src/data/iller';
import { useApp } from '../src/state/AppState';
import { Icon } from '../src/ui/Icon';
import { Header } from '../src/ui/kit';
import { usePalette } from '../src/ui/theme';

/** "İstanbul" ve "istanbul", "Çorum" ve "corum" aynı sonucu verir. */
function searchKey(s: string): string {
  return s
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase()
    .replace(/[çc]/g, 'c')
    .replace(/[ğg]/g, 'g')
    .replace(/[ıiîİ]/g, 'i')
    .replace(/[öo]/g, 'o')
    .replace(/[şs]/g, 's')
    .replace(/[üuû]/g, 'u')
    .replace(/[âa]/g, 'a')
    .trim();
}

export default function IlSec() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { setPlace, place } = useApp();
  const { mod } = useLocalSearchParams<{ mod?: string }>();
  const [q, setQ] = useState('');

  const list = useMemo(() => {
    const k = searchKey(q);
    if (!k) return ILLER;
    return ILLER.filter((il) => searchKey(il.name).startsWith(k) || il.plate === k.padStart(2, '0'));
  }, [q]);

  const pick = (il: Il) => {
    setPlace({ diyanetId: null, name: `${il.name} (il merkezi)`, coords: { lat: il.lat, lon: il.lon, offsetMin: TURKIYE_OFFSET_MIN } });
    if (mod === 'acilis') router.replace('/acilis/bildirim');
    else if (router.canDismiss()) router.dismiss(2);
    else router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top + 8 }}>
      <View style={{ paddingHorizontal: 16, gap: 12 }}>
        <Header title="İlini seç" subtitle="Şimdilik il merkezinin vakitleri gösterilir; ilçe seçimi yakında." />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, borderRadius: 14, paddingHorizontal: 14, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}>
          <Icon name="ara" size={20} color={c.muted} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="İl adı ya da plaka"
            placeholderTextColor={c.muted}
            autoCorrect={false}
            autoCapitalize="none"
            accessibilityLabel="İl ara"
            style={{ flex: 1, fontSize: c.fs(16), color: c.text, paddingVertical: 0 }}
          />
        </View>
      </View>
      <FlatList
        data={list}
        keyExtractor={(il) => il.plate}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
        ListEmptyComponent={<Text style={{ fontSize: c.fs(15), color: c.muted, textAlign: 'center', marginTop: 24 }}>"{q}" diye bir il bulunamadı.</Text>}
        renderItem={({ item, index }) => {
          const on = place.name.startsWith(item.name + ' ');
          return (
            <Pressable
              onPress={() => pick(item)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                minHeight: 52,
                paddingHorizontal: 14,
                backgroundColor: pressed ? c.soft : c.surface,
                borderColor: c.border,
                borderLeftWidth: 1,
                borderRightWidth: 1,
                borderTopWidth: index === 0 ? 1 : 0,
                borderBottomWidth: 1,
                borderTopLeftRadius: index === 0 ? 16 : 0,
                borderTopRightRadius: index === 0 ? 16 : 0,
                borderBottomLeftRadius: index === list.length - 1 ? 16 : 0,
                borderBottomRightRadius: index === list.length - 1 ? 16 : 0
              })}
            >
              <Text style={{ width: 28, fontSize: c.fs(13), fontWeight: '600', color: c.muted, fontVariant: ['tabular-nums'] }}>{item.plate}</Text>
              <Text style={{ flex: 1, fontSize: c.fs(16), fontWeight: on ? '700' : '500', color: c.text }}>{item.name}</Text>
              {on && <Icon name="tik" size={20} color={c.accentText} strokeWidth={2.4} />}
            </Pressable>
          );
        }}
      />
    </View>
  );
}
