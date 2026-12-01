/**
 * Gelişim: Ağacım (7 aşama, vakte göre sahne), bugünün namazları, bu hafta ve kaza takibi.
 * (Şükür günlüğü ve güzel davranış hedefi sonraki adımlarda.)
 */
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hasEntered, NAMAZ_IDS, NAMAZ_NAMES, NamazId, PrayerId } from '../../src/core/prayer';
import { sceneFor } from '../../src/core/scene';
import { estimateKaza, KAZA_IDS, kazaTotal, prayedCount, weekSummary } from '../../src/core/tracking';
import { DAILY_LEAF_MAX, LEAF_CAP, todayLeaves, treeProgress } from '../../src/core/tree';
import { GUNLER, dayOfWeek } from '../../src/core/time';
import { useApp } from '../../src/state/AppState';
import { showAlert } from '../../src/ui/alert';
import { usePalette } from '../../src/ui/theme';
import { TreeScene } from '../../src/ui/TreeScene';

const NAMAZ_TO_PRAYER: Record<NamazId, PrayerId> = { sabah: 'imsak', ogle: 'ogle', ikindi: 'ikindi', aksam: 'aksam', yatsi: 'yatsi' };
const KAZA_NAMES: Record<string, string> = { ...NAMAZ_NAMES, vitir: 'Vitir' };

