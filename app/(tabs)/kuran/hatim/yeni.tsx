/**
 * Yeni hatim: ad, hedef ve başlatanın adı.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { HOLY_DAYS } from '../../../../src/core/calendar';
import { addDays, formatLongDate } from '../../../../src/core/time';
import { HATA_METNI, sunucuVar } from '../../../../src/services/hatimSunucu';
import { useApp } from '../../../../src/state/AppState';
import { hatimOlustur } from '../../../../src/state/hatim';
import { hatimKaydi } from '../../../../src/state/kayitlar';
import { showAlert } from '../../../../src/ui/alert';
import { Card, Page, PrimaryButton } from '../../../../src/ui/kit';
import { usePalette } from '../../../../src/ui/theme';

const ADLAR = ['Aile hatmi', 'Ramazan hatmi', 'Cuma hatmi', 'Rahmetli için hatim'];

export default function YeniHatim() {
  const c = usePalette();
  const { now } = useApp();
  const [k] = hatimKaydi.use();
  const [ad, setAd] = useState('Aile hatmi');
  const [ben, setBen] = useState(k.ad);
  const kadir = HOLY_DAYS.find((h) => h.kind === 'kadir' && h.date > now.date);
  const hedefler: { id: string; ad: string; tarih: string | null }[] = [
    ...(kadir ? [{ id: 'kadir', ad: `Kadir Gecesi (${formatLongDate(kadir.date).split(' ').slice(0, 2).join(' ')})`, tarih: kadir.date }] : []),
    { id: '15', ad: '15 gün içinde', tarih: addDays(now.date, 15) },
    { id: '30', ad: '1 ay içinde', tarih: addDays(now.date, 30) },
    { id: 'yok', ad: 'Hedef yok', tarih: null }
  ];
  const [hedef, setHedef] = useState(hedefler[0].id);
  const [mesgul, setMesgul] = useState(false);
  const uzak = sunucuVar();

  const baslat = async () => {
    if (!ben.trim()) return showAlert('Adını yaz', 'Adın yalnızca bu hatimde görünür.');
    const hd = hedefler.find((x) => x.id === hedef)!;
    setMesgul(true);
    const o = { ad: ad.trim() || 'Hatim', ben: ben.trim(), hedef: hd.tarih, hedefAdi: hd.id === 'kadir' ? 'Kadir Gecesi' : undefined, bugun: now.date };
    const r = await hatimOlustur({ ...o, uzak });
    setMesgul(false);
    const bitir = () => {
      if (router.canGoBack()) router.back();
      else router.replace({ pathname: '/kuran', params: { mod: 'hatim' } });
    };
    if (r.ok) return bitir();
    if (r.hata === 'baglanti' || r.hata === 'sunucu-yok') {
      // İnternet yoksa hatim telefonda başlatılabilir (davet kodu olmaz; listeyi WhatsApp'ta paylaşırsın)
      return showAlert('İnternete bağlanılamadı', 'Hatmi şimdilik telefonunda başlatabilirsin: cüzleri sen dağıtır, listeyi WhatsApp\'ta paylaşırsın.', [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Telefonda başlat',
          onPress: async () => {
            const y = await hatimOlustur({ ...o, uzak: false });
            if (y.ok) bitir();
          }
        }
      ]);
    }
    showAlert('Hatim başlatılamadı', HATA_METNI[r.hata] ?? 'Bir sorun oldu.');
  };

  const girdi = { height: 50, borderRadius: 14, paddingHorizontal: 14, fontSize: c.fs(16), color: c.text, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border } as const;
  const secim = (on: boolean) => ({
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    justifyContent: 'center' as const,
    borderWidth: on ? 2 : 1,
    borderColor: on ? c.accentText : c.dark ? c.border : '#D5D9D3',
    backgroundColor: on ? c.soft : c.surface
  });

  return (
    <Page title="Yeni hatim">
      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: c.text }}>Hatmin adı</Text>
        <TextInput value={ad} onChangeText={setAd} maxLength={30} accessibilityLabel="Hatmin adı" style={girdi} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {ADLAR.map((x) => (
            <Pressable key={x} onPress={() => setAd(x)} accessibilityRole="button" style={secim(ad === x)}>
              <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: ad === x ? c.accentText : c.text }}>{x}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: c.text }}>Ne zamana kadar?</Text>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {hedefler.map((x) => (
            <Pressable key={x.id} onPress={() => setHedef(x.id)} accessibilityRole="radio" accessibilityState={{ checked: hedef === x.id }} style={secim(hedef === x.id)}>
              <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: hedef === x.id ? c.accentText : c.text }}>{x.ad}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: c.text }}>Senin adın</Text>
        <TextInput value={ben} onChangeText={setBen} placeholder="ör. Ayşe" placeholderTextColor={c.muted} maxLength={30} accessibilityLabel="Senin adın" style={girdi} />
        <Text style={{ fontSize: c.fs(12), color: c.muted }}>Hesap açmana gerek yok. Adın yalnızca bu hatimde görünür.</Text>
      </View>

      <Card padded style={{ backgroundColor: c.soft, borderColor: c.soft }}>
        <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: c.text }}>
          {uzak
            ? 'Hatmi başlatınca bir davet kodu oluşur. WhatsApp\'ta paylaştığın kişiler kodla katılıp kendi cüzlerini seçer.'
            : 'İnternet bağlantısı yokken hatim telefonunda tutulur: cüzleri sen dağıtır, listeyi WhatsApp\'ta paylaşırsın.'}
        </Text>
      </Card>

      <PrimaryButton label="Hatmi başlat" busy={mesgul} onPress={baslat} />
    </Page>
  );
}
