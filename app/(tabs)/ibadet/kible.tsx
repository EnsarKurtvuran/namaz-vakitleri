/**
 * Kıble pusulası. Telefonun pusulası yön verir; kıble açısı konumdan hesaplanır.
 * Kâbe simgesi tepeye gelince (±4°) titreşir. Pusulası olmayan cihazda açı yazıyla gösterilir.
 * Ölçümler yumuşatılır ve 0,7°'den küçük oynamalar ekrana yansımaz; iğne titremez.
 */
import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { angleDiff, directionName, distanceToKaabaKm, formatKm, kibleyeDonuk, qiblaBearing, yumusatYon } from '../../../src/core/qibla';
import { successHaptic } from '../../../src/services/device';
import { useApp } from '../../../src/state/AppState';
import { Icon } from '../../../src/ui/Icon';
import { Card, Page } from '../../../src/ui/kit';
import { usePalette } from '../../../src/ui/theme';

type Compass = { status: 'bekliyor' } | { status: 'yok' } | { status: 'var'; heading: number; accuracy: number; trueNorth: boolean };

export default function Kible() {
  const c = usePalette();
  const { place } = useApp();
  const { width } = useWindowDimensions();
  const [compass, setCompass] = useState<Compass>({ status: 'bekliyor' });
  const wasAligned = useRef(false);
  const yumusak = useRef<number | null>(null);
  const gosterilen = useRef<number | null>(null);
  const gercekKuzey = useRef(false);

  const bearing = qiblaBearing(place.coords.lat, place.coords.lon);
  const km = distanceToKaabaKm(place.coords.lat, place.coords.lon);

  useEffect(() => {
    let sub: Location.LocationSubscription | null = null;
    let cancelled = false;
    (async () => {
      try {
        sub = await Location.watchHeadingAsync((h) => {
          const trueNorth = h.trueHeading >= 0;
          // Gerçek kuzey bir kez geldiyse arada gelen manyetik ölçümleri atla (birkaç derece zıplatıyor)
          if (!trueNorth && gercekKuzey.current) return;
          if (trueNorth) gercekKuzey.current = true;
          const ham = trueNorth ? h.trueHeading : h.magHeading;
          if (!Number.isFinite(ham)) return;
          yumusak.current = yumusatYon(yumusak.current, ham);
          const yeni = yumusak.current;
          if (gosterilen.current != null && Math.abs(angleDiff(gosterilen.current, yeni)) < 0.7) return;
          gosterilen.current = yeni;
          setCompass({ status: 'var', heading: yeni, accuracy: h.accuracy, trueNorth });
        });
        if (cancelled) sub.remove();
      } catch {
        if (!cancelled) setCompass({ status: 'yok' });
      }
    })();
    const timer = setTimeout(() => setCompass((s) => (s.status === 'bekliyor' ? { status: 'yok' } : s)), 4000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      sub?.remove();
    };
  }, []);

  const heading = compass.status === 'var' ? compass.heading : 0;
  const off = angleDiff(heading, bearing);
  const aligned = compass.status === 'var' && kibleyeDonuk(wasAligned.current, off);

  useEffect(() => {
    if (aligned && !wasAligned.current) successHaptic();
    wasAligned.current = aligned;
  }, [aligned]);

  const size = Math.min(300, width - 48);
  const needle = aligned ? c.amber : c.accentText;
  // Kâbe simgesinin kadran üzerindeki yeri (merkezden 105 birim)
  const kx = 150 + 105 * Math.sin((bearing * Math.PI) / 180);
  const ky = 150 - 105 * Math.cos((bearing * Math.PI) / 180);
  const tx = 150 + 78 * Math.sin((bearing * Math.PI) / 180);
  const ty = 150 - 78 * Math.cos((bearing * Math.PI) / 180);
  const bx = 150 - 45 * Math.sin((bearing * Math.PI) / 180);
  const by = 150 + 45 * Math.cos((bearing * Math.PI) / 180);

  let hint: string;
  if (compass.status === 'var') {
    if (aligned) hint = 'Kıbleye dönüksün';
    else hint = off > 0 ? `Sağa dön · ${Math.round(off)}°` : `Sola dön · ${Math.round(-off)}°`;
  } else if (compass.status === 'yok') {
    hint = 'Bu cihazda pusula yok; kuzeye göre açıyı kullan';
  } else {
    hint = 'Pusula açılıyor…';
  }

  return (
    <Page title="Kıble" subtitle={place.name}>
      <View style={{ alignItems: 'center', marginTop: 8 }}>
        <Svg width={size} height={size} viewBox="0 0 300 300" accessibilityRole="image" accessibilityLabel={`Kıble pusulası: kıble ${Math.round(bearing)} derece, ${directionName(bearing)}`}>
          {/* Telefonun üst kenarını gösteren sabit işaret */}
          <Path d="M150 2 L142 16 L158 16 Z" fill={aligned ? c.amber : c.muted} />
          <G rotation={-heading} origin="150, 150">
            <Circle cx={150} cy={150} r={140} fill={c.surface} stroke={c.border} strokeWidth={2} />
            <Circle cx={150} cy={150} r={128} fill="none" stroke={c.dark ? '#3A4A43' : '#C7CCC5'} strokeWidth={8} strokeDasharray="1.5 9.67" />
            <Circle cx={150} cy={150} r={100} fill={c.bg} />
            <SvgText x={150} y={48} textAnchor="middle" fontSize={15} fontWeight="700" fill={c.text}>K</SvgText>
            <SvgText x={256} y={155} textAnchor="middle" fontSize={15} fontWeight="600" fill={c.muted}>D</SvgText>
            <SvgText x={150} y={262} textAnchor="middle" fontSize={15} fontWeight="600" fill={c.muted}>G</SvgText>
            <SvgText x={44} y={155} textAnchor="middle" fontSize={15} fontWeight="600" fill={c.muted}>B</SvgText>
            <Path d={`M150 150 L${tx} ${ty}`} stroke={needle} strokeWidth={6} strokeLinecap="round" />
            <Path d={`M150 150 L${bx} ${by}`} stroke={c.dark ? '#3A4A43' : '#C7CCC5'} strokeWidth={6} strokeLinecap="round" />
            <Circle cx={150} cy={150} r={10} fill={needle} />
            <Circle cx={150} cy={150} r={4} fill={c.surface} />
            <G rotation={heading} origin={`${kx}, ${ky}`}>
              <Circle cx={kx} cy={ky} r={20} fill={c.amber} />
              <Rect x={kx - 10} y={ky - 10} width={20} height={20} rx={3} fill="#14201B" />
              <Rect x={kx - 10} y={ky - 5.5} width={20} height={3.5} fill={c.amber} />
            </G>
          </G>
        </Svg>
      </View>

      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: c.fs(40), fontWeight: '700', color: c.text, fontVariant: ['tabular-nums'] }}>{Math.round(bearing)}°</Text>
        <Text style={{ marginTop: 2, fontSize: c.fs(16), color: c.muted, textAlign: 'center' }}>
          {directionName(bearing)} · Mekke'ye yaklaşık {formatKm(km)} km
        </Text>
      </View>

      <View
        accessibilityLiveRegion="polite"
        style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 22, backgroundColor: aligned ? c.amber : c.soft }}
      >
        <Icon name="telefon" size={18} color={aligned ? '#14201B' : c.accentText} strokeWidth={2} />
        <Text style={{ fontSize: c.fs(15), fontWeight: '600', color: aligned ? '#14201B' : c.accentText }}>{hint}</Text>
      </View>

      {compass.status === 'var' && !compass.trueNorth && (
        <Text style={{ fontSize: c.fs(13), color: c.muted, textAlign: 'center' }}>
          Konum izni olmadığı için manyetik kuzey kullanılıyor; birkaç derece sapabilir.
        </Text>
      )}

      <Card padded style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', borderColor: compass.status === 'var' && compass.accuracy < 2 ? c.amber : c.border }}>
        <Icon name="uyari" size={22} color={c.accentText} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: c.fs(16), fontWeight: '600', color: c.text }}>Yön kayıyor mu?</Text>
          <Text style={{ marginTop: 2, fontSize: c.fs(15), lineHeight: c.fs(21), color: c.muted }}>
            Telefonu havada birkaç kez 8 çizerek pusulayı ayarla. Metal eşyalardan ve mıknatıslı kılıflardan uzak dur.
          </Text>
        </View>
      </Card>
    </Page>
  );
}
