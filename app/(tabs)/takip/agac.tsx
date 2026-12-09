/**
 * Ağacım: küçük bir oyun. Her gün 3 küçük görev, her görev 5 yaprak. Ağaç 7 aşamada büyür.
 * Üç görev bitince art arda ek görevler gelir (her biri 1 yaprak, günde en çok 10).
 * Yapılan görevler kendiliğinden işaretlenir (GunlukIzleyici); istenirse elle de işaretlenir.
 * Ağaç yalnızca büyür, hiç kurumaz. Sıralama ve kıyas yoktur.
 * Gökyüzü o günün gerçek vakitlerine göre değişir (docs/plan-agac-temalar-plus.md).
 */
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { ASAMA_ADI, ASAMA_SAYISI, EK_GUNLUK_EN_FAZLA, GorevId, gorevDegistir, ilerleme, kuslar, sahne, yapraklar } from '../../../src/core/agac';
import { benimCuzlerim } from '../../../src/core/hatim';
import { useApp } from '../../../src/state/AppState';
import { hatimKaydi, uyeKaydi } from '../../../src/state/kayitlar';
import { useEkGorevler } from '../../../src/state/useEkGorevler';
import { AgacCizimi } from '../../../src/ui/AgacCizimi';
import { Isaret } from '../../../src/ui/duaParca';
import { Icon } from '../../../src/ui/Icon';
import { Card, Page } from '../../../src/ui/kit';
import { usePalette } from '../../../src/ui/theme';

