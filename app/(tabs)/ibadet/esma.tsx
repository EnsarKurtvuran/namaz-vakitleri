/**
 * Esmâü'l-Hüsnâ: Allah'ın 99 güzel ismi, Arapçası, okunuşu ve anlamıyla.
 * Üstte günün ismi; arama okunuşta, anlamda ve numarada çalışır. İsme dokununca dua ederken
 * kullanılan hitap ("Yâ Rahmân") görünür. Veri: src/data/esma.ts
 */
import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ESMA, ESMA_AYET, ESMA_HADIS, gununIsmi, hitap, Isim } from '../../../src/data/esma';
import { aramaAnahtari } from '../../../src/core/turkce';
import { useApp } from '../../../src/state/AppState';
import { Icon } from '../../../src/ui/Icon';
import { Header } from '../../../src/ui/kit';
import { usePalette } from '../../../src/ui/theme';

export default function Esma() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { now } = useApp();
  const [q, setQ] = useState('');
  const [acik, setAcik] = useState<number | null>(null);
  const gunun = gununIsmi(now.date);

  const liste = useMemo(() => {
    const k = aramaAnahtari(q.trim());
    if (!k) return ESMA;
    return ESMA.filter((i) => String(i.n) === k || aramaAnahtari(i.okunus).includes(k) || aramaAnahtari(i.anlam).includes(k) || i.ar.includes(q.trim()));
  }, [q]);

  const satir = ({ item: i }: { item: Isim }) => {
    const ac = acik === i.n;
    return (
      <Pressable
        onPress={() => setAcik(ac ? null : i.n)}
        accessibilityRole="button"
        accessibilityState={{ expanded: ac }}
        accessibilityLabel={`${i.n}. ${i.okunus}: ${i.anlam}`}
        style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: ac ? c.accentText : c.border, borderRadius: 14, padding: 14, gap: 6 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: c.fs(13), fontWeight: '700', color: c.accentText }}>{i.n}</Text>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontSize: c.fs(17), fontWeight: '700', color: c.text }}>{i.okunus}</Text>
            <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }} numberOfLines={ac ? undefined : 1}>
              {i.anlam}
            </Text>
          </View>
          <Text style={{ fontFamily: 'Amiri', fontSize: 24, color: c.accentText }}>{i.ar}</Text>
        </View>
        {ac && (
          <View style={{ marginTop: 4, padding: 12, borderRadius: 12, backgroundColor: c.soft, gap: 2 }}>
            <Text style={{ fontSize: c.fs(13), color: c.muted }}>Dua ederken</Text>
            <Text style={{ fontSize: c.fs(18), fontWeight: '700', color: c.accentText }}>{hitap(i)}</Text>
          </View>
        )}
      </Pressable>
    );
  };

  const ust = (
    <View style={{ gap: 12, paddingBottom: 12 }}>
      <Header title="Esmâü'l-Hüsnâ" subtitle="Allah'ın 99 güzel ismi" />
      {!q && (
        <View style={{ backgroundColor: c.accent, borderRadius: 20, padding: 16, gap: 4 }}>
          <Text style={{ fontSize: c.fs(13), fontWeight: '500', color: '#CFE5DC' }}>Günün ismi</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <Text style={{ flex: 1, fontSize: c.fs(24), fontWeight: '700', color: c.onAccent }}>{gunun.okunus}</Text>
            <Text style={{ fontFamily: 'Amiri', fontSize: 32, color: '#F4C77C' }}>{gunun.ar}</Text>
          </View>
          <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: '#E8F3EE' }}>{gunun.anlam}</Text>
          <Text style={{ marginTop: 4, fontSize: c.fs(14), fontWeight: '700', color: '#F4C77C' }}>{hitap(gunun)}</Text>
        </View>
      )}
      {!q && (
        <View style={{ gap: 4, paddingHorizontal: 4 }}>
          <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(21), color: c.text }}>
            “{ESMA_AYET.metin}” <Text style={{ color: c.muted }}>({ESMA_AYET.kaynak})</Text>
          </Text>
          <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(21), color: c.text }}>
            “{ESMA_HADIS.metin}” <Text style={{ color: c.muted }}>({ESMA_HADIS.kaynak})</Text>
          </Text>
        </View>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, borderRadius: 14, paddingHorizontal: 14, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}>
        <Icon name="ara" size={20} color={c.muted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="İsim, anlam ya da numara"
          placeholderTextColor={c.muted}
          autoCorrect={false}
          accessibilityLabel="Esmâü'l-Hüsnâ'da ara"
          style={{ flex: 1, fontSize: c.fs(16), color: c.text, paddingVertical: 0 }}
        />
      </View>
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: c.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 24, gap: 8 }}
      data={liste}
      keyExtractor={(i) => String(i.n)}
      renderItem={satir}
      ListHeaderComponent={ust}
      ListEmptyComponent={<Text style={{ fontSize: c.fs(15), color: c.muted, textAlign: 'center', marginTop: 12 }}>"{q.trim()}" için sonuç yok.</Text>}
      keyboardShouldPersistTaps="handled"
    />
  );
}
