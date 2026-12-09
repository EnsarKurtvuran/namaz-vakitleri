/**
 * Kur'an sekmesi: üstte Oku · Dinle · Hatim.
 *   İlk girişte "Kur'an-ı Kerim okumayı biliyor musun?" diye sorulur.
 *   Öğreniyorsa sekmede Elif Be açılır; harfler bitince (ya da istediğinde) Kur'an'a geçer.
 *   Oku: arama, kaldığın yer, toplu hatim kartı, sure / cüz / yer imleri listeleri.
 *   Dinle: aynı sure ve cüz listesi; dokununca okuma ekranı açılır ve hafız baştan okumaya başlar.
 *   Hatim: toplu hatimler (src/ui/HatimSayfasi.tsx).
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { benimCuzlerim, ozet } from '../../../src/core/hatim';
import { ara, AramaSonucu, ayetAdi, ayetYeri, cuzAraligi, cuzNo, cuzSayfalari, sayfaNo, sure } from '../../../src/core/kuran';
import { METIN } from '../../../src/data/kuran';
import { Sure, SURELER } from '../../../src/data/kuran/meta';
import { HARFLER } from '../../../src/data/elifba';
import { elifbaKaydi, hatimKaydi, KuranModu, kuranKaydi, uyeKaydi } from '../../../src/state/kayitlar';
import { ElifbaIcerik } from '../../../src/ui/ElifbaIcerik';
import { Arapca } from '../../../src/ui/Arapca';
import { Icon } from '../../../src/ui/Icon';
import { Segment } from '../../../src/ui/kit';
import { ayetAc, HatimCubugu } from '../../../src/ui/kuranParca';
import { HatimSayfasi } from '../../../src/ui/HatimSayfasi';
import { usePalette } from '../../../src/ui/theme';

type Sekme = 'sure' | 'cuz' | 'imler';
type Mod = 'oku' | 'dinle' | 'hatim';

/** Sekmenin başlığı ve Oku · Dinle · Hatim seçimi */
function KuranUstu({ mod, setMod }: { mod: Mod; setMod: (m: Mod) => void }) {
  const c = usePalette();
  return (
    <View style={{ gap: 12 }}>
      <Text accessibilityRole="header" style={{ fontSize: c.fs(26), fontWeight: '700', color: c.text }}>
        Kur'an-ı Kerim
      </Text>
      <Segment<Mod>
        options={[
          ['oku', 'Oku'],
          ['dinle', 'Dinle'],
          ['hatim', 'Hatim']
        ]}
        value={mod}
        onChange={setMod}
      />
    </View>
  );
}

type Satir =
  | { tur: 'sure'; sure: Sure }
  | { tur: 'cuz'; n: number }
  | { tur: 'ayet'; g: number }
  | { tur: 'bos'; metin: string };