export default function Agac() {
  const c = usePalette();
  const { now, getDay } = useApp();
  const { temel: gorevler, yapilan, temelBitti, ek, agac: k, setAgac: setK } = useEkGorevler();
  const yaprak = yapraklar(k);
  const il = ilerleme(yaprak);
  const kus = kuslar(k);
  const sh = sahne(now.date, now.minutes, getDay(now.date).times);

  const git = (id: GorevId, href: string) => {
    if (id === 'hatimOku') {
      const hk = hatimKaydi.get();
      const h = hk.hatimler.find((x) => x.id === hk.secili) ?? hk.hatimler[0];
      const n = h ? benimCuzlerim(h, uyeKaydi.get()).find((x) => h.cuzler[x - 1].durum === 'okunuyor') : undefined;
      if (h && n) return router.push({ pathname: '/oku', params: { cuz: String(n), hatim: h.id } });
    }
    router.push(href as never);
  };

  return (
    <Page
      title="Ağacım"
      right={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 36, borderRadius: 18, backgroundColor: c.soft }}>
          <Icon name="gelisim" size={16} color={c.accentText} strokeWidth={2} />
          <Text style={{ fontSize: c.fs(14), fontWeight: '700', color: c.accentText }} accessibilityLabel={`${yaprak} yaprak`}>
            {yaprak}
          </Text>
        </View>
      }
    >
      <View style={{ alignItems: 'center' }}>
        <AgacCizimi asama={il.asama} sahne={sh} kuslar={kus} genislik={300} />
      </View>

      <Card padded>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={{ fontSize: c.fs(18), fontWeight: '700', color: c.text }}>{ASAMA_ADI[il.asama]}</Text>
          <Text style={{ fontSize: c.fs(13), color: c.muted }}>{il.sira}. aşama / {ASAMA_SAYISI}</Text>
        </View>
        <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: il.yuzde }} style={{ marginTop: 10, height: 10, borderRadius: 5, backgroundColor: c.dark ? c.divider : '#E3E6E1', overflow: 'hidden' }}>
          <View style={{ width: `${il.yuzde}%` as `${number}%`, height: 10, borderRadius: 5, backgroundColor: c.accent }} />
        </View>
        <Text style={{ marginTop: 8, fontSize: c.fs(14), color: c.muted }}>
          {il.sonraki ? (
            <>
              {il.sonraki} <Text style={{ fontWeight: '700', color: c.text }}>{il.kalan} yaprak</Text> kaldı
            </>
          ) : (
            'Ağacın asırlık bir ağaç oldu. Yaprak toplamaya devam edebilirsin.'
          )}
        </Text>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, paddingTop: 12 }}>
          <Text accessibilityRole="header" style={{ fontSize: c.fs(17), fontWeight: '700', color: c.text }}>
            Bugünün küçük görevleri
          </Text>
          <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.accentText }}>{yapilan.length} / 3</Text>
        </View>
        {gorevler.map((g, i) => {
          const on = yapilan.includes(g.id);
          return (
            <View key={g.id} style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 4, borderBottomWidth: i < 2 ? 1 : 0, borderBottomColor: c.divider }}>
              <Isaret on={on} label={g.ad + (on ? ': yapıldı' : ': yapıldı olarak işaretle')} onPress={() => setK((x) => gorevDegistir(x, now.date, g.id, !on))} />
              <Pressable onPress={() => git(g.id, g.href)} accessibilityRole="button" accessibilityHint={`${g.nerede} açılır`} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56, paddingRight: 14 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{g.ad}</Text>
                  <Text style={{ fontSize: c.fs(13), color: c.muted }}>{g.nerede}</Text>
                </View>
                <Text style={{ fontSize: c.fs(14), fontWeight: '700', color: on ? c.accentText : c.muted }}>+5</Text>
                <Icon name="ileri" size={18} color={c.muted} strokeWidth={2} />
              </Pressable>
            </View>
          );
        })}
      </Card>

      {temelBitti ? (
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, paddingTop: 12, paddingBottom: ek.gorunen.length ? 0 : 4 }}>
            <Text accessibilityRole="header" style={{ fontSize: c.fs(17), fontWeight: '700', color: c.text }}>
              Sıradaki görevler
            </Text>
            <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.accentText }} accessibilityLabel={`Bugün ek görevlerden ${ek.yaprak} yaprak, en çok ${EK_GUNLUK_EN_FAZLA}`}>
              +{ek.yaprak} / {EK_GUNLUK_EN_FAZLA}
            </Text>
          </View>
          {ek.gorunen.map((g, i) => (
            <Pressable
              key={g.id}
              onPress={() => router.push(g.href as never)}
              accessibilityRole="button"
              accessibilityHint={`${g.nerede} açılır`}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, paddingHorizontal: 14, borderBottomWidth: i < ek.gorunen.length - 1 ? 1 : 0, borderBottomColor: c.divider }}
            >
              <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: c.border }} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{g.ad}</Text>
                <Text style={{ fontSize: c.fs(13), color: c.muted }}>
                  {g.durum} · {g.nerede}
                </Text>
              </View>
              <Text style={{ fontSize: c.fs(14), fontWeight: '700', color: c.muted }}>+1</Text>
              <Icon name="ileri" size={18} color={c.muted} strokeWidth={2} />
            </Pressable>
          ))}
          {(ek.hepsiBitti || ek.yaprak >= EK_GUNLUK_EN_FAZLA) && (
            <Text style={{ paddingHorizontal: 14, paddingBottom: 12, fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }}>
              {ek.hepsiBitti ? 'Bugünün bütün görevleri tamam. Yarın yenileri gelecek.' : 'Bugünlük ek yaprakların doldu; görevlerin yine sayılıyor.'}
            </Text>
          )}
        </Card>
      ) : (
        <Text style={{ marginHorizontal: 4, fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }}>Üç görev bitince sıradaki görevler gelir: sıradaki namaz, 100 zikir, birkaç sayfa Kur'an…</Text>
      )}

      <Card padded>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <Text accessibilityRole="header" style={{ fontSize: c.fs(17), fontWeight: '700', color: c.text }}>
            Ağacına gelen kuşlar
          </Text>
          <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.accentText }}>
            {kus.filter((x) => x.geldi).length} / {kus.length}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 }}>
          {kus.map((b) => (
            <View key={b.id} style={{ alignItems: 'center', gap: 4, width: '24%' }} accessibilityLabel={`${b.ad}: ${b.not}`}>
              <View
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 27,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: b.geldi ? (c.dark ? '#22332B' : '#E9F0EA') : c.surface,
                  borderWidth: b.geldi ? 1 : 1.5,
                  borderStyle: b.geldi ? 'solid' : 'dashed',
                  borderColor: b.geldi ? c.border : '#A3AAA4'
                }}
              >
                <View style={{ width: 22, height: 16, borderRadius: 8, backgroundColor: b.geldi ? b.renk : '#C9CEC8' }} />
              </View>
              <Text style={{ fontSize: c.fs(13), fontWeight: '600', color: c.text }}>{b.ad}</Text>
              <Text style={{ fontSize: c.fs(12), color: b.geldi ? c.accentText : c.muted, textAlign: 'center' }}>{b.not}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Text style={{ marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
        Ağaç hiç kurumaz; günlerin art arda olması gerekmez. Gökyüzü bulunduğun yerin namaz vakitlerine, ağaç gerçek mevsime göre değişir. Kandil gecelerinde dallarda kandiller yanar, Ramazan akşamlarında mahya çıkar.
      </Text>
    </Page>
  );
}
