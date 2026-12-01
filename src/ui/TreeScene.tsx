/**
 * Ağacım sahnesi: 7 aşamalı ağaç, vakte göre gökyüzü, mevsim rengi, kandil, mahya ve bayram süsü.
 * Çizimler sade yer tutuculardır; çizerin çizimleri gelince aynı yapıya konacak.
 * Renkler sahneye özeldir (gökyüzü ve mevsim), uygulama temasından bağımsızdır.
 */
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { birdCount, Scene, Season, SKY_NAMES, SkyPhase } from '../core/scene';
import { stageIndex, TREE_STAGES, TreeStage } from '../core/tree';

const W = 320;
const H = 190;
const CX = 160;
const BASE = 158;

const SKY: Record<SkyPhase, [string, string]> = {
  safak: ['#2D3F6E', '#F3A9A0'],
  gunduz: ['#76B5E6', '#D6ECF8'],
  ikindi: ['#8DB3D6', '#F4D58C'],
  aksam: ['#4E3F7D', '#F2884B'],
  gece: ['#0B1530', '#22325A']
};

const CROWN: Record<Season, string> = { ilkbahar: '#7DBA6A', yaz: '#3F8C4F', sonbahar: '#D48A2E', kis: '#4E7D6B' };
const GROUND: Record<Season, string> = { ilkbahar: '#9CC97A', yaz: '#79AE58', sonbahar: '#B9A35F', kis: '#E6EEF2' };
const TRUNK = '#7A5A3C';

/** Aşama başına gövde (genişlik, yükseklik) ve taç (yarıçaplar, yan dallar) */
const GEOM: { tw: number; th: number; rx: number; ry: number; lobe: number }[] = [
  { tw: 0, th: 0, rx: 0, ry: 0, lobe: 0 }, // tohum
  { tw: 0, th: 0, rx: 0, ry: 0, lobe: 0 }, // filiz
  { tw: 4, th: 28, rx: 13, ry: 13, lobe: 0 }, // fidan
  { tw: 6, th: 36, rx: 22, ry: 20, lobe: 0 }, // genç
  { tw: 8, th: 44, rx: 31, ry: 26, lobe: 24 }, // olgun
  { tw: 10, th: 50, rx: 40, ry: 31, lobe: 32 }, // ulu
  { tw: 13, th: 54, rx: 50, ry: 36, lobe: 42 } // asırlık
];

const STARS = [
  [30, 22], [62, 40], [98, 18], [140, 34], [190, 16], [214, 46], [300, 24], [120, 60], [40, 70], [286, 64]
];
const BIRDS = [
  [118, 70], [206, 62], [96, 98], [228, 94]
];
const FLOWERS = [
  [60, 160], [84, 166], [236, 162], [262, 168], [110, 172], [212, 174]
];
const BUNTING = ['#E4572E', '#F3A712', '#29335C', '#669BBC'];

const isDark = (p: SkyPhase) => p === 'gece' || p === 'aksam' || p === 'safak';

