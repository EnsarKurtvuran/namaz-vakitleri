/**
 * Fitre, fidye ve zekât hesaplama.
 * Fitre ve fidye tutarı buluttan güncellenir (src/core/zekat.ts → uygulama_ayarlari).
 * Yazılan tutarlar hiçbir yere kaydedilmez; ekrandan çıkınca silinir.
 */
import { useLocalSearchParams } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { FitreBilgisi, fitreDuzelt, fitreToplami, NISAB_ALTIN_GRAM, SON_FITRE, tlYaz, tutarOku, zekatHesapla } from '../../../../src/core/zekat';
import { bulutAyariOku } from '../../../../src/services/bulut';
import { Card, Page, Segment } from '../../../../src/ui/kit';
import { usePalette } from '../../../../src/ui/theme';

type Sekme = 'fitre' | 'fidye' | 'zekat';

export default function ZekatHesabi() {
  const c = usePalette();
  const p = useLocalSearchParams<{ sekme?: string }>();
  const [sekme, setSekme] = useState<Sekme>(p.sekme === 'zekat' || p.sekme === 'fidye' ? p.sekme : 'fitre');
  const [bilgi, setBilgi] = useState<FitreBilgisi>(SON_FITRE);

  useEffect(() => {
    let iptal = false;
    bulutAyariOku('fitre').then((ham) => {
      if (!iptal && ham) setBilgi(fitreDuzelt(ham));
    });
    return () => {
      iptal = true;
    };
  }, []);

  return (
    <Page title="Zekât ve fitre" subtitle="Hesapla">
      <Segment<Sekme>
        options={[
          ['fitre', 'Fitre'],
          ['fidye', 'Fidye'],
          ['zekat', 'Zekât']
        ]}
        value={sekme}
        onChange={setSekme}
      />
      {sekme === 'fitre' && <Fitre bilgi={bilgi} />}
      {sekme === 'fidye' && <Fidye bilgi={bilgi} />}
      {sekme === 'zekat' && <Zekat />}
      <Text style={{ marginHorizontal: 4, fontSize: c.fs(12), lineHeight: c.fs(18), color: c.muted }}>
        Diyanet İşleri Başkanlığı'nın ölçülerine göre hesaplanır. Hesap yol göstermek içindir; özel bir durumun varsa bir hocaya danış. Yazdığın tutarlar hiçbir yere kaydedilmez.
      </Text>
    </Page>
  );
}

function Fitre({ bilgi }: { bilgi: FitreBilgisi }) {
  const c = usePalette();
  const [kisi, setKisi] = useState(1);
  return (
    <>
      <Card padded style={{ gap: 12 }}>
        <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.text }}>
          {bilgi.yil} Ramazanı için kişi başı en az <Text style={{ fontWeight: '700' }}>{tlYaz(bilgi.fitre)}</Text> ({bilgi.kaynak}).
        </Text>
        <Sayac etiket="Kaç kişi için?" deger={kisi} setDeger={setKisi} min={1} max={30} />
        <Sonuc etiket="Toplam fitre" tutar={fitreToplami(kisi, bilgi.fitre)} />
      </Card>
      <Bilgi baslik="Fitreyi kim verir?">
        Temel ihtiyaçları ve borçları dışında 80,18 gram altın değerinde malı olan kişi; kendisi ve ergenlik çağına girmemiş çocukları için verir. Malın üzerinden bir yıl geçmiş olması gerekmez.
      </Bilgi>
      <Bilgi baslik="Ne zaman, kime?">
        Ramazan'ın başından itibaren verilebilir; bayram namazından önce verilmesi daha faziletlidir. Zekât verilebilen kişilere verilir. Anne-baba, dede-nine, çocuklar, torunlar ve eş birbirine fitre veremez. İmkânı olan daha fazlasını verebilir.
      </Bilgi>
    </>
  );
}

