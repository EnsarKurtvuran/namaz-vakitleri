/**
 * Kur'an öğreniyorum: Elif Be. Harfler (başta, ortada, sonda yazılışı ve söylenişi),
 * harekeler ve okuma alıştırmaları. Öğrenilen harfler telefonda saklanır.
 * İçerik: src/data/elifba.ts
 */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ALISTIRMALAR, DERSLER, ELIFBA_KONTROL, harfBicimleri, HARFLER, OkumaOrnegi } from '../../../src/data/elifba';
import { elifbaKaydi } from '../../../src/state/kayitlar';
import { Arapca } from '../../../src/ui/Arapca';
import { Icon } from '../../../src/ui/Icon';
import { Card, Page, Segment } from '../../../src/ui/kit';
import { usePalette } from '../../../src/ui/theme';

type Sekme = 'harf' | 'hareke' | 'okuma';

export default function Elifba() {
  const c = usePalette();
  const [sekme, setSekme] = useState<Sekme>('harf');
  const [secili, setSecili] = useState(0);
  const [acik, setAcik] = useState<Record<string, boolean>>({});
  const [k, setK] = elifbaKaydi.use();

  const h = HARFLER[secili];
  const b = harfBicimleri(h);
  const ogrendi = k.ogrenilen.includes(h.id);
  const ogrenilenSayi = HARFLER.filter((x) => k.ogrenilen.includes(x.id)).length;

  const ornekKutusu = (o: OkumaOrnegi, anahtar: string, gizli: boolean) => {
    const goster = !gizli || acik[anahtar];
    return (
      <Pressable
        key={anahtar}
        onPress={() => gizli && setAcik((x) => ({ ...x, [anahtar]: !x[anahtar] }))}
        accessibilityRole={gizli ? 'button' : undefined}
        accessibilityLabel={goster ? `${o.okunus}` : 'Okunuşu göstermek için dokun'}
        style={{ minWidth: '30%', flexGrow: 1, alignItems: 'center', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface }}
      >
        <Arapca boy={30} style={{ textAlign: 'center', lineHeight: 84 }}>
          {o.arapca}
        </Arapca>
        <Text style={{ marginTop: 2, fontSize: c.fs(15), fontWeight: '600', color: goster ? c.accentText : c.muted }}>{goster ? o.okunus : 'Dokun, gör'}</Text>
      </Pressable>
    );
  };

  return (
    <Page title="Elif Be" subtitle="Kur'an öğreniyorum">
      <Segment<Sekme>
        options={[
          ['harf', 'Harfler'],
          ['hareke', 'Harekeler'],
          ['okuma', 'Okuma']
        ]}
        value={sekme}
        onChange={setSekme}
      />

      {sekme === 'harf' && (
        <>
          <Card padded style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Pressable
                onPress={() => setSecili((secili - 1 + HARFLER.length) % HARFLER.length)}
                accessibilityRole="button"
                accessibilityLabel="Önceki harf"
                style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center', transform: [{ scaleX: -1 }] }}
              >
                <Icon name="ileri" size={20} color={c.text} strokeWidth={2} />
              </Pressable>
              <View style={{ flex: 1, alignItems: 'center' }}>
                <Arapca boy={72} kuran={false} style={{ textAlign: 'center', lineHeight: 120 }}>
                  {h.harf}
                </Arapca>
                <Text accessibilityRole="header" style={{ fontSize: c.fs(22), fontWeight: '700', color: c.text }}>
                  {h.ad}
                </Text>
                <Text style={{ fontSize: c.fs(15), color: c.accentText, fontWeight: '600' }}>
                  Sesi: {h.ses}
                  {h.kalin ? ' · kalın harf' : ''}
                </Text>
              </View>
              <Pressable
                onPress={() => setSecili((secili + 1) % HARFLER.length)}
                accessibilityRole="button"
                accessibilityLabel="Sonraki harf"
                style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}
              >
                <Icon name="ileri" size={20} color={c.text} strokeWidth={2} />
              </Pressable>
            </View>
            <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.text }}>{h.ipucu}</Text>
            <View style={{ flexDirection: 'row-reverse', gap: 6 }}>
              {(
                [
                  ['Yalnız', b.yalniz],
                  ['Başta', b.basta],
                  ['Ortada', b.ortada],
                  ['Sonda', b.sonda]
                ] as const
              ).map(([ad, bicim]) => (
                <View key={ad} style={{ flex: 1, alignItems: 'center', paddingVertical: 4, borderRadius: 12, backgroundColor: c.soft }}>
                  <Arapca boy={34} kuran={false} style={{ textAlign: 'center', lineHeight: 64 }}>
                    {bicim}
                  </Arapca>
                  <Text style={{ fontSize: c.fs(12), color: c.muted }}>{ad}</Text>
                </View>
              ))}
            </View>
            {h.ayrik && <Text style={{ fontSize: c.fs(13), color: c.muted }}>Bu harf kendinden sonraki harfe bitişmez.</Text>}
            <Pressable
              onPress={() => setK((x) => ({ ogrenilen: ogrendi ? x.ogrenilen.filter((i) => i !== h.id) : [...x.ogrenilen, h.id] }))}
              accessibilityRole="button"
              accessibilityState={{ selected: ogrendi }}
              style={{ minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6, backgroundColor: ogrendi ? c.soft : c.accent, borderWidth: ogrendi ? 2 : 0, borderColor: c.accentText }}
            >
              {ogrendi && <Icon name="tik" size={18} color={c.accentText} strokeWidth={2.6} />}
              <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: ogrendi ? c.accentText : c.onAccent }}>{ogrendi ? 'Öğrendim' : 'Bu harfi öğrendim'}</Text>
            </Pressable>
          </Card>

          <Text accessibilityLiveRegion="polite" style={{ marginHorizontal: 4, fontSize: c.fs(14), fontWeight: '600', color: c.muted }}>
            {ogrenilenSayi} / {HARFLER.length} harf öğrendin
          </Text>
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>
            {HARFLER.map((x, i) => {
              const on = i === secili;
              const tamam = k.ogrenilen.includes(x.id);
              return (
                <Pressable
                  key={x.id}
                  onPress={() => setSecili(i)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${x.ad}${tamam ? ', öğrenildi' : ''}`}
                  style={{ width: '18%', flexGrow: 1, alignItems: 'center', paddingVertical: 2, borderRadius: 12, borderWidth: on ? 2 : 1, borderColor: on ? c.accentText : c.border, backgroundColor: tamam ? c.soft : c.surface }}
                >
                  <Arapca boy={28} kuran={false} style={{ textAlign: 'center', lineHeight: 50 }}>
                    {x.harf}
                  </Arapca>
                  <Text style={{ fontSize: c.fs(12), fontWeight: '600', color: tamam ? c.accentText : c.muted }}>{x.ad}</Text>
                </Pressable>
              );
            })}
          </View>
        </>
      )}

      {sekme === 'hareke' &&
        DERSLER.map((d) => (
          <Card key={d.id} padded style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text accessibilityRole="header" style={{ flex: 1, fontSize: c.fs(18), fontWeight: '700', color: c.text }}>
                {d.ad}
              </Text>
              {d.isaret && (
                <Arapca boy={34} kuran={false} style={{ lineHeight: 60 }}>
                  {'ــ' + d.isaret + 'ــ'}
                </Arapca>
              )}
            </View>
            <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.text }}>{d.aciklama}</Text>
            <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>{d.ornekler.map((o, i) => ornekKutusu(o, `${d.id}-${i}`, false))}</View>
          </Card>
        ))}

      {sekme === 'okuma' && (
        <>
          <Text style={{ marginHorizontal: 4, fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }}>Önce kendin oku, sonra dokunup okunuşuna bak.</Text>
          {ALISTIRMALAR.map((a) => (
            <Card key={a.baslik} padded style={{ gap: 8 }}>
              <Text accessibilityRole="header" style={{ fontSize: c.fs(17), fontWeight: '700', color: c.text }}>
                {a.baslik}
              </Text>
              <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>{a.ornekler.map((o, i) => ornekKutusu(o, `${a.baslik}-${i}`, true))}</View>
            </Card>
          ))}
        </>
      )}

      <Text style={{ marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
        Okunuşlar Türkçe harflerle yaklaşık verildi. Harflerin doğru söylenişini bir hocadan dinleyerek öğrenmek en iyisidir.
        {ELIFBA_KONTROL ? '' : ' Yayından önce bir hocanın kontrolünden geçecek.'}
      </Text>
    </Page>
  );
}
