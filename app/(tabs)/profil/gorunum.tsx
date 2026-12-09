/** Görünüm: yazı boyutu, açık/karanlık görünüm ve renk teması (kilitli temalar nasıl açılır). */
import { Pressable, Text, View } from 'react-native';
import { isUnlocked, THEMES, treeStage } from '../../../src/core/themes';
import { Appearance, useApp } from '../../../src/state/AppState';
import { showAlert } from '../../../src/ui/alert';
import { Icon } from '../../../src/ui/Icon';
import { Page, Segment } from '../../../src/ui/kit';
import { usePalette } from '../../../src/ui/theme';

export default function Gorunum() {
  const c = usePalette();
  const { prefs, setPrefs, now } = useApp();
  const h2 = { margin: 0, marginLeft: 4, marginBottom: 8, fontSize: c.fs(14), fontWeight: '600' as const, color: c.muted };
  const ctx = {
    today: now.date,
    joinedOn: prefs.joinedOn ?? now.date,
    invites: prefs.invites,
    activeDays: prefs.activeDays.length,
    treeStage: treeStage(prefs.leaves),
    alreadyUnlocked: prefs.unlockedThemes
  };
  return (
    <Page title="Görünüm" gap={16}>
      <View>
        <Text style={h2}>Yazı boyutu</Text>
        <Segment options={[[0, 'Normal'], [1, 'Büyük'], [2, 'Çok büyük']]} value={prefs.fontStep} onChange={(v) => setPrefs({ fontStep: v as 0 | 1 | 2 })} />
      </View>
      <View>
        <Text style={h2}>Görünüm</Text>
        <Segment<Appearance> options={[['light', 'Açık'], ['dark', 'Karanlık'], ['auto', 'Telefona göre']]} value={prefs.appearance} onChange={(v) => setPrefs({ appearance: v })} />
      </View>
      <View>
        <Text style={h2}>Renk teması</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {THEMES.map((t) => {
            const open = isUnlocked(t, ctx);
            const on = prefs.themeId === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => (open ? setPrefs({ themeId: t.id }) : showAlert(`${t.name} kilitli`, t.hint))}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={t.name + (open ? '' : ', kilitli')}
                style={{ width: '48.5%', flexGrow: 1, height: 52, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, backgroundColor: on ? c.soft : c.surface, borderWidth: on ? 2 : 1, borderStyle: open ? 'solid' : 'dashed', borderColor: on ? c.accentText : c.border }}
              >
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: t.accent }} />
                <Text style={{ flex: 1, fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{t.name}</Text>
                {!open && <Icon name="kilit" size={18} color={c.muted} strokeWidth={2} />}
              </Pressable>
            );
          })}
        </View>
        <Text style={{ marginTop: 8, marginHorizontal: 4, fontSize: c.fs(13), lineHeight: c.fs(19), color: c.muted }}>Kilitli temalar ağacın büyüdükçe, hatme davet ettikçe ve uygulamayı kullandıkça açılır.</Text>
      </View>
    </Page>
  );
}
