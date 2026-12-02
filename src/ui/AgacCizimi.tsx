/**
 * Ağacın çizimi: 7 aşama, mevsim, vakte göre gökyüzü (şafak, gündüz, ikindi, gün batımı, gece),
 * kandil gecesi kandiller, Ramazan'da mahya, bayramda süs.
 * Ağaç hiçbir mevsimde kurumuş görünmez; kışın dallarında kar vardır.
 * Çizimler sade yer tutuculardır; çizerin çizimleri gelince aynı yapıya konacak.
 */
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Gokyuzu, GOKYUZU_ADI, Kus, Mevsim, Sahne } from '../core/agac';
import { AGAC_ASAMALARI, stageIndex, TreeStage } from '../core/themes';

const YAPRAK: Record<Mevsim, string[]> = {
  ilkbahar: ['#3F8F5A', '#57A86D', '#2F7A4A'],
  yaz: ['#2F7A4A', '#3B8C55', '#256B3F'],
  sonbahar: ['#C98B2B', '#D9A441', '#9E6B23', '#3F7F4C'],
  kis: ['#2F6E52', '#3A7D5E', '#285E46']
};

const GOK: Record<Gokyuzu, [string, string]> = {
  safak: ['#2D3F6E', '#F3B4A6'],
  gunduz: ['#9CCBEB', '#E9F2EA'],
  ikindi: ['#A9C4DA', '#F4DCA0'],
  aksam: ['#4E3F7D', '#F2955B'],
  gece: ['#0E1A30', '#1E2F50']
};

/** Taç daireleri: [x, y, r] (300×260 alanda) */
const TAC: Record<TreeStage, [number, number, number][]> = {
  tohum: [],
  filiz: [
    [142, 197, 7],
    [158, 191, 8]
  ],
  fidan: [
    [138, 150, 14],
    [162, 146, 15],
    [150, 132, 16]
  ],
  genc: [
    [120, 118, 30],
    [180, 116, 30],
    [150, 92, 34],
    [132, 142, 26],
    [170, 142, 26]
  ],
  olgun: [
    [106, 116, 32],
    [194, 114, 32],
    [150, 80, 37],
    [122, 86, 31],
    [178, 88, 31],
    [128, 140, 29],
    [172, 140, 29]
  ],
  ulu: [
    [96, 112, 34],
    [204, 110, 34],
    [150, 70, 40],
    [118, 78, 34],
    [184, 80, 34],
    [124, 138, 32],
    [178, 138, 32],
    [150, 112, 38]
  ],
  asirlik: [
    [74, 120, 34],
    [226, 118, 34],
    [88, 92, 30],
    [212, 92, 30],
    [150, 56, 42],
    [106, 68, 37],
    [194, 70, 37],
    [112, 140, 34],
    [188, 140, 34],
    [150, 108, 44]
  ]
};

const GOVDE: Record<TreeStage, string> = {
  tohum: '',
  filiz: 'M148.8 214 C149 206 149.5 199 150 192 L151.6 192 C152 199 152.4 206 152.6 214 Z',
  fidan: 'M147 214 C148 190 149 170 150 150 L152 150 C153 170 154 190 155 214 Z',
  genc: 'M142 218 C144 190 146 160 148 130 L154 130 C156 160 158 190 160 218 Z M150 170 C140 160 132 152 124 146 L127 142 C136 148 144 156 152 164 Z',
  olgun:
    'M139 219 C142 188 145 156 147 120 L155 120 C157 156 160 188 163 219 Z M150 164 C137 152 125 142 112 134 L116 129 C128 137 140 147 153 157 Z M152 152 C164 141 176 132 188 125 L191 130 C180 137 168 146 155 158 Z',
  ulu: 'M136 220 C140 186 144 150 146 112 L156 112 C158 150 162 186 166 220 Z M150 160 C134 146 120 134 106 124 L110 118 C124 128 138 140 154 152 Z M152 148 C166 136 180 126 194 118 L198 124 C184 132 170 142 156 154 Z',
  asirlik:
    'M131 222 C136 186 141 150 144 104 L158 104 C161 150 166 186 171 222 Z M149 160 C128 144 108 130 88 118 L93 111 C113 123 133 137 153 152 Z M153 148 C172 133 192 120 212 110 L216 117 C197 127 177 140 157 154 Z M133 220 C124 220 115 222 108 225 L112 218 C119 216 126 215 134 214 Z M169 220 C178 220 187 222 194 225 L190 218 C183 216 176 215 168 214 Z'
};

