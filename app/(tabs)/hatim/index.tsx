/**
 * Hatim: seçili hatmin 30 cüzü, cüz işlemleri, kendi cüzün ve davet.
 * Sunucu kurulana kadar hatimler telefonda tutulur: cüzleri başlatan dağıtır,
 * listeyi WhatsApp'ta paylaşır. Sunucu kurulunca davet bağlantısıyla katılınır.
 */
import * as Clipboard from 'expo-clipboard';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Share, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { basHarfler, benimCuzlerim, Cuz, davetMetni, digerKatilimcilar, Hatim, listeMetni, ozet } from '../../../src/core/hatim';
import { cuzSayfalari } from '../../../src/core/kuran';
import { formatLongDate } from '../../../src/core/time';
import { davetLinki, HATA_METNI } from '../../../src/services/hatimSunucu';
import { useApp } from '../../../src/state/AppState';
import { adimiKaydet, cuzIslem, CuzIslemi, hatimiKaldir, hatimSec, hatimYenile } from '../../../src/state/hatim';
import { hatimKaydi, uyeKaydi } from '../../../src/state/kayitlar';
import { showAlert } from '../../../src/ui/alert';
import { Icon } from '../../../src/ui/Icon';
import { Card, PrimaryButton, SecondaryButton } from '../../../src/ui/kit';
import { HatimCubugu } from '../../../src/ui/kuranParca';
import { usePalette } from '../../../src/ui/theme';

