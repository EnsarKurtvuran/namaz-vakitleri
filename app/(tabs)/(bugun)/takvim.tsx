/**
 * Vakit takvimi: aylık (gün gün, kandiller işaretli) ve yıllık (her ayın 1'i).
 * PDF olarak paylaşma ve yazdırma; PDF'te seçili ayın ya da yılın tamamı vardır.
 */
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AY_KISA, calendarHtml, monthLabel, monthRows, PdfMonth, TakvimRow, yearSummary } from '../../../src/core/takvim';
import { parseDateKey } from '../../../src/core/time';
import { printHtml, sharePdf } from '../../../src/services/device';
import { useApp } from '../../../src/state/AppState';
import { showAlert } from '../../../src/ui/alert';
import { Icon } from '../../../src/ui/Icon';
import { Card, Page, PrimaryButton, SecondaryButton, Segment } from '../../../src/ui/kit';
import { usePalette } from '../../../src/ui/theme';

type View_ = 'ay' | 'yil';
const COLS = ['İmsak', 'Güneş', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'];

export default function Takvim() {
  const c = usePalette();
  const { now, place, getDay } = useApp();
  const today = parseDateKey(now.date);
  const [view, setView] = useState<View_>('ay');
  const [ym, setYm] = useState({ year: today.year, month: today.month });
  const [year, setYear] = useState(today.year);

  const rows: TakvimRow[] = useMemo(
    () => (view === 'ay' ? monthRows(getDay, ym.year, ym.month) : yearSummary(getDay, year)),
    [view, ym, year, getDay]
  );
  const source = getDay(now.date).source === 'diyanet' ? 'Diyanet vakitleri' : 'Hesaplanan vakitler (yaklaşık)';

  const shift = (n: number) => {
    if (view === 'yil') return setYear((y) => y + n);
    setYm(({ year: y, month: m }) => {
      const t = (y * 12 + (m - 1) + n);
      return { year: Math.floor(t / 12), month: (t % 12) + 1 };
    });
  };

  const pdfMonths = (): PdfMonth[] =>
    view === 'ay'
      ? [{ title: monthLabel(ym.year, ym.month), rows }]
      : Array.from({ length: 12 }, (_, i) => ({ title: monthLabel(year, i + 1), rows: monthRows(getDay, year, i + 1) }));
  const html = () => calendarHtml({ placeName: place.name, months: pdfMonths(), sourceNote: source, appName: 'Vakit' });
  const fileName = view === 'ay' ? `vakit-takvimi-${ym.year}-${String(ym.month).padStart(2, '0')}.pdf` : `vakit-takvimi-${year}.pdf`;

  const onShare = async () => {
    try {
      if (!(await sharePdf(html(), fileName))) showAlert('Paylaşılamadı', 'Bu telefonda paylaşım ekranı açılamadı.');
    } catch {
      showAlert('Paylaşılamadı', 'PDF hazırlanırken bir sorun oldu.');
    }
  };
  const onPrint = async () => {
    try {
      await printHtml(html());
    } catch {
      showAlert('Yazdırılamadı', 'Yazıcı ekranı açılamadı.');
    }
  };

  const period = view === 'ay' ? monthLabel(ym.year, ym.month) : String(year);

  return (
    <Page title="Vakit takvimi" subtitle={`${place.name} · ${source}`}>
      <Segment<View_> options={[['ay', 'Aylık'], ['yil', 'Yıllık']]} value={view} onChange={setView} />

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Arrow dir="geri" label={view === 'ay' ? 'Önceki ay' : 'Önceki yıl'} onPress={() => shift(-1)} />
        <View style={{ alignItems: 'center' }}>
          <Text accessibilityRole="header" style={{ fontSize: c.fs(18), fontWeight: '700', color: c.text }}>{period}</Text>
          <Text style={{ fontSize: c.fs(13), color: c.muted }}>{view === 'ay' ? 'Kandiller işaretli' : "Her ayın 1'i · tamamı PDF'te"}</Text>
        </View>
        <Arrow dir="ileri" label={view === 'ay' ? 'Sonraki ay' : 'Sonraki yıl'} onPress={() => shift(1)} />
      </View>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 36, paddingHorizontal: 6, backgroundColor: c.dark ? c.divider : '#EEF0EC' }}>
          <Text style={{ width: 46, textAlign: 'center', fontSize: 12, fontWeight: '600', color: c.muted }}>{view === 'ay' ? 'Gün' : 'Ay'}</Text>
          {COLS.map((h) => (
            <Text key={h} style={{ flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '600', color: c.muted }} maxFontSizeMultiplier={1.3}>
              {h}
            </Text>
          ))}
        </View>
        {rows.map((r) => {
          const isToday = r.date === now.date;
          const special = view === 'ay' && !!r.holy;
          return (
            <View
              key={r.date}
              accessibilityLabel={`${r.day} ${view === 'ay' ? r.weekday : AY_KISA[parseDateKey(r.date).month - 1]}${r.holy ? ', ' + r.holy : ''}: ${COLS.map((h, i) => `${h} ${r.times[i]}`).join(', ')}`}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                minHeight: 40,
                paddingHorizontal: 6,
                borderTopWidth: 1,
                borderTopColor: c.divider,
                backgroundColor: isToday ? c.soft : special ? (c.dark ? '#2A2416' : '#FDF3E3') : undefined
              }}
            >
              <View style={{ width: 46, alignItems: 'center' }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: c.text }} maxFontSizeMultiplier={1.3}>
                  {view === 'ay' ? r.day : AY_KISA[parseDateKey(r.date).month - 1]}
                </Text>
                <Text style={{ fontSize: 11, fontWeight: special ? '700' : '500', color: special ? c.amberText : c.muted }} maxFontSizeMultiplier={1.2} numberOfLines={1}>
                  {view === 'ay' ? r.holy ?? r.weekday : '1'}
                </Text>
              </View>
              {r.times.map((t, i) => (
                <Text key={i} style={{ flex: 1, textAlign: 'center', fontSize: 13, color: c.text, fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.3}>
                  {t}
                </Text>
              ))}
            </View>
          );
        })}
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 3 }}>
          <PrimaryButton label="PDF olarak paylaş" onPress={onShare} icon={<Icon name="paylas" size={20} color={c.onAccent} strokeWidth={2} />} />
        </View>
        <View style={{ flex: 2 }}>
          <SecondaryButton label="Yazdır" onPress={onPrint} />
        </View>
      </View>
    </Page>
  );
}

function Arrow({ dir, label, onPress }: { dir: 'geri' | 'ileri'; label: string; onPress: () => void }) {
  const c = usePalette();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}>
      <Icon name={dir} size={20} color={c.text} strokeWidth={2} />
    </Pressable>
  );
}