function Fidye({ bilgi }: { bilgi: FitreBilgisi }) {
  const c = usePalette();
  const [gun, setGun] = useState(30);
  return (
    <>
      <Card padded style={{ gap: 12 }}>
        <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.text }}>
          Tutulamayan bir günlük oruç için fidye: <Text style={{ fontWeight: '700' }}>{tlYaz(bilgi.fidye)}</Text> ({bilgi.yil}).
        </Text>
        <Sayac etiket="Kaç gün?" deger={gun} setDeger={setGun} min={1} max={30} />
        <Sonuc etiket="Toplam fidye" tutar={fitreToplami(gun, bilgi.fidye)} />
      </Card>
      <Bilgi baslik="Fidyeyi kim verir?">
        Yaşlılık ya da iyileşme umudu olmayan bir hastalık yüzünden oruç tutamayan ve sonra da kaza edemeyecek olan kişi, tutamadığı her gün için bir fidye verir. Geçici hastalık, yolculuk, hamilelik ve emzirme gibi durumlarda fidye değil, sonradan kaza orucu tutulur.
      </Bilgi>
    </>
  );
}

function Zekat() {
  const c = usePalette();
  const [g, setG] = useState({ altinFiyati: '', nakit: '', doviz: '', altinGram: '', diger: '', alacak: '', borc: '' });
  const alan = (k: keyof typeof g) => (s: string) => setG((x) => ({ ...x, [k]: s }));
  const s = zekatHesapla({
    altinFiyati: tutarOku(g.altinFiyati),
    nakit: tutarOku(g.nakit),
    doviz: tutarOku(g.doviz),
    altinGram: tutarOku(g.altinGram),
    diger: tutarOku(g.diger),
    alacak: tutarOku(g.alacak),
    borc: tutarOku(g.borc)
  });
  const fiyatYok = tutarOku(g.altinFiyati) === 0;
  return (
    <>
      <Card padded style={{ gap: 10 }}>
        <Girdi etiket="Gram altının bugünkü fiyatı" ipucu="Kuyumcudan ya da bankadan bak" deger={g.altinFiyati} setDeger={alan('altinFiyati')} birim="TL" />
        <Girdi etiket="Elde ve bankadaki para" deger={g.nakit} setDeger={alan('nakit')} birim="TL" />
        <Girdi etiket="Döviz (TL karşılığı)" deger={g.doviz} setDeger={alan('doviz')} birim="TL" />
        <Girdi etiket="Altın (takılar dahil)" deger={g.altinGram} setDeger={alan('altinGram')} birim="gram" />
        <Girdi etiket="Gümüş, ticaret malı, hisse, diğer" deger={g.diger} setDeger={alan('diger')} birim="TL" />
        <Girdi etiket="Geri alacağın kesin olan alacaklar" deger={g.alacak} setDeger={alan('alacak')} birim="TL" />
        <Girdi etiket="Borçların" deger={g.borc} setDeger={alan('borc')} birim="TL" />
      </Card>
      <Card padded style={{ gap: 6, borderColor: s.farz ? c.accentText : c.border, borderWidth: s.farz ? 2 : 1 }}>
        {fiyatYok ? (
          <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.text }}>Hesap için önce gram altının bugünkü fiyatını yaz.</Text>
        ) : (
          <>
            <Satir etiket="Borçlar düşülünce" tutar={s.net} />
            <Satir etiket={`Nisab (${NISAB_ALTIN_GRAM.toString().replace('.', ',')} gram altın)`} tutar={s.nisab} />
            {s.farz ? (
              <Sonuc etiket="Vermen gereken zekât (kırkta bir)" tutar={s.zekat} />
            ) : (
              <Text accessibilityLiveRegion="polite" style={{ marginTop: 4, fontSize: c.fs(15), lineHeight: c.fs(22), fontWeight: '600', color: c.text }}>
                Malın nisaba ulaşmıyor; zekât düşmez.
              </Text>
            )}
          </>
        )}
      </Card>
      <Bilgi baslik="Zekât kime farzdır?">
        Akıllı ve ergen Müslümana; temel ihtiyaçları ve borçları dışında 80,18 gram altın değerinde artıcı malı olup bu mal üzerinden bir (hicrî) yıl geçince farz olur. Oturduğun ev, araban, ev eşyası ve iş aletlerin hesaba girmez.
      </Bilgi>
      <Bilgi baslik="Kime verilir?">
        Fakirlere, yoksullara, borcunu ödeyemeyenlere, yolda kalmışlara ve Allah yolunda olanlara verilir. Anne-baba, dede-nine, çocuklar, torunlar ve eş birbirine zekât veremez.
      </Bilgi>
    </>
  );
}

