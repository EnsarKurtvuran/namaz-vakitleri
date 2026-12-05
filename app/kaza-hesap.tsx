/**
 * Kaza hesabı: erkek ya da kadın, ergenlik tarihi (ya da doğum tarihi ve ergenlik yaşı),
 * düzenli kılmaya başlanan tarih. Kadınlarda özel günler ve lohusalık düşülür.
 * "Kaza listeme yaz" denince sayılar yazılır ve gün sonu takibi başlar:
 * bundan sonra "kıldım" işaretlenmeyen vakitler kazaya eklenir (src/core/kaza.ts).
 */
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import {
  Cinsiyet,
  ERGENLIK_YASI,
  ergenlikTarihi,
  ergenlikYasiSiniri,
  HAYIZ_GUN,
  kazaBitisi,
  kazaHesapla,
  KazaHesapGirdisi,
  NIFAS_GUN,
  sayiYaz,
  sureMetni,
  tarihCoz,
  tarihMaskele,
  tarihYaz
} from '../src/core/kaza';
import { formatLongDate } from '../src/core/time';
import { useApp } from '../src/state/AppState';
import { showAlert } from '../src/ui/alert';
import { Card, Page, PrimaryButton, SecondaryButton, Segment, ToggleRow } from '../src/ui/kit';
import { usePalette } from '../src/ui/theme';


