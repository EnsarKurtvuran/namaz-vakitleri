/**
 * Oruç takibi: Ramazan günleri (tuttum / tutamadım) ve kaza orucu borcu.
 * Mantık: src/core/oruc.ts · Kayıt: orucKaydi (telefonda kalır).
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { holyDaysOn, isRamadanDay, ramadanFor } from '../../../src/core/calendar';
import { gunuDegistir, nafileSayisi, niyetEt, niyettenVazgec, orucOzeti, ramazanGunleri, ramazanOzeti, yaklasanNiyetler } from '../../../src/core/oruc';
import { nafileSebepleri, VARSAYILAN_NAFILE } from '../../../src/core/scheduler';
import { daysUntil } from '../../../src/core/takvim';
import { addDays, formatLongDate } from '../../../src/core/time';
import { useApp } from '../../../src/state/AppState';
import { orucKaydi } from '../../../src/state/kayitlar';
import { Icon } from '../../../src/ui/Icon';
import { Card, Chip, Page } from '../../../src/ui/kit';
import { usePalette } from '../../../src/ui/theme';

export default function OrucTakibi() {
  const c = usePalette();
  const { now } = useApp();
  const [k, setK] = orucKaydi.use();
  const [borcYazi, setBorcYazi] = useState<string | null>(null);
  const r = ramadanFor(now.date);
  const ozet = orucOzeti(k);
  const ramazanda = !!r && r.start <= now.date && now.date <= r.end;
  const ro = r ? ramazanOzeti(k, r) : null;

  return (
    <Page title="Oruç takibi" subtitle={r ? `Ramazan ${r.hijriYear}` : undefined}>
      <Card padded style={{ gap: 10 }}>
        <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.muted }}>Kaza orucu borcum</Text>
        <Text accessibilityLiveRegion="polite" style={{ fontSize: c.fs(40), fontWeight: '700', color: c.text, fontVariant: ['tabular-nums'] }}>
          {ozet.borc} <Text style={{ fontSize: c.fs(18), fontWeight: '600', color: c.muted }}>gün</Text>
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Pressable
            onPress={() => setK((x) => ({ ...x, tutulanKaza: x.tutulanKaza + 1 }))}
            disabled={ozet.borc === 0}
            accessibilityRole="button"
            accessibilityLabel="Bir kaza orucu tuttum"
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingHorizontal: 16, borderRadius: 24, backgroundColor: ozet.borc === 0 ? c.soft : c.accent }}
          >
            <Icon name="tik" size={18} color={ozet.borc === 0 ? c.muted : c.onAccent} strokeWidth={2.4} />
            <Text style={{ fontSize: c.fs(15), fontWeight: '700', color: ozet.borc === 0 ? c.muted : c.onAccent }}>Kaza orucu tuttum</Text>
          </Pressable>
          {k.tutulanKaza > 0 && <Chip label="Geri al" tone="outline" onPress={() => setK((x) => ({ ...x, tutulanKaza: Math.max(0, x.tutulanKaza - 1) }))} />}
        </View>
        <Text style={{ fontSize: c.fs(13), lineHeight: c.fs(19), color: c.muted }}>
          Tutulan kaza: {k.tutulanKaza} · Ramazan'da tutulamayan: {ozet.tutulamayan}
        </Text>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.text }}>Önceki yıllardan kalan</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: c.border, backgroundColor: c.bg }}>
            <TextInput
              value={borcYazi ?? String(k.oncekiBorc)}
              onChangeText={(s) => setBorcYazi(s.replace(/[^0-9]/g, '').slice(0, 5))}
              onBlur={() => {
                if (borcYazi != null) setK((x) => ({ ...x, oncekiBorc: Math.min(20000, Number(borcYazi) || 0) }));
                setBorcYazi(null);
              }}
              keyboardType="number-pad"
              accessibilityLabel="Önceki yıllardan kalan kaza orucu, gün"
              style={{ flex: 1, fontSize: c.fs(17), color: c.text, paddingVertical: 10 }}
            />
            <Text style={{ fontSize: c.fs(14), color: c.muted }}>gün</Text>
          </View>
        </View>
      </Card>

      <NiyetKarti />

      {r && ro ? (
        <Card padded style={{ gap: 12 }}>
          <View>
            <Text style={{ fontSize: c.fs(17), fontWeight: '700', color: c.text }}>Ramazan {r.hijriYear}</Text>
            <Text style={{ fontSize: c.fs(13), color: c.muted }}>
              {formatLongDate(r.start)} – {formatLongDate(r.end)}
              {!ramazanda && now.date < r.start ? ` · ${daysUntil(r.start, now.date)} gün var` : ''}
            </Text>
          </View>
          <View accessibilityRole="list" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {ramazanGunleri(r).map((d, i) => {
              const v = k.gunler[d];
              const gelecek = d > now.date;
              const bugun = d === now.date;
              const zemin = v === 'tuttum' ? c.accent : v === 'tutamadim' ? c.amber : c.surface;
              const yazi = v === 'tuttum' ? c.onAccent : v === 'tutamadim' ? '#14201B' : gelecek ? c.muted : c.text;
              return (
                <Pressable
                  key={d}
                  disabled={gelecek}
                  onPress={() => setK((x) => gunuDegistir(x, d))}
                  accessibilityRole="button"
                  accessibilityLabel={`Ramazan'ın ${i + 1}. günü, ${formatLongDate(d)}: ${v === 'tuttum' ? 'tuttum' : v === 'tutamadim' ? 'tutamadım' : 'işaretsiz'}`}
                  style={{
                    width: 44,
                    height: 48,
                    borderRadius: 12,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: zemin,
                    borderWidth: bugun ? 2 : 1,
                    borderColor: bugun ? c.accentText : c.border,
                    opacity: gelecek ? 0.45 : 1
                  }}
                >
                  <Text style={{ fontSize: c.fs(15), fontWeight: '700', color: yazi }}>{i + 1}</Text>
                  {v && <Text style={{ fontSize: 10, color: yazi }}>{v === 'tuttum' ? 'tuttum' : 'kaza'}</Text>}
                </Pressable>
              );
            })}
          </View>
          <Text style={{ fontSize: c.fs(13), lineHeight: c.fs(19), color: c.muted }}>
            Güne dokun: bir kez "tuttum", iki kez "tutamadım" (kaza borcuna eklenir), üç kez boş. Bu Ramazan: {ro.tutulan} tuttum, {ro.tutulamayan} tutamadım.
          </Text>
        </Card>
      ) : (
        <Card padded>
          <Text style={{ fontSize: c.fs(15), color: c.text }}>Sıradaki Ramazan'ın tarihleri takvime eklenince günler burada görünecek.</Text>
        </Card>
      )}

      <Card padded style={{ gap: 4 }}>
        <Text style={{ fontSize: c.fs(16), fontWeight: '700', color: c.text }}>Kimler sonra tutar?</Text>
        <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.muted }}>
          Hastalık, yolculuk, hamilelik, emzirme ve kadınların özel günleri yüzünden tutulamayan oruçlar, Ramazan'dan sonra gün gün kaza edilir. Oruç tutamayacak kadar yaşlı ya da iyileşme umudu olmayan hasta olanlar her gün için fidye verir.
        </Text>
        <View style={{ marginTop: 6, flexDirection: 'row' }}>
          <Chip label="Fidye hesapla" onPress={() => router.push({ pathname: '/ibadet/rehber/zekat', params: { sekme: 'fidye' } })} />
        </View>
      </Card>
    </Page>
  );
}

/** Yarın oruç tutacağım: niyet edilince o gecenin sahur alarmı kurulur */
function NiyetKarti() {
  const c = usePalette();
  const { now, settings, getDay } = useApp();
  const [k, setK] = orucKaydi.use();
  const yarin = addDays(now.date, 1);
  const ramazanda = isRamadanDay(yarin);
  const bayram = holyDaysOn(yarin).some((h) => h.kind === 'bayram');
  const yaklasan = yaklasanNiyetler(k, now.date);
  const sebep = nafileSebepleri(yarin, { ...(settings.nafile ?? VARSAYILAN_NAFILE), pazartesiPersembe: true, arefeAsure: true, eyyamiBiz: true, sevval: true }, undefined, k.niyetler);
  const yil = Number(now.date.slice(0, 4));
  const sahurDk = settings.ramazan.sahur.beforeMin > 0 ? settings.ramazan.sahur.beforeMin : 45;
  const imsak = getDay(yarin).times.imsak;
  const saat = (m: number) => `${String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, '0')}.${String(((m % 60) + 60) % 60).padStart(2, '0')}`;

  return (
    <Card padded style={{ gap: 10 }}>
      <Text accessibilityRole="header" style={{ fontSize: c.fs(17), fontWeight: '700', color: c.text }}>
        Yarın oruç tutacak mısın?
      </Text>
      {ramazanda ? (
        <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }}>Yarın Ramazan; sahur alarmı İmsakiye ayarlarından gelir.</Text>
      ) : bayram ? (
        <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }}>Yarın bayram; bayram günlerinde oruç tutulmaz.</Text>
      ) : k.niyetler[yarin] ? (
        <View style={{ gap: 6 }}>
          <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.text }}>
            Yarın için {k.niyetler[yarin] === 'kaza' ? 'kaza' : 'nafile'} oruca niyet ettin. Sahur alarmı {saat(imsak - sahurDk)}'de çalacak (imsak {saat(imsak)}).
          </Text>
          <View style={{ flexDirection: 'row' }}>
            <Chip label="Vazgeç" tone="outline" onPress={() => setK((x) => niyettenVazgec(x, yarin))} />
          </View>
        </View>
      ) : (
        <>
          {sebep.length > 0 && <Text style={{ fontSize: c.fs(14), color: c.accentText, fontWeight: '600' }}>Yarın {sebep.join(' · ')}</Text>}
          <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }}>Niyet edersen bu gece imsaktan {sahurDk} dk önce sahur alarmı çalar.</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Pressable
              onPress={() => setK((x) => niyetEt(x, yarin, 'nafile'))}
              accessibilityRole="button"
              style={{ minHeight: 48, paddingHorizontal: 16, borderRadius: 24, backgroundColor: c.accent, justifyContent: 'center' }}
            >
              <Text style={{ fontSize: c.fs(15), fontWeight: '700', color: c.onAccent }}>Nafile oruca niyet ettim</Text>
            </Pressable>
            <Pressable
              onPress={() => setK((x) => niyetEt(x, yarin, 'kaza'))}
              accessibilityRole="button"
              style={{ minHeight: 48, paddingHorizontal: 16, borderRadius: 24, borderWidth: 1, borderColor: c.accentText, justifyContent: 'center' }}
            >
              <Text style={{ fontSize: c.fs(15), fontWeight: '700', color: c.accentText }}>Kaza orucuna niyet ettim</Text>
            </Pressable>
          </View>
        </>
      )}
      {yaklasan.filter((y) => y.tarih !== yarin).length > 0 && (
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.text }}>Niyetlerim</Text>
          {yaklasan
            .filter((y) => y.tarih !== yarin)
            .map((y) => (
              <View key={y.tarih} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ flex: 1, fontSize: c.fs(14), color: c.muted }}>
                  {formatLongDate(y.tarih)} · {y.tur === 'kaza' ? 'kaza' : 'nafile'}
                </Text>
                <Chip label="Vazgeç" tone="outline" onPress={() => setK((x) => niyettenVazgec(x, y.tarih))} />
              </View>
            ))}
        </View>
      )}
      <Text style={{ fontSize: c.fs(13), color: c.muted }}>Bu yıl tuttuğun nafile oruç: {nafileSayisi(k, yil, now.date)}</Text>
    </Card>
  );
}
