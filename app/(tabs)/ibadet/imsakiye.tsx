/**
 * Ramazan imsakiyesi: geri sayım, sahur alarmı, iftar bildirimi, 29/30 günlük tablo, PDF.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { daysUntil, imsakiye, imsakiyeHtml } from '../../../src/core/takvim';
import { KAYNAK_ADI } from '../../../src/core/prayer';
import { formatLongDate } from '../../../src/core/time';
import { sharePdf } from '../../../src/services/device';
import { useApp } from '../../../src/state/AppState';
import { showAlert } from '../../../src/ui/alert';
import { Icon } from '../../../src/ui/Icon';
import { Card, Page, ToggleRow } from '../../../src/ui/kit';
import { usePalette } from '../../../src/ui/theme';

const ILK_SATIR = 9;

export default function Imsakiye() {
  const c = usePalette();
  const { now, place, getDay, settings, setSettings } = useApp();
  const [all, setAll] = useState(false);
  const data = imsakiye(getDay, now.date);
  const source = KAYNAK_ADI[getDay(now.date).source];
  const r = settings.ramazan;
  // Sütun genişlikleri yazı boyutuyla büyür (en büyük yazıda başlıklar bölünmesin).
  const nW = c.fs(34) + 8;
  const tW = c.fs(58) + 6;

  if (!data) {
    return (
      <Page title="Ramazan İmsakiyesi">
        <Card padded>
          <Text style={{ fontSize: c.fs(16), color: c.text }}>Sıradaki Ramazan'ın tarihleri takvime eklenince imsakiye burada görünecek.</Text>
        </Card>
      </Page>
    );
  }

  const inRamadan = now.date >= data.start;
  const todayRow = data.rows.find((x) => x.date === now.date);
  const rows = all || inRamadan ? data.rows : data.rows.slice(0, ILK_SATIR);

  const share = async () => {
    try {
      const html = imsakiyeHtml({ placeName: place.name, hijriYear: data.hijriYear, rows: data.rows, sourceNote: source, appName: 'Vakit' });
      const ok = await sharePdf(html, `imsakiye-${data.hijriYear}.pdf`);
      if (!ok) showAlert('Paylaşılamadı', 'Bu telefonda paylaşım ekranı açılamadı.');
    } catch {
      showAlert('Paylaşılamadı', 'PDF hazırlanırken bir sorun oldu.');
    }
  };

  return (
    <Page
      title="Ramazan İmsakiyesi"
      subtitle={`Ramazan ${data.hijriYear} · ${place.name}`}
      right={
        <Pressable onPress={share} accessibilityRole="button" accessibilityLabel="İmsakiyeyi PDF olarak paylaş" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="paylas" size={20} color={c.accentText} strokeWidth={2} />
        </Pressable>
      }
    >
      <View style={{ backgroundColor: c.accent, borderRadius: 20, paddingVertical: 16, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        {inRamadan && todayRow ? (
          <>
            <View>
              <Text style={{ fontSize: c.fs(14), color: '#CFE5DC' }}>Ramazan'ın</Text>
              <Text style={{ fontSize: c.fs(30), fontWeight: '700', color: c.onAccent }}>{todayRow.n}. günü</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontSize: c.fs(14), color: '#E8F3EE' }}>Bugün iftar</Text>
              <Text style={{ fontSize: c.fs(22), fontWeight: '700', color: '#F4C77C' }}>{todayRow.iftar}</Text>
            </View>
          </>
        ) : (
          <>
            <View>
              <Text style={{ fontSize: c.fs(14), color: '#CFE5DC' }}>Ramazan'a</Text>
              <Text style={{ fontSize: c.fs(30), fontWeight: '700', color: c.onAccent }}>{daysUntil(data.start, now.date)} gün</Text>
            </View>
            <View style={{ alignItems: 'flex-end', flexShrink: 1 }}>
              <Text style={{ fontSize: c.fs(14), color: '#E8F3EE' }}>İlk sahur</Text>
              <Text style={{ fontSize: c.fs(18), fontWeight: '700', color: '#F4C77C', textAlign: 'right' }}>{formatLongDate(data.start).split(' ').slice(0, 3).join(' ')}</Text>
            </View>
          </>
        )}
      </View>

      <Card>
        <ToggleRow
          title="Sahur alarmı"
          detail={`İmsaktan ${r.sahur.beforeMin} dk önce`}
          value={r.sahur.on}
          onChange={(on) => setSettings({ ...settings, ramazan: { ...r, sahur: { ...r.sahur, on } } })}
        />
        <ToggleRow
          title="İftar bildirimi"
          detail="Akşam ezanıyla birlikte"
          value={r.iftar.on}
          onChange={(on) => setSettings({ ...settings, ramazan: { ...r, iftar: { on } } })}
          last
        />
      </Card>

      <Pressable
        onPress={() => router.push('/ibadet/oruc')}
        accessibilityRole="button"
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: c.border, backgroundColor: pressed ? c.soft : c.surface })}
      >
        <Icon name="hilal" size={22} color={c.accentText} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>Oruç takibim</Text>
          <Text style={{ fontSize: c.fs(13), color: c.muted }}>Tuttum / tutamadım, kaza orucu borcu</Text>
        </View>
        <Icon name="ileri" size={18} color={c.muted} strokeWidth={2} />
      </Pressable>

      <Card>
        <View style={{ flexDirection: 'row', backgroundColor: c.dark ? c.divider : '#F0F2EE', paddingVertical: 9, paddingHorizontal: 14 }}>
          <Text style={{ width: nW, fontSize: c.fs(13), fontWeight: '600', color: c.muted }}>Gün</Text>
          <Text style={{ flex: 1, fontSize: c.fs(13), fontWeight: '600', color: c.muted }}>Tarih</Text>
          <Text style={{ width: tW, textAlign: 'right', fontSize: c.fs(13), fontWeight: '600', color: c.muted }}>İmsak</Text>
          <Text style={{ width: tW, textAlign: 'right', fontSize: c.fs(13), fontWeight: '600', color: c.muted }}>İftar</Text>
        </View>
        {rows.map((x) => {
          const today = x.date === now.date;
          return (
            <View
              key={x.date}
              accessibilityLabel={`${x.n}. gün, ${x.label}${x.holy ? ', ' + x.holy : ''}, imsak ${x.imsak}, iftar ${x.iftar}`}
              style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 14, borderTopWidth: 1, borderTopColor: c.divider, backgroundColor: today ? c.soft : x.holy ? (c.dark ? '#2A2416' : '#FDF3E3') : undefined }}
            >
              <Text style={{ width: nW, fontSize: c.fs(15), fontWeight: '600', color: c.text }}>{x.n}</Text>
              <Text style={{ flex: 1, fontSize: c.fs(15), color: c.muted }} numberOfLines={1}>
                {c.fs(15) >= 20 ? x.label.split(' ').slice(0, 2).join(' ') : x.label}
                {x.holy ? <Text style={{ fontWeight: '700', color: c.amberText }}> · {x.holy}</Text> : null}
              </Text>
              <Text style={{ width: tW, textAlign: 'right', fontSize: c.fs(15), color: c.text, fontVariant: ['tabular-nums'] }}>{x.imsak}</Text>
              <Text style={{ width: tW, textAlign: 'right', fontSize: c.fs(15), fontWeight: '700', color: c.accentText, fontVariant: ['tabular-nums'] }}>{x.iftar}</Text>
            </View>
          );
        })}
      </Card>

      {!all && !inRamadan && (
        <Pressable onPress={() => setAll(true)} accessibilityRole="button" style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}>
          <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: c.accentText }}>{data.rows.length} günün tamamını gör</Text>
        </Pressable>
      )}

      <Text style={{ marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
        {source}. Ramazan ve bayram tarihleri Diyanet İşleri Başkanlığı'nın dini günler takviminden.
      </Text>
    </Page>
  );
}
