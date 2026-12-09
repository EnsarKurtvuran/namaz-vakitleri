/** Yardım ve öneri: sık sorulanlar ve "Bize yaz" (adres app.json › extra.destekEposta). */
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { Card, Page, PrimaryButton } from '../../../src/ui/kit';
import { Icon } from '../../../src/ui/Icon';
import { usePalette } from '../../../src/ui/theme';

const EPOSTA = ((Constants.expoConfig?.extra as { destekEposta?: string } | undefined)?.destekEposta ?? '').trim();

const SORULAR: { s: string; c: string; git?: { ad: string; href: string } }[] = [
  {
    s: 'Ezan ya da bildirim gelmiyor',
    c: 'Bazı telefonlar (özellikle Xiaomi, Samsung, Oppo) pil tasarrufu için bildirimleri geciktirir. Uyarılar ve sesler ekranındaki kontrol listesini uygula; deneme bildirimiyle sına.',
    git: { ad: 'Uyarılar ve sesler', href: '/profil/bildirimler' }
  },
  {
    s: 'Vakit camiyle tutmuyor',
    c: 'İlçeni ve sabah ezanı ayarını kontrol et. Vakit, Diyanet\'in ilçe vakitlerini kullanır.',
    git: { ad: 'Konum ve vakitler', href: '/profil/vakitler' }
  },
  {
    s: 'Telefonumu değiştireceğim',
    c: 'Yedeğim ekranından yedeğini kaydet, yeni telefonda geri yükle. Hesabını Google ya da Apple ile bağladıysan hatimlerin ve kurucu üyeliğin de gelir.',
    git: { ad: 'Yedeğim', href: '/profil/yedek' }
  },
  {
    s: 'Kaza hesabım yanlış görünüyor',
    c: 'Takip sekmesinde "Kaza hesabını yenile" ile hesabı baştan yapabilir, sayıları tek tek düzeltebilirsin.',
    git: { ad: 'Takip', href: '/takip' }
  },
  {
    s: 'Uygulama ücretli olacak mı?',
    c: 'Hayır. Vakitler, ezan, Kur\'an, dualar, rehber ve hesaplar her zaman ücretsiz. Uygulamada reklam yok.'
  }
];

export default function Yardim() {
  const c = usePalette();
  const [acik, setAcik] = useState<number | null>(0);
  return (
    <Page title="Yardım ve öneri">
      <Card>
        {SORULAR.map((x, i) => {
          const ac = acik === i;
          return (
            <View key={x.s} style={{ borderBottomWidth: i === SORULAR.length - 1 ? 0 : 1, borderBottomColor: c.divider }}>
              <Pressable onPress={() => setAcik(ac ? null : i)} accessibilityRole="button" accessibilityState={{ expanded: ac }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingHorizontal: 14 }}>
                <Text style={{ flex: 1, fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{x.s}</Text>
                <Icon name="ileri" size={18} color={c.muted} strokeWidth={2} />
              </Pressable>
              {ac && (
                <View style={{ paddingHorizontal: 14, paddingBottom: 14, gap: 8 }}>
                  <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.muted }}>{x.c}</Text>
                  {x.git && (
                    <Pressable onPress={() => router.push(x.git!.href as never)} accessibilityRole="button" style={{ alignSelf: 'flex-start', minHeight: 36, justifyContent: 'center' }}>
                      <Text style={{ fontSize: c.fs(15), fontWeight: '700', color: c.accentText }}>{x.git.ad} ›</Text>
                    </Pressable>
                  )}
                </View>
              )}
            </View>
          );
        })}
      </Card>
      {EPOSTA ? (
        <View style={{ gap: 8 }}>
          <Text style={{ marginHorizontal: 4, fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }}>Soru, hata ya da önerin varsa yaz; her mesajı okuyoruz.</Text>
          <PrimaryButton label="Bize yaz" onPress={() => Linking.openURL(`mailto:${EPOSTA}?subject=${encodeURIComponent('Vakit uygulaması')}`)} />
        </View>
      ) : null}
    </Page>
  );
}
