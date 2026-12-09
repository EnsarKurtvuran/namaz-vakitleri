/**
 * Bugün: sıradaki vakit, bağlama göre kart (yarın nafile oruç günüyse niyet), kıldım işaretli
 * vakit kutucukları, kaza kartı ve günün içerikleri. Araçlar ortadaki İbadet sekmesinde.
 */
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatHijri, hijriDate, holyDaysOn, isRamadanDay, yakinKandil } from '../../../src/core/calendar';
import { niyetEt } from '../../../src/core/oruc';
import { nafileSebepleri, sabahEzani, VARSAYILAN_NAFILE } from '../../../src/core/scheduler';
import { cumaDurumu } from '../../../src/core/cuma';
import { findNextPrayer, hasEntered, PRAYER_IDS, PRAYER_NAMES, PRAYER_TO_NAMAZ } from '../../../src/core/prayer';
import { addDays, formatLongDate, formatRemaining, minutesToHHMM } from '../../../src/core/time';
import { useApp } from '../../../src/state/AppState';
import { gorevTamamla, orucKaydi, orucKartiKaydi } from '../../../src/state/kayitlar';
import { Icon, IconName } from '../../../src/ui/Icon';
import { KazaKarti } from '../../../src/ui/KazaKarti';
import { usePalette } from '../../../src/ui/theme';

const STORIES: { label: string; icon: IconName }[] = [
  { label: 'Günün ayeti', icon: 'ayet' },
  { label: 'Günün hadisi', icon: 'hadis' },
  { label: 'Günün sözü', icon: 'soz' }
];

