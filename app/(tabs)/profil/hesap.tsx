/**
 * Hesap ayarları: bağlı hesap, hesaptan çıkma ve hesabı silme (Google Play kuralı: hesap açılabilen
 * uygulamada hesap uygulamanın içinden silinebilmeli). Telefondaki kayıtlar her iki durumda da kalır.
 */
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { hesabiSil, hesapDurumu, HesapDurumu, hesaptanCik } from '../../../src/services/hesap';
import { showAlert } from '../../../src/ui/alert';
import { Card, Page, SecondaryButton } from '../../../src/ui/kit';
import { usePalette } from '../../../src/ui/theme';

export default function Hesap() {
  const c = usePalette();
  const [h, setH] = useState<HesapDurumu | null>(null);
  useFocusEffect(
    useCallback(() => {
      hesapDurumu().then(setH);
    }, [])
  );

  const cik = () =>
    showAlert('Hesaptan çık', 'Bu telefondaki kayıtların silinmez. Aynı hesaba istediğin zaman yeniden girebilirsin.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çık',
        onPress: async () => {
          await hesaptanCik();
          router.back();
        }
      }
    ]);

  const sil = () =>
    showAlert('Hesabımı sil', 'Hesabın, buluttaki ayarların ve ortak hatimlerdeki cüz kayıtların silinir. Bu geri alınamaz. Telefondaki kayıtların (namaz takibi, kaza, yedek) kalır.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          const ok = await hesabiSil();
          if (ok) {
            showAlert('Hesabın silindi', 'Uygulamayı misafir olarak kullanmaya devam edebilirsin.');
            router.back();
          } else showAlert('Silinemedi', 'İnternete bağlanıp yeniden dene.');
        }
      }
    ]);

  return (
    <Page title="Hesap">
      <Card padded style={{ gap: 4 }}>
        <Text style={{ fontSize: c.fs(13), color: c.muted }}>Bağlı hesap</Text>
        <Text style={{ fontSize: c.fs(17), fontWeight: '700', color: c.text }}>
          {h?.saglayicilar.includes('apple') ? 'Apple' : h?.saglayicilar.includes('google') ? 'Google' : 'Misafir'}
          {h?.eposta ? ` · ${h.eposta}` : ''}
        </Text>
      </Card>
      <View style={{ gap: 10 }}>
        <SecondaryButton label="Hesaptan çık" onPress={cik} />
        <SecondaryButton label="Hesabımı sil" onPress={sil} />
      </View>
      <Text style={{ marginHorizontal: 4, fontSize: c.fs(13), lineHeight: c.fs(19), color: c.muted }}>
        Hesabını web'den de silebilirsin: Yardım ve öneri ekranındaki adrese "hesabımı sil" yazman yeter.
      </Text>
    </Page>
  );
}
