/**
 * Ayet ayet okuma. Bir sureyi ya da bir cüzü açar (?sure=2&ayet=255, ?cuz=11).
 * Ekranda görünen ilk ayet "kaldığın yer" olarak kaydedilir.
 * Meal ve dinleme Sürüm 2'de gelecek.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { FlatList, ListViewToken, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { arapRakam, Aralik, ayetYeri, cuzAraligi, cuzNo, cuzSayfalari, sayfaNo, sure, sureAraligi } from '../src/core/kuran';
import { KAYNAK_NOTU, METIN } from '../src/data/kuran';
import { useApp } from '../src/state/AppState';
import { gorevTamamla, kuranKaydi } from '../src/state/kayitlar';
import { Arapca, ARAPCA_BOY, BOY_ADI } from '../src/ui/Arapca';
import { Icon } from '../src/ui/Icon';
import { BackButton } from '../src/ui/kit';
import { usePalette } from '../src/ui/theme';

type Oge = { tur: 'baslik'; sure: number } | { tur: 'ayet'; g: number };

const BESMELE = METIN[0][0];

export default function Oku() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { now } = useApp();
  const p = useLocalSearchParams<{ sure?: string; ayet?: string; cuz?: string; hatim?: string }>();
  const [k, setK] = kuranKaydi.use();
  const liste = useRef<FlatList<Oge>>(null);
  const zamanlayici = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cuz = p.cuz ? Math.max(1, Math.min(30, Number(p.cuz) || 1)) : null;
  const sureNo = p.sure ? Math.max(1, Math.min(114, Number(p.sure) || 1)) : 1;
  const aralik: Aralik = cuz ? cuzAraligi(cuz) : sureAraligi(sureNo);

  const ogeler: Oge[] = useMemo(() => {
    const out: Oge[] = [];
    for (let g = aralik.bas; g <= aralik.son; g++) {
      const y = ayetYeri(g);
      if (y.ayet === 1) out.push({ tur: 'baslik', sure: y.sure });
      out.push({ tur: 'ayet', g });
    }
    return out;
  }, [aralik.bas, aralik.son]);

  const hedefIndex = useMemo(() => {
    if (!p.ayet) return 0;
    const g = sure(sureNo).bas + (Number(p.ayet) || 1) - 1;
    const i = ogeler.findIndex((o) => o.tur === 'ayet' && o.g === g);
    return Math.max(0, i - (ogeler[i - 1]?.tur === 'baslik' ? 1 : 0));
  }, [p.ayet, sureNo, ogeler]);

  const boy = ARAPCA_BOY[k.yazi];

  // Ekranda görünen ilk ayet, kaydırma durduktan sonra "kaldığın yer" olur.
  // (Açılışta hedef ayete kaydırılmadan önce görünen ayetler kaydedilmez.)
  const gorunenler = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const ilk = viewableItems.find((v) => v.item?.tur === 'ayet')?.item as { tur: 'ayet'; g: number } | undefined;
    if (!ilk) return;
    if (zamanlayici.current) clearTimeout(zamanlayici.current);
    zamanlayici.current = setTimeout(() => kaydet(ilk.g), 700);
  }).current;

  const kaydet = (g: number) => {
    const sayfa = sayfaNo(g);
    kuranKaydi.set((x) => {
      const bugun = x.bugun.tarih === now.date ? x.bugun : { tarih: now.date, sayfalar: [] };
      return { ...x, son: g, bugun: bugun.sayfalar.includes(sayfa) ? bugun : { tarih: now.date, sayfalar: [...bugun.sayfalar, sayfa].slice(-60) } };
    });
    gorevTamamla('kuranSayfa', now.date);
    if (p.hatim) gorevTamamla('hatimOku', now.date);
  };
  useEffect(() => () => {
    if (zamanlayici.current) clearTimeout(zamanlayici.current);
  }, []);

  const imDegistir = useCallback(
    (g: number) => setK((x) => ({ ...x, imler: x.imler.includes(g) ? x.imler.filter((i) => i !== g) : [g, ...x.imler] })),
    [setK]
  );

  const baslik = cuz ? `${cuz}. cüz` : sure(sureNo).ad;
  const altBaslik = cuz
    ? `Sayfa ${cuzSayfalari(cuz).ilk}–${cuzSayfalari(cuz).son}${p.hatim ? ' · Hatimdeki cüzün' : ''}`
    : `${sure(sureNo).ayet} ayet · Sayfa ${sure(sureNo).sayfa} · ${cuzNo(sure(sureNo).bas)}. cüz`;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top + 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 16, paddingBottom: 8 }}>
        <BackButton color={c.text} onPress={() => (router.canGoBack() ? router.back() : router.replace('/kuran'))} />
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={{ fontSize: c.fs(20), fontWeight: '700', color: c.text }}>
            {baslik}
          </Text>
          <Text style={{ fontSize: c.fs(13), color: c.muted }}>{altBaslik}</Text>
        </View>
        <Pressable
          onPress={() => setK((x) => ({ ...x, yazi: ((x.yazi + 1) % 3) as 0 | 1 | 2 }))}
          accessibilityRole="button"
          accessibilityLabel={`Yazı boyutu: ${BOY_ADI[k.yazi]}`}
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text style={{ fontSize: 16, fontWeight: '700', color: c.accentText }}>Aa</Text>
        </Pressable>
      </View>

      <FlatList
        ref={liste}
        data={ogeler}
        keyExtractor={(o) => (o.tur === 'baslik' ? 'b' + o.sure : 'a' + o.g)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, gap: 10 }}
        initialNumToRender={Math.max(12, hedefIndex + 4)}
        maxToRenderPerBatch={12}
        windowSize={9}
        onViewableItemsChanged={gorunenler}
        viewabilityConfig={{ itemVisiblePercentThreshold: 40 }}
        onLayout={() => {
          if (hedefIndex > 0) setTimeout(() => liste.current?.scrollToIndex({ index: hedefIndex, animated: false }), 50);
        }}
        onScrollToIndexFailed={(e) => {
          liste.current?.scrollToOffset({ offset: e.averageItemLength * e.index, animated: false });
          setTimeout(() => liste.current?.scrollToIndex({ index: e.index, animated: false }), 120);
        }}
        ListFooterComponent={
          <Text style={{ marginTop: 8, textAlign: 'center', fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
            {KAYNAK_NOTU}
            {'\n'}Türkçe meal ve dinleme bir sonraki sürümde gelecek.
          </Text>
        }
        renderItem={({ item }) => {
          if (item.tur === 'baslik') {
            const s = sure(item.sure);
            return (
              <View style={{ alignItems: 'center', paddingVertical: 10, gap: 4, borderRadius: 16, backgroundColor: c.soft }}>
                <Text style={{ fontSize: c.fs(13), fontWeight: '600', color: c.accentText }}>
                  {s.n}. sure · {s.yer} · {s.ayet} ayet
                </Text>
                <Arapca boy={28} style={{ textAlign: 'center', lineHeight: 50 }}>
                  {s.ar}
                </Arapca>
                {s.n !== 1 && s.n !== 9 && (
                  <Arapca boy={Math.round(boy * 0.9)} style={{ textAlign: 'center' }}>
                    {BESMELE}
                  </Arapca>
                )}
              </View>
            );
          }
          const y = ayetYeri(item.g);
          const im = k.imler.includes(item.g);
          return (
            <View accessibilityLabel={`${sure(y.sure).ad} ${y.ayet}. ayet`} style={{ paddingTop: 8, paddingBottom: 12, paddingHorizontal: 14, borderRadius: 16, backgroundColor: c.surface, borderWidth: 1, borderColor: k.son === item.g ? c.accentText : c.border }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ minWidth: 30, height: 30, paddingHorizontal: 6, borderRadius: 15, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: c.accentText }}>{y.ayet}</Text>
                </View>
                <View style={{ flex: 1 }} />
                <Pressable
                  onPress={() => router.push({ pathname: '/paylas', params: { ayet: String(item.g) } })}
                  accessibilityRole="button"
                  accessibilityLabel="Bu ayeti paylaş"
                  hitSlop={4}
                  style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Icon name="paylas" size={20} color={c.muted} strokeWidth={2} />
                </Pressable>
                <Pressable
                  onPress={() => imDegistir(item.g)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: im }}
                  accessibilityLabel={im ? 'Yer imini kaldır' : 'Yer imi ekle'}
                  hitSlop={4}
                  style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Icon name={im ? 'imDolu' : 'im'} size={20} color={im ? c.accentText : c.muted} strokeWidth={2} />
                </Pressable>
              </View>
              <Arapca boy={boy} selectable>
                {METIN[y.sure - 1][y.ayet - 1] + ' \uFD3F' + arapRakam(y.ayet) + '\uFD3E'}
              </Arapca>
            </View>
          );
        }}
      />
    </View>
  );
}