function KuranListesi({ mod, setMod }: { mod: 'oku' | 'dinle'; setMod: (m: Mod) => void }) {
  const dinle = mod === 'dinle';
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const [k] = kuranKaydi.use();
  const [hk] = hatimKaydi.use();
  const [uye] = uyeKaydi.use();
  const [sekme, setSekme] = useState<Sekme>('sure');
  const [q, setQ] = useState('');
  const [sonuc, setSonuc] = useState<AramaSonucu[]>([]);

  // Arapça aramada bütün metin taranır; yazmayı bekletmemek için kısa gecikme
  useEffect(() => {
    const t = setTimeout(() => setSonuc(ara(q, METIN)), q.length > 0 ? 200 : 0);
    return () => clearTimeout(t);
  }, [q]);

  const hatim = hk.hatimler.find((h) => h.id === hk.secili && !h.arsiv) ?? hk.hatimler.find((h) => !h.arsiv);
  const benimCuz = hatim && uye ? benimCuzlerim(hatim, uye).find((n) => hatim.cuzler[n - 1].durum === 'okunuyor') : undefined;

  const satirlar: Satir[] = useMemo(() => {
    if (q.trim()) {
      if (sonuc.length === 0) return [{ tur: 'bos', metin: `"${q.trim()}" için sonuç yok. Sure adı, numarası ya da 2:255 gibi yazabilirsin.` }];
      return sonuc.map((s) => (s.tur === 'sure' ? { tur: 'sure', sure: s.sure } : { tur: 'ayet', g: s.g }));
    }
    if (sekme === 'sure' || (dinle && sekme === 'imler')) return SURELER.map((s) => ({ tur: 'sure' as const, sure: s }));
    if (sekme === 'cuz' || (dinle && sekme === 'imler' && false)) return Array.from({ length: 30 }, (_, i) => ({ tur: 'cuz' as const, n: i + 1 }));
    if (k.imler.length === 0) return [{ tur: 'bos', metin: 'Henüz yer imin yok. Okurken bir ayetin yanındaki işarete dokunarak ekleyebilirsin.' }];
    return k.imler.map((g) => ({ tur: 'ayet' as const, g }));
  }, [q, sonuc, sekme, k.imler, dinle]);

  const ust = (
    <View style={{ gap: 14, paddingBottom: 12 }}>
      <KuranUstu mod={mod} setMod={setMod} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, borderRadius: 14, paddingHorizontal: 14, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}>
        <Icon name="ara" size={20} color={c.muted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Sure, ayet (2:255) ya da Arapça kelime"
          placeholderTextColor={c.muted}
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel="Kur'an'da ara"
          style={{ flex: 1, fontSize: c.fs(16), color: c.text, paddingVertical: 0 }}
        />
      </View>

      {!q && !dinle && k.son != null && (
        <Pressable onPress={() => ayetAc(k.son!)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.accent, borderRadius: 20, padding: 16 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: c.fs(13), fontWeight: '500', color: '#CFE5DC' }}>Kaldığın yer</Text>
            <Text style={{ fontSize: c.fs(20), fontWeight: '700', color: c.onAccent }}>
              {sure(ayetYeri(k.son).sure).ad} · {ayetYeri(k.son).ayet}. ayet
            </Text>
            <Text style={{ fontSize: c.fs(14), color: '#E8F3EE' }}>
              Sayfa {sayfaNo(k.son)} · {cuzNo(k.son)}. cüz
            </Text>
          </View>
          <View style={{ height: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: c.amber, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: c.fs(14), fontWeight: '700', color: '#14201B' }}>Devam et</Text>
          </View>
        </Pressable>
      )}

      {!q && !dinle && hatim && (
        <Pressable onPress={() => (benimCuz ? router.push({ pathname: '/oku', params: { cuz: String(benimCuz), hatim: hatim.id } }) : setMod('hatim'))} accessibilityRole="button" style={{ backgroundColor: c.surface, borderRadius: 16, borderWidth: 1, borderColor: c.border, padding: 14, gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: c.fs(13), fontWeight: '600', color: c.muted }}>Toplu hatim</Text>
            {benimCuz && <Text style={{ fontSize: c.fs(13), fontWeight: '700', color: c.accentText }}>Senin cüzün: {benimCuz}</Text>}
          </View>
          <Text style={{ fontSize: c.fs(16), fontWeight: '700', color: c.text }}>{hatim.ad}</Text>
          <HatimCubugu okundu={ozet(hatim).okundu} okunuyor={ozet(hatim).okunuyor} />
          <Text style={{ fontSize: c.fs(13), color: c.muted }}>
            {ozet(hatim).okundu} cüz okundu · {ozet(hatim).okunuyor} cüz okunuyor · {ozet(hatim).bos} cüz boşta
          </Text>
        </Pressable>
      )}

      {!q && !dinle && (
        <Pressable
          onPress={() => router.push('/kuran/elifba')}
          accessibilityRole="button"
          accessibilityLabel="Kur'an öğreniyorum: Elif Be"
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.surface, borderRadius: 16, borderWidth: 1, borderColor: c.border, paddingHorizontal: 14, paddingVertical: 10 }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: c.fs(13), fontWeight: '600', color: c.muted }}>Kur'an öğreniyorum</Text>
            <Text style={{ fontSize: c.fs(16), fontWeight: '700', color: c.text }}>Elif Be: harfler, harekeler, okuma</Text>
          </View>
          <Text style={{ fontFamily: 'Amiri', fontSize: 26, color: c.accentText }}>ا ب ت</Text>
          <Icon name="ileri" size={18} color={c.muted} strokeWidth={2} />
        </Pressable>
      )}

      {!q && (
        <Segment<Sekme>
          options={
            dinle
              ? [
                  ['sure', 'Sure'],
                  ['cuz', 'Cüz']
                ]
              : [
                  ['sure', 'Sure'],
                  ['cuz', 'Cüz'],
                  ['imler', 'Yer imleri']
                ]
          }
          value={dinle && sekme === 'imler' ? 'sure' : sekme}
          onChange={setSekme}
        />
      )}
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: c.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 24 }}
      data={satirlar}
      keyboardShouldPersistTaps="handled"
      keyExtractor={(s, i) => (s.tur === 'sure' ? 's' + s.sure.n : s.tur === 'cuz' ? 'c' + s.n : s.tur === 'ayet' ? 'a' + s.g : 'b' + i)}
      ListHeaderComponent={ust}
      initialNumToRender={20}
      renderItem={({ item, index }) => {
        const ilk = index === 0;
        const son = index === satirlar.length - 1;
        const kutu = {
          backgroundColor: c.surface,
          borderColor: c.border,
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderTopWidth: ilk ? 1 : 0,
          borderBottomWidth: 1,
          borderTopLeftRadius: ilk ? 16 : 0,
          borderTopRightRadius: ilk ? 16 : 0,
          borderBottomLeftRadius: son ? 16 : 0,
          borderBottomRightRadius: son ? 16 : 0
        };
        if (item.tur === 'bos') return <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.muted, textAlign: 'center', marginTop: 12 }}>{item.metin}</Text>;
        if (item.tur === 'sure') {
          const s = item.sure;
          return (
            <Pressable onPress={() => router.push({ pathname: '/oku', params: dinle ? { sure: String(s.n), dinle: '1' } : { sure: String(s.n) } })} accessibilityRole="button" accessibilityLabel={`${s.n}. ${s.ad} suresi, ${s.yer}, ${s.ayet} ayet${dinle ? ', dinle' : ''}`} style={[kutu, { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 14 }]}>
              <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: c.accentText }}>{s.n}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{s.ad}</Text>
                <Text style={{ fontSize: c.fs(13), color: c.muted }}>
                  {s.yer} · {s.ayet} ayet
                </Text>
              </View>
              <Arapca boy={22} style={{ lineHeight: 34 }}>
                {s.ar}
              </Arapca>
              {dinle && (
                <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="oynat" size={16} color={c.onAccent} />
                </View>
              )}
            </Pressable>
          );
        }
        if (item.tur === 'cuz') {
          const a = cuzAraligi(item.n);
          const sy = cuzSayfalari(item.n);
          return (
            <Pressable onPress={() => router.push({ pathname: '/oku', params: dinle ? { cuz: String(item.n), dinle: '1' } : { cuz: String(item.n) } })} accessibilityRole="button" style={[kutu, { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 14 }]}>
              <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: c.accentText }}>{item.n}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{item.n}. cüz</Text>
                <Text style={{ fontSize: c.fs(13), color: c.muted }}>
                  {ayetAdi(a.bas)} – {ayetAdi(a.son)} · Sayfa {sy.ilk}–{sy.son}
                </Text>
              </View>
              <Icon name={dinle ? 'oynat' : 'ileri'} size={dinle ? 16 : 20} color={dinle ? c.accentText : c.muted} strokeWidth={2} />
            </Pressable>
          );
        }
        const y = ayetYeri(item.g);
        return (
          <Pressable onPress={() => ayetAc(item.g)} accessibilityRole="button" accessibilityLabel={ayetAdi(item.g)} style={[kutu, { paddingVertical: 10, paddingHorizontal: 14, gap: 4 }]}>
            <Text style={{ fontSize: c.fs(14), fontWeight: '700', color: c.accentText }}>{ayetAdi(item.g)}</Text>
            <Arapca boy={22} style={{ lineHeight: 40 }}>
              {METIN[y.sure - 1][y.ayet - 1].split(' ').slice(0, 12).join(' ') + (METIN[y.sure - 1][y.ayet - 1].split(' ').length > 12 ? ' …' : '')}
            </Arapca>
          </Pressable>
        );
      }}
    />
  );
}

