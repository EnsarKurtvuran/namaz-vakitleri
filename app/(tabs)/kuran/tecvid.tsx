/**
 * Tecvid dersleri (Elif Be'den sonra). İçerik: src/data/tecvid.ts
 * Üstte dersler, altta seçili dersin kuralları ve örnekleri; "Öğrendim" ile ilerleme tutulur.
 */
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { TECVID_DERSLERI } from '../../../src/data/tecvid';
import { tecvidKaydi } from '../../../src/state/kayitlar';
import { Arapca } from '../../../src/ui/Arapca';
import { Icon } from '../../../src/ui/Icon';
import { Card, Page } from '../../../src/ui/kit';
import { usePalette } from '../../../src/ui/theme';

export default function Tecvid() {
  const c = usePalette();
  const p = useLocalSearchParams<{ ders?: string }>();
  const [k, setK] = tecvidKaydi.use();
  const ilk = Math.max(0, TECVID_DERSLERI.findIndex((d) => d.id === p.ders));
  const [i, setI] = useState(ilk);
  const d = TECVID_DERSLERI[i];
  const ogrendi = k.ogrenilen.includes(d.id);
  const sayi = TECVID_DERSLERI.filter((x) => k.ogrenilen.includes(x.id)).length;

  const isaretle = () => {
    setK((x) => ({ ogrenilen: x.ogrenilen.includes(d.id) ? x.ogrenilen.filter((y) => y !== d.id) : [...x.ogrenilen, d.id] }));
  };

  return (
    <Page title="Tecvid dersleri" subtitle={`${sayi} / ${TECVID_DERSLERI.length} ders öğrenildi`}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
        {TECVID_DERSLERI.map((x, j) => {
          const on = j === i;
          const tamam = k.ogrenilen.includes(x.id);
          return (
            <Pressable
              key={x.id}
              onPress={() => setI(j)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${j + 1}. ders: ${x.baslik}${tamam ? ', öğrenildi' : ''}`}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: on ? 2 : 1, borderColor: on ? c.accentText : c.border, backgroundColor: on ? c.soft : c.surface }}
            >
              {tamam && <Icon name="tik" size={16} color={c.accentText} strokeWidth={2.6} />}
              <Text style={{ fontSize: c.fs(14), fontWeight: on ? '700' : '500', color: on ? c.accentText : c.text }}>
                {j + 1}. {x.baslik}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Card padded style={{ gap: 6 }}>
        <Text accessibilityRole="header" style={{ fontSize: c.fs(20), fontWeight: '700', color: c.text }}>
          {d.baslik}
        </Text>
        <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.muted }}>{d.ozet}</Text>
      </Card>

      {d.kurallar.map((r) => (
        <Card key={r.ad} padded style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ flex: 1, fontSize: c.fs(17), fontWeight: '700', color: c.text }}>{r.ad}</Text>
            {!!r.harfler && (
              <View style={{ paddingHorizontal: 12, borderRadius: 12, backgroundColor: c.soft }}>
                <Arapca boy={26} kuran={false} style={{ color: c.accentText, lineHeight: 46 }}>
                  {r.harfler}
                </Arapca>
              </View>
            )}
          </View>
          <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.text }}>{r.metin}</Text>
          {r.ornekler.map((o) => (
            <View key={o.arapca} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 6, borderTopWidth: 1, borderTopColor: c.divider }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.accentText }}>{o.okunus}</Text>
                {!!o.not && <Text style={{ fontSize: c.fs(13), color: c.muted }}>{o.not}</Text>}
              </View>
              <Arapca boy={30}>{o.arapca}</Arapca>
            </View>
          ))}
        </Card>
      ))}

      <Pressable
        onPress={isaretle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: ogrendi }}
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 52, borderRadius: 26, backgroundColor: ogrendi ? c.soft : c.accent }}
      >
        <Icon name="tik" size={20} color={ogrendi ? c.accentText : c.onAccent} strokeWidth={2.4} />
        <Text style={{ fontSize: c.fs(16), fontWeight: '700', color: ogrendi ? c.accentText : c.onAccent }}>{ogrendi ? 'Öğrendim (geri al)' : 'Bu dersi öğrendim'}</Text>
      </Pressable>
      {i < TECVID_DERSLERI.length - 1 && (
        <Pressable
          onPress={() => setI(i + 1)}
          accessibilityRole="button"
          style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 16 }}
        >
          <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: c.accentText }}>Sonraki ders: {TECVID_DERSLERI[i + 1].baslik}</Text>
          <Icon name="ileri" size={16} color={c.accentText} strokeWidth={2.2} />
        </Pressable>
      )}

      <Text style={{ marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
        Türkiye'de okutulan tecvid derslerine göre (Hafs rivayeti) kısaca yazıldı; ölçüler normal okuyuşa göredir. Tecvid en iyi bir hocadan dinleyerek öğrenilir: Kur'an'ı açıp hafızı dinlerken bu kuralları takip edebilirsin. Yayından önce bir hocanın kontrolünden geçecek.
      </Text>
    </Page>
  );
}