function Sayac({ etiket, deger, setDeger, min, max }: { etiket: string; deger: number; setDeger: (n: number) => void; min: number; max: number }) {
  const c = usePalette();
  const dugme = (isaret: string, yeni: number, ad: string) => (
    <Pressable
      onPress={() => setDeger(Math.max(min, Math.min(max, yeni)))}
      accessibilityRole="button"
      accessibilityLabel={ad}
      style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text style={{ fontSize: 24, fontWeight: '600', color: c.accentText }}>{isaret}</Text>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Text style={{ flex: 1, fontSize: c.fs(16), fontWeight: '600', color: c.text }}>{etiket}</Text>
      {dugme('−', deger - 1, 'Azalt')}
      <Text accessibilityLiveRegion="polite" style={{ minWidth: 36, textAlign: 'center', fontSize: c.fs(22), fontWeight: '700', color: c.text, fontVariant: ['tabular-nums'] }}>
        {deger}
      </Text>
      {dugme('+', deger + 1, 'Artır')}
    </View>
  );
}

function Girdi({ etiket, ipucu, deger, setDeger, birim }: { etiket: string; ipucu?: string; deger: string; setDeger: (s: string) => void; birim: string }) {
  const c = usePalette();
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.text }}>{etiket}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: c.border, backgroundColor: c.bg }}>
        <TextInput
          value={deger}
          onChangeText={setDeger}
          keyboardType="decimal-pad"
          placeholder={ipucu ?? '0'}
          placeholderTextColor={c.muted}
          accessibilityLabel={`${etiket}, ${birim}`}
          style={{ flex: 1, fontSize: c.fs(17), color: c.text, paddingVertical: 10 }}
        />
        <Text style={{ fontSize: c.fs(14), color: c.muted }}>{birim}</Text>
      </View>
    </View>
  );
}

function Satir({ etiket, tutar }: { etiket: string; tutar: number }) {
  const c = usePalette();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
      <Text style={{ flex: 1, fontSize: c.fs(14), color: c.muted }}>{etiket}</Text>
      <Text style={{ fontSize: c.fs(14), fontWeight: '600', color: c.text, fontVariant: ['tabular-nums'] }}>{tlYaz(tutar)}</Text>
    </View>
  );
}

function Sonuc({ etiket, tutar }: { etiket: string; tutar: number }) {
  const c = usePalette();
  return (
    <View accessibilityLiveRegion="polite" style={{ marginTop: 4, padding: 14, borderRadius: 14, backgroundColor: c.soft, gap: 2 }}>
      <Text style={{ fontSize: c.fs(14), color: c.accentText, fontWeight: '600' }}>{etiket}</Text>
      <Text style={{ fontSize: c.fs(28), fontWeight: '700', color: c.text, fontVariant: ['tabular-nums'] }}>{tlYaz(tutar)}</Text>
    </View>
  );
}

function Bilgi({ baslik, children }: { baslik: string; children: ReactNode }) {
  const c = usePalette();
  return (
    <Card padded style={{ gap: 4 }}>
      <Text style={{ fontSize: c.fs(16), fontWeight: '700', color: c.text }}>{baslik}</Text>
      <Text style={{ fontSize: c.fs(15), lineHeight: c.fs(22), color: c.muted }}>{children}</Text>
    </Card>
  );
}
