/**
 * Profil (alt menünün en sağı): hesap (misafir ya da Google/Apple bağlı), kurucu üyelik ve ağaç rozeti,
 * bildirim durumu ve ayarlar: uyarılar ve sesler, konum ve vakitler, görünüm, yedek, yardım, hakkında.
 */
import * as AppleAuthentication from 'expo-apple-authentication';
import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ASAMA_ADI, ilerleme } from '../../../src/core/agac';
import { formatLongDate } from '../../../src/core/time';
import { appleVar, HESAP_HATASI, hesabaGec, hesabiBagla, hesapDurumu, HesapDurumu, HesapSonucu, katilmaGunuEsitle, Saglayici } from '../../../src/services/hesap';
import { hasExactAlarmPermission, hasNotificationPermission } from '../../../src/services/notifications';
import { useApp } from '../../../src/state/AppState';
import { showAlert } from '../../../src/ui/alert';
import { Icon } from '../../../src/ui/Icon';
import { ProfilSatiri } from '../../../src/ui/ProfilParca';
import { summarizePrayers } from '../../../src/ui/PrayerNotificationList';
import { usePalette } from '../../../src/ui/theme';

/** Kurucu rozeti: Ramazan'dan önce (8 Şubat 2027'ye kadar) katılanlar */
const KURUCU_SON = '2027-02-08';