export default function Bugun() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { now, place, getDay, tracking, dispatch, settings } = useApp();
  const today = getDay(now.date);
  // Camideki sabah ezanı imsaktan sonra okunuyorsa (ayar: Profil › Konum ve vakitler)
  const camideSabah = (settings.sabahEzaniDk ?? 0) > 0 && !isRamadanDay(now.date) ? sabahEzani(today, settings.sabahEzaniDk, false) : null;
  const next = findNextPrayer(now.date, now.minutes, getDay);
  // Dördüncü hikâye: yakında kandil varsa kandil mesajı; Perşembe akşamından Cuma akşamına kadar Cuma mesajı
  const kandil = yakinKandil(now.date);
  const cuma = cumaDurumu(now.date, now.minutes, today.times.aksam);
  const hikayeler = kandil ? [...STORIES, { label: 'Kandil mesajı', icon: 'cuma' as IconName }] : cuma.acik ? [...STORIES, { label: 'Cuma mesajı', icon: 'cuma' as IconName }] : STORIES;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 16, gap: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Pressable onPress={() => router.push('/profil/vakitler')} accessibilityRole="button" accessibilityLabel={`Konum: ${place.name}. Konum ve vakit ayarları`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}>
            <Icon name="konum" size={18} color={c.accentText} strokeWidth={2.2} />
            <Text style={{ fontSize: c.fs(18), fontWeight: '700', color: c.text }}>{place.name}</Text>
          </Pressable>
          <Text style={{ marginTop: 2, fontSize: c.fs(14), color: c.muted }}>
            {formatLongDate(now.date)} · {formatHijri(hijriDate(now.date))}
          </Text>
        </View>
        <Pressable onPress={() => router.push('/takip/agac')} accessibilityRole="button" accessibilityLabel="Ağacım" style={{ alignItems: 'center', gap: 2 }}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="agac" size={26} color={c.accentText} />
          </View>
          <Text style={{ fontSize: 12, fontWeight: '600', color: c.accentText }}>Ağacım</Text>
        </Pressable>
      </View>

      {next && (
        <View accessibilityLabel={`Sıradaki vakit ${PRAYER_NAMES[next.id]}, ${minutesToHHMM(next.minutes)}, ${formatRemaining(next.remaining)} kaldı`} style={{ backgroundColor: c.accent, borderRadius: 20, padding: 16, paddingHorizontal: 18 }}>
          <Text style={{ fontSize: c.fs(14), fontWeight: '500', color: '#CFE5DC' }}>Sıradaki vakit</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 2 }}>
            <Text style={{ fontSize: c.fs(32), fontWeight: '700', color: c.onAccent }}>{PRAYER_NAMES[next.id]}</Text>
            <Text style={{ fontSize: c.fs(32), fontWeight: '700', color: c.onAccent, fontVariant: ['tabular-nums'] }}>{minutesToHHMM(next.minutes)}</Text>
          </View>
          <Text style={{ marginTop: 2, fontSize: c.fs(16), color: '#E8F3EE' }}>
            <Text style={{ fontWeight: '700', color: '#F4C77C' }}>{formatRemaining(next.remaining)}</Text> kaldı
          </Text>
          <View style={{ marginTop: 12, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.18)' }}>
            <View style={{ width: `${Math.round(next.progress * 100)}%` as `${number}%`, height: 6, borderRadius: 3, backgroundColor: c.amber }} />
          </View>
        </View>
      )}
      {today.source !== 'diyanet' && (
        <Text style={{ marginTop: -6, fontSize: c.fs(12), color: c.muted }}>Vakitler şimdilik Diyanet yöntemiyle hesaplanıyor; resmî Diyanet verisi inince kesinleşir.</Text>
      )}

      <OrucNiyetKarti />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {PRAYER_IDS.map((id) => {
          const namaz = PRAYER_TO_NAMAZ[id];
          const entered = hasEntered(today, id, now.date, now.minutes);
          const canMark = !!namaz && entered;
          const done = !!namaz && !!tracking.days[now.date]?.[namaz];
          const isNext = next?.id === id && next.date === now.date;
          return (
            <Pressable
              key={id}
              disabled={!canMark}
              onPress={() => {
                if (!namaz) return;
                if (!tracking.days[now.date]?.[namaz]) gorevTamamla('namazIsaret', now.date);
                dispatch({ type: 'toggle', date: now.date, namaz });
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: done, disabled: !canMark }}
              accessibilityLabel={`${PRAYER_NAMES[id]} ${minutesToHHMM(today.times[id])}${canMark ? (done ? ', kıldım' : ', kıldım olarak işaretle') : ''}`}
              style={{
                width: '31.5%',
                flexGrow: 1,
                alignItems: 'center',
                gap: 2,
                paddingVertical: 10,
                borderRadius: 14,
                backgroundColor: isNext ? c.soft : c.surface,
                borderWidth: isNext ? 2 : 1,
                borderColor: isNext ? c.accentText : c.border
              }}
            >
              <Text style={{ fontSize: c.fs(14), fontWeight: '500', color: c.muted }}>{PRAYER_NAMES[id]}</Text>
              <Text style={{ fontSize: c.fs(20), fontWeight: '700', color: c.text, fontVariant: ['tabular-nums'] }}>{minutesToHHMM(today.times[id])}</Text>
              {id === 'imsak' && camideSabah != null && (
                <Text style={{ fontSize: c.fs(12), color: c.muted }}>Camide {minutesToHHMM(camideSabah)}</Text>
              )}
              {canMark && (
                <View
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: done ? c.accentText : c.surface,
                    borderWidth: done ? 0 : 1.5,
                    borderColor: c.muted
                  }}
                >
                  {done && <Icon name="tik" size={12} color={c.dark ? c.bg : '#FFFFFF'} strokeWidth={3.4} />}
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      <KazaKarti />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
        {hikayeler.map((s, i) => (
          <Pressable key={s.label} onPress={() => router.push({ pathname: '/paylas', params: { sekme: String(i) } })} accessibilityRole="button" style={{ width: 74, alignItems: 'center', gap: 6 }}>
            <View style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: c.amber, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={s.icon} size={26} color={c.accentText} />
              </View>
            </View>
            <Text style={{ fontSize: c.fs(13), fontWeight: '500', color: c.text, textAlign: 'center' }}>{s.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

    </ScrollView>
  );
}

/**
 * Yarın, kullanıcının açtığı nafile oruç günlerinden biriyse (Pazartesi-Perşembe, Arefe, Aşure...)
 * niyet kartı. "Niyet ettim" sahur alarmını kurar; "Bu sefer değil" kartı o gün için gizler.
 */
function OrucNiyetKarti() {
  const c = usePalette();
  const { now, settings, getDay } = useApp();
  const [k, setK] = orucKaydi.use();
  const [gizli, setGizli] = orucKartiKaydi.use();
  const yarin = addDays(now.date, 1);
  const ayar = settings.nafile ?? VARSAYILAN_NAFILE;
  if (gizli === now.date || isRamadanDay(yarin) || holyDaysOn(yarin).some((h) => h.kind === 'bayram')) return null;
  const sebep = nafileSebepleri(yarin, ayar, undefined, k.niyetler);
  const niyet = k.niyetler[yarin];
  if (sebep.length === 0 && !niyet) return null;
  const sahurDk = settings.ramazan.sahur.beforeMin > 0 ? settings.ramazan.sahur.beforeMin : 45;
  const sahur = minutesToHHMM(((getDay(yarin).times.imsak - sahurDk) % 1440 + 1440) % 1440);
  return (
    <View style={{ backgroundColor: c.surface, borderRadius: 18, borderWidth: 1, borderColor: c.border, padding: 14, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="hilal" size={20} color={c.accentText} />
        </View>
        <Text style={{ flex: 1, fontSize: c.fs(16), fontWeight: '700', color: c.text }}>{sebep.length > 0 ? `Yarın ${sebep.join(' · ')}` : 'Yarın oruçlusun'}</Text>
      </View>
      {niyet ? (
        <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }}>
          {niyet === 'kaza' ? 'Kaza' : 'Nafile'} oruca niyet ettin; sahur alarmı {sahur}'de çalacak.
        </Text>
      ) : (
        <>
          <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }}>Oruca niyet edersen sahur alarmı {sahur}'de çalar.</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={() => setK((x) => niyetEt(x, yarin, 'nafile'))} accessibilityRole="button" style={{ minHeight: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: c.accent, justifyContent: 'center' }}>
              <Text style={{ fontSize: c.fs(15), fontWeight: '700', color: c.onAccent }}>Niyet ettim</Text>
            </Pressable>
            <Pressable onPress={() => setGizli(now.date)} accessibilityRole="button" style={{ minHeight: 44, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: c.border, justifyContent: 'center' }}>
              <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: c.text }}>Bu sefer değil</Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}