export default function KuranSekmesi() {
  const [e, setE, hazir] = elifbaKaydi.use();
  const p = useLocalSearchParams<{ mod?: string }>();
  const [mod, setMod] = useState<Mod>(p.mod === 'hatim' || p.mod === 'dinle' ? p.mod : 'oku');
  // Başka ekrandan "/kuran?mod=hatim" ile gelinince bölüm değişsin
  useEffect(() => {
    if (p.mod === 'hatim' || p.mod === 'dinle' || p.mod === 'oku') setMod(p.mod);
  }, [p.mod]);
  if (!hazir) return null;
  const modDegistir = (m: KuranModu) => setE((x) => ({ ...x, mod: m }));
  if (mod === 'hatim') return <HatimSayfasi ust={<KuranUstu mod={mod} setMod={setMod} />} />;
  if (e.mod === 'sor') return <KuranSorusu sec={modDegistir} />;
  if (e.mod === 'ogreniyor') return <ElifbaSekmesi ogrenilen={e.ogrenilen.length} kuranaGec={() => modDegistir('okuyor')} />;
  return <KuranListesi mod={mod} setMod={setMod} />;
}

/** İlk giriş: Kur'an okumayı biliyor musun? */
function KuranSorusu({ sec }: { sec: (mod: KuranModu) => void }) {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const dugme = (etiket: string, alt: string, mod: KuranModu, ana: boolean) => (
    <Pressable
      onPress={() => sec(mod)}
      accessibilityRole="button"
      style={({ pressed }) => ({
        borderRadius: 18,
        paddingVertical: 16,
        paddingHorizontal: 18,
        gap: 2,
        backgroundColor: ana ? c.accent : pressed ? c.soft : c.surface,
        borderWidth: ana ? 0 : 1,
        borderColor: c.border
      })}
    >
      <Text style={{ fontSize: c.fs(18), fontWeight: '700', color: ana ? c.onAccent : c.text }}>{etiket}</Text>
      <Text style={{ fontSize: c.fs(14), color: ana ? '#E8F3EE' : c.muted }}>{alt}</Text>
    </Pressable>
  );
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingTop: insets.top + 24, paddingBottom: 24, paddingHorizontal: 20, gap: 14 }}>
      <Arapca boy={44} style={{ textAlign: 'center', lineHeight: 96 }}>
        {'اقْرَأْ'}
      </Arapca>
      <Text accessibilityRole="header" style={{ textAlign: 'center', fontSize: c.fs(24), fontWeight: '700', color: c.text }}>
        Kur'an-ı Kerim'i okuyabiliyor musun?
      </Text>
      <Text style={{ textAlign: 'center', fontSize: c.fs(15), lineHeight: c.fs(22), color: c.muted }}>
        Okuyabiliyorsan doğrudan sureler ve cüzler açılır. Öğrenmek istiyorsan Elif Be ile harflerden başlarız; harfleri bitirince Kur'an burada açılır.
      </Text>
      {dugme('Evet, okuyabiliyorum', 'Sureler, cüzler ve kaldığın yer', 'okuyor', true)}
      {dugme('Hayır, öğrenmek istiyorum', 'Elif Be ile harflerden başla', 'ogreniyor', false)}
      <Text style={{ textAlign: 'center', fontSize: c.fs(13), color: c.muted }}>Sonra istediğin zaman değiştirebilirsin.</Text>
    </ScrollView>
  );
}