export default function Profil() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const app = useApp();
  const { prefs, setPrefs, place } = app;
  const [hesap, setHesap] = useState<HesapDurumu | null>(null);
  const [mesgul, setMesgul] = useState<Saglayici | null>(null);
  const [bildirim, setBildirim] = useState<'iyi' | 'sorun' | null>(null);

  useFocusEffect(
    useCallback(() => {
      hesapDurumu().then(setHesap);
      if (Platform.OS === 'web') setBildirim(null);
      else Promise.all([hasNotificationPermission(), hasExactAlarmPermission()]).then(([n, a]) => setBildirim(n && a ? 'iyi' : 'sorun'));
    }, [])
  );

  const kurucu = !!prefs.joinedOn && prefs.joinedOn <= KURUCU_SON;
  const agac = ASAMA_ADI[ilerleme(prefs.leaves).asama];

  const sonra = async (s: Saglayici, r: HesapSonucu) => {
    if (r === 'tamam') {
      if (prefs.joinedOn) {
        const gun = await katilmaGunuEsitle(prefs.joinedOn);
        if (gun !== prefs.joinedOn) setPrefs({ joinedOn: gun });
      }
      setHesap(await hesapDurumu());
      showAlert('Hesabın bağlandı', 'Yeni telefonda aynı hesapla girersen hatimlerin ve kurucu üyeliğin seninle gelir.');
      return;
    }
    if (r === 'vazgecti') return;
    if (r === 'baska-hesapta') {
      showAlert('Bu hesap başka bir telefonda kullanılmış', 'O hesaba geçebilirsin. Bu telefondaki kayıtların (namaz takibi, kaza, ayarlar) silinmez.', [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'O hesaba geç',
          onPress: async () => {
            setMesgul(s);
            const r2 = await hesabaGec(s);
            setMesgul(null);
            if (r2 === 'tamam') await sonra(s, 'tamam');
            else if (r2 !== 'vazgecti') showAlert('Geçilemedi', HESAP_HATASI[r2 === 'baska-hesapta' ? 'hata' : r2]);
          }
        }
      ]);
      return;
    }
    showAlert('Bağlanamadı', HESAP_HATASI[r]);
  };

  const bagla = async (s: Saglayici) => {
    setMesgul(s);
    const r = await hesabiBagla(s);
    setMesgul(null);
    await sonra(s, r);
  };

  const card = { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 16, overflow: 'hidden' as const };
  const rozet = (metin: string, renk: string, yazi: string) => (
    <View style={{ height: 26, paddingHorizontal: 10, borderRadius: 13, backgroundColor: renk, justifyContent: 'center' }}>
      <Text style={{ fontSize: c.fs(12), fontWeight: '700', color: yazi }}>{metin}</Text>
    </View>
  );
  const baglaDugmesi = (s: Saglayici, etiket: string) => (
    <Pressable
      key={s}
      onPress={() => bagla(s)}
      disabled={!!mesgul}
      accessibilityRole="button"
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 48,
        borderRadius: 24,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingHorizontal: 12,
        backgroundColor: s === 'apple' ? (c.dark ? '#FFFFFF' : '#000000') : pressed ? c.soft : c.surface,
        borderWidth: s === 'apple' ? 0 : 1,
        borderColor: c.border
      })}
    >
      {mesgul === s ? (
        <ActivityIndicator color={s === 'apple' ? (c.dark ? '#000000' : '#FFFFFF') : c.accentText} />
      ) : (
        <Text style={{ fontSize: c.fs(15), fontWeight: '700', color: s === 'apple' ? (c.dark ? '#000000' : '#FFFFFF') : c.text }}>{etiket}</Text>
      )}
    </Pressable>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 24, gap: 16 }}>
      <Text accessibilityRole="header" style={{ fontSize: c.fs(26), fontWeight: '700', color: c.text }}>
        Profil
      </Text>

      <View style={[card, { padding: 16, gap: 12 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="kisi" size={30} color={c.accentText} />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontSize: c.fs(20), fontWeight: '700', color: c.text }} numberOfLines={1}>
              {hesap && !hesap.misafir ? (hesap.eposta ?? 'Hesabın bağlı') : 'Misafir'}
            </Text>
            <Text style={{ fontSize: c.fs(14), color: c.muted }} numberOfLines={1}>
              {place.name}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {kurucu && rozet('Kurucu üye', c.amber, '#14201B')}
          {rozet(`Ağacım: ${agac}`, c.soft, c.accentText)}
          {hesap && !hesap.misafir && rozet(hesap.saglayicilar.includes('apple') ? 'Apple bağlı' : 'Google bağlı', c.soft, c.accentText)}
        </View>
        {kurucu && !!prefs.joinedOn && (
          <Text style={{ fontSize: c.fs(13), lineHeight: c.fs(19), color: c.muted }}>
            Katıldığın gün: {formatLongDate(prefs.joinedOn).split(' ').slice(0, 3).join(' ')}. Ebru teması sana özel.
          </Text>
        )}
        {(!hesap || hesap.misafir) && (
          <View style={{ gap: 8, paddingTop: 4, borderTopWidth: 1, borderTopColor: c.divider }}>
            <Text style={{ marginTop: 8, fontSize: c.fs(14), lineHeight: c.fs(20), color: c.text }}>
              Hesabını bağla; telefon değişse de hatimlerin ve kurucu üyeliğin seninle gelsin. İstersen misafir olarak devam edebilirsin.
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {baglaDugmesi('google', 'Google ile bağlan')}
              {appleVar && (
                // Apple'ın kuralı: kendi düğmesi kullanılır (yazısı telefonun diline göre gelir)
                <AppleAuthentication.AppleAuthenticationButton
                  buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                  buttonStyle={c.dark ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                  cornerRadius={24}
                  style={{ flex: 1, minWidth: 150, height: 48 }}
                  onPress={() => !mesgul && bagla('apple')}
                />
              )}
            </View>
          </View>
        )}
        {hesap && !hesap.misafir && (
          <Pressable onPress={() => router.push('/profil/hesap')} accessibilityRole="button" style={{ alignSelf: 'flex-start', minHeight: 36, justifyContent: 'center' }}>
            <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.accentText }}>Hesap ayarları ›</Text>
          </Pressable>
        )}
      </View>

      {bildirim && (
        <Pressable
          onPress={() => router.push('/profil/bildirimler')}
          accessibilityRole="button"
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 16, backgroundColor: bildirim === 'iyi' ? c.soft : c.surface, borderWidth: bildirim === 'iyi' ? 0 : 2, borderColor: c.amber }}
        >
          <Icon name={bildirim === 'iyi' ? 'tik' : 'uyari'} size={20} color={bildirim === 'iyi' ? c.accentText : c.amberText} strokeWidth={2.4} />
          <Text style={{ flex: 1, fontSize: c.fs(15), fontWeight: '600', color: c.text }}>{bildirim === 'iyi' ? 'Bildirimler düzgün çalışıyor' : 'Bildirimler gecikebilir'}</Text>
          <Text style={{ fontSize: c.fs(14), fontWeight: '700', color: c.accentText }}>{bildirim === 'iyi' ? 'Kontrol et ›' : 'Düzelt ›'}</Text>
        </Pressable>
      )}

      <View style={card}>
        <ProfilSatiri icon="zil" label="Uyarılar ve sesler" detail={summarizePrayers(app.settings)} onPress={() => router.push('/profil/bildirimler')} />
        <ProfilSatiri icon="konum" label="Konum ve vakitler" detail={`${place.name} · Diyanet vakitleri`} onPress={() => router.push('/profil/vakitler')} />
        <ProfilSatiri icon="gorunum" label="Görünüm" detail="Tema, yazı boyutu, gece modu" onPress={() => router.push('/profil/gorunum')} />
        <ProfilSatiri icon="indir" label="Yedeğim" detail="Kayıtlarını dosyaya kaydet ya da geri yükle" onPress={() => router.push('/profil/yedek')} />
        <ProfilSatiri icon="yardim" label="Yardım ve öneri" detail="Sık sorulanlar, bize yaz" onPress={() => router.push('/profil/yardim')} />
        <ProfilSatiri icon="bilgi" label="Hakkında ve lisanslar" detail="Kaynaklar, gizlilik" onPress={() => router.push('/profil/hakkinda')} last />
      </View>

      <View style={{ padding: 14, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: c.border, gap: 4 }}>
        <Text style={{ fontSize: c.fs(12), fontWeight: '700', letterSpacing: 0.6, color: c.muted }}>SÜRÜM 2'DE</Text>
        <Text style={{ fontSize: c.fs(14), color: c.text }}>Vakit Plus · Bulut yedeği · Ana ekran widget'ı</Text>
      </View>

      <Text style={{ marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
        Sürüm {Constants.expoConfig?.version ?? '1.0.0'} · Vakitler: Diyanet İşleri Başkanlığı
      </Text>
    </ScrollView>
  );
}
