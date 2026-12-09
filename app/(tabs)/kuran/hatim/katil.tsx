/**
 * Davetle katılma: vakit://kuran/hatim/katil?id=<kod> bağlantısıyla, davet koduyla ya da
 * Hatim arkadaşı listesinden açılır. Üye olmadan, yalnızca adla bir cüz seçilir;
 * herkese açık hatimlerde ad istenmez ("Bir kardeşin").
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { basHarfler, bitisGunu, bosCuzler, Hatim, ozet } from '../../../../src/core/hatim';
import { HATA_METNI } from '../../../../src/services/hatimSunucu';
import { cuzIslem, davetliHatim, hatimSec } from '../../../../src/state/hatim';
import { hatimKaydi } from '../../../../src/state/kayitlar';
import { showAlert } from '../../../../src/ui/alert';
import { Card, Page, PrimaryButton } from '../../../../src/ui/kit';
import { usePalette } from '../../../../src/ui/theme';

export default function Katil() {
  const c = usePalette();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [k] = hatimKaydi.use();
  const [h, setH] = useState<Hatim | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [sec, setSec] = useState<number | null>(null);
  const [sayfa, setSayfa] = useState(2);
  const [ad, setAd] = useState(k.ad);
  const [mesgul, setMesgul] = useState(false);

  useEffect(() => {
    if (!id) return setHata('hatim-yok');
    davetliHatim(id).then((r) => {
      if (r.ok) {
        setH(r.hatim);
        setSec(bosCuzler(r.hatim)[0] ?? null);
      } else setHata(r.hata);
    });
  }, [id]);

  useEffect(() => setAd((a) => a || k.ad), [k.ad]);

  if (hata) {
    return (
      <Page title="Hatim daveti">
        <Card padded>
          <Text style={{ fontSize: c.fs(16), lineHeight: c.fs(23), color: c.text }}>{HATA_METNI[hata] ?? 'Hatim açılamadı.'}</Text>
        </Card>
      </Page>
    );
  }
  if (!h) {
    return (
      <Page title="Hatim daveti">
        <ActivityIndicator color={c.accentText} style={{ marginTop: 40 }} />
      </Page>
    );
  }

  const o = ozet(h);
  const bos = bosCuzler(h);

  const al = async () => {
    if (!h.acik && !ad.trim()) return showAlert('Adını yaz', 'Adın yalnızca bu hatimde görünür.');
    if (sec == null) return;
    hatimKaydi.set((x) => ({ ...x, ad: h.acik ? x.ad : ad.trim(), hatimler: x.hatimler.some((y) => y.id === h.id) ? x.hatimler : [h, ...x.hatimler] }));
    setMesgul(true);
    const r = await cuzIslem(h, sec, 'al');
    setMesgul(false);
    if (!r.ok) {
      showAlert('Olmadı', HATA_METNI[r.hata] ?? 'Bir sorun oldu.');
      const yeni = await davetliHatim(h.id);
      if (yeni.ok) setH(yeni.hatim);
      return;
    }
    hatimSec(h.id);
    router.replace({ pathname: '/kuran', params: { mod: 'hatim' } });
  };

  const dugme = (on: boolean) => ({
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderWidth: on ? 2 : 1,
    borderColor: on ? c.accentText : c.dark ? c.border : '#D5D9D3',
    backgroundColor: on ? c.soft : c.surface
  });

  return (
    <Page title="Hatim daveti">
      <Card padded style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: c.onAccent }}>{basHarfler(h.olusturan)}</Text>
          </View>
          <Text style={{ flex: 1, fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{h.acik ? 'Herkese açık hatim' : `${h.olusturan} seni hatme davet etti`}</Text>
        </View>
        <Text style={{ fontSize: c.fs(19), fontWeight: '700', color: c.text }}>{h.ad}</Text>
        <Text style={{ fontSize: c.fs(14), color: c.muted }}>
          {o.bos} cüz boşta{h.hedefAdi ? ` · Hedef: ${h.hedefAdi}` : ''}
        </Text>
      </Card>

      {bos.length === 0 ? (
        <Card padded>
          <Text style={{ fontSize: c.fs(16), color: c.text }}>Bütün cüzler alınmış. Hatmi yine de takip edebilirsin.</Text>
        </Card>
      ) : (
        <>
          <Text accessibilityRole="header" style={{ fontSize: c.fs(18), fontWeight: '700', color: c.text }}>
            Bir cüz seç
          </Text>
          <View accessibilityRole="radiogroup" accessibilityLabel="Boştaki cüzler" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {bos.map((n) => (
              <Pressable key={n} onPress={() => setSec(n)} accessibilityRole="radio" accessibilityState={{ checked: sec === n }} style={[dugme(sec === n), { width: '23%', flexGrow: 1 }]}>
                <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: sec === n ? c.accentText : c.text }}>{n}. cüz</Text>
              </Pressable>
            ))}
          </View>

          <Text accessibilityRole="header" style={{ fontSize: c.fs(16), fontWeight: '700', color: c.text }}>
            Günlük hedefin
          </Text>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8 }}>
            {[1, 2, 4].map((p) => (
              <Pressable key={p} onPress={() => setSayfa(p)} accessibilityRole="radio" accessibilityState={{ checked: sayfa === p }} style={[dugme(sayfa === p), { flex: 1 }]}>
                <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: sayfa === p ? c.accentText : c.text }}>Günde {p} sayfa</Text>
              </Pressable>
            ))}
          </View>
          <Text style={{ fontSize: c.fs(14), color: c.muted }}>
            Bir cüz yaklaşık 20 sayfa. Bu hedefle <Text style={{ fontWeight: '700', color: c.text }}>{bitisGunu(sayfa)} günde</Text> bitirirsin.
          </Text>

          {!k.ad && !h.acik && (
            <TextInput
              value={ad}
              onChangeText={setAd}
              placeholder="Adın (ör. Zeynep)"
              placeholderTextColor={c.muted}
              maxLength={30}
              accessibilityLabel="Adın"
              style={{ height: 50, borderRadius: 14, paddingHorizontal: 14, fontSize: c.fs(16), color: c.text, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}
            />
          )}
          <PrimaryButton label={sec ? `${sec}. cüzü al` : 'Cüz seç'} busy={mesgul} disabled={!sec} onPress={al} />
          <Text style={{ fontSize: c.fs(12), color: c.muted, textAlign: 'center' }}>
            {h.acik ? 'Adın görünmez; "Bir kardeşin" olarak katılırsın.' : 'Üye olmadan katılabilirsin. Adın yalnızca bu hatimde görünür.'}
          </Text>
        </>
      )}
    </Page>
  );
}