export default function HatimSayfasi() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { prefs, setPrefs } = useApp();
  const [k] = hatimKaydi.use();
  const [uye] = uyeKaydi.use();
  const [secilenCuz, setSecilenCuz] = useState<number | null>(null);
  const aktifler = k.hatimler.filter((h) => !h.arsiv);
  const h = aktifler.find((x) => x.id === k.secili) ?? aktifler[0];

  // Sunucudaki hatmi ekran her açıldığında tazele
  useFocusEffect(
    useCallback(() => {
      if (h?.uzak) hatimYenile(h);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [h?.id])
  );

  // Başlattığın hatimlere katılan kişiler "davet" sayılır (Firuze teması)
  useEffect(() => {
    if (!uye) return;
    const n = k.hatimler.filter((x) => x.yonetici === uye).reduce((t, x) => t + digerKatilimcilar(x, uye).length, 0);
    if (n > prefs.invites) setPrefs({ invites: n });
  }, [k.hatimler, uye, prefs.invites, setPrefs]);

  if (!h) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 24, gap: 14 }}>
        <Text accessibilityRole="header" style={{ fontSize: c.fs(26), fontWeight: '700', color: c.text }}>
          Hatim
        </Text>
        <Card padded style={{ gap: 10, alignItems: 'center', paddingVertical: 28 }}>
          <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="hatim" size={36} color={c.accentText} />
          </View>
          <Text style={{ fontSize: c.fs(20), fontWeight: '700', color: c.text, textAlign: 'center' }}>Birlikte hatim indirin</Text>
          <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.muted, textAlign: 'center' }}>
            Ailen ya da arkadaşlarınla 30 cüzü paylaşın. Herkes kendi cüzünü okur, kimin hangi cüzü okuduğunu buradan görürsün.
          </Text>
        </Card>
        <PrimaryButton label="Yeni hatim başlat" onPress={() => router.push('/hatim/yeni')} icon={<Icon name="arti" size={20} color={c.onAccent} strokeWidth={2.4} />} />
        <Text style={{ fontSize: c.fs(13), lineHeight: c.fs(19), color: c.muted, textAlign: 'center' }}>
          Sana bir hatim daveti geldiyse bağlantıya dokunman yeter; hatim burada açılır.
        </Text>
      </ScrollView>
    );
  }

  const o = ozet(h);
  const yonetici = h.yonetici === uye;
  const benim = benimCuzlerim(h, uye);
  const okudugum = benim.find((n) => h.cuzler[n - 1].durum === 'okunuyor');

  const davet = async () => {
    const mesaj = h.uzak ? davetMetni(h, davetLinki(h.id)) : listeMetni(h);
    try {
      if (Platform.OS === 'web') throw new Error('web');
      await Share.share({ message: mesaj });
    } catch {
      await Clipboard.setStringAsync(mesaj).catch(() => {});
      showAlert('Liste kopyalandı', 'WhatsApp\'ı açıp bir sohbete yapıştırabilirsin.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 24, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text accessibilityRole="header" style={{ fontSize: c.fs(26), fontWeight: '700', color: c.text }}>
            Hatim
          </Text>
          <Pressable onPress={() => router.push('/hatim/yeni')} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: c.soft }}>
            <Icon name="arti" size={18} color={c.accentText} strokeWidth={2.4} />
            <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.accentText }}>Yeni hatim</Text>
          </Pressable>
        </View>

        {aktifler.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {aktifler.map((x) => (
              <Pressable
                key={x.id}
                onPress={() => hatimSec(x.id)}
                accessibilityRole="tab"
                accessibilityState={{ selected: x.id === h.id }}
                style={{ height: 40, paddingHorizontal: 14, borderRadius: 20, justifyContent: 'center', backgroundColor: x.id === h.id ? c.accent : c.surface, borderWidth: x.id === h.id ? 0 : 1, borderColor: c.border }}
              >
                <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: x.id === h.id ? c.onAccent : c.text }}>{x.ad}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        <Card padded style={{ gap: 6 }}>
          <Text style={{ fontSize: c.fs(19), fontWeight: '700', color: c.text }}>{h.ad}</Text>
          <Text style={{ fontSize: c.fs(14), color: c.muted }}>
            Başlatan: {yonetici ? 'Sen' : h.olusturan}
            {h.hedefAdi || h.hedef ? ` · Hedef: ${h.hedefAdi ?? formatLongDate(h.hedef!).split(' ').slice(0, 2).join(' ')}` : ''}
          </Text>
          <View style={{ marginTop: 6 }}>
            <HatimCubugu okundu={o.okundu} okunuyor={o.okunuyor} kalin={10} />
          </View>
          <Text style={{ fontSize: c.fs(14), color: c.text }}>
            <Text style={{ fontWeight: '700' }}>{o.alinan} / 30</Text> cüz alındı · <Text style={{ fontWeight: '700' }}>{o.okundu}</Text> cüz okundu
          </Text>
          {!h.uzak && (
            <Text style={{ fontSize: c.fs(12), lineHeight: c.fs(17), color: c.muted }}>
              Bu hatim telefonunda tutuluyor. Cüzleri sen dağıtırsın; listeyi WhatsApp'ta paylaşabilirsin.
            </Text>
          )}
        </Card>

        {o.bitti && (
          <Card padded style={{ backgroundColor: c.soft, borderColor: c.accentText, gap: 4 }}>
            <Text style={{ fontSize: c.fs(17), fontWeight: '700', color: c.accentText }}>Hatim tamamlandı</Text>
            <Text style={{ fontSize: c.fs(15), color: c.text }}>Allah kabul etsin. Hatim duası için hocana ya da imamına danışabilirsin.</Text>
          </Card>
        )}

        <View style={{ flexDirection: 'row', gap: 14, justifyContent: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {[
            [c.accent, 'Okundu'],
            [c.amber, 'Okunuyor'],
            [c.surface, 'Boşta']
          ].map(([renk, ad]) => (
            <View key={ad} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: renk, borderWidth: ad === 'Boşta' ? 1 : 0, borderColor: '#A3AAA4' }} />
              <Text style={{ fontSize: c.fs(13), color: c.muted }}>{ad}</Text>
            </View>
          ))}
        </View>

        <View accessibilityLabel="Cüzler" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {h.cuzler.map((cz, i) => (
            <CuzKutusu key={i} n={i + 1} cuz={cz} benim={cz.uye === uye} onPress={() => setSecilenCuz(i + 1)} />
          ))}
        </View>

        {okudugum && (
          <Pressable
            onPress={() => router.push({ pathname: '/kuran/oku', params: { cuz: String(okudugum), hatim: h.id } })}
            accessibilityRole="button"
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 18, backgroundColor: c.accent }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: c.fs(17), fontWeight: '700', color: c.onAccent }}>Senin cüzün: {okudugum}. cüz</Text>
              <Text style={{ fontSize: c.fs(13), color: '#E8F3EE' }}>
                Sayfa {cuzSayfalari(okudugum).ilk}–{cuzSayfalari(okudugum).son}
              </Text>
            </View>
            <View style={{ height: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: c.amber, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: c.fs(14), fontWeight: '700', color: '#14201B' }}>Okumaya başla</Text>
            </View>
          </Pressable>
        )}

        <PrimaryButton label={h.uzak ? "WhatsApp'ta davet et" : "Listeyi WhatsApp'ta paylaş"} onPress={davet} icon={<Icon name="whatsapp" size={20} color={c.onAccent} strokeWidth={2} />} />

        <Pressable
          onPress={() =>
            showAlert('Listemden kaldırılsın mı?', h.uzak ? 'Hatim diğer katılanlar için devam eder.' : 'Bu hatim telefonundan silinir.', [
              { text: 'Vazgeç', style: 'cancel' },
              { text: 'Kaldır', style: 'destructive', onPress: () => hatimiKaldir(h.id) }
            ])
          }
          accessibilityRole="button"
          style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}
        >
          <Text style={{ fontSize: c.fs(14), color: c.muted }}>Bu hatmi listemden kaldır</Text>
        </Pressable>
      </ScrollView>

      <CuzPenceresi h={h} n={secilenCuz} uye={uye} yonetici={yonetici} kapat={() => setSecilenCuz(null)} />
    </View>
  );
}

