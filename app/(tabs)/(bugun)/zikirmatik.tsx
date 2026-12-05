/**
 * Zikirmatik: 5 zikir, büyük sayaç düğmesi, tur ve günlük toplam.
 * Her dokunuşta hafif titreşim, tur bitince belirgin titreşim.
 */
import { useEffect, useReducer, useRef } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { completedRound, emptyZikir, todayTotal, ZIKIRS, zikirReducer, ZikirAction, ZikirState } from '../../../src/core/zikir';
import { successHaptic, tapHaptic } from '../../../src/services/device';
import { KEYS, loadJson, saveJson } from '../../../src/services/storage';
import { zikirToplamlariniYaz } from '../../../src/state/zikirOzeti';
import { useApp } from '../../../src/state/AppState';
import { gorevTamamla } from '../../../src/state/kayitlar';
import { Card, Page, SecondaryButton } from '../../../src/ui/kit';
import { usePalette } from '../../../src/ui/theme';

export default function Zikirmatik() {
  const c = usePalette();
  const { now } = useApp();
  const { width, height } = useWindowDimensions();
  const loaded = useRef(false);
  const last = useRef<ZikirState | null>(null);

  const [state, dispatch] = useReducer(zikirReducer, emptyZikir(now.date));

  const tap = () => {
    const action: ZikirAction = { type: 'tap', date: now.date };
    const sonra = zikirReducer(state, action);
    if (completedRound(state, sonra)) successHaptic();
    else tapHaptic();
    if (todayTotal(sonra, now.date) === 33) gorevTamamla('zikir33', now.date);
    dispatch(action);
  };

  useEffect(() => {
    loadJson<ZikirState | null>(KEYS.zikir, null).then((saved) => {
      if (saved) dispatch({ type: 'yukle', state: saved, date: now.date });
      loaded.current = true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loaded.current || last.current === state) return;
    last.current = state;
    saveJson(KEYS.zikir, state);
    zikirToplamlariniYaz(state.totals);
  }, [state]);

  const zikir = ZIKIRS[state.idx];
  const size = Math.max(160, Math.min(212, width * 0.55, height * 0.28));

  return (
    <Page title="Zikirmatik">
      <View accessibilityRole="radiogroup" accessibilityLabel="Zikir seç" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {ZIKIRS.map((z, i) => {
          const on = i === state.idx;
          return (
            <Pressable
              key={z.id}
              onPress={() => dispatch({ type: 'pick', idx: i })}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              style={{
                width: i === ZIKIRS.length - 1 ? '100%' : '48.5%',
                flexGrow: 1,
                minHeight: 48,
                paddingHorizontal: 8,
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: on ? 2 : 1,
                borderColor: on ? c.accentText : c.dark ? c.border : '#D5D9D3',
                backgroundColor: on ? c.soft : c.surface
              }}
            >
              <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: on ? c.accentText : c.text, textAlign: 'center' }}>{z.name}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: c.fs(20), fontWeight: '700', color: c.text, textAlign: 'center' }}>{zikir.name}</Text>
        <Text style={{ marginTop: 4, fontSize: c.fs(15), color: c.muted }}>
          Hedef: {zikir.target} · Tur: {state.tur}
        </Text>
      </View>

      <View style={{ flex: 1, minHeight: size + 32, alignItems: 'center', justifyContent: 'center' }}>
        <Pressable
          onPress={tap}
          accessibilityRole="button"
          accessibilityLabel={`Say. ${state.count} / ${zikir.target}`}
          style={({ pressed }) => ({
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: c.accent,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 8,
            borderColor: c.soft,
            transform: [{ scale: pressed ? 0.97 : 1 }]
          })}
        >
          <Text style={{ fontSize: Math.round(size * 0.32), fontWeight: '700', color: c.onAccent, fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.2}>
            {state.count}
          </Text>
          <Text style={{ marginTop: 4, fontSize: 17, fontWeight: '500', color: '#CFE5DC' }} maxFontSizeMultiplier={1.3}>
            / {zikir.target}
          </Text>
        </Pressable>
      </View>

      <Card padded>
        <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(21), fontWeight: '500', color: c.text }}>
          "Kim 'Sübhânallâhi'l-azîm ve bihamdihî' derse, onun için cennette bir hurma ağacı dikilir."
        </Text>
        <Text style={{ marginTop: 4, fontSize: c.fs(13), color: c.muted }}>Hadis-i şerif · Tirmizî, Deavât, 3464</Text>
      </Card>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <Text style={{ fontSize: c.fs(15), color: c.muted }}>
          Bugün toplam <Text style={{ fontWeight: '700', color: c.text }}>{todayTotal(state, now.date)}</Text>
        </Text>
        <SecondaryButton label="Sıfırla" onPress={() => dispatch({ type: 'reset' })} />
      </View>
    </Page>
  );
}
