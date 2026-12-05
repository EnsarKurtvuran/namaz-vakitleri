/**
 * İl ve ilçe seçimi (konum izni vermeyenler ya da yerini elle seçmek isteyenler için).
 *
 * Önce il, sonra ilçe seçilir. İlçe listesi ve vakitler Diyanet'in ilçe numaralarıyla
 * açık servislerden gelir (src/services/prayerTimesService.ts). İnternet yoksa ve liste
 * daha önce inmemişse il merkezi seçilir; vakitler o zaman Diyanet yöntemiyle hesaplanır.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TURKIYE_OFFSET_MIN } from '../src/core/time';
import { aramaAnahtari, turkceBaslik } from '../src/core/turkce';
import { merkezIlce } from '../src/core/vakitServisleri';
import { Il, ILLER } from '../src/data/iller';
import { ilceleriGetir, ilDiyanetKaydi, KonumOgesi } from '../src/services/prayerTimesService';
import { Place } from '../src/services/prayerData';
import { useApp } from '../src/state/AppState';
import { Icon } from '../src/ui/Icon';
import { Header } from '../src/ui/kit';
import { usePalette } from '../src/ui/theme';

type IlceDurumu = { tur: 'yukleniyor' } | { tur: 'yok' } | { tur: 'hazir'; liste: KonumOgesi[]; merkezId: number | null };

type Satir = { anahtar: string; ust?: string; ad: string; secili: boolean; sec: () => void };

export default function IlSec() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { setPlace, place } = useApp();
  const { mod } = useLocalSearchParams<{ mod?: string }>();
  const [q, setQ] = useState('');
  const [il, setIl] = useState<Il | null>(null);
  const [ilceler, setIlceler] = useState<IlceDurumu>({ tur: 'yukleniyor' });

  useEffect(() => {
    if (!il) return;
    let iptal = false;
    setIlceler({ tur: 'yukleniyor' });
    (async () => {
      const kayit = await ilDiyanetKaydi(il.name);
      const liste = kayit ? await ilceleriGetir(kayit.id) : null;
      if (iptal) return;
      if (!liste || liste.length === 0) setIlceler({ tur: 'yok' });
      else setIlceler({ tur: 'hazir', liste, merkezId: merkezIlce(il.name, liste)?.id ?? null });
    })().catch(() => !iptal && setIlceler({ tur: 'yok' }));
    return () => {
      iptal = true;
    };
  }, [il]);

  const bitir = (yeni: Place) => {
    setPlace(yeni);
    if (mod === 'acilis') router.replace('/acilis/bildirim');
    else if (router.canDismiss()) router.dismiss(2);
    else router.back();
  };

  const ilMerkezi = (x: Il) =>
    bitir({ diyanetId: null, name: `${x.name} (il merkezi)`, coords: { lat: x.lat, lon: x.lon, offsetMin: TURKIYE_OFFSET_MIN } });

  const ilceSec = (x: Il, ilce: KonumOgesi, merkez: boolean) =>
    bitir({
      diyanetId: ilce.id,
      name: `${x.name}, ${merkez ? 'Merkez' : turkceBaslik(ilce.ad)}`,
      // İlçelerin koordinatı servislerde yok; kıble ve internetsiz hesap için il merkezi kullanılır.
      coords: { lat: x.lat, lon: x.lon, offsetMin: TURKIYE_OFFSET_MIN }
    });

  const satirlar: Satir[] = useMemo(() => {
    const k = aramaAnahtari(q);
    if (!il) {
      return ILLER.filter((x) => !k || aramaAnahtari(x.name).startsWith(k) || x.plate === k.padStart(2, '0')).map((x) => ({
        anahtar: x.plate,
        ust: x.plate,
        ad: x.name,
        secili: place.name.startsWith(x.name + ',') || place.name.startsWith(x.name + ' '),
        sec: () => {
          setQ('');
          setIl(x);
        }
      }));
    }
    if (ilceler.tur !== 'hazir') return [];
    const { liste, merkezId } = ilceler;
    const sirali = [...liste.filter((x) => x.id === merkezId), ...liste.filter((x) => x.id !== merkezId)];
    return sirali
      .map((x) => ({ x, merkez: x.id === merkezId }))
      .filter(({ x, merkez }) => !k || aramaAnahtari(x.ad).includes(k) || (merkez && 'merkez'.startsWith(k)))
      .map(({ x, merkez }) => ({
        anahtar: String(x.id),
        ad: merkez ? `Merkez (${turkceBaslik(x.ad)})` : turkceBaslik(x.ad),
        secili: place.diyanetId === x.id,
        sec: () => ilceSec(il, x, merkez)
      }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, il, ilceler, place.name, place.diyanetId]);

  const baslik = il ? `${il.name} · ilçeni seç` : 'İlini seç';
  const altBaslik = il ? "Vakitler Diyanet'in ilçe vakitleridir." : 'Sonra ilçeni seçeceksin.';

  const bos = () => {
    if (!il) return <Text style={{ fontSize: c.fs(15), color: c.muted, textAlign: 'center', marginTop: 24 }}>"{q}" diye bir il bulunamadı.</Text>;
    if (ilceler.tur === 'yukleniyor')
      return (
        <View style={{ alignItems: 'center', gap: 10, marginTop: 32 }}>
          <ActivityIndicator color={c.accentText} />
          <Text style={{ fontSize: c.fs(14), color: c.muted }}>İlçeler geliyor…</Text>
        </View>
      );
    if (ilceler.tur === 'yok')
      return (
        <View style={{ gap: 12, marginTop: 16 }}>
          <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.muted, textAlign: 'center' }}>
            İlçe listesi için internet gerekiyor. Şimdilik il merkezini seçebilirsin; vakitler Diyanet yöntemiyle hesaplanır.
          </Text>
          <Pressable
            onPress={() => ilMerkezi(il)}
            accessibilityRole="button"
            style={({ pressed }) => ({ alignSelf: 'center', paddingHorizontal: 18, minHeight: 48, justifyContent: 'center', borderRadius: 24, backgroundColor: pressed ? c.soft : c.surface, borderWidth: 1, borderColor: c.border })}
          >
            <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: c.accentText }}>{il.name} il merkezini kullan</Text>
          </Pressable>
        </View>
      );
    return <Text style={{ fontSize: c.fs(15), color: c.muted, textAlign: 'center', marginTop: 24 }}>"{q}" diye bir ilçe bulunamadı.</Text>;
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top + 8 }}>
      <View style={{ paddingHorizontal: 16, gap: 12 }}>
        <Header
          title={baslik}
          subtitle={altBaslik}
          onBack={
            il
              ? () => {
                  setQ('');
                  setIl(null);
                }
              : undefined
          }
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, borderRadius: 14, paddingHorizontal: 14, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}>
          <Icon name="ara" size={20} color={c.muted} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={il ? 'İlçe adı' : 'İl adı ya da plaka'}
            placeholderTextColor={c.muted}
            autoCorrect={false}
            autoCapitalize="none"
            accessibilityLabel={il ? 'İlçe ara' : 'İl ara'}
            style={{ flex: 1, fontSize: c.fs(16), color: c.text, paddingVertical: 0 }}
          />
        </View>
      </View>
      <FlatList
        data={satirlar}
        keyExtractor={(s) => s.anahtar}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
        ListEmptyComponent={bos()}
        renderItem={({ item, index }) => (
          <Pressable
            onPress={item.sec}
            accessibilityRole="button"
            accessibilityState={{ selected: item.secili }}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              minHeight: 52,
              paddingHorizontal: 14,
              backgroundColor: pressed ? c.soft : c.surface,
              borderColor: c.border,
              borderLeftWidth: 1,
              borderRightWidth: 1,
              borderTopWidth: index === 0 ? 1 : 0,
              borderBottomWidth: 1,
              borderTopLeftRadius: index === 0 ? 16 : 0,
              borderTopRightRadius: index === 0 ? 16 : 0,
              borderBottomLeftRadius: index === satirlar.length - 1 ? 16 : 0,
              borderBottomRightRadius: index === satirlar.length - 1 ? 16 : 0
            })}
          >
            {item.ust != null && <Text style={{ width: 28, fontSize: c.fs(13), fontWeight: '600', color: c.muted, fontVariant: ['tabular-nums'] }}>{item.ust}</Text>}
            <Text style={{ flex: 1, fontSize: c.fs(16), fontWeight: item.secili ? '700' : '500', color: c.text }}>{item.ad}</Text>
            {item.secili && <Icon name="tik" size={20} color={c.accentText} strokeWidth={2.4} />}
          </Pressable>
        )}
      />
    </View>
  );
}
