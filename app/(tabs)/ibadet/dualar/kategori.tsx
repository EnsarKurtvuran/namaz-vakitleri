import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { DUALAR, duaBul, KATEGORILER, KategoriId, NAMAZ_SIRASI } from '../../../../src/data/dualar';
import { duaKaydi } from '../../../../src/state/kayitlar';
import { DuaSatiri } from '../../../../src/ui/duaParca';
import { Card, Page } from '../../../../src/ui/kit';
import { usePalette } from '../../../../src/ui/theme';

export default function Kategori() {
  const c = usePalette();
  const { k: id } = useLocalSearchParams<{ k?: string }>();
  const [k] = duaKaydi.use();
  const kat = KATEGORILER.find((x) => x.id === id) ?? KATEGORILER[0];
  const liste =
    kat.id === 'namaz'
      ? NAMAZ_SIRASI.map(duaBul).filter((d): d is NonNullable<typeof d> => !!d)
      : DUALAR.filter((d) => d.kategori.includes(kat.id as KategoriId));
  return (
    <Page title={kat.ad}>
      <Card>
        {liste.map((d, i) => {
          const ez = k.ezber.includes(d.id);
          return <DuaSatiri key={d.id} d={d} last={i === liste.length - 1} durum={ez ? { metin: 'Ezberinde', renk: c.accentText } : undefined} />;
        })}
      </Card>
      <Text style={{ marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
        Surelerin Arapçası Kur'an metninden alınır. Okunuşlar ve anlamlar yayından önce bir hocanın kontrolünden geçecek.
      </Text>
    </Page>
  );
}
