/**
 * Ayet ayet okuma. Bir sureyi ya da bir cüzü açar (?sure=2&ayet=255, ?cuz=11).
 * Ekranda görünen ilk ayet "kaldığın yer" olarak kaydedilir.
 *
 * Arapçanın altında okunuş ve Türkçe meal açılıp kapatılabilir; kaynaklar seçilebilir.
 * İkisi sure sure internetten iner ve telefonda saklanır (src/services/quranService.ts).
 * Dinleme: üstteki ses düğmesi ya da ayetteki ▶ ile; çalan ayet vurgulanır (src/ui/KuranOynatici.tsx).
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, ListViewToken, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { arapRakam, Aralik, ayetYeri, cuzAraligi, cuzNo, cuzSayfalari, sayfaNo, sure, sureAraligi } from '../src/core/kuran';
import { KaynakBilgisi, KuranGosterimAyari, MEAL_KAYNAKLARI, OKUNUS_KAYNAKLARI } from '../src/core/kuranCeviri';
import { KAYNAK_NOTU, METIN } from '../src/data/kuran';
import { acikKuranMealleri, eskiKayitlariSil } from '../src/services/quranService';
import { useApp } from '../src/state/AppState';
import { gorevTamamla, kuranKaydi } from '../src/state/kayitlar';
import { useKuranCevirisi } from '../src/state/useKuranCevirisi';
import { ANLAM_BOY, Arapca, ARAPCA_BOY, BOY_ADI, OKUNUS_BOY } from '../src/ui/Arapca';
import { Icon } from '../src/ui/Icon';
import { BackButton } from '../src/ui/kit';
import { DinlemeIstegi, KuranOynatici } from '../src/ui/KuranOynatici';
import { baslangicAyeti, hafizBul } from '../src/core/kuranSes';
import { kuranSesKaydi } from '../src/state/kayitlar';
import { usePalette } from '../src/ui/theme';

type Oge = { tur: 'baslik'; sure: number } | { tur: 'ayet'; g: number };

const BESMELE = METIN[0][0];

export default function Oku() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { now } = useApp();
  const p = useLocalSearchParams<{ sure?: string; ayet?: string; cuz?: string; hatim?: string; dinle?: string }>();
  const [k, setK] = kuranKaydi.use();
  const liste = useRef<FlatList<Oge>>(null);
  // Kur'an sekmesindeki "Dinle" listesinden açılınca dinleme baştan kendiliğinden başlar
  const [dinleme, setDinleme] = useState<DinlemeIstegi | null>(null);
  const dinleBasladi = useRef(false);
  const [calan, setCalan] = useState<number | null>(null);
  const ilkGorunen = useRef<number | null>(null);
  const [ses] = kuranSesKaydi.use();
  const zamanlayici = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cuz = p.cuz ? Math.max(1, Math.min(30, Number(p.cuz) || 1)) : null;
  const sureNo = p.sure ? Math.max(1, Math.min(114, Number(p.sure) || 1)) : 1;
  const aralik: Aralik = cuz ? cuzAraligi(cuz) : sureAraligi(sureNo);

  useEffect(() => {
    if (p.dinle === '1' && !dinleBasladi.current) {
      dinleBasladi.current = true;
      setDinleme({ g: aralik.bas, n: Date.now() });
    }
  }, [p.dinle, aralik.bas]);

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

  // Okunuş ve meal (ekrandaki sureler için)
  const sureler = useMemo(() => {
    const out: number[] = [];
    for (let s = ayetYeri(aralik.bas).sure; s <= ayetYeri(aralik.son).sure; s++) out.push(s);
    return out;
  }, [aralik.bas, aralik.son]);
  const { ayar, setAyar, ceviriler, yukleniyor, eksik, kaynakAdlari } = useKuranCevirisi(sureler);
  const [kaynakSecimi, setKaynakSecimi] = useState(false);
  const ayarDegistir = (f: (a: KuranGosterimAyari) => KuranGosterimAyari) =>
    setAyar((a) => {
      const yeni = f(a);
      if (yeni.okunusKaynagi !== a.okunusKaynagi || yeni.mealKaynagi !== a.mealKaynagi) eskiKayitlariSil(yeni).catch(() => {});
      return yeni;
    });

  // Ekranda görünen ilk ayet, kaydırma durduktan sonra "kaldığın yer" olur.
  // (Açılışta hedef ayete kaydırılmadan önce görünen ayetler kaydedilmez.)
  const gorunenler = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const ilk = viewableItems.find((v) => v.item?.tur === 'ayet')?.item as { tur: 'ayet'; g: number } | undefined;
    if (!ilk) return;
    ilkGorunen.current = ilk.g;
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

  const ayetler = useMemo(() => {
    const out: number[] = [];
    for (let g = aralik.bas; g <= aralik.son; g++) out.push(g);
    return out;
  }, [aralik.bas, aralik.son]);

  // Çalan ayet değişince ekranı ona kaydır
  const calanDegisti = useCallback(
    (g: number | null) => {
      setCalan(g);
      if (g == null) return;
      const i = ogeler.findIndex((o) => o.tur === 'ayet' && o.g === g);
      if (i >= 0) liste.current?.scrollToIndex({ index: i, animated: true, viewPosition: 0.1 });
    },
    [ogeler]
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
          onPress={() => (dinleme ? setDinleme(null) : setDinleme({ g: baslangicAyeti(aralik.bas, aralik.son, ilkGorunen.current ?? k.son), n: Date.now() }))}
          accessibilityRole="button"
          accessibilityState={{ selected: !!dinleme }}
          accessibilityLabel={dinleme ? 'Dinlemeyi kapat' : 'Dinle'}
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: dinleme ? c.accent : c.soft, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="ses" size={22} color={dinleme ? c.onAccent : c.accentText} strokeWidth={2} />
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

      <View accessibilityRole="toolbar" accessibilityLabel="Görünen satırlar" style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 8 }}>
        {(
          [
            ['okunusGoster', 'Okunuş'],
            ['mealGoster', 'Meal']
          ] as const
        ).map(([alan, ad]) => {
          const on = ayar[alan];
          return (
            <Pressable
              key={alan}
              onPress={() => ayarDegistir((a) => ({ ...a, [alan]: !a[alan] }))}
              accessibilityRole="switch"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${ad} ${on ? 'açık' : 'kapalı'}`}
              style={{ flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: on ? 2 : 1, borderColor: on ? c.accentText : c.dark ? c.border : '#D5D9D3', backgroundColor: on ? c.soft : c.surface }}
            >
              <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: on ? c.accentText : c.text }}>{ad}</Text>
            </Pressable>
          );
        })}
        <Pressable
          onPress={() => setKaynakSecimi(true)}
          accessibilityRole="button"
          accessibilityLabel="Okunuş ve meal kaynağını seç"
          style={{ flex: 1.3, minHeight: 44, paddingHorizontal: 10, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.dark ? c.border : '#D5D9D3', backgroundColor: c.surface }}
        >
          <Text numberOfLines={1} style={{ fontSize: c.fs(14), fontWeight: '600', color: c.text }}>
            {kaynakAdi(ayar.mealKaynagi, kaynakAdlari.meal[0])} ▾
          </Text>
        </Pressable>
      </View>
      {(ayar.okunusGoster || ayar.mealGoster) && (yukleniyor || eksik) && (
        <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, marginBottom: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: c.soft }}>
          {yukleniyor && <ActivityIndicator size="small" color={c.accentText} />}
          <Text style={{ flex: 1, fontSize: c.fs(13), lineHeight: c.fs(18), color: c.text }}>
            {yukleniyor ? 'Okunuş ve meal geliyor…' : 'Okunuş ve meal için bir kez internet gerekiyor. İnen sureler sonra internetsiz de açılır.'}
          </Text>
        </View>
      )}

      <KaynakSecimi
        acik={kaynakSecimi}
        kapat={() => setKaynakSecimi(false)}
        ayar={ayar}
        sec={(tur, id) => ayarDegistir((a) => (tur === 'okunus' ? { ...a, okunusKaynagi: id, okunusGoster: true } : { ...a, mealKaynagi: id, mealGoster: true }))}
      />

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
            {ayar.okunusGoster && kaynakAdlari.okunus.length > 0 && `\nOkunuş: ${kaynakAdlari.okunus.join(', ')} · ${kaynakNotu(ayar.okunusKaynagi)}`}
            {ayar.mealGoster && kaynakAdlari.meal.length > 0 && `\nMeal: ${kaynakAdlari.meal.join(', ')} · ${kaynakNotu(ayar.mealKaynagi)}`}
            {'\n'}Meal, Kur'an'ın anlamını aktarma çabasıdır; Kur'an'ın kendisi Arapça metindir.
            {'\n'}Sesler: AlQuran Cloud (cdn.islamic.network) · {hafizBul(ses.hafiz).ad}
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
          const cv = ceviriler[y.sure];
          const okunus = ayar.okunusGoster ? cv?.okunus?.metinler[y.ayet - 1] : undefined;
          const meal = ayar.mealGoster ? cv?.meal?.metinler[y.ayet - 1] : undefined;
          const dipnotlar = ayar.mealGoster ? (cv?.meal?.dipnotlar?.[y.ayet - 1] ?? []) : [];
          return (
            <View
              accessibilityLabel={`${sure(y.sure).ad} ${y.ayet}. ayet${calan === item.g ? ', okunuyor' : ''}`}
              style={{ paddingTop: 8, paddingBottom: 12, paddingHorizontal: 14, borderRadius: 16, backgroundColor: calan === item.g ? c.soft : c.surface, borderWidth: calan === item.g ? 2 : 1, borderColor: calan === item.g ? c.amber : k.son === item.g ? c.accentText : c.border }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ minWidth: 30, height: 30, paddingHorizontal: 6, borderRadius: 15, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: c.accentText }}>{y.ayet}</Text>
                </View>
                <View style={{ flex: 1 }} />
                <Pressable
                  onPress={() => setDinleme({ g: item.g, n: Date.now() })}
                  accessibilityRole="button"
                  accessibilityLabel="Bu ayetten dinle"
                  hitSlop={4}
                  style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Icon name="oynat" size={18} color={calan === item.g ? c.amber : c.muted} strokeWidth={1.6} />
                </Pressable>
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
              {!!okunus && (
                <Text selectable style={{ marginTop: 8, fontSize: OKUNUS_BOY[k.yazi], lineHeight: Math.round(OKUNUS_BOY[k.yazi] * 1.4), fontWeight: '600', color: c.accentText }}>
                  {okunus}
                </Text>
              )}
              {!!meal && (
                <Text selectable style={{ marginTop: 8, fontSize: ANLAM_BOY[k.yazi], lineHeight: Math.round(ANLAM_BOY[k.yazi] * 1.45), color: c.dark ? '#C9D2CD' : '#3D4843' }}>
                  {meal}
                </Text>
              )}
              {dipnotlar.map((d) => (
                <Text key={d.numara} selectable style={{ marginTop: 6, fontSize: c.fs(13), lineHeight: c.fs(19), color: c.muted }}>
                  {d.numara}. {d.metin}
                </Text>
              ))}
            </View>
          );
        }}
      />
      {dinleme && <KuranOynatici ayetler={ayetler} istek={dinleme} baslik={baslik} onAyet={calanDegisti} kapat={() => setDinleme(null)} />}
    </View>
  );
}

function kaynakBul(id: string): KaynakBilgisi | undefined {
  return [...OKUNUS_KAYNAKLARI, ...MEAL_KAYNAKLARI].find((k) => k.id === id);
}

/** Düğmedeki kısa ad: listede varsa onun adı, yoksa (Açık Kuran yazarı) inen mealin adı */
function kaynakAdi(id: string, inenAd?: string): string {
  return kaynakBul(id)?.ad ?? inenAd ?? 'Meal';
}

