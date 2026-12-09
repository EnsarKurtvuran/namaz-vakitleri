/**
 * Bildirim ayarları: önizleme, namaz vakitleri, diğer bildirimler ve
 * "tam vaktinde gelsin" kontrol listesi.
 */
import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { ExtraId, HatirlatmaSesi, NafileAyari, VARSAYILAN_CUMA, VARSAYILAN_NAFILE } from '../../../src/core/scheduler';
import { minutesToHHMM } from '../../../src/core/time';
import {
  hasExactAlarmPermission,
  hasNotificationPermission,
  requestExactAlarmPermission,
  requestPermission,
  sendTestNotification
} from '../../../src/services/notifications';
import { FCM_KONU } from '../../../src/services/fcm';
import { EZAN_SESI, sendTestEzan, sendTestZil, TAM_EZAN } from '../../../src/services/notifications';
import { KEYS, loadJson } from '../../../src/services/storage';
import { useApp } from '../../../src/state/AppState';
import { showAlert } from '../../../src/ui/alert';
import { Icon } from '../../../src/ui/Icon';
import { Card, Chip, Page, sectionTitle, ToggleRow } from '../../../src/ui/kit';
import { summarizePrayers } from '../../../src/ui/PrayerNotificationList';
import { usePalette } from '../../../src/ui/theme';


const EXTRAS: { id: ExtraId; name: string; when: (at: number) => string }[] = [
  { id: 'sabahDuasi', name: 'Sabah duası', when: (at) => `Her gün ${minutesToHHMM(at)}` },
  { id: 'cumaMesaji', name: 'Cuma mesajı', when: (at) => `Cuma ${minutesToHHMM(at)}` },
  { id: 'gununHadisi', name: 'Günün hadisi', when: (at) => `Her gün ${minutesToHHMM(at)}` },
  { id: 'dinGunleri', name: 'Kandil ve dini günler', when: (at) => `Bir gün önce, ${minutesToHHMM(at)}` }
];