/** Öğrenme hâli: sekmede Elif Be; harfler bitince Kur'an'a geçiş */
function ElifbaSekmesi({ ogrenilen, kuranaGec }: { ogrenilen: number; kuranaGec: () => void }) {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const bitti = ogrenilen >= HARFLER.length;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 24, gap: 12 }}>
      <View>
        <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.accentText }}>Kur'an öğreniyorum</Text>
        <Text accessibilityRole="header" style={{ fontSize: c.fs(26), fontWeight: '700', color: c.text }}>
          Elif Be
        </Text>
      </View>
      {bitti ? (
        <Pressable onPress={kuranaGec} accessibilityRole="button" style={{ backgroundColor: c.accent, borderRadius: 20, padding: 16, gap: 4 }}>
          <Text style={{ fontSize: c.fs(18), fontWeight: '700', color: c.onAccent }}>Bütün harfleri öğrendin!</Text>
          <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: '#E8F3EE' }}>Artık Kur'an-ı Kerim'i açabilirsin. Elif Be'ye Kur'an sekmesinden yine ulaşırsın.</Text>
          <View style={{ alignSelf: 'flex-start', marginTop: 6, height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: c.amber, justifyContent: 'center' }}>
            <Text style={{ fontSize: c.fs(15), fontWeight: '700', color: '#14201B' }}>Kur'an'a geç</Text>
          </View>
        </Pressable>
      ) : null}
      {bitti ? (
        <Pressable
          onPress={() => router.push('/kuran/tecvid')}
          accessibilityRole="button"
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: c.border, backgroundColor: pressed ? c.soft : c.surface })}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: c.fs(16), fontWeight: '700', color: c.text }}>Sıradaki adım: Tecvid dersleri</Text>
            <Text style={{ fontSize: c.fs(13), color: c.muted }}>Kur'an'ı kurallarıyla okumayı öğren</Text>
          </View>
          <Icon name="ileri" size={18} color={c.muted} strokeWidth={2} />
        </Pressable>
      ) : (
        <View style={{ gap: 6 }}>
          <View
            accessibilityRole="progressbar"
            accessibilityLabel="Öğrenilen harfler"
            accessibilityValue={{ min: 0, max: HARFLER.length, now: ogrenilen }}
            style={{ height: 10, borderRadius: 5, backgroundColor: c.dark ? c.divider : '#E3E6E1', overflow: 'hidden' }}
          >
            <View style={{ width: `${(ogrenilen / HARFLER.length) * 100}%` as `${number}%`, height: 10, borderRadius: 5, backgroundColor: c.accent }} />
          </View>
          <Text style={{ fontSize: c.fs(14), color: c.muted }}>
            {ogrenilen} / {HARFLER.length} harf · Hepsini öğrenince Kur'an-ı Kerim burada açılır.
          </Text>
        </View>
      )}
      <ElifbaIcerik />
      {!bitti && (
        <Pressable onPress={kuranaGec} accessibilityRole="button" style={{ alignSelf: 'center', minHeight: 44, paddingHorizontal: 16, justifyContent: 'center' }}>
          <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: c.accentText }}>Okumayı biliyorum, Kur'an'a geç</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}
