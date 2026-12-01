/**
 * Dua okuma: satır satır Arapça, okunuş ve Türkçe anlam. Üçü ayrı ayrı açılıp
 * kapanır, yazı üç boyda. "Okudum" ve "Ezberledim" yalnızca telefonda tutulur.
 */
import { useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { duaBul, satirArapca } from '../../../../src/data/dualar';
import { METIN } from '../../../../src/data/kuran';
import { useApp } from '../../../../src/state/AppState';
import { duaKaydi, gorevTamamla, haftalikOkuma } from '../../../../src/state/kayitlar';
import { Arapca, ARAPCA_BOY, BOY_ADI } from '../../../../src/ui/Arapca';
import { Icon } from '../../../../src/ui/Icon';
import { Card, Page } from '../../../../src/ui/kit';
import { usePalette } from '../../../../src/ui/theme';

const OKUNUS_BOY = [17, 20, 23];
const ANLAM_BOY = [16, 19, 22];
const GOREV: Record<string, 'sabahDuasi' | 'aksamDuasi' | 'ayetelkursi'> = { sabah: 'sabahDuasi', aksam: 'aksamDuasi', ayetelkursi: 'ayetelkursi' };

export default function DuaOku() {
  const c = usePalette();
  const { now } = useApp();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [k, setK] = duaKaydi.use();
  const d = duaBul(id ?? '');

  if (!d) {
    return (
      <Page title="Dua bulunamadı">
        <Text style={{ fontSize: c.fs(16), color: c.muted }}>Bu dua listede yok.</Text>
      </Page>
    );
  }

  const kayitli = k.liste.includes(d.id);
  const okundu = (k.okunan[now.date] ?? []).includes(d.id);
  const ezber = k.ezber.includes(d.id);
  const hafta = haftalikOkuma(k, d.id, now.date);
  const acik = k.katman;
  const acikSayi = [acik.ar, acik.ok, acik.tr].filter(Boolean).length;
  // Kur'an ayetleri Kur'an yazı tipiyle, diğer dualar Amiri ile
  const kuranMi = d.satirlar.every((s) => s.kuran != null);

  const katman = (anahtar: 'ar' | 'ok' | 'tr') => {
    if (acik[anahtar] && acikSayi === 1) return;
    setK((x) => ({ ...x, katman: { ...x.katman, [anahtar]: !x.katman[anahtar] } }));
  };

  const okudum = () => {
    setK((x) => {
      const gun = x.okunan[now.date] ?? [];
      return { ...x, okunan: { ...x.okunan, [now.date]: okundu ? gun.filter((i) => i !== d.id) : [...gun, d.id] } };
    });
    if (!okundu && GOREV[d.id]) gorevTamamla(GOREV[d.id], now.date);
  };

  const sagda = (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      <Pressable
        onPress={() => setK((x) => ({ ...x, liste: kayitli ? x.liste.filter((i) => i !== d.id) : [...x.liste, d.id] }))}
        accessibilityRole="button"
        accessibilityState={{ selected: kayitli }}
        accessibilityLabel={kayitli ? 'Okuma listemden çıkar' : 'Okuma listeme ekle'}
        style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name={kayitli ? 'imDolu' : 'im'} size={20} color={c.accentText} strokeWidth={2} />
      </Pressable>
      <Pressable
        onPress={() => setK((x) => ({ ...x, yazi: ((x.yazi + 1) % 3) as 0 | 1 | 2 }))}
        accessibilityRole="button"
        accessibilityLabel={`Yazı boyutu: ${BOY_ADI[k.yazi]}`}
        style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ fontSize: 16, fontWeight: '700', color: c.accentText }}>Aa</Text>
      </Pressable>
    </View>
  );

  return (
    <Page title={d.ad} subtitle={d.alt} right={sagda}>
      <View accessibilityRole="toolbar" accessibilityLabel="Görünen satırlar" style={{ flexDirection: 'row', gap: 8 }}>
        {(
          [
            ['ar', 'Arapça'],
            ['ok', 'Okunuş'],
            ['tr', 'Türkçe']
          ] as const
        ).map(([a, ad]) => {
          const on = acik[a];
          return (
            <Pressable
              key={a}
              onPress={() => katman(a)}
              accessibilityRole="switch"
              accessibilityState={{ checked: on }}
              style={{ flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: on ? 2 : 1, borderColor: on ? c.accentText : c.dark ? c.border : '#D5D9D3', backgroundColor: on ? c.soft : c.surface }}
            >
              <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: on ? c.accentText : c.text }}>{ad}</Text>
            </Pressable>
          );
        })}
      </View>

      <Card style={{ paddingHorizontal: 16 }}>
        {d.satirlar.map((s, i) => (
          <View key={i} style={{ gap: 6, paddingVertical: 14, borderBottomWidth: i < d.satirlar.length - 1 ? 1 : 0, borderBottomColor: c.divider }}>
            {acik.ar && (
              <Arapca boy={ARAPCA_BOY[k.yazi]} kuran={kuranMi} selectable>
                {satirArapca(s, METIN)}
              </Arapca>
            )}
            {acik.ok && <Text style={{ fontSize: OKUNUS_BOY[k.yazi], lineHeight: Math.round(OKUNUS_BOY[k.yazi] * 1.4), fontWeight: '600', color: c.accentText }}>{s.ok}</Text>}
            {acik.tr && <Text style={{ fontSize: ANLAM_BOY[k.yazi], lineHeight: Math.round(ANLAM_BOY[k.yazi] * 1.45), color: c.dark ? '#C9D2CD' : '#3D4843' }}>{s.tr}</Text>}
          </View>
        ))}
      </Card>

      <Text style={{ marginHorizontal: 4, fontSize: c.fs(13), color: c.muted }}>Kaynak: {d.kaynak}</Text>
      <Text accessibilityLiveRegion="polite" style={{ marginHorizontal: 4, fontSize: c.fs(14), fontWeight: '500', color: c.text }}>
        {okundu ? `Bugün okudun · bu hafta ${hafta} kez` : hafta > 0 ? `Bu hafta ${hafta} kez okudun` : 'Bu hafta henüz okumadın'}
        {ezber ? ' · ezberinde' : ''}
      </Text>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Pressable
          onPress={() => setK((x) => ({ ...x, ezber: ezber ? x.ezber.filter((i) => i !== d.id) : [...x.ezber, d.id] }))}
          accessibilityRole="button"
          accessibilityState={{ selected: ezber }}
          style={{ flex: 1, minHeight: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: ezber ? 2 : 1, borderColor: ezber ? c.accentText : c.dark ? c.border : '#D5D9D3', backgroundColor: ezber ? c.soft : c.surface }}
        >
          <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: ezber ? c.accentText : c.text }}>{ezber ? 'Ezberimde' : 'Ezberledim'}</Text>
        </Pressable>
        <Pressable
          onPress={okudum}
          accessibilityRole="button"
          accessibilityState={{ selected: okundu }}
          style={{ flex: 1, minHeight: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6, backgroundColor: okundu ? c.soft : c.accent, borderWidth: okundu ? 2 : 0, borderColor: c.accentText }}
        >
          {okundu && <Icon name="tik" size={18} color={c.accentText} strokeWidth={2.6} />}
          <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: okundu ? c.accentText : c.onAccent }}>{okundu ? 'Okundu' : 'Okudum'}</Text>
        </Pressable>
      </View>
    </Page>
  );
}
