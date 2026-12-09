/**
 * Dualar ve sureler: arama ve okuma listem. Okuma listesinde bütün dua ve sureler konu konu
 * görünür (her gün okuduklarım, namaz duaları ve sureleri, sabah-akşam, yemek…); bugün okunanlar
 * işaretlenir, namaz dualarında ezber durumu görünür.
 */
import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { aramaAnahtari } from '../../../../src/core/kuran';
import { iyelikEki } from '../../../../src/core/turkce';
import { duaBul, DUALAR, NAMAZ_SIRASI, okumaGruplari } from '../../../../src/data/dualar';
import { useApp } from '../../../../src/state/AppState';
import { duaKaydi, gorevTamamla } from '../../../../src/state/kayitlar';
import { DuaSatiri, duaAc, Isaret } from '../../../../src/ui/duaParca';
import { Icon } from '../../../../src/ui/Icon';
import { Card, Page } from '../../../../src/ui/kit';
import { usePalette } from '../../../../src/ui/theme';

const GOREV: Record<string, 'sabahDuasi' | 'aksamDuasi' | 'ayetelkursi'> = { sabah: 'sabahDuasi', aksam: 'aksamDuasi', ayetelkursi: 'ayetelkursi' };

export default function Dualar() {
  const c = usePalette();
  const { now } = useApp();
  const [k, setK] = duaKaydi.use();
  const [q, setQ] = useState('');

  const bugun = k.okunan[now.date] ?? [];
  const liste = k.liste.map(duaBul).filter((d): d is NonNullable<typeof d> => !!d);
  const namaz = NAMAZ_SIRASI.map(duaBul).filter((d): d is NonNullable<typeof d> => !!d);
  const ezberde = namaz.filter((d) => k.ezber.includes(d.id)).length;
  const gruplar = useMemo(() => okumaGruplari(liste), [liste]);
  const tumu = DUALAR;
  const okunanSayi = tumu.filter((d) => bugun.includes(d.id)).length;

  const sonuclar = useMemo(() => {
    const a = aramaAnahtari(q);
    if (!a) return [];
    return DUALAR.filter((d) => aramaAnahtari(d.ad + ' ' + d.alt).includes(a));
  }, [q]);

  const okundu = (id: string, on: boolean) => {
    setK((x) => {
      const gun = x.okunan[now.date] ?? [];
      return { ...x, okunan: { ...x.okunan, [now.date]: on ? Array.from(new Set([...gun, id])) : gun.filter((i) => i !== id) } };
    });
    if (on && GOREV[id]) gorevTamamla(GOREV[id], now.date);
  };

  return (
    <Page title="Dualar ve sureler">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, borderRadius: 14, paddingHorizontal: 14, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}>
        <Icon name="ara" size={20} color={c.muted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Dua ya da sure ara"
          placeholderTextColor={c.muted}
          autoCorrect={false}
          accessibilityLabel="Dua ya da sure ara"
          style={{ flex: 1, fontSize: c.fs(16), color: c.text, paddingVertical: 0 }}
        />
      </View>

      {q.trim() ? (
        sonuclar.length === 0 ? (
          <Text style={{ fontSize: c.fs(15), color: c.muted, textAlign: 'center', marginTop: 12 }}>"{q.trim()}" diye bir dua bulunamadı.</Text>
        ) : (
          <Card>
            {sonuclar.map((d, i) => (
              <DuaSatiri key={d.id} d={d} last={i === sonuclar.length - 1} />
            ))}
          </Card>
        )
      ) : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginHorizontal: 4 }}>
            <Text accessibilityRole="header" style={{ fontSize: c.fs(20), fontWeight: '700', color: c.text }}>
              Okuma listem
            </Text>
            <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.accentText }}>
              Bugün {okunanSayi} / {tumu.length}
            </Text>
          </View>
          <Text style={{ marginHorizontal: 4, marginTop: -6, fontSize: c.fs(13), lineHeight: c.fs(19), color: c.muted }}>
            Okuduğunu soldaki daireye dokunarak işaretle. Bir duayı açıp sağ üstteki işaretle "Her gün okuduklarım"a ekleyebilirsin.
          </Text>
          {gruplar.map((g) => (
            <Card key={g.id}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingHorizontal: 14, paddingTop: 12, paddingBottom: g.id === 'namaz' ? 0 : 4 }}>
                <Text accessibilityRole="header" style={{ flex: 1, fontSize: c.fs(17), fontWeight: '700', color: c.text }}>
                  {g.ad}
                </Text>
                <Text style={{ fontSize: c.fs(13), fontWeight: '600', color: c.muted }}>
                  {g.dualar.filter((d) => bugun.includes(d.id)).length} / {g.dualar.length}
                </Text>
              </View>
              {g.id === 'namaz' && (
                <View style={{ paddingHorizontal: 14, paddingTop: 8, paddingBottom: 4, gap: 6 }}>
                  <View
                    accessibilityRole="progressbar"
                    accessibilityLabel="Ezber ilerlemesi"
                    accessibilityValue={{ min: 0, max: namaz.length, now: ezberde }}
                    style={{ height: 8, borderRadius: 4, backgroundColor: c.dark ? c.divider : '#E3E6E1', overflow: 'hidden' }}
                  >
                    <View style={{ width: `${(ezberde / Math.max(1, namaz.length)) * 100}%` as `${number}%`, height: 8, backgroundColor: c.accent }} />
                  </View>
                  <Text style={{ fontSize: c.fs(13), color: c.muted }}>
                    {namaz.length} dua ve sureden {ezberde}'{iyelikEki(ezberde)} ezberinde
                  </Text>
                </View>
              )}
              {g.dualar.length === 0 && (
                <Text style={{ paddingHorizontal: 14, paddingBottom: 14, fontSize: c.fs(14), color: c.muted }}>Henüz eklemedin.</Text>
              )}
              {g.dualar.map((d, i) => {
                const on = bugun.includes(d.id);
                const ez = g.id === 'namaz' ? k.ezber.includes(d.id) : null;
                return (
                  <View key={d.id} style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 4, borderBottomWidth: i < g.dualar.length - 1 ? 1 : 0, borderBottomColor: c.divider }}>
                    <Isaret on={on} label={d.ad + (on ? ': okundu' : ': okundu olarak işaretle')} onPress={() => okundu(d.id, !on)} />
                    <Pressable onPress={() => duaAc(d)} accessibilityRole="button" style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56, paddingRight: 14 }}>
                      <View style={{ flex: 1, paddingVertical: 6 }}>
                        <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{d.ad}</Text>
                        <Text style={{ fontSize: c.fs(13), color: c.muted }}>{d.alt}</Text>
                      </View>
                      {ez != null && <Text style={{ fontSize: c.fs(12), fontWeight: '600', color: ez ? c.accentText : c.amberText }}>{ez ? 'Ezberinde' : 'Öğreniyorum'}</Text>}
                      <Icon name="ileri" size={18} color={c.muted} strokeWidth={2} />
                    </Pressable>
                  </View>
                );
              })}
            </Card>
          ))}
        </>
      )}
    </Page>
  );
}