/** Toprağın genişliği */
const TOPRAK: Record<TreeStage, number> = { tohum: 50, filiz: 56, fidan: 70, genc: 100, olgun: 106, ulu: 110, asirlik: 126 };

/** Yerde kuş konacak yerler (taçta yer kalmayınca) */
const YER: [number, number][] = [
  [104, 206],
  [196, 206],
  [78, 210],
  [222, 210],
  [56, 214],
  [244, 214],
  [124, 212],
  [176, 212]
];

/** Kuşun konacağı yer: önce taçtaki dallar (büyük dairelerin üstü), sonra toprak */
function konak(asama: TreeStage, i: number): [number, number] {
  const dallar = TAC[asama].length >= 5 ? TAC[asama].slice(0, 5).map(([x, y, r]): [number, number] => [x, y - r * 0.7]) : [];
  return [...dallar, ...YER][i] ?? YER[i % YER.length];
}

const YILDIZ: [number, number][] = [
  [40, 40],
  [260, 30],
  [230, 70],
  [70, 80],
  [20, 120],
  [118, 26],
  [282, 108],
  [190, 18]
];
const CICEK: [number, number][] = [
  [60, 226],
  [84, 232],
  [216, 228],
  [240, 234],
  [104, 236],
  [196, 237]
];
const SUS = ['#E4572E', '#F3A712', '#29335C', '#669BBC'];

const karanlik = (g: Gokyuzu) => g === 'gece' || g === 'aksam' || g === 'safak';

function KusSekli({ x, y, renk, sag }: { x: number; y: number; renk: string; sag: boolean }) {
  const s = sag ? -1 : 1;
  return (
    <G transform={`translate(${x} ${y}) scale(${s} 1)`}>
      <Ellipse cx={0} cy={0} rx={9} ry={7} fill={renk} />
      <Circle cx={7} cy={-5} r={5} fill={renk} />
      <Path d="M11 -5 L16 -3.5 L11 -2.5 Z" fill="#E8A33D" />
      <Circle cx={8.5} cy={-6} r={1.1} fill="#14201B" />
      <Path d="M-9 0 L-16 -3 L-14 3 Z" fill={renk} />
      <Path d="M-1 7 L-1 10 M3 7 L3 10" stroke="#5A4630" strokeWidth={1.2} />
    </G>
  );
}

