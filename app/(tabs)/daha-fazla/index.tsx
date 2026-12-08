/**
 * Daha fazla: yazı boyutu, görünüm, temalar, bildirimler, konum, yedek.
 */
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RESTORE_MESSAGES } from '../../../src/core/backup';
import { isUnlocked, THEMES, treeStage } from '../../../src/core/themes';
import { formatLongDate } from '../../../src/core/time';

/** Kurucu rozeti: Ramazan'dan önce (8 Şubat 2027'ye kadar) katılanlar */
const KURUCU_SON = '2027-02-08';
import { pickBackup, saveBackup } from '../../../src/services/backup';
import { agacKaydi } from '../../../src/state/kayitlar';
import { Appearance, useApp } from '../../../src/state/AppState';
import { showAlert } from '../../../src/ui/alert';
import { Icon, IconName } from '../../../src/ui/Icon';
import { Segment } from '../../../src/ui/kit';
import { summarizePrayers } from '../../../src/ui/PrayerNotificationList';
import { usePalette } from '../../../src/ui/theme';

export default function DahaFazla() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const app = useApp();
  const { prefs, setPrefs, now } = app;

  const card = { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 16, overflow: 'hidden' as const };
  const h2 = { margin: 0, marginLeft: 4, marginBottom: 8, fontSize: c.fs(14), fontWeight: '600' as const, color: c.muted };

  const Row = ({ icon, label, detail, onPress, last }: { icon: IconName; label: string; detail?: string; onPress: () => void; last?: boolean }) => (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: c.divider }}>
      <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={20} color={c.accentText} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ fontSize: c.fs(16), fontWeight: '500', color: c.text }}>{label}</Text>
        {!!detail && <Text style={{ fontSize: c.fs(13), color: c.muted }} numberOfLines={1}>{detail}</Text>}
      </View>
      <Icon name="ileri" size={20} color={c.muted} strokeWidth={2} />
    </Pressable>
  );


  const ctx = {
    today: now.date,
    joinedOn: prefs.joinedOn ?? now.date,
    invites: prefs.invites,
    activeDays: prefs.activeDays.length,
    treeStage: treeStage(prefs.leaves),
    alreadyUnlocked: prefs.unlockedThemes
  };

  const onSave = async () => {
    const ok = await saveBackup({ tracking: app.tracking, settings: app.settings, themeId: prefs.themeId, unlockedThemes: prefs.unlockedThemes, agac: agacKaydi.get() });
    if (!ok) showAlert('Yedek', 'Bu telefonda paylaşım açılamadı.');
  };

  const onRestore = async () => {
    const r = await pickBackup();
    if (!r) return;
    if (!r.ok) {
      showAlert('Yedek yüklenemedi', RESTORE_MESSAGES[r.reason]);
      return;
    }
    showAlert('Yedekten geri yükle', 'Bu telefondaki kayıtların yerine yedektekiler gelecek.', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Geri yükle', onPress: () => app.replaceAll(r.data) }
    ]);
  };




  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 24, gap: 16 }}>
      <Text style={{ fontSize: c.fs(26), fontWeight: '700', color: c.text }}>Daha fazla</Text>

      {!!app.prefs.joinedOn && app.prefs.joinedOn <= KURUCU_SON && (
        <View accessibilityRole="summary" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, backgroundColor: c.soft }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.amber, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="tik" size={22} color="#14201B" strokeWidth={2.6} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: c.fs(16), fontWeight: '700', color: c.accentText }}>Kurucu üyesin</Text>
            <Text style={{ fontSize: c.fs(13), color: c.text }}>
              Katıldığın gün: {formatLongDate(app.prefs.joinedOn).split(' ').slice(0, 3).join(' ')}. Ebru teması sana özel.
            </Text>
          </View>
        </View>
      )}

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
      </View>

      <View>
        <Text style={h2}>Öğren</Text>
        <View style={card}>
          <Row icon="kitap" label="İbadet rehberi" detail="İman, İslam, abdest, namaz, teheccüd, hac, umre" onPress={() => router.push('/rehber')} />
          <Row icon="hadis" label="Peygamberimizin sünnetleri" detail="Günlük hayattan" onPress={() => router.push('/rehber/sunnetler')} />
          <Row icon="para" label="Zekât ve fitre" detail="Fitre, fidye ve zekât hesapla" onPress={() => router.push('/rehber/zekat')} />
          <Row icon="hilal" label="Oruç takibi" detail="Ramazan günleri, kaza orucu" onPress={() => router.push('/oruc')} />
          <Row icon="kuran" label="Elif Be" detail="Kur'an öğreniyorum" onPress={() => router.push('/kuran/elifba')} />
          <Row icon="ayet" label="Tecvid dersleri" detail="Kur'an'ı kurallarıyla okumak" onPress={() => router.push('/kuran/tecvid')} last />
        </View>
      </View>

      <View>
        <Text style={h2}>Ayarlar</Text>
        <View style={card}>
          <Row icon="zil" label="Bildirimler" detail={summarizePrayers(app.settings)} onPress={() => router.push('/daha-fazla/bildirimler')} />
          <Row icon="konum" label="Konum" detail={app.place.name} onPress={() => router.push({ pathname: '/acilis', params: { mod: 'ayar' } })} />
          <Row icon="takvim" label="Vakit takvimi" onPress={() => router.push('/takvim')} last />
        </View>
      </View>

      <View>
        <Text style={h2}>Verilerim</Text>
        <View style={card}>
          <Row icon="indir" label="Yedeğimi kaydet" onPress={onSave} />
          <Row icon="yukle" label="Yedekten geri yükle" onPress={onRestore} last />
        </View>
        <Text style={{ marginTop: 8, marginHorizontal: 4, fontSize: c.fs(13), lineHeight: c.fs(19), color: c.muted }}>
          Hesap yok; kayıtların yalnızca bu telefonda. Yedeği WhatsApp'tan kendine gönderebilir ya da Drive'a kaydedebilirsin.
        </Text>
      </View>

      <Text style={{ marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
        Sürüm {Constants.expoConfig?.version ?? '1.0.0'} · Vakitler: Diyanet İşleri Başkanlığı
      </Text>
    </ScrollView>
  );
}