export default function Bildirimler() {
  const c = usePalette();
  const { settings, setSettings, getDay, now, refreshNotifications } = useApp();
  const [perm, setPerm] = useState<{ notif: boolean; alarm: boolean } | null>(null);
  const [prayed, setPrayed] = useState(false);

  const check = useCallback(() => {
    Promise.all([hasNotificationPermission(), hasExactAlarmPermission()]).then(([notif, alarm]) => setPerm({ notif, alarm }));
  }, []);
  useFocusEffect(check);

  const aksam = minutesToHHMM(getDay(now.date).times.aksam);

  const fixNotif = async () => {
    const ok = await requestPermission();
    if (ok) await refreshNotifications();
    else showAlert('Bildirim izni kapalı', 'Telefonun Ayarlar › Bildirimler bölümünden Vakit için izni açabilirsin.');
    check();
  };
  const fixAlarm = async () => {
    await requestExactAlarmPermission();
    check();
  };
  const test = async () => {
    if (Platform.OS === 'web') return showAlert('Deneme bildirimi', 'Tarayıcı önizlemesinde bildirim gönderilemez; telefonda dene.');
    if (!perm?.notif) return fixNotif();
    await sendTestNotification();
    showAlert('Deneme bildirimi', '5 saniye içinde gelecek. Telefonu kilitleyip bekleyebilirsin.');
  };

  const Line = ({ ok, text, onFix }: { ok: boolean; text: string; onFix?: () => void }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 32 }}>
      <Icon name={ok ? 'tik' : 'uyari'} size={18} color={ok ? c.accentText : c.amberText} strokeWidth={2.4} />
      <Text style={{ flex: 1, fontSize: c.fs(14), color: c.text }}>{text}</Text>
      {onFix && (
        <Pressable onPress={onFix} accessibilityRole="button" accessibilityLabel={`${text}: düzelt`} hitSlop={8}>
          <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.accentText }}>Düzelt</Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <Page title="Uyarılar ve sesler">
      <View>
        <Text style={sectionTitle(c)}>Bildirim böyle görünür</Text>
        <Card padded style={{ borderRadius: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Svg width={20} height={20} viewBox="0 0 32 32" fill="none">
              <Rect width={32} height={32} rx={9} fill={c.accent} />
              <Path d="M10 24V15a6 6 0 0 1 12 0v9" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
              <Path d="M16 9V6" stroke={c.amber} strokeWidth={2.4} strokeLinecap="round" />
            </Svg>
            <Text style={{ fontSize: 12, fontWeight: '600', color: c.muted, letterSpacing: 0.3 }}>VAKİT</Text>
            <Text style={{ fontSize: 12, color: c.muted }}>· şimdi</Text>
          </View>
          <Text style={{ marginTop: 6, fontSize: c.fs(16), fontWeight: '700', color: c.text }}>Akşam ezanı · {aksam}</Text>
          <Text style={{ marginTop: 2, fontSize: c.fs(14), color: c.muted }}>Akşam namazının vakti girdi.</Text>
          <View style={{ marginTop: 10, flexDirection: 'row', gap: 8 }}>
            <Pressable
              onPress={() => setPrayed((p) => !p)}
              accessibilityRole="button"
              accessibilityState={{ selected: prayed }}
              style={{ flex: 1, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: prayed ? c.soft : c.accent, borderWidth: prayed ? 2 : 0, borderColor: c.accentText }}
            >
              <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: prayed ? c.accentText : c.onAccent }}>{prayed ? 'Takibe işlendi' : 'Kıldım'}</Text>
            </Pressable>
            <View style={{ flex: 1, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.dark ? c.border : '#D5D9D3' }}>
              <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.text }}>15 dk sonra</Text>
            </View>
          </View>
        </Card>
        <Text style={{ marginTop: 6, marginHorizontal: 4, fontSize: c.fs(12), color: c.muted }}>"Kıldım"a basınca namaz uygulamayı açmadan takibe işlenir.</Text>
      </View>

      <View>
        <Text style={{ marginLeft: 4, marginBottom: 8, fontSize: c.fs(16), fontWeight: '700', color: c.text }}>Ezan sesi</Text>
        <Card>
          <View style={{ paddingHorizontal: 14, paddingTop: 12, paddingBottom: 6, gap: 4 }}>
            <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.text }}>
              {!EZAN_SESI
                ? 'Ezan kaydı henüz eklenmedi; şimdilik vakit girince telefonun bildirim sesi çalar.'
                : TAM_EZAN
                  ? 'Vakit girince tam ezan okunur. Ses uygulamanın içinde; internet gerekmez.'
                  : 'Vakit girince ezanın ilk 30 saniyesi okunur (iPhone daha uzun bildirim sesi çalmaz).'}
            </Text>
            <Text style={{ fontSize: c.fs(13), lineHeight: c.fs(19), color: c.muted }}>Susturmak için bildirimi kaydır ya da "Sustur"a dokun.</Text>
          </View>
          <ToggleRow
            title="Vakitte ezan okunsun"
            detail={settings.ezanKapali ? 'Kapalı: vakit girince kısa uyarı sesi çalar' : 'Açık: vakit girince ezan okunur'}
            value={!settings.ezanKapali}
            onChange={(on) => setSettings({ ...settings, ezanKapali: !on })}
            last={Platform.OS === 'ios' || !!settings.ezanKapali}
          />
          {Platform.OS !== 'ios' && !settings.ezanKapali && (
            <ToggleRow
              title="Sessizdeyken de ezan oku"
              detail="Telefon sessiz moddayken alarm sesiyle okur"
              value={!!settings.ezanSessizde}
              onChange={(on) => setSettings({ ...settings, ezanSessizde: on })}
              last
            />
          )}
        </Card>
        <View style={{ marginTop: 8, flexDirection: 'row', gap: 8 }}>
          <Chip
            label="Ezanı dene"
            onPress={async () => {
              if (Platform.OS === 'web') return showAlert('Ezanı dene', 'Tarayıcı önizlemesinde ses çalınamaz; telefonda dene.');
              if (!perm?.notif) return fixNotif();
              await sendTestEzan(!!settings.ezanSessizde);
              showAlert('Ezan denemesi', '5 saniye içinde çalacak. Telefonu kilitleyip bekleyebilirsin.');
            }}
          />
        </View>
      </View>

      <Pressable
        onPress={() => router.push('/profil/vakit-bildirimleri')}
        accessibilityRole="button"
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>Namaz vakitleri</Text>
          <Text style={{ fontSize: c.fs(13), color: c.muted }}>{summarizePrayers(settings)}</Text>
        </View>
        <Icon name="ileri" size={20} color={c.muted} strokeWidth={2} />
      </Pressable>

      <OrucVeCuma />

      <View>
        <Text style={{ marginLeft: 4, marginBottom: 8, fontSize: c.fs(16), fontWeight: '700', color: c.text }}>Hatırlatma sesi</Text>
        <Card padded style={{ gap: 10 }}>
          <Text style={{ fontSize: c.fs(13), lineHeight: c.fs(19), color: c.muted }}>Vakitten önce, Cuma, oruç ve günlük hatırlatmalarda çalar. Ezan ayrı.</Text>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(
              [
                ['zil', 'Yumuşak zil'],
                ['kisa', 'Kısa uyarı'],
                ['sessiz', 'Sessiz']
              ] as [HatirlatmaSesi, string][]
            ).map(([id, ad]) => {
              const on = (settings.hatirlatmaSesi ?? 'zil') === id;
              return <Chip key={id} label={on ? `✓ ${ad}` : ad} tone={on ? 'soft' : 'outline'} accessibilityLabel={`${ad}${on ? ', seçili' : ''}`} onPress={() => setSettings({ ...settings, hatirlatmaSesi: id })} />;
            })}
            <Chip
              label="Zili dene"
              tone="outline"
              onPress={async () => {
                if (Platform.OS === 'web') return showAlert('Zili dene', 'Tarayıcı önizlemesinde ses çalınamaz; telefonda dene.');
                if (!perm?.notif) return fixNotif();
                await sendTestZil();
              }}
            />
          </View>
        </Card>
      </View>

      <View>
        <Text style={{ marginLeft: 4, marginBottom: 8, fontSize: c.fs(16), fontWeight: '700', color: c.text }}>Diğer bildirimler</Text>
        <Card>
          {EXTRAS.map((x, i) => (
            <ToggleRow
              key={x.id}
              title={x.name}
              detail={x.when(settings.extras[x.id].at)}
              value={settings.extras[x.id].on}
              onChange={(on) => setSettings({ ...settings, extras: { ...settings.extras, [x.id]: { ...settings.extras[x.id], on } } })}
              last={i === EXTRAS.length - 1}
            />
          ))}
        </Card>
        <Text style={{ marginTop: 6, marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
          Namaz vakitleri dışında günde en fazla 2 hatırlatma gelir. Sahur ve iftar ayarları İmsakiye ekranında.
        </Text>
      </View>

      <UzaktanHatirlatici />

      <Card padded>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
          <Text style={{ fontSize: c.fs(16), fontWeight: '700', color: c.text }}>Tam vaktinde gelsin</Text>
          <Chip label="Deneme gönder" onPress={test} />
        </View>
        {Platform.OS === 'web' ? (
          <Text style={{ fontSize: c.fs(14), color: c.muted }}>Bu bölüm telefonda çalışır.</Text>
        ) : perm ? (
          <>
            <Line ok={perm.notif} text={perm.notif ? 'Bildirim izni açık' : 'Bildirim izni kapalı'} onFix={perm.notif ? undefined : fixNotif} />
            {Platform.OS === 'android' && <Line ok={perm.alarm} text={perm.alarm ? 'Alarm izni açık' : 'Alarm izni kapalı: ezan gecikebilir'} onFix={perm.alarm ? undefined : fixAlarm} />}
            {Platform.OS === 'android' && <Line ok={false} text="Pil tasarrufu ezanı geciktirebilir" onFix={() => router.push('/profil/pil')} />}
          </>
        ) : null}
        <Pressable onPress={() => router.push('/profil/pil')} accessibilityRole="button" style={{ marginTop: 6, minHeight: 40, justifyContent: 'center' }}>
          <Text style={{ fontSize: c.fs(15), fontWeight: '700', color: c.accentText }}>Telefonuma göre adım adım ayarlar ›</Text>
        </Pressable>
      </Card>
    </Page>
  );
}

