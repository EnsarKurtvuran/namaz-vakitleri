/**
 * Konum ve vakitler: seçili yer ve vakitlerin kaynağı, camideki sabah ezanına göre ayar,
 * vakit takvimi ve "vakit camiyle tutmuyor mu?" yardımı.
 *
 * Vakitler Diyanet'in ilçe ilçe yayımladığı vakitlerdir (src/services/prayerTimesService.ts);
 * camiler de bu vakitlerle ezan okur. Fark çoğunlukla üç yerden gelir: il merkezi seçili olması,
 * sabah ezanının mevsime göre imsaktan sonra okunması ve farklı yöntemle hazırlanmış takvimler.
 */
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { isRamadanDay } from '../../../src/core/calendar';
import { KAYNAK_ADI } from '../../../src/core/prayer';
import { SABAH_EZANI_SECENEKLERI, sabahEzani } from '../../../src/core/scheduler';
import { minutesToHHMM } from '../../../src/core/time';
import { useApp } from '../../../src/state/AppState';
import { Icon } from '../../../src/ui/Icon';
import { Card, Page, sectionTitle } from '../../../src/ui/kit';
import { ProfilSatiri } from '../../../src/ui/ProfilParca';
import { usePalette } from '../../../src/ui/theme';

export default function Vakitler() {
  const c = usePalette();
  const { place, settings, setSettings, getDay, now } = useApp();
  const today = getDay(now.date);
  const dk = settings.sabahEzaniDk ?? 0;
  const ramazanda = isRamadanDay(now.date);
  const ilceYok = place.diyanetId == null;
  const p = { fontSize: c.fs(14), lineHeight: c.fs(21), color: c.text } as const;

  return (
    <Page title="Konum ve vakitler">
      <Card padded style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Icon name="konum" size={22} color={c.accentText} strokeWidth={2.2} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: c.fs(17), fontWeight: '700', color: c.text }}>{place.name}</Text>
            <Text style={{ fontSize: c.fs(13), color: c.muted }}>{KAYNAK_ADI[today.source]}</Text>
          </View>
          <Pressable onPress={() => router.push({ pathname: '/acilis', params: { mod: 'ayar' } })} accessibilityRole="button" style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: c.soft, justifyContent: 'center' }}>
            <Text style={{ fontSize: c.fs(14), fontWeight: '700', color: c.accentText }}>Değiştir</Text>
          </Pressable>
        </View>
        {ilceYok && (
          <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: c.amberText }}>
            İlçe seçili değil; vakitler şimdilik hesapla bulunuyor. Camindeki vakitle tam tutması için ilçeni seç.
          </Text>
        )}
      </Card>

      <View>
        <Text style={sectionTitle(c)}>Sabah ezanı</Text>
        <Card padded style={{ gap: 10 }}>
          <Text style={p}>Camindeki sabah ezanı imsakta mı okunuyor, yoksa daha sonra mı? Sabah bildirimin ona göre çalsın.</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {SABAH_EZANI_SECENEKLERI.map((x) => {
              const on = dk === x;
              return (
                <Pressable
                  key={x}
                  onPress={() => setSettings({ ...settings, sabahEzaniDk: x })}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 22, justifyContent: 'center', backgroundColor: on ? c.accent : c.surface, borderWidth: on ? 0 : 1, borderColor: c.border }}
                >
                  <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: on ? c.onAccent : c.text }}>{x === 0 ? 'İmsakta' : `${x} dk sonra`}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={{ fontSize: c.fs(14), color: c.accentText, fontWeight: '600' }}>
            Bugün sabah bildirimi: {minutesToHHMM(sabahEzani(today, dk, ramazanda))}
            {dk > 0 && !ramazanda ? ` (imsak ${minutesToHHMM(today.times.imsak)})` : ''}
          </Text>
          <Text style={{ fontSize: c.fs(13), lineHeight: c.fs(19), color: c.muted }}>
            Müftülükler sabah ezanını kış aylarında ve Ramazan'da genellikle imsakta, yazın daha geç okutabilir. Ramazan'da bildirim her zaman imsakta çalar; oruç imsakla başlar.
          </Text>
        </Card>
      </View>

      <Card>
        <ProfilSatiri icon="takvim" label="Vakit takvimi" detail="Aylık ve yıllık; PDF olarak paylaş" onPress={() => router.push('/ibadet/takvim')} last />
      </Card>

      <View>
        <Text style={sectionTitle(c)}>Vakit camiyle tutmuyor mu?</Text>
        <Card padded style={{ gap: 10 }}>
          {[
            ['İlçeni kontrol et', 'Diyanet vakitleri ilçe ilçe yayımlar. İl merkezi seçiliyse ilçende birkaç dakika fark olabilir.'],
            ['Sabah ezanını ayarla', 'Sabah ezanı camide imsaktan sonra okunuyorsa yukarıdan camine göre seç.'],
            ['Takvimi karşılaştır', 'Bazı takvimler farklı hesap yöntemi kullanır. Camiler Diyanet vakitleriyle ezan okur; Vakit de Diyanet vakitlerini kullanır.'],
            ['Telefonun saati', 'Telefonun saati ve saat dilimi otomatik olmalı.']
          ].map(([b, m], i) => (
            <View key={b} style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
                <Text style={{ fontSize: c.fs(13), fontWeight: '700', color: c.accentText }}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: c.fs(15), fontWeight: '700', color: c.text }}>{b}</Text>
                <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(20), color: c.muted }}>{m}</Text>
              </View>
            </View>
          ))}
        </Card>
      </View>
    </Page>
  );
}
