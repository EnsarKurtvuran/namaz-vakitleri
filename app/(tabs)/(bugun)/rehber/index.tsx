/**
 * İbadet rehberi: abdest, gusül, teyemmüm, namazın kılınışı, tövbe, sünnetler ve Elif Be.
 * İçerik: src/data/ilmihal.ts ve src/data/elifba.ts
 */
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { REHBER } from '../../../../src/data/ilmihal';
import { Arapca } from '../../../../src/ui/Arapca';
import { Icon } from '../../../../src/ui/Icon';
import { Card, Page } from '../../../../src/ui/kit';
import { usePalette } from '../../../../src/ui/theme';

export default function RehberListesi() {
  const c = usePalette();
  return (
    <Page title="İbadet rehberi" subtitle="Adım adım öğren">
      <Card>
        {REHBER.map((k, i) => (
          <Pressable
            key={k.id}
            onPress={() => router.push({ pathname: '/rehber/[id]', params: { id: k.id } })}
            accessibilityRole="button"
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              minHeight: 68,
              paddingHorizontal: 14,
              backgroundColor: pressed ? c.soft : c.surface,
              borderBottomWidth: i < REHBER.length - 1 ? 1 : 0,
              borderBottomColor: c.divider
            })}
          >
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: c.fs(15), fontWeight: '700', color: c.accentText }}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{k.ad}</Text>
              <Text style={{ fontSize: c.fs(13), color: c.muted }}>{k.alt}</Text>
            </View>
            <Icon name="ileri" size={18} color={c.muted} strokeWidth={2} />
          </Pressable>
        ))}
      </Card>

      <Pressable
        onPress={() => router.push('/rehber/sunnetler')}
        accessibilityRole="button"
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: pressed ? c.soft : c.surface, borderRadius: 16, borderWidth: 1, borderColor: c.border, padding: 14 })}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: c.fs(13), fontWeight: '600', color: c.muted }}>Günlük hayattan</Text>
          <Text style={{ fontSize: c.fs(17), fontWeight: '700', color: c.text }}>Peygamberimizin sünnetleri</Text>
          <Text style={{ fontSize: c.fs(13), color: c.muted }}>Yemek, temizlik, uyku, insanlarla, ibadet</Text>
        </View>
        <Icon name="ileri" size={18} color={c.muted} strokeWidth={2} />
      </Pressable>

      <Pressable
        onPress={() => router.push('/kuran/elifba')}
        accessibilityRole="button"
        accessibilityLabel="Kur'an öğreniyorum: Elif Be"
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.accent, borderRadius: 20, padding: 16 }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: c.fs(13), fontWeight: '500', color: '#CFE5DC' }}>Kur'an öğreniyorum</Text>
          <Text style={{ fontSize: c.fs(20), fontWeight: '700', color: c.onAccent }}>Elif Be</Text>
          <Text style={{ fontSize: c.fs(14), color: '#E8F3EE' }}>Harfler, harekeler, okuma</Text>
        </View>
        <Arapca boy={34} kuran={false} style={{ color: c.onAccent, lineHeight: 56 }}>
          ا ب ت
        </Arapca>
      </Pressable>

      <Text style={{ marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
        Bilgiler Diyanet İşleri Başkanlığı'nın İlmihal'ine göre, Hanefî mezhebi esas alınarak kısaca yazıldı. Yayından önce bir hocanın kontrolünden geçecek.
      </Text>
    </Page>
  );
}