/** Firebase'den gelen zikir ve Kur'an hatırlatıcılarının durumu; deneme için cihaz kodunu kopyalar. */
function UzaktanHatirlatici() {
  const c = usePalette();
  const [token, setToken] = useState<string | null>(null);
  const firebaseVar = !!(Constants.expoConfig?.extra as { firebase?: boolean } | undefined)?.firebase;
  useEffect(() => {
    loadJson<string | null>(KEYS.fcmToken, null).then(setToken);
  }, []);
  if (Platform.OS === 'web') return null;
  return (
    <View>
      <Text style={{ marginLeft: 4, marginBottom: 8, fontSize: c.fs(16), fontWeight: '700', color: c.text }}>Zikir ve Kur'an hatırlatıcıları</Text>
      <Card padded>
        <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: c.text }}>
          {token
            ? 'Açık. Ara sıra gönderilen genel hatırlatmalar bu telefona gelir.'
            : firebaseVar
              ? 'Hazırlanıyor. Bildirim izni açıksa birkaç saniye içinde açılır.'
              : 'Bu sürümde kapalı (Firebase henüz eklenmedi).'}
        </Text>
        <Text style={{ marginTop: 6, fontSize: c.fs(12), color: c.muted }}>
          Ezan sesi: {EZAN_SESI ? 'özel ezan sesi' : 'telefonun bildirim sesi'} · Konu: {FCM_KONU}
        </Text>
        {token && (
          <View style={{ marginTop: 10, alignItems: 'flex-start' }}>
            <Chip
              label="Deneme kodunu kopyala"
              onPress={async () => {
                await Clipboard.setStringAsync(token);
                showAlert('Kopyalandı', "Firebase panelinde \"Test mesajı gönder\" kısmına yapıştırabilirsin.");
              }}
            />
          </View>
        )}
      </Card>
    </View>
  );
}