export function AgacCizimi({ asama, sahne, kuslar, genislik = 300 }: { asama: TreeStage; sahne: Sahne; kuslar: Kus[]; genislik?: number }) {
  const { gok, mevsim, kandil, ramazan, bayram } = sahne;
  const renkler = YAPRAK[mevsim];
  const tac = TAC[asama];
  const sira = stageIndex(asama);
  const gelen = kuslar.filter((k) => k.geldi);
  const gece = gok === 'gece';
  const etiket =
    `Ağacın: ${AGAC_ASAMALARI[sira].ad.toLocaleLowerCase('tr')}, ${GOKYUZU_ADI[gok]}, ${gelen.length} kuş` +
    (kandil ? ', dallarda kandiller' : '') +
    (ramazan && karanlik(gok) ? ', Ramazan mahyası' : '') +
    (bayram ? ', bayram süsü' : '');
  const kandilYeri: [number, number, number][] = tac.length >= 3 ? tac.slice(0, sira <= 2 ? 2 : 5) : [
    [122, 196, 10],
    [178, 196, 10]
  ];

  return (
    <Svg width={genislik} height={(genislik * 260) / 300} viewBox="0 0 300 260" accessibilityRole="image" accessibilityLabel={etiket}>
      <Defs>
        <LinearGradient id="agac-gok" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={GOK[gok][0]} />
          <Stop offset="1" stopColor={GOK[gok][1]} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={300} height={260} rx={22} fill="url(#agac-gok)" />

      {/* Güneş, ay ve yıldızlar */}
      {gok === 'gunduz' && <Circle cx={248} cy={42} r={16} fill="#FFE6A0" />}
      {gok === 'ikindi' && <Circle cx={262} cy={86} r={16} fill="#FFD36B" />}
      {gok === 'safak' && <Circle cx={40} cy={214} r={20} fill="#FFD1A6" />}
      {gok === 'aksam' && <Circle cx={262} cy={214} r={20} fill="#FF9C55" />}
      {gece && (
        <G>
          {YILDIZ.map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={1.6} fill="#F4E9C8" />
          ))}
          <Path d="M254 30 A13 13 0 1 0 254 56 A10 13 0 1 1 254 30 Z" fill="#F5ECCB" />
        </G>
      )}

      {/* Toprak ve dibindeki çiçekler (Olgun ağaçtan sonra) */}
      <Ellipse cx={150} cy={222} rx={TOPRAK[asama]} ry={14} fill={mevsim === 'kis' ? '#F7FAFB' : '#B9D3B4'} />
      {sira >= 4 &&
        mevsim !== 'kis' &&
        CICEK.map(([x, y], i) => <Circle key={'y' + i} cx={x} cy={y} r={2.8} fill={i % 2 ? '#F6D365' : '#F5C6D6'} />)}

      {/* Tohum */}
      {asama === 'tohum' && (
        <G>
          <Ellipse cx={150} cy={214} rx={22} ry={7} fill="#8A6A45" opacity={0.55} />
          <Ellipse cx={150} cy={210} rx={6} ry={4.2} fill="#7A5A3A" />
        </G>
      )}

      {/* Gövde ve taç */}
      {!!GOVDE[asama] && <Path d={GOVDE[asama]} fill={asama === 'filiz' ? '#5E8C3A' : '#7A5A3A'} />}
      {tac.map(([x, y, r], i) => (
        <Circle key={i} cx={x} cy={y} r={r} fill={renkler[i % renkler.length]} />
      ))}
      {/* ışık kenarı */}
      {tac.map(([x, y, r], i) => (
        <Circle key={'l' + i} cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.35} fill="#FFFFFF" opacity={0.12} />
      ))}
      {mevsim === 'ilkbahar' &&
        sira >= 2 &&
        tac.flatMap(([x, y, r], i) => [
          <Circle key={'c' + i} cx={x + r * 0.4} cy={y - r * 0.2} r={3.2} fill="#F5C6D6" />,
          <Circle key={'d' + i} cx={x - r * 0.3} cy={y + r * 0.35} r={2.6} fill="#FBE3EC" />
        ])}
      {mevsim === 'kis' &&
        sira >= 2 &&
        tac.map(([x, y, r], i) => (
          <Path key={'k' + i} d={`M${x - r * 0.75} ${y - r * 0.45} Q${x} ${y - r * 1.15} ${x + r * 0.75} ${y - r * 0.45} Q${x} ${y - r * 0.75} ${x - r * 0.75} ${y - r * 0.45} Z`} fill="#FFFFFF" />
        ))}

      {/* Gece sahne kararır */}
      {gece && <Rect x={0} y={0} width={300} height={260} rx={22} fill="#0B1530" opacity={0.25} />}

      {/* Kandil gecesi */}
      {kandil &&
        kandilYeri.map(([x, y, r], i) => (
          <G key={'f' + i}>
            <Circle cx={x} cy={y + r * 0.55} r={9} fill="#F4C77C" opacity={0.3} />
            <Path d={`M${x} ${y + r * 0.2} L${x} ${y + r * 0.42}`} stroke="#E8D9B0" strokeWidth={1} />
            <Rect x={x - 3.5} y={y + r * 0.42} width={7} height={9} rx={2} fill="#F4C77C" />
          </G>
        ))}

      {/* Kuşlar (gece de dallarda dururlar) */}
      {gelen.map((k, i) => {
        const [x, y] = konak(asama, i);
        return <KusSekli key={k.id} x={x} y={y} renk={k.renk} sag={x > 150} />;
      })}

      {/* Ramazan mahyası: hava kararınca yanar */}
      {ramazan &&
        karanlik(gok) &&
        Array.from({ length: 15 }, (_, i) => <Circle key={'m' + i} cx={30 + (i * 240) / 14} cy={16 + 9 * Math.sin((Math.PI * i) / 14)} r={1.8} fill="#FFE7A3" />)}

      {/* Bayram süsü */}
      {bayram && (
        <G>
          <Path d="M14 10 Q150 24 286 10" stroke="#FFFFFF" strokeWidth={0.8} fill="none" opacity={0.7} />
          {Array.from({ length: 13 }, (_, i) => {
            const x = 20 + i * 21;
            const y = 10 + 14 * (1 - Math.pow((x - 150) / 136, 2)) * 0.5;
            return <Path key={'b' + i} d={`M${x - 6} ${y} L${x + 6} ${y} L${x} ${y + 10} Z`} fill={SUS[i % SUS.length]} />;
          })}
        </G>
      )}
    </Svg>
  );
}
