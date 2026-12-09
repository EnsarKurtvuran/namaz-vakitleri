/**
 * İbadet (alt menünün ortası): dualar, Esmâü'l-Hüsnâ, araçlar ve rehberler tek yerde.
 * Üstteki arama kutuları, duaları, rehber konularını ve 99 ismi birlikte arar.
 */
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { aramaAnahtari } from '../../../src/core/turkce';
import { DUALAR } from '../../../src/data/dualar';
import { ESMA } from '../../../src/data/esma';
import { REHBER } from '../../../src/data/ilmihal';
import { useApp } from '../../../src/state/AppState';
import { Icon, IconName } from '../../../src/ui/Icon';
import { usePalette } from '../../../src/ui/theme';

interface Kutu {
  ad: string;
  alt: string;
  ikon: IconName;
  href: string;
}

const KUTULAR: Kutu[] = [
  { ad: 'Dualar ve sureler', alt: 'Okuma listem, ezberim', ikon: 'dualar', href: '/ibadet/dualar' },
  { ad: "Esmâü'l-Hüsnâ", alt: '99 isim ve anlamları', ikon: 'esma', href: '/ibadet/esma' },
  { ad: 'Zikirmatik', alt: 'Tesbih say', ikon: 'zikir', href: '/ibadet/zikirmatik' },
  { ad: 'Kıble', alt: 'Pusula', ikon: 'kible', href: '/ibadet/kible' },
  { ad: 'İmsakiye', alt: 'Sahur ve iftar', ikon: 'imsakiye', href: '/ibadet/imsakiye' },
  { ad: 'Oruç', alt: 'Niyet, nafile, kaza', ikon: 'hilal', href: '/ibadet/oruc' },
  { ad: 'İbadet rehberi', alt: 'Abdest, namaz, hac', ikon: 'kitap', href: '/ibadet/rehber' },
  { ad: 'Sünnetler', alt: 'Günlük hayattan', ikon: 'sunnet', href: '/ibadet/rehber/sunnetler' },
  { ad: 'Kaza namazı', alt: 'Borcum ve planım', ikon: 'kaza', href: '/takip' },
  { ad: 'Zekât ve fitre', alt: 'Hesapla', ikon: 'para', href: '/ibadet/rehber/zekat' },
  { ad: 'Dini günler', alt: 'Kandiller, bayramlar', ikon: 'takvim', href: '/ibadet/dini-gunler' },
  { ad: 'Paylaş', alt: 'Ayet, hadis, Cuma görselleri', ikon: 'gorsel', href: '/ibadet/paylas' }
];

type Sonuc = { anahtar: string; ad: string; alt: string; ikon: IconName; git: () => void };

export default function Ibadet() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { prefs } = useApp();
  const [q, setQ] = useState('');
  const tekSutun = prefs.fontStep >= 2;

  const sonuclar = useMemo<Sonuc[]>(() => {
    const k = aramaAnahtari(q.trim());
    if (!k) return [];
    const uy = (s: string) => aramaAnahtari(s).includes(k);
    const out: Sonuc[] = [];
    for (const x of KUTULAR) if (uy(x.ad) || uy(x.alt)) out.push({ anahtar: 'k' + x.href, ad: x.ad, alt: x.alt, ikon: x.ikon, git: () => router.push(x.href as never) });
    for (const d of DUALAR) if (uy(d.ad)) out.push({ anahtar: 'd' + d.id, ad: d.ad, alt: 'Dua', ikon: 'dualar', git: () => router.push({ pathname: '/ibadet/dualar/[id]', params: { id: d.id } }) });
    for (const r of REHBER) if (uy(r.ad)) out.push({ anahtar: 'r' + r.id, ad: r.ad, alt: 'İbadet rehberi', ikon: 'kitap', git: () => router.push({ pathname: '/ibadet/rehber/[id]', params: { id: r.id } }) });
    for (const i of ESMA) if (uy(i.okunus) || uy(i.anlam)) out.push({ anahtar: 'e' + i.n, ad: i.okunus, alt: i.anlam, ikon: 'esma', git: () => router.push('/ibadet/esma') });
    return out.slice(0, 40);
  }, [q]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 24, gap: 14 }} keyboardShouldPersistTaps="handled">
      <View>
        <Text accessibilityRole="header" style={{ fontSize: c.fs(26), fontWeight: '700', color: c.text }}>
          İbadet
        </Text>
        <Text style={{ fontSize: c.fs(14), color: c.muted }}>Dualar, rehber ve araçlar tek yerde</Text>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, borderRadius: 14, paddingHorizontal: 14, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}>
        <Icon name="ara" size={20} color={c.muted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Ara: dua, abdest, Rahmân…"
          placeholderTextColor={c.muted}
          autoCorrect={false}
          accessibilityLabel="İbadet bölümünde ara"
          style={{ flex: 1, fontSize: c.fs(16), color: c.text, paddingVertical: 0 }}
        />
        {!!q && (
          <Pressable onPress={() => setQ('')} accessibilityRole="button" accessibilityLabel="Aramayı temizle" hitSlop={8}>
            <Icon name="kapat" size={18} color={c.muted} strokeWidth={2} />
          </Pressable>
        )}
      </View>

      {q.trim() ? (
        <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 16, overflow: 'hidden' }}>
          {sonuclar.length === 0 ? (
            <Text style={{ padding: 16, fontSize: c.fs(15), color: c.muted }}>"{q.trim()}" için sonuç yok.</Text>
          ) : (
            sonuclar.map((s, i) => (
              <Pressable key={s.anahtar} onPress={s.git} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 14, paddingVertical: 8, borderBottomWidth: i === sonuclar.length - 1 ? 0 : 1, borderBottomColor: c.divider }}>
                <Icon name={s.ikon} size={20} color={c.accentText} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{s.ad}</Text>
                  <Text style={{ fontSize: c.fs(13), color: c.muted }} numberOfLines={1}>
                    {s.alt}
                  </Text>
                </View>
                <Icon name="ileri" size={18} color={c.muted} strokeWidth={2} />
              </Pressable>
            ))
          )}
        </View>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {KUTULAR.map((k) => (
            <Pressable
              key={k.href}
              onPress={() => router.push(k.href as never)}
              accessibilityRole="button"
              accessibilityLabel={`${k.ad}, ${k.alt}`}
              style={({ pressed }) => ({
                width: tekSutun ? '100%' : '48%',
                flexGrow: 1,
                minHeight: 96,
                padding: 14,
                gap: 8,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: c.border,
                backgroundColor: pressed ? c.soft : c.surface
              })}
            >
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={k.ikon} size={22} color={c.accentText} />
              </View>
              <View>
                <Text style={{ fontSize: c.fs(16), fontWeight: '700', color: c.text }}>{k.ad}</Text>
                <Text style={{ fontSize: c.fs(13), color: c.muted }}>{k.alt}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
