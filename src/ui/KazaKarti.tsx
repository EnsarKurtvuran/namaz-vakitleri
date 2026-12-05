/**
 * Kaza takibi açıkken Bugün ve Gelişim ekranlarında çıkan kart:
 *   - Birden çok günde işaretlenmeyen vakit varsa: "Kazana ekleyelim mi?"
 *   - Dün işaretlenmeyen vakitler kendiliğinden eklendiyse: "Kıldıysan dokun, kazadan düşelim."
 * Suçlayan değil, hatırlatan bir dil kullanılır.
 */
import { Pressable, Text, View } from 'react-native';
import { eksikToplami, islemeKarari, islenecekGunler } from '../core/kaza';
import { NAMAZ_NAMES, NamazId } from '../core/prayer';
import { addDays } from '../core/time';
import { useApp } from '../state/AppState';
import { kazaKartiKaydi } from '../state/kayitlar';
import { Card } from './kit';
import { usePalette } from './theme';

export function KazaKarti() {
  const c = usePalette();
  const { tracking, now, dispatch } = useApp();
  const [kapali, setKapali] = kazaKartiKaydi.use();
  const takip = tracking.kazaTakip;
  if (!takip) return null;

  const dugme = (etiket: string, onPress: () => void, ana = false, aciklama?: string) => (
    <Pressable
      key={etiket}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityHint={aciklama}
      style={({ pressed }) => ({
        flexGrow: 1,
        minHeight: 46,
        paddingHorizontal: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: ana ? c.accent : pressed ? c.soft : c.surface,
        borderWidth: ana ? 0 : 1,
        borderColor: c.border
      })}
    >
      <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: ana ? c.onAccent : c.text }}>{etiket}</Text>
    </Pressable>
  );

  const gunler = islenecekGunler(tracking, now.date);
  if (islemeKarari(gunler) === 'sor') {
    const { gun, vakit } = eksikToplami(gunler);
    return (
      <Card padded style={{ gap: 10 }}>
        <Text accessibilityRole="header" style={{ fontSize: c.fs(16), fontWeight: '700', color: c.text }}>
          Kaza takibi
        </Text>
        <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.text }}>
          Son {gun} günde {vakit} vakit "kıldım" diye işaretlenmedi. Kaza listene ekleyelim mi?
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {dugme('Kazama ekle', () => dispatch({ type: 'kazayaIsle', gunler, ekle: true }), true)}
          {dugme(takip.cinsiyet === 'kadin' ? 'Ekleme (kıldım / muaftım)' : 'Ekleme, kılmıştım', () => dispatch({ type: 'kazayaIsle', gunler, ekle: false }))}
        </View>
      </Card>
    );
  }

  const dun = addDays(now.date, -1);
  const eklenen = (tracking.kazayaEklenen?.[dun] ?? []).filter((x): x is NamazId => x !== 'vitir');
  if (eklenen.length === 0 || kapali === now.date) return null;
  return (
    <Card padded style={{ gap: 10 }}>
      <Text accessibilityRole="header" style={{ fontSize: c.fs(16), fontWeight: '700', color: c.text }}>
        Dünden {eklenen.length} vakit kaza listene eklendi
      </Text>
      <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }}>Kılıp işaretlemeyi unuttuysan dokun, listeden düşelim.</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {eklenen.map((n) => dugme(`${NAMAZ_NAMES[n]}: kıldım`, () => dispatch({ type: 'set', date: dun, namaz: n, value: true }), false, `Dünkü ${NAMAZ_NAMES[n]} kılındı olarak işaretlenir`))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {takip.cinsiyet === 'kadin' && dugme('Dün özel günümdeydim', () => dispatch({ type: 'ekleneniGeriAl', date: dun, ozelGun: true }))}
        {dugme('Tamam', () => setKapali(now.date), true)}
      </View>
    </Card>
  );
}