function CuzKutusu({ n, cuz, benim, onPress }: { n: number; cuz: Cuz; benim: boolean; onPress: () => void }) {
  const c = usePalette();
  const okundu = cuz.durum === 'okundu';
  const okunuyor = cuz.durum === 'okunuyor';
  const alt = okundu ? 'okundu' : benim ? 'Sen' : okunuyor && cuz.kim ? basHarfler(cuz.kim) : '';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${n}. cüz: ${okundu ? 'okundu' : okunuyor ? (benim ? 'sen okuyorsun' : `${cuz.kim} okuyor`) : 'boşta'}${okundu && cuz.kim ? ', ' + cuz.kim : ''}`}
      style={{
        width: '15.5%',
        flexGrow: 1,
        height: 54,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        backgroundColor: okundu ? c.accent : okunuyor ? (c.dark ? '#4A3A1A' : '#FBE8C6') : c.surface,
        borderWidth: benim ? 2 : okunuyor || okundu ? 0 : 1,
        borderStyle: okunuyor || okundu || benim ? 'solid' : 'dashed',
        borderColor: benim ? c.accentText : '#A3AAA4'
      }}
    >
      <Text style={{ fontSize: 16, fontWeight: '700', color: okundu ? c.onAccent : c.text }} maxFontSizeMultiplier={1.2}>
        {n}
      </Text>
      {!!alt && (
        <Text style={{ fontSize: 10, fontWeight: '600', color: okundu ? '#CFE5DC' : benim ? c.accentText : c.amberText }} maxFontSizeMultiplier={1.1} numberOfLines={1}>
          {alt}
        </Text>
      )}
    </Pressable>
  );
}

function CuzPenceresi({ h, n, uye, yonetici, kapat }: { h: Hatim; n: number | null; uye: string; yonetici: boolean; kapat: () => void }) {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const [k] = hatimKaydi.use();
  const [baskasi, setBaskasi] = useState(false);
  const [ad, setAd] = useState('');
  const [benimAdim, setBenimAdim] = useState(k.ad);
  const [mesgul, setMesgul] = useState(false);

  useEffect(() => {
    setBaskasi(false);
    setAd('');
    setBenimAdim(k.ad);
  }, [n, k.ad]);

  if (n == null) return null;
  const cz = h.cuzler[n - 1];
  const benim = cz.uye === uye;
  const sayfa = cuzSayfalari(n);

  const yap = async (islem: CuzIslemi, adina?: string) => {
    if (islem === 'al' && adina == null) {
      if (!benimAdim.trim()) return showAlert('Adını yaz', 'Adın yalnızca bu hatimde görünür.');
      adimiKaydet(benimAdim);
    }
    setMesgul(true);
    const r = await cuzIslem(h, n, islem, adina);
    setMesgul(false);
    if (!r.ok) return showAlert('Olmadı', HATA_METNI[r.hata] ?? 'Bir sorun oldu.');
    kapat();
  };

  const okuyan = cz.kim ? (benim ? 'Sen' : cz.kim) : '';
  return (
    <Modal visible transparent animationType="slide" onRequestClose={kapat}>
      <Pressable onPress={kapat} accessibilityLabel="Kapat" style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' }} />
      <View style={{ backgroundColor: c.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: insets.bottom + 20, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={{ fontSize: c.fs(22), fontWeight: '700', color: c.text }}>
              {n}. cüz
            </Text>
            <Text style={{ fontSize: c.fs(14), color: c.muted }}>
              Sayfa {sayfa.ilk}–{sayfa.son}
              {cz.durum === 'bos' ? ' · boşta' : cz.durum === 'okunuyor' ? ` · ${okuyan} okuyor` : ` · okundu${okuyan ? ' (' + okuyan + ')' : ''}`}
            </Text>
          </View>
          <Pressable onPress={kapat} accessibilityRole="button" accessibilityLabel="Kapat" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="kapat" size={22} color={c.muted} strokeWidth={2} />
          </Pressable>
        </View>

        {cz.durum === 'bos' && !baskasi && (
          <>
            {!k.ad && (
              <TextInput
                value={benimAdim}
                onChangeText={setBenimAdim}
                placeholder="Adın (ör. Ayşe)"
                placeholderTextColor={c.muted}
                maxLength={30}
                accessibilityLabel="Adın"
                style={{ height: 50, borderRadius: 14, paddingHorizontal: 14, fontSize: c.fs(16), color: c.text, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}
              />
            )}
            <PrimaryButton label="Ben okuyacağım" busy={mesgul} onPress={() => yap('al')} />
            {yonetici && <SecondaryButton label="Birinin adına ver" onPress={() => setBaskasi(true)} />}
            {yonetici && <SecondaryButton label="Okundu olarak işaretle" onPress={() => yap('okundu')} />}
          </>
        )}

        {cz.durum === 'bos' && baskasi && (
          <>
            <Text style={{ fontSize: c.fs(14), color: c.muted }}>Telefonu olmayan biri için, ör. babaannen. Okuyunca sen işaretlersin.</Text>
            <TextInput
              value={ad}
              onChangeText={setAd}
              placeholder="Okuyacak kişinin adı"
              placeholderTextColor={c.muted}
              autoFocus
              maxLength={30}
              accessibilityLabel="Okuyacak kişinin adı"
              style={{ height: 50, borderRadius: 14, paddingHorizontal: 14, fontSize: c.fs(16), color: c.text, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}
            />
            <PrimaryButton label={ad.trim() ? `${ad.trim()} okusun` : 'Cüzü ver'} busy={mesgul} disabled={!ad.trim()} onPress={() => yap('al', ad.trim())} />
          </>
        )}

        {cz.durum === 'okunuyor' && (benim || yonetici) && (
          <>
            {benim && (
              <PrimaryButton
                label="Okumaya başla"
                onPress={() => {
                  kapat();
                  router.push({ pathname: '/kuran/oku', params: { cuz: String(n), hatim: h.id } });
                }}
              />
            )}
            <SecondaryButton label={benim ? 'Okudum' : `${cz.kim ?? 'Okuyan'} okudu`} onPress={() => yap('okundu')} />
            <SecondaryButton label={benim ? 'Cüzü bırak' : 'Boşa çıkar'} onPress={() => yap('birak')} />
          </>
        )}

        {cz.durum === 'okundu' && (benim || yonetici) && <SecondaryButton label="Okunmadı olarak geri al" onPress={() => yap('birak')} />}

        {cz.durum !== 'bos' && !benim && !yonetici && (
          <Text style={{ fontSize: c.fs(15), color: c.text }}>Bu cüzü {cz.kim ?? 'başka biri'} {cz.durum === 'okundu' ? 'okudu' : 'okuyor'}. Boştaki bir cüzü seçebilirsin.</Text>
        )}
      </View>
    </Modal>
  );
}