export default function KazaHesap() {
  const c = usePalette();
  const { now, tracking, dispatch } = useApp();
  const once = tracking.kazaTakip?.girdi;

  const [cinsiyet, setCinsiyet] = useState<Cinsiyet>(once?.cinsiyet ?? 'erkek');
  const [yol, setYol] = useState<'dogum' | 'tarih'>(once ? 'tarih' : 'dogum');
  const [dogum, setDogum] = useState('');
  const [yas, setYas] = useState(ERGENLIK_YASI.varsayilan);
  const [ergenlik, setErgenlik] = useState(once ? tarihYaz(once.baslangic) : '');
  const [bitis, setBitis] = useState(tarihYaz(once?.bitis ?? now.date));
  const [vitir, setVitir] = useState(once?.vitir ?? true);
  const [hayiz, setHayiz] = useState(once?.hayizGun ?? HAYIZ_GUN.varsayilan);
  const [dogumSayisi, setDogumSayisi] = useState(once?.dogumSayisi ?? 0);
  const [nifas, setNifas] = useState(once?.nifasGun ?? NIFAS_GUN.varsayilan);

  const sinir = ergenlikYasiSiniri(cinsiyet);
  const yasSinirli = Math.max(sinir.enAz, Math.min(sinir.enCok, yas));

  const sonuc = useMemo(() => {
    const bas = yol === 'dogum' ? (tarihCoz(dogum) ? ergenlikTarihi(tarihCoz(dogum)!, yasSinirli) : null) : tarihCoz(ergenlik);
    const son = tarihCoz(bitis);
    if (!bas) return { hata: yol === 'dogum' ? 'Doğum tarihini GG.AA.YYYY olarak yaz.' : 'Ergenlik tarihini GG.AA.YYYY olarak yaz.' };
    if (!son) return { hata: 'Düzenli kılmaya başladığın tarihi GG.AA.YYYY olarak yaz.' };
    if (son > now.date) return { hata: 'Düzenli kılmaya başladığın tarih bugünden sonra olamaz.' };
    if (bas >= son) return { hata: `Ergenlik tarihin (${tarihYaz(bas)}) düzenli kılmaya başladığın tarihten önce olmalı. Kazan yok görünüyor.` };
    const girdi: KazaHesapGirdisi = { cinsiyet, baslangic: bas, bitis: son, vitir, ...(cinsiyet === 'kadin' ? { hayizGun: hayiz, dogumSayisi, nifasGun: nifas } : {}) };
    return { girdi, hesap: kazaHesapla(girdi) };
  }, [yol, dogum, yasSinirli, ergenlik, bitis, now.date, cinsiyet, vitir, hayiz, dogumSayisi, nifas]);

  const yaz = () => {
    if (!('girdi' in sonuc) || !sonuc.girdi) return;
    const { girdi, hesap } = sonuc;
    showAlert(
      'Kaza listene yazalım mı?',
      `Her vakit için ${sayiYaz(hesap.vakitBasina)} kaza yazılacak; önceki sayılar değişir.\n\nBundan sonra bir günün vakitlerini "kıldım" diye işaretlemezsen, o gün bitince kaza listene eklenir. İstersen geri alabilirsin.`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Yaz',
          onPress: () => {
            dispatch({ type: 'kazaHesabiUygula', counts: hesap.counts, bugun: now.date, girdi });
            if (router.canGoBack()) router.back();
            else router.replace('/gelisim');
          }
        }
      ]
    );
  };

  const etiket = { fontSize: c.fs(15), fontWeight: '600' as const, color: c.text };
  const aciklama = { fontSize: c.fs(13), lineHeight: c.fs(18), color: c.muted };
  const kutu = { height: 48, borderRadius: 12, borderWidth: 1, borderColor: c.border, paddingHorizontal: 14, fontSize: c.fs(16), color: c.text, backgroundColor: c.bg };

  const tarihKutusu = (deger: string, setDeger: (s: string) => void, ad: string) => (
    <TextInput
      value={deger}
      onChangeText={(t) => setDeger(tarihMaskele(t))}
      keyboardType="number-pad"
      placeholder="GG.AA.YYYY"
      placeholderTextColor={c.muted}
      accessibilityLabel={ad}
      maxLength={10}
      style={kutu}
    />
  );

  const sayac = (ad: string, deger: number, setDeger: (n: number) => void, enAz: number, enCok: number, birim: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52 }}>
      <Text style={[etiket, { flex: 1 }]}>{ad}</Text>
      <Pressable
        onPress={() => setDeger(Math.max(enAz, deger - 1))}
        accessibilityRole="button"
        accessibilityLabel={`${ad}: azalt`}
        style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ fontSize: 20, color: c.text }}>−</Text>
      </Pressable>
      <Text accessibilityLiveRegion="polite" style={{ minWidth: 62, textAlign: 'center', fontSize: c.fs(16), fontWeight: '700', color: c.text, fontVariant: ['tabular-nums'] }}>
        {deger} {birim}
      </Text>
      <Pressable
        onPress={() => setDeger(Math.min(enCok, deger + 1))}
        accessibilityRole="button"
        accessibilityLabel={`${ad}: artır`}
        style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ fontSize: 20, color: c.text }}>+</Text>
      </Pressable>
    </View>
  );

  return (
    <Page title="Kaza hesabı" subtitle="Kılınmayan namazları birlikte hesaplayalım">
      <Segment<Cinsiyet>
        options={[
          ['erkek', 'Erkek'],
          ['kadin', 'Kadın']
        ]}
        value={cinsiyet}
        onChange={setCinsiyet}
      />

      <Card padded style={{ gap: 10 }}>
        <Text accessibilityRole="header" style={etiket}>
          Namaz ne zaman farz oldu?
        </Text>
        <Segment<'dogum' | 'tarih'>
          options={[
            ['dogum', 'Doğum tarihimden'],
            ['tarih', 'Tarihi biliyorum']
          ]}
          value={yol}
          onChange={setYol}
        />
        {yol === 'dogum' ? (
          <>
            <Text style={aciklama}>Doğum tarihin</Text>
            {tarihKutusu(dogum, setDogum, 'Doğum tarihi')}
            {sayac('Ergenlik yaşın', yasSinirli, setYas, sinir.enAz, sinir.enCok, 'yaş')}
            <Text style={aciklama}>
              Ergenlik {cinsiyet === 'erkek' ? 'erkekte 12' : 'kızda 9'} yaşından önce olmaz; belirtisi bilinmiyorsa 15 yaş tamamlanınca ergen sayılır.
              {tarihCoz(dogum) ? ` Ergenlik tarihin: ${formatLongDate(ergenlikTarihi(tarihCoz(dogum)!, yasSinirli))}.` : ''}
            </Text>
          </>
        ) : (
          <>
            <Text style={aciklama}>Ergenlik tarihin (yaklaşık)</Text>
            {tarihKutusu(ergenlik, setErgenlik, 'Ergenlik tarihi')}
          </>
        )}
      </Card>

      <Card padded style={{ gap: 10 }}>
        <Text accessibilityRole="header" style={etiket}>
          Düzenli kılmaya ne zaman başladın?
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <View style={{ flex: 1 }}>{tarihKutusu(bitis, setBitis, 'Düzenli kılmaya başladığın tarih')}</View>
          <Pressable
            onPress={() => setBitis(tarihYaz(now.date))}
            accessibilityRole="button"
            style={{ height: 48, paddingHorizontal: 14, borderRadius: 12, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: c.accentText }}>Bugün</Text>
          </Pressable>
        </View>
        <Text style={aciklama}>Henüz başlamadıysan "Bugün" kalsın.</Text>
      </Card>

      {cinsiyet === 'kadin' && (
        <Card padded style={{ gap: 4 }}>
          <Text accessibilityRole="header" style={etiket}>
            Namazdan muaf olduğun günler
          </Text>
          <Text style={aciklama}>Özel günlerde ve lohusalıkta kılınmayan namazların kazası yoktur; bu günler hesaptan düşülür.</Text>
          {sayac('Özel günlerin', hayiz, setHayiz, HAYIZ_GUN.enAz, HAYIZ_GUN.enCok, 'gün')}
          {sayac('Doğum sayısı', dogumSayisi, setDogumSayisi, 0, 15, '')}
          {dogumSayisi > 0 && sayac('Lohusalık', nifas, setNifas, 0, NIFAS_GUN.enCok, 'gün')}
        </Card>
      )}

      <Card>
        <ToggleRow title="Vitir de eklensin" detail="Hanefî mezhebinde vacip" value={vitir} onChange={setVitir} last />
      </Card>

      <Card padded style={{ gap: 8 }}>
        {'hata' in sonuc ? (
          <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.muted }}>{sonuc.hata}</Text>
        ) : (
          sonuc.hesap && (
            <>
              <Text style={{ fontSize: c.fs(14), color: c.muted }}>
                Kılınmayan süre: {sureMetni(sonuc.hesap.gun).replace('yaklaşık ', '')} ({sayiYaz(sonuc.hesap.gun)} gün)
                {sonuc.hesap.dusulen > 0 ? ` · ${sayiYaz(sonuc.hesap.dusulen)} gün düşüldü` : ''}
              </Text>
              <Text accessibilityLiveRegion="polite" style={{ fontSize: c.fs(22), fontWeight: '700', color: c.text }}>
                Her vakit için {sayiYaz(sonuc.hesap.vakitBasina)} kaza
              </Text>
              <Text style={{ fontSize: c.fs(14), color: c.muted }}>Toplam {sayiYaz(sonuc.hesap.toplam)} namaz</Text>
              <View style={{ marginTop: 6, gap: 4 }}>
                {[5, 10, 20].map((g) => {
                  const b = kazaBitisi(sonuc.hesap!.toplam, g, now.date);
                  return (
                    b && (
                      <Text key={g} style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.text }}>
                        Günde <Text style={{ fontWeight: '700' }}>{g}</Text> kaza kılarsan <Text style={{ fontWeight: '700', color: c.accentText }}>{b.metin}</Text> biter.
                      </Text>
                    )
                  );
                })}
              </View>
            </>
          )
        )}
      </Card>

      <Text style={aciklama}>Bu hesap yaklaşıktır. Ergenlik ve muaf günlerle ilgili durumunu bir hocaya danışabilirsin.</Text>

      <PrimaryButton label="Kaza listeme yaz" onPress={yaz} disabled={'hata' in sonuc} />
      {tracking.kazaTakip && (
        <SecondaryButton
          label="Gün sonu takibini kapat"
          onPress={() =>
            showAlert('Takibi kapatalım mı?', 'Kaza sayıların kalır; işaretlenmeyen vakitler artık kendiliğinden eklenmez.', [
              { text: 'Vazgeç', style: 'cancel' },
              { text: 'Kapat', onPress: () => dispatch({ type: 'kazaTakipKapat' }) }
            ])
          }
        />
      )}
    </Page>
  );
}
