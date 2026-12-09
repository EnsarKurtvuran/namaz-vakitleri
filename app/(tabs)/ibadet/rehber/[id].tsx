/**
 * Rehber konusu: özet, farzlar, adım adım yapılış (Arapça ifadeler ve ilgili dualarla), notlar.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { duaBul } from '../../../../src/data/dualar';
import { RehberAdim, RehberIfade, rehberKonusu } from '../../../../src/data/ilmihal';
import { Arapca } from '../../../../src/ui/Arapca';
import { Card, Page, Segment } from '../../../../src/ui/kit';
import { RehberCizimi } from '../../../../src/ui/RehberCizimi';
import { usePalette } from '../../../../src/ui/theme';

export default function RehberKonusu() {
  const c = usePalette();
  const { id } = useLocalSearchParams<{ id: string }>();
  const konu = rehberKonusu(String(id));
  const [kadin, setKadin] = useState(false);
  const durusVar = !!konu?.bolumler.some((b) => b.adimlar?.some((a) => a.cizim?.startsWith('durus:')));

  if (!konu) {
    return (
      <Page title="Rehber">
        <Text style={{ fontSize: c.fs(15), color: c.muted }}>Bu konu bulunamadı.</Text>
      </Page>
    );
  }

  const ifadeKutusu = (f: RehberIfade) => (
    <View style={{ marginTop: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: c.soft, gap: 2 }}>
      <Arapca boy={24} kuran={false} selectable>
        {f.arapca}
      </Arapca>
      <Text selectable style={{ fontSize: c.fs(15), fontWeight: '600', color: c.accentText }}>
        {f.okunus}
      </Text>
      {!!f.anlam && <Text style={{ fontSize: c.fs(13), color: c.muted }}>{f.anlam}</Text>}
    </View>
  );

  const adimSatiri = (a: RehberAdim, n: number, son: boolean) => (
    <View key={n} style={{ flexDirection: 'row', gap: 12, paddingVertical: 12, borderBottomWidth: son ? 0 : 1, borderBottomColor: c.divider }}>
      <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 13, fontWeight: '700', color: c.onAccent }}>{n}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: c.fs(16), fontWeight: '700', color: c.text }}>{a.baslik}</Text>
        {a.cizim && (
          <View style={{ marginTop: 6, alignSelf: 'center', alignItems: 'center', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 14, backgroundColor: c.dark ? c.bg : '#F4F6F3' }}>
            <RehberCizimi id={a.cizim} kadin={kadin} genislik={a.cizim.startsWith('durus:') ? 200 : 170} />
          </View>
        )}
        <Text style={{ marginTop: 4, fontSize: c.fs(15), lineHeight: c.fs(22), color: c.text }}>{a.metin}</Text>
        {a.ifade && ifadeKutusu(a.ifade)}
        {!!a.dualar?.length && (
          <View style={{ marginTop: 8, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {a.dualar.map((d) => {
              const dua = duaBul(d);
              if (!dua) return null;
              return (
                <Pressable
                  key={d}
                  onPress={() => router.push({ pathname: '/ibadet/dualar/[id]', params: { id: d } })}
                  accessibilityRole="button"
                  accessibilityHint="Duanın Arapçası, okunuşu ve anlamı açılır"
                  style={({ pressed }) => ({ minHeight: 36, paddingHorizontal: 12, borderRadius: 18, justifyContent: 'center', borderWidth: 1, borderColor: c.accentText, backgroundColor: pressed ? c.soft : c.surface })}
                >
                  <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.accentText }}>{dua.ad} ›</Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );

  return (
    <Page title={konu.ad} subtitle={konu.alt}>
      <Text style={{ marginHorizontal: 4, fontSize: c.fs(16), lineHeight: c.fs(24), color: c.text }}>{konu.ozet}</Text>
      {durusVar && (
        <View style={{ gap: 4 }}>
          <Segment<'erkek' | 'kadin'>
            options={[
              ['erkek', 'Erkek'],
              ['kadin', 'Kadın']
            ]}
            value={kadin ? 'kadin' : 'erkek'}
            onChange={(v) => setKadin(v === 'kadin')}
          />
          <Text style={{ marginHorizontal: 4, fontSize: c.fs(12), color: c.muted }}>Çizimler bu seçime göre değişir. Kıble sağ taraftadır (ok).</Text>
        </View>
      )}

      {konu.bolumler.map((b) => (
        <Card key={b.baslik} padded style={{ paddingVertical: 12 }}>
          <Text accessibilityRole="header" style={{ fontSize: c.fs(17), fontWeight: '700', color: c.text, marginBottom: 4 }}>
            {b.baslik}
          </Text>
          {b.maddeler?.map((m, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 10, paddingVertical: 5 }}>
              <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.accentText, fontWeight: '700' }}>•</Text>
              <Text style={{ flex: 1, fontSize: c.fs(15), lineHeight: c.fs(22), color: c.text }}>{m}</Text>
            </View>
          ))}
          {b.adimlar?.map((a, i) => adimSatiri(a, i + 1, i === b.adimlar!.length - 1))}
          {!!b.not && <Text style={{ marginTop: 6, fontSize: c.fs(13), lineHeight: c.fs(19), color: c.muted }}>{b.not}</Text>}
        </Card>
      ))}

      <Text style={{ marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
        Kaynak: {konu.kaynak}.{konu.kontrol ? '' : ' Yayından önce bir hocanın kontrolünden geçecek.'} Kendi durumun için bir hocaya ya da müftülüğe danışabilirsin.
      </Text>
    </Page>
  );
}
