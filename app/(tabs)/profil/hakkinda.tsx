/**
 * Hakkında ve lisanslar: kaynaklar (vakitler, Kur'an metni, mealler, hafızlar, yazı tipi),
 * lisans atıfları ve kısa gizlilik özeti. Atıflar lisansların istediği biçimdedir
 * (Tanzil CC BY 3.0: değiştirilmeden, kaynak ve bağlantıyla).
 */
import Constants from 'expo-constants';
import { Linking, Pressable, Text, View } from 'react-native';
import { HAFIZLAR } from '../../../src/core/kuranSes';
import { Card, Page, sectionTitle } from '../../../src/ui/kit';
import { usePalette } from '../../../src/ui/theme';

const GIZLILIK = ((Constants.expoConfig?.extra as { gizlilikAdresi?: string } | undefined)?.gizlilikAdresi ?? '').trim();

export default function Hakkinda() {
  const c = usePalette();
  const satir = (baslik: string, metin: string, url?: string, son?: boolean) => (
    <View key={baslik} style={{ paddingHorizontal: 14, paddingVertical: 12, gap: 2, borderBottomWidth: son ? 0 : 1, borderBottomColor: c.divider }}>
      <Text style={{ fontSize: c.fs(15), fontWeight: '700', color: c.text }}>{baslik}</Text>
      <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }}>{metin}</Text>
      {url && (
        <Pressable onPress={() => Linking.openURL(url)} accessibilityRole="link" hitSlop={6}>
          <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.accentText }}>{url.replace(/^https?:\/\//, '')}</Text>
        </Pressable>
      )}
    </View>
  );
  return (
    <Page title="Hakkında ve lisanslar" subtitle={`Vakit · Sürüm ${Constants.expoConfig?.version ?? '1.0.0'}`}>
      <View>
        <Text style={sectionTitle(c)}>Kaynaklar</Text>
        <Card>
          {satir('Namaz vakitleri', 'Diyanet İşleri Başkanlığı\'nın ilçe ilçe yayımladığı vakitler. İnternet yokken Diyanet yöntemiyle hesaplanır.')}
          {satir("Kur'an-ı Kerim metni", 'Tanzil Quran Text, Copyright (C) 2008 Tanzil Project. Creative Commons Attribution 3.0 lisansıyla, değiştirilmeden kullanılır.', 'https://tanzil.net')}
          {satir('Okunuş ve mealler', 'Açık Kuran (CC BY-NC-SA 4.0) ve AlQuran Cloud üzerinden; her meal kendi çevirmenine aittir.', 'https://acikkuran.com')}
          {satir('Hafız sesleri', `${HAFIZLAR.map((h) => h.ad).join(', ')}. Kayıtlar islamic.network üzerinden dinlenir.`)}
          {satir('Arapça yazı tipi', 'Amiri, SIL Open Font License 1.1.')}
          {satir('Zil sesi ve çizimler', 'Bu uygulama için hazırlandı.', undefined, true)}
        </Card>
      </View>
      <View>
        <Text style={sectionTitle(c)}>Gizlilik</Text>
        <Card padded style={{ gap: 6 }}>
          <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(21), color: c.text }}>
            Konumun telefonunda kalır; buluta yalnızca seçtiğin il ve ilçe, bildirim ayarların ve katıldığın ortak hatimlerdeki cüzler gider. Namaz takibin, kaza ve oruç kayıtların yalnızca bu telefonda durur. Hesabını Google ya da Apple ile bağlarsan e-posta adresin yalnızca giriş için saklanır. Reklam yok, verin satılmaz.
          </Text>
          {!!GIZLILIK && (
            <Pressable onPress={() => Linking.openURL(GIZLILIK)} accessibilityRole="link">
              <Text style={{ fontSize: c.fs(14), fontWeight: '700', color: c.accentText }}>Gizlilik politikasının tamamı ›</Text>
            </Pressable>
          )}
        </Card>
      </View>
    </Page>
  );
}
