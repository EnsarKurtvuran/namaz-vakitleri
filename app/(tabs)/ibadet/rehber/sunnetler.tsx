/**
 * Peygamber Efendimizin (s.a.v.) sünnetleri: konulara göre, kısa açıklama, hadisin özü ve kaynağı.
 * "Bugün uyguladım" ile işaretlenir (telefonda kalır). İçerik: src/data/sunnetler.ts
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { parseDateKey } from '../../../../src/core/time';
import { duaBul } from '../../../../src/data/dualar';
import { gununSunneti, Sunnet, SUNNET_KONTROL, SUNNET_KONULARI, SUNNETLER } from '../../../../src/data/sunnetler';
import { useApp } from '../../../../src/state/AppState';
import { sunnetKaydi } from '../../../../src/state/kayitlar';
import { Isaret } from '../../../../src/ui/duaParca';
import { Card, Page } from '../../../../src/ui/kit';
import { usePalette } from '../../../../src/ui/theme';

function gunNo(d: string): number {
  const { year, month, day } = parseDateKey(d);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}

export default function Sunnetler() {
  const c = usePalette();
  const { now } = useApp();
  const [k, setK] = sunnetKaydi.use();
  const [acik, setAcik] = useState<string | null>(null);
  const bugun = k[now.date] ?? [];
  const gunun = gununSunneti(gunNo(now.date));

  const degistir = (id: string, on: boolean) =>
    setK((x) => {
      const g = x[now.date] ?? [];
      return { ...x, [now.date]: on ? Array.from(new Set([...g, id])) : g.filter((i) => i !== id) };
    });

  const git = (s: Sunnet) => {
    if (s.dua && duaBul(s.dua)) router.push({ pathname: '/ibadet/dualar/[id]', params: { id: s.dua } });
    else if (s.href) router.push(s.href as never);
  };

  const ayrinti = (s: Sunnet) => (
    <View style={{ gap: 6, paddingBottom: 12 }}>
      <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.text }}>{s.aciklama}</Text>
      <View style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: c.soft, gap: 2 }}>
        <Text style={{ fontSize: c.fs(14), lineHeight: c.fs(21), color: c.text, fontStyle: 'italic' }}>{s.hadis}</Text>
        <Text style={{ fontSize: c.fs(12), color: c.muted }}>{s.kaynak}</Text>
      </View>
      {(s.dua || s.href) && (
        <Pressable onPress={() => git(s)} accessibilityRole="button" style={{ alignSelf: 'flex-start', minHeight: 36, paddingHorizontal: 12, borderRadius: 18, justifyContent: 'center', borderWidth: 1, borderColor: c.accentText }}>
          <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.accentText }}>{s.dua ? `${duaBul(s.dua)?.ad ?? 'Duayı'} aç ›` : 'Aç ›'}</Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <Page title="Peygamberimizin sünnetleri" subtitle="Günlük hayattan, kaynaklarıyla">
      <Card padded style={{ gap: 6, backgroundColor: c.soft, borderColor: c.soft }}>
        <Text style={{ fontSize: c.fs(13), fontWeight: '700', color: c.accentText }}>Günün sünneti</Text>
        <Text style={{ fontSize: c.fs(18), fontWeight: '700', color: c.text }}>{gunun.baslik}</Text>
        {ayrinti(gunun)}
      </Card>

      <Text accessibilityLiveRegion="polite" style={{ marginHorizontal: 4, fontSize: c.fs(14), fontWeight: '600', color: c.muted }}>
        Bugün {bugun.filter((id) => SUNNETLER.some((s) => s.id === id)).length} sünneti uyguladın
      </Text>

      {SUNNET_KONULARI.map((konu) => (
        <Card key={konu.id}>
          <Text accessibilityRole="header" style={{ paddingHorizontal: 14, paddingTop: 12, paddingBottom: 4, fontSize: c.fs(17), fontWeight: '700', color: c.text }}>
            {konu.ad}
          </Text>
          {konu.sunnetler.map((s, i) => {
            const on = bugun.includes(s.id);
            const acilmis = acik === s.id;
            return (
              <View key={s.id} style={{ borderBottomWidth: i < konu.sunnetler.length - 1 ? 1 : 0, borderBottomColor: c.divider }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 4 }}>
                  <Isaret on={on} label={s.baslik + (on ? ': bugün uyguladım' : ': bugün uyguladım olarak işaretle')} onPress={() => degistir(s.id, !on)} />
                  <Pressable
                    onPress={() => setAcik(acilmis ? null : s.id)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: acilmis }}
                    style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56, paddingRight: 14 }}
                  >
                    <Text style={{ flex: 1, fontSize: c.fs(16), fontWeight: '600', color: c.text, paddingVertical: 6 }}>{s.baslik}</Text>
                    <Text style={{ fontSize: 18, color: c.muted }}>{acilmis ? '−' : '+'}</Text>
                  </Pressable>
                </View>
                {acilmis && <View style={{ paddingLeft: 48, paddingRight: 14 }}>{ayrinti(s)}</View>}
              </View>
            );
          })}
        </Card>
      ))}

      <Text style={{ marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
        Hadislerin özü kendi cümlelerimizle verildi; kaynak olarak hadis kitabı ve bölümü yazıldı.{SUNNET_KONTROL ? '' : ' Yayından önce bir hocanın kontrolünden geçecek.'}
      </Text>
    </Page>
  );
}