export default function Gelisim() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { now, getDay, tracking, dispatch, leaves, leafState } = useApp();
  const today = getDay(now.date);
  const progress = treeProgress(leaves);
  const scene = sceneFor(now.date, now.minutes, today.times);
  const todayLeaf = todayLeaves(leafState, now.date);
  const week = weekSummary(tracking, now.date);
  const [years, setYears] = useState('');

  const card = { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 16, padding: 14 } as const;
  const title = { fontSize: c.fs(16), fontWeight: '700' as const, color: c.text };

  const applyEstimate = () => {
    const y = Number(years.replace(',', '.'));
    if (!Number.isFinite(y) || y <= 0) return;
    const counts = estimateKaza({ years: Math.floor(y), months: Math.round((y % 1) * 12), days: 0, includeVitir: true });
    showAlert('Kaza borcunu ayarla', `Her vakit için ${counts.sabah} kaza yazılacak. Önceki sayılar değişir.`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Ayarla', onPress: () => dispatch({ type: 'kazaAyarla', counts }) }
    ]);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 24, gap: 12 }}>
      <Text style={{ fontSize: c.fs(26), fontWeight: '700', color: c.text }}>Gelişim</Text>

      <View style={[card, { padding: 0, overflow: 'hidden' }]}>
        <TreeScene stage={progress.stage.id} scene={scene} />
        <View style={{ padding: 14, gap: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={title}>Ağacım · {progress.stage.name}</Text>
            <Text style={{ fontSize: c.fs(14), color: c.muted }}>{leaves} yaprak</Text>
          </View>
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: 100, now: Math.round(progress.ratio * 100) }}
            style={{ height: 8, borderRadius: 4, backgroundColor: c.divider, overflow: 'hidden' }}
          >
            <View style={{ width: `${Math.round(progress.ratio * 100)}%`, height: '100%', backgroundColor: c.accentText }} />
          </View>
          <Text style={{ fontSize: c.fs(14), color: c.muted }}>
            {progress.next ? `${progress.next.name} aşamasına ${progress.toNext} yaprak kaldı` : 'Ağacın asırlık oldu. Yaprak toplamaya devam edebilirsin.'}
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: c.text }}>Bugün</Text>
            <Text style={{ fontSize: c.fs(14), color: c.muted }}>
              {todayLeaf.total} / {DAILY_LEAF_MAX} yaprak
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {(
              [
                ['Namaz', todayLeaf.namaz],
                ['Okuma', todayLeaf.okuma],
                ['Zikir', todayLeaf.zikir]
              ] as [string, number][]
            ).map(([name, n]) => (
              <View key={name} accessible accessibilityLabel={`${name}: ${n} / ${LEAF_CAP} yaprak`} style={{ flex: 1, paddingVertical: 8, borderRadius: 12, alignItems: 'center', backgroundColor: n >= LEAF_CAP ? c.soft : c.bg, borderWidth: 1, borderColor: c.border }}>
                <Text style={{ fontSize: c.fs(13), color: c.muted }}>{name}</Text>
                <Text style={{ fontSize: c.fs(16), fontWeight: '700', color: n >= LEAF_CAP ? c.accentText : c.text }}>
                  {n} / {LEAF_CAP}
                </Text>
              </View>
            ))}
          </View>
          <Text style={{ fontSize: c.fs(13), lineHeight: c.fs(19), color: c.muted }}>
            Her "Kıldım" ve kılınan kaza 1 yaprak, zikirmatik'te biten bir tur 5 yaprak verir. Okuma yaprakları Kur'an ve dualar bölümü açılınca gelecek. Ağacın hiç solmaz; ara verdiğin gün cezasız geçer.
          </Text>
        </View>
      </View>

      <View style={card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={title}>Bugün</Text>
          <Text style={{ fontSize: c.fs(14), color: c.muted }}>{prayedCount(tracking, now.date)} / 5 kılındı</Text>
        </View>
        <View style={{ marginTop: 10, flexDirection: 'row', gap: 6 }}>
          {NAMAZ_IDS.map((n) => {
            const done = !!tracking.days[now.date]?.[n];
            const can = hasEntered(today, NAMAZ_TO_PRAYER[n], now.date, now.minutes);
            return (
              <Pressable
                key={n}
                disabled={!can}
                onPress={() => dispatch({ type: 'toggle', date: now.date, namaz: n })}
                accessibilityRole="button"
                accessibilityState={{ selected: done, disabled: !can }}
                style={{ flex: 1, height: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? c.accent : c.surface, borderWidth: done ? 0 : 1, borderColor: c.border, opacity: can ? 1 : 0.5 }}
              >
                <Text style={{ fontSize: c.fs(13), fontWeight: '600', color: done ? c.onAccent : c.muted }}>{NAMAZ_NAMES[n]}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={card}>
        <Text style={title}>Bu hafta</Text>
        <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'flex-end', gap: 6 }} accessible accessibilityLabel={`Bu hafta ${week.reduce((s, d) => s + d.count, 0)} vakit kılındı`}>
          {week.map((d) => (
            <View key={d.date} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
              <View style={{ width: '70%', height: 8 + d.count * 10, borderRadius: 6, backgroundColor: d.count ? c.accentText : c.divider }} />
              <Text style={{ fontSize: 12, color: c.muted }}>{GUNLER[dayOfWeek(d.date)].slice(0, 3)}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={title}>Kaza namazlarım</Text>
          <Text style={{ fontSize: c.fs(14), color: c.muted }}>Toplam {kazaTotal(tracking)}</Text>
        </View>
        {KAZA_IDS.map((id) => (
          <View key={id} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 52, borderBottomWidth: 1, borderBottomColor: c.divider, gap: 8 }}>
            <Text style={{ flex: 1, fontSize: c.fs(16), fontWeight: '500', color: c.text }}>{KAZA_NAMES[id]}</Text>
            <Text style={{ minWidth: 48, textAlign: 'right', fontSize: c.fs(18), fontWeight: '700', color: c.text, fontVariant: ['tabular-nums'] }}>{tracking.kaza[id]}</Text>
            <Pressable onPress={() => dispatch({ type: 'kazaDegistir', id, delta: 1 })} accessibilityLabel={`${KAZA_NAMES[id]} kazasına bir ekle`} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 20, color: c.text }}>+</Text>
            </Pressable>
            <Pressable onPress={() => dispatch({ type: 'kazaKildim', id })} accessibilityLabel={`Bir ${KAZA_NAMES[id]} kazası kıldım`} style={{ height: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.accentText }}>Kıldım</Text>
            </Pressable>
          </View>
        ))}
        <Text style={{ marginTop: 12, fontSize: c.fs(14), color: c.muted }}>Kaç yıl kılınmadıysa yaz, her vakit için hesaplayalım:</Text>
        <View style={{ marginTop: 8, flexDirection: 'row', gap: 8 }}>
          <TextInput
            value={years}
            onChangeText={setYears}
            keyboardType="decimal-pad"
            placeholder="Örneğin 3"
            placeholderTextColor={c.muted}
            accessibilityLabel="Kaç yıl"
            style={{ flex: 1, height: 48, borderRadius: 12, borderWidth: 1, borderColor: c.border, paddingHorizontal: 14, fontSize: c.fs(16), color: c.text, backgroundColor: c.bg }}
          />
          <Pressable onPress={applyEstimate} accessibilityRole="button" style={{ height: 48, paddingHorizontal: 18, borderRadius: 12, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: c.onAccent }}>Hesapla</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