function kaynakNotu(id: string): string {
  return kaynakBul(id)?.not ?? (id.startsWith('acikkuran:') ? 'Açık Kuran (acikkuran.com) · CC BY-NC-SA 4.0' : 'AlQuran Cloud (alquran.cloud)');
}

function KaynakSecimi({ acik, kapat, ayar, sec }: { acik: boolean; kapat: () => void; ayar: KuranGosterimAyari; sec: (tur: 'okunus' | 'meal', id: string) => void }) {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const [acikKuran, setAcikKuran] = useState<KaynakBilgisi[] | null>(null);

  useEffect(() => {
    if (!acik || acikKuran) return;
    let iptal = false;
    acikKuranMealleri()
      .then((l) => !iptal && setAcikKuran(l))
      .catch(() => !iptal && setAcikKuran([]));
    return () => {
      iptal = true;
    };
  }, [acik, acikKuran]);

  const bolum = (baslik: string, liste: KaynakBilgisi[], secili: string, tur: 'okunus' | 'meal') => (
    <View style={{ gap: 6 }}>
      <Text accessibilityRole="header" style={{ fontSize: c.fs(13), fontWeight: '700', color: c.muted, marginTop: 8 }}>
        {baslik}
      </Text>
      {liste.map((k) => {
        const on = k.id === secili;
        return (
          <Pressable
            key={k.id}
            onPress={() => {
              sec(tur, k.id);
              kapat();
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 14, borderRadius: 12, borderWidth: on ? 2 : 1, borderColor: on ? c.accentText : c.border, backgroundColor: pressed ? c.soft : c.surface })}
          >
            <Text style={{ flex: 1, fontSize: c.fs(15), fontWeight: on ? '700' : '500', color: c.text }}>{k.ad}</Text>
            {on && <Icon name="tik" size={18} color={c.accentText} strokeWidth={2.4} />}
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <Modal visible={acik} animationType="slide" transparent onRequestClose={kapat}>
      <Pressable accessibilityLabel="Kapat" onPress={kapat} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' }} />
      <View style={{ maxHeight: '80%', backgroundColor: c.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: insets.bottom + 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 }}>
          <Text accessibilityRole="header" style={{ flex: 1, fontSize: c.fs(18), fontWeight: '700', color: c.text }}>
            Okunuş ve meal
          </Text>
          <Pressable onPress={kapat} accessibilityRole="button" accessibilityLabel="Kapat" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="kapat" size={22} color={c.muted} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 6 }}>
          {bolum('Okunuş', OKUNUS_KAYNAKLARI, ayar.okunusKaynagi, 'okunus')}
          {bolum('Meal', MEAL_KAYNAKLARI, ayar.mealKaynagi, 'meal')}
          {acikKuran == null ? (
            <ActivityIndicator style={{ marginTop: 12 }} color={c.accentText} />
          ) : acikKuran.length > 0 ? (
            bolum("Açık Kuran'daki mealler", acikKuran, ayar.mealKaynagi, 'meal')
          ) : null}
          <Text style={{ marginTop: 10, fontSize: c.fs(12), lineHeight: c.fs(17), color: c.muted }}>
            Seçtiğin kaynak sure sure iner ve telefonda saklanır. Seçtiğin meal gelmezse geçici olarak Diyanet İşleri meali gösterilir.
          </Text>
        </ScrollView>
      </View>
    </Modal>
  );
}