export function TreeScene({ stage, scene }: { stage: TreeStage; scene: Scene }) {
  const i = stageIndex(stage);
  const g = GEOM[i];
  const crown = CROWN[scene.season];
  const cy = BASE - g.th - Math.round(g.ry * 0.7);
  const label =
    `${TREE_STAGES[i].name}. ${SKY_NAMES[scene.phase]}.` +
    (scene.kandil ? ' Dallarda kandiller yanıyor.' : '') +
    (scene.ramazan ? ' Ramazan mahyası.' : '') +
    (scene.bayram ? ' Bayram süsü.' : '');

  const lanterns =
    i >= 2
      ? [
          [CX - g.rx * 0.5, cy + g.ry * 0.62],
          [CX + g.rx * 0.45, cy + g.ry * 0.45],
          [CX, cy + g.ry * 0.88]
        ]
      : [
          [128, 150],
          [192, 150]
        ];

  return (
    <View style={{ width: '100%', aspectRatio: W / H }} accessible accessibilityRole="image" accessibilityLabel={label}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
        <Defs>
          <LinearGradient id="agac-gok" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={SKY[scene.phase][0]} />
            <Stop offset="1" stopColor={SKY[scene.phase][1]} />
          </LinearGradient>
        </Defs>

        {/* Gökyüzü ve güneş */}
        <Rect x={0} y={0} width={W} height={H} fill="url(#agac-gok)" />
        {scene.phase === 'gunduz' && <Circle cx={252} cy={40} r={15} fill="#FFE6A0" />}
        {scene.phase === 'ikindi' && <Circle cx={268} cy={74} r={15} fill="#FFD36B" />}
        {scene.phase === 'safak' && <Circle cx={56} cy={150} r={18} fill="#FFD1A6" />}
        {scene.phase === 'aksam' && <Circle cx={268} cy={150} r={18} fill="#FF9C55" />}

        {/* Toprak */}
        <Path d={`M0 150 Q80 140 160 148 T320 146 V${H} H0 Z`} fill={GROUND[scene.season]} />
        {i >= 4 && scene.season !== 'kis' && (
          <G>
            {FLOWERS.map(([x, y], k) => (
              <Circle key={k} cx={x} cy={y} r={2.2} fill={k % 2 ? '#F6D365' : '#F4B8C8'} />
            ))}
          </G>
        )}

        {/* Ağaç */}
        {i === 0 && (
          <G>
            <Ellipse cx={CX} cy={BASE} rx={22} ry={6} fill="#8A6A45" opacity={0.6} />
            <Ellipse cx={CX} cy={BASE - 4} rx={5} ry={3.5} fill={TRUNK} />
          </G>
        )}
        {i === 1 && (
          <G>
            <Ellipse cx={CX} cy={BASE} rx={18} ry={5} fill="#8A6A45" opacity={0.5} />
            <Path d={`M${CX} ${BASE} V${BASE - 22}`} stroke="#5E8C3A" strokeWidth={2.5} strokeLinecap="round" />
            <Ellipse cx={CX - 7} cy={BASE - 19} rx={7} ry={3.5} fill={crown} />
            <Ellipse cx={CX + 7} cy={BASE - 24} rx={7} ry={3.5} fill={crown} />
          </G>
        )}
        {i >= 2 && (
          <G>
            <Rect x={CX - g.tw / 2} y={BASE - g.th} width={g.tw} height={g.th + 2} rx={2} fill={TRUNK} />
            {g.lobe > 0 && <Ellipse cx={CX - g.lobe} cy={cy + g.ry * 0.35} rx={g.rx * 0.48} ry={g.ry * 0.52} fill={crown} />}
            {g.lobe > 0 && <Ellipse cx={CX + g.lobe} cy={cy + g.ry * 0.35} rx={g.rx * 0.48} ry={g.ry * 0.52} fill={crown} />}
            <Ellipse cx={CX} cy={cy} rx={g.rx} ry={g.ry} fill={crown} />
            {/* Mevsim: ilkbaharda çiçek (olgun ağaçtan sonra), sonbaharda koyu yapraklar, kışın kar */}
            {scene.season === 'ilkbahar' && i >= 4 && (
              <G>
                {[[-0.5, -0.3], [0.3, -0.5], [0.55, 0.1], [-0.2, 0.3], [0.1, -0.05], [-0.65, 0.2]].map(([dx, dy], k) => (
                  <Circle key={k} cx={CX + dx * g.rx} cy={cy + dy * g.ry} r={2.6} fill="#F4B8C8" />
                ))}
              </G>
            )}
            {scene.season === 'sonbahar' && (
              <G>
                {[[-0.45, -0.25], [0.35, -0.4], [0.5, 0.2], [-0.15, 0.35]].map(([dx, dy], k) => (
                  <Circle key={k} cx={CX + dx * g.rx} cy={cy + dy * g.ry} r={2.6} fill="#B8562B" />
                ))}
              </G>
            )}
            {scene.season === 'kis' && <Ellipse cx={CX} cy={cy - g.ry * 0.84} rx={g.rx * 0.45} ry={g.ry * 0.13} fill="#FFFFFF" opacity={0.8} />}
          </G>
        )}

        {/* Kuşlar (gece uyurlar) */}
        {scene.phase !== 'gece' &&
          BIRDS.slice(0, birdCount(stage)).map(([x, y], k) => (
            <Path key={k} d={`M${x - 5} ${y} Q${x - 2.5} ${y - 3} ${x} ${y} Q${x + 2.5} ${y - 3} ${x + 5} ${y}`} stroke="#2E2A26" strokeWidth={1.4} fill="none" strokeLinecap="round" />
          ))}

        {/* Gece: sahne kararır, yıldızlar ve hilal çıkar */}
        {scene.phase === 'gece' && (
          <G>
            <Rect x={0} y={0} width={W} height={H} fill="#0B1530" opacity={0.3} />
            {STARS.map(([x, y], k) => (
              <Circle key={k} cx={x} cy={y} r={1.2} fill="#FFFFFF" opacity={0.85} />
            ))}
            <Path d="M256 24 A12 12 0 1 0 256 48 A9 12 0 1 1 256 24 Z" fill="#F5ECCB" />
          </G>
        )}

        {/* Kandil gecesi */}
        {scene.kandil &&
          lanterns.map(([x, y], k) => (
            <G key={k}>
              <Circle cx={x} cy={y} r={6} fill="#FFD45C" opacity={0.35} />
              <Circle cx={x} cy={y} r={2.6} fill="#FFC23D" />
            </G>
          ))}

        {/* Ramazan mahyası (hava kararınca yanar) */}
        {scene.ramazan && isDark(scene.phase) && (
          <G>
            {Array.from({ length: 13 }, (_, k) => (
              <Circle key={k} cx={36 + (k * 248) / 12} cy={20 + 10 * Math.sin((Math.PI * k) / 12)} r={1.6} fill="#FFE7A3" />
            ))}
          </G>
        )}

        {/* Bayram süsü */}
        {scene.bayram && (
          <G>
            <Path d={`M0 8 H${W}`} stroke="#FFFFFF" strokeWidth={0.8} opacity={0.7} />
            {Array.from({ length: 16 }, (_, k) => (
              <Path key={k} d={`M${k * 20 + 2} 8 L${k * 20 + 14} 8 L${k * 20 + 8} 18 Z`} fill={BUNTING[k % BUNTING.length]} />
            ))}
          </G>
        )}
      </Svg>
    </View>
  );
}
