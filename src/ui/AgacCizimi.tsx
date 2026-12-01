/**
 * Ağacın çizimi: aşamaya (fidan, genç, ulu), mevsime ve kandil gecesine göre.
 * Ağaç hiçbir mevsimde kurumuş görünmez; kışın dallarında kar vardır.
 */
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Kus, Mevsim } from '../core/agac';
import { TreeStage } from '../core/themes';

const YAPRAK: Record<Mevsim, string[]> = {
  ilkbahar: ['#3F8F5A', '#57A86D', '#2F7A4A'],
  yaz: ['#2F7A4A', '#3B8C55', '#256B3F'],
  sonbahar: ['#C98B2B', '#D9A441', '#9E6B23', '#3F7F4C'],
  kis: ['#2F6E52', '#3A7D5E', '#285E46']
};

/** Taç daireleri: [x, y, r] (300×260 alanda) */
const TAC: Record<TreeStage, [number, number, number][]> = {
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
  ulu: [
    [96, 112, 34],
    [204, 110, 34],
    [150, 70, 40],
    [118, 78, 34],
    [184, 80, 34],
    [124, 138, 32],
    [178, 138, 32],
    [150, 112, 38]
  ]
};

const GOVDE: Record<TreeStage, string> = {
  fidan: 'M147 214 C148 190 149 170 150 150 L152 150 C153 170 154 190 155 214 Z',
  genc: 'M142 218 C144 190 146 160 148 130 L154 130 C156 160 158 190 160 218 Z M150 170 C140 160 132 152 124 146 L127 142 C136 148 144 156 152 164 Z',
  ulu: 'M136 220 C140 186 144 150 146 112 L156 112 C158 150 162 186 166 220 Z M150 160 C134 146 120 134 106 124 L110 118 C124 128 138 140 154 152 Z M152 148 C166 136 180 126 194 118 L198 124 C184 132 170 142 156 154 Z'
};

/** Kuşların konduğu yerler */
const KONAK: Record<TreeStage, [number, number][]> = {
  fidan: [
    [118, 200],
    [186, 202],
    [96, 206],
    [208, 206]
  ],
  genc: [
    [112, 96],
    [192, 100],
    [86, 200],
    [214, 202]
  ],
  ulu: [
    [84, 84],
    [218, 86],
    [150, 36],
    [112, 150]
  ]
};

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

export function AgacCizimi({ asama, mevsim, kandil, kuslar, gece, genislik = 300 }: { asama: TreeStage; mevsim: Mevsim; kandil: boolean; kuslar: Kus[]; gece: boolean; genislik?: number }) {
  const renkler = YAPRAK[mevsim];
  const tac = TAC[asama];
  const gelen = kuslar.filter((k) => k.geldi);
  return (
    <Svg width={genislik} height={(genislik * 260) / 300} viewBox="0 0 300 260" accessibilityRole="image" accessibilityLabel={`Ağacın: ${asama === 'fidan' ? 'fidan' : asama === 'genc' ? 'genç ağaç' : 'ulu ağaç'}, ${gelen.length} kuş`}>
      <Rect x={0} y={0} width={300} height={260} rx={22} fill={kandil || gece ? '#14233A' : mevsim === 'kis' ? '#E6EEF2' : '#E9F2EA'} />
      {(kandil || gece) &&
        [
          [40, 40],
          [260, 30],
          [230, 70],
          [70, 80],
          [20, 120]
        ].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={1.6} fill="#F4E9C8" />)}
      <Ellipse cx={150} cy={222} rx={asama === 'fidan' ? 70 : 110} ry={14} fill={mevsim === 'kis' ? '#F7FAFB' : '#B9D3B4'} />
      <Path d={GOVDE[asama]} fill="#7A5A3A" />
      {tac.map(([x, y, r], i) => (
        <Circle key={i} cx={x} cy={y} r={r} fill={renkler[i % renkler.length]} />
      ))}
      {/* ışık kenarı */}
      {tac.map(([x, y, r], i) => (
        <Circle key={'l' + i} cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.35} fill="#FFFFFF" opacity={0.12} />
      ))}
      {mevsim === 'ilkbahar' &&
        tac.flatMap(([x, y, r], i) => [
          <Circle key={'c' + i} cx={x + r * 0.4} cy={y - r * 0.2} r={3.2} fill="#F5C6D6" />,
          <Circle key={'d' + i} cx={x - r * 0.3} cy={y + r * 0.35} r={2.6} fill="#FBE3EC" />
        ])}
      {mevsim === 'kis' && tac.map(([x, y, r], i) => <Path key={'k' + i} d={`M${x - r * 0.75} ${y - r * 0.45} Q${x} ${y - r * 1.15} ${x + r * 0.75} ${y - r * 0.45} Q${x} ${y - r * 0.75} ${x - r * 0.75} ${y - r * 0.45} Z`} fill="#FFFFFF" />)}
      {kandil &&
        tac.slice(0, asama === 'fidan' ? 2 : 5).map(([x, y, r], i) => (
          <G key={'f' + i}>
            <Circle cx={x} cy={y + r * 0.55} r={9} fill="#F4C77C" opacity={0.25} />
            <Path d={`M${x} ${y + r * 0.2} L${x} ${y + r * 0.42}`} stroke="#E8D9B0" strokeWidth={1} />
            <Rect x={x - 3.5} y={y + r * 0.42} width={7} height={9} rx={2} fill="#F4C77C" />
          </G>
        ))}
      {gelen.map((k, i) => {
        const [x, y] = KONAK[asama][i % 4];
        return <KusSekli key={k.id} x={x} y={y} renk={k.renk} sag={x > 150} />;
      })}
    </Svg>
  );
}