/** Cuma namazı ve nafile oruç hatırlatmaları */
function OrucVeCuma() {
  const c = usePalette();
  const { settings, setSettings } = useApp();
  const cuma = settings.cumaNamazi ?? VARSAYILAN_CUMA;
  const n = settings.nafile ?? VARSAYILAN_NAFILE;
  const setN = (x: Partial<NafileAyari>) => setSettings({ ...settings, nafile: { ...n, ...x } });
  const NAFILE: { id: keyof Omit<NafileAyari, 'at'>; ad: string; detay: string }[] = [
    { id: 'pazartesiPersembe', ad: 'Pazartesi ve Perşembe', detay: 'Pazar ve Çarşamba akşamı sorar' },
    { id: 'arefeAsure', ad: 'Arefe ve Aşure', detay: "Kurban arefesi, Aşure ve bir önceki gün" },
    { id: 'eyyamiBiz', ad: 'Eyyâm-ı bîz', detay: 'Hicrî ayların 13, 14 ve 15. günleri' },
    { id: 'sevval', ad: "Şevval'in 6 günü", detay: "Bayramdan sonra, 6 güne niyet edene kadar" }
  ];
  return (
    <>
      <View>
        <Text style={{ marginLeft: 4, marginBottom: 8, fontSize: c.fs(16), fontWeight: '700', color: c.text }}>Cuma namazı</Text>
        <Card>
          <ToggleRow
            title="Cuma namazını hatırlat"
            detail={cuma.on ? `Cuma ezanından ${cuma.beforeMin} dk önce` : 'Kapalı'}
            value={cuma.on}
            onChange={(on) => setSettings({ ...settings, cumaNamazi: { ...cuma, on } })}
            last={!cuma.on}
          />
          {cuma.on && (
            <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 14, paddingBottom: 12 }}>
              {[30, 45, 60].map((dk) => (
                <Chip key={dk} label={cuma.beforeMin === dk ? `✓ ${dk} dk` : `${dk} dk`} tone={cuma.beforeMin === dk ? 'soft' : 'outline'} onPress={() => setSettings({ ...settings, cumaNamazi: { on: true, beforeMin: dk } })} />
              ))}
            </View>
          )}
        </Card>
      </View>

      <View>
        <Text style={{ marginLeft: 4, marginBottom: 8, fontSize: c.fs(16), fontWeight: '700', color: c.text }}>Nafile oruç</Text>
        <Card>
          {NAFILE.map((x, i) => (
            <ToggleRow key={x.id} title={x.ad} detail={x.detay} value={n[x.id]} onChange={(on) => setN({ [x.id]: on })} last={i === NAFILE.length - 1} />
          ))}
        </Card>
        <View style={{ marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Text style={{ fontSize: c.fs(14), color: c.muted }}>Akşam sorulacağı saat:</Text>
          {[20, 21, 22].map((saat) => (
            <Chip key={saat} label={n.at === saat * 60 ? `✓ ${saat}.00` : `${saat}.00`} tone={n.at === saat * 60 ? 'soft' : 'outline'} onPress={() => setN({ at: saat * 60 })} />
          ))}
        </View>
        <Text style={{ marginTop: 6, marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
          Bir akşam önce "Yarın oruç tutmak ister misin?" diye sorar. "Niyet ettim"e basarsan o gece sahur alarmı kurulur. Oruç takibi ekranından da niyet edebilirsin. Ramazan'da ve bayram günlerinde sormaz.
        </Text>
      </View>
    </>
  );
}
