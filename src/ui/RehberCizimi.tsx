/**
 * İbadet rehberi çizimleri (sade, yüzsüz figürler; fotoğraf yok).
 *
 *   durus:<ad>   Namazda duruşlar, yandan (kıble sağda): tekbir, kıyam, rükû, kavme, secde, celse,
 *                son oturuş, selam. Kadınlarda başörtüsü ve uzun elbiseyle; farklı duruşlar ayrı çizilir.
 *   yika:<bölge> Abdest ve gusülde yıkanan yer, önden figür üzerinde mavi.
 *   mesh:<bölge> Meshedilen (ıslak ya da tozlu elle sıvazlanan) yer, turuncu.
 *   darp         Teyemmümde ellerin temiz toprağa konması.
 */
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { BolgeId, CizimId, DurusId } from '../data/ilmihal';
import { usePalette } from './theme';

const SU = '#3B8FD9';
const MESH = '#E0962F';

type N = [number, number];
interface Durus {
  bas: N;
  boyun: N;
  kalca: N;
  diz: N;
  topuk: N;
  parmak: N;
  dirsek: N;
  el: N;
  /** Ayakta duruşlarda kadının uzun elbisesi çizilir */
  ayakta?: boolean;
}

const AYAKTA = { bas: [100, 32] as N, boyun: [100, 47] as N, kalca: [100, 96] as N, diz: [101, 122] as N, topuk: [100, 146] as N, parmak: [113, 148] as N, ayakta: true };
const OTURUS = { bas: [102, 70] as N, boyun: [100, 86] as N, kalca: [96, 128] as N, diz: [132, 146] as N, topuk: [92, 146] as N, parmak: [84, 147] as N };

const DURUSLAR: Record<DurusId, { erkek: Durus; kadin: Durus }> = {
  kavme: {
    erkek: { ...AYAKTA, dirsek: [101, 74], el: [102, 94] },
    kadin: { ...AYAKTA, dirsek: [101, 74], el: [102, 94] }
  },
  // Erkek: eller göbek altında bağlı · Kadın: göğüs üzerinde
  kiyam: {
    erkek: { ...AYAKTA, dirsek: [103, 76], el: [114, 90] },
    kadin: { ...AYAKTA, dirsek: [106, 72], el: [116, 62] }
  },
  // Erkek: başparmaklar kulak yumuşağında · Kadın: omuz hizasında
  tekbir: {
    erkek: { ...AYAKTA, dirsek: [121, 54], el: [116, 31] },
    kadin: { ...AYAKTA, dirsek: [111, 66], el: [111, 48] }
  },
  // Erkek: sırt ve baş düz · Kadın: daha az eğilir
  ruku: {
    erkek: { bas: [142, 96], boyun: [128, 96], kalca: [84, 96], diz: [86, 122], topuk: [84, 146], parmak: [97, 148], dirsek: [108, 109], el: [92, 121], ayakta: true },
    kadin: { bas: [134, 72], boyun: [122, 82], kalca: [86, 96], diz: [87, 122], topuk: [86, 146], parmak: [99, 148], dirsek: [106, 101], el: [94, 116], ayakta: true }
  },
  // Erkek: dirsekler yerden kalkık · Kadın: kollar yanlara bitişik, beden yere yakın
  secde: {
    erkek: { bas: [146, 139], boyun: [132, 134], kalca: [88, 110], diz: [100, 146], topuk: [72, 142], parmak: [66, 148], dirsek: [132, 142], el: [140, 149] },
    kadin: { bas: [144, 140], boyun: [130, 137], kalca: [92, 122], diz: [104, 146], topuk: [74, 144], parmak: [68, 148], dirsek: [122, 147], el: [134, 149] }
  },
  // Erkek: sol ayağın üstüne oturur · Kadın: ayaklarını sağa çıkarıp yere oturur
  celse: {
    erkek: { ...OTURUS, dirsek: [108, 108], el: [124, 126] },
    kadin: { ...OTURUS, kalca: [96, 138], bas: [102, 80], boyun: [100, 96], dirsek: [108, 116], el: [124, 132] }
  },
  kade: {
    erkek: { ...OTURUS, dirsek: [108, 108], el: [124, 126] },
    kadin: { ...OTURUS, kalca: [96, 138], bas: [102, 80], boyun: [100, 96], dirsek: [108, 116], el: [124, 132] }
  },
  selam: {
    erkek: { ...OTURUS, dirsek: [108, 108], el: [124, 126] },
    kadin: { ...OTURUS, kalca: [96, 138], bas: [102, 80], boyun: [100, 96], dirsek: [108, 116], el: [124, 132] }
  }
};

const cizgi = (a: N, b: N) => ({ x1: a[0], y1: a[1], x2: b[0], y2: b[1] });

function DurusCizimi({ id, kadin, genislik }: { id: DurusId; kadin: boolean; genislik: number }) {
  const c = usePalette();
  const d = DURUSLAR[id][kadin ? 'kadin' : 'erkek'];
  const renk = c.dark ? '#CFE0D8' : '#24453A';
  const ortu = c.dark ? '#8FB9A8' : '#3E7A63';
  const hali = c.dark ? '#5C4A2A' : '#E9D9B4';
  const omuz: N = [d.boyun[0] - (d.boyun[0] - d.kalca[0]) * 0.08, d.boyun[1] + (d.kalca[1] - d.boyun[1]) * 0.08];
  return (
    <Svg width={genislik} height={(genislik * 170) / 200} viewBox="0 0 200 170" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {/* seccade ve kıble yönü */}
      <Rect x={36} y={150} width={140} height={7} rx={3.5} fill={hali} />
      <Path d="M168 18 h20 m-6 -6 l6 6 l-6 6" stroke={c.muted} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <G stroke={renk} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* bacak */}
        <Line {...cizgi(d.kalca, d.diz)} strokeWidth={12} />
        <Line {...cizgi(d.diz, d.topuk)} strokeWidth={11} />
        <Line {...cizgi(d.topuk, d.parmak)} strokeWidth={8} />
        {/* gövde */}
        <Line {...cizgi(d.boyun, d.kalca)} strokeWidth={17} />
      </G>
      {kadin && d.ayakta && (
        <Path
          d={`M${d.kalca[0] - 9} ${d.kalca[1] - 4} L${d.kalca[0] + 9} ${d.kalca[1] - 4} L${Math.max(d.topuk[0], d.diz[0]) + 15} ${d.topuk[1]} L${Math.min(d.topuk[0], d.diz[0]) - 13} ${d.topuk[1]} Z`}
          fill={ortu}
        />
      )}
      {/* baş: yüz çizilmez */}
      {kadin ? (
        <>
          {/* başörtüsü: başı ve boynu örter */}
          <Path d={`M${d.bas[0] - 10} ${d.bas[1] + 8} L${d.boyun[0] - 13} ${d.boyun[1] + 9} L${d.boyun[0] + 13} ${d.boyun[1] + 9} L${d.bas[0] + 10} ${d.bas[1] + 8} Z`} fill={ortu} />
          <Circle cx={d.bas[0]} cy={d.bas[1]} r={14.5} fill={ortu} />
        </>
      ) : (
        <Circle cx={d.bas[0]} cy={d.bas[1]} r={12} fill={renk} />
      )}
      <G stroke={renk} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* kol: başörtüsünün üstünde görünsün diye en son */}
        <Line {...cizgi(omuz, d.dirsek)} strokeWidth={10} />
        <Line {...cizgi(d.dirsek, d.el)} strokeWidth={9} />
      </G>
      <Circle cx={d.el[0]} cy={d.el[1]} r={5.5} fill={renk} />
      {id === 'selam' && (
        <Path
          d={`M${d.bas[0] - 10} ${d.bas[1] - 22} Q${d.bas[0] + 6} ${d.bas[1] - 34} ${d.bas[0] + 20} ${d.bas[1] - 20} m-7 -1 l7 1 l-1 -7`}
          stroke={c.amber}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </Svg>
  );
}

/** Önden sade figür; seçilen bölge boyanır */
function BedenCizimi({ bolge, mesh, genislik }: { bolge: BolgeId; mesh: boolean; genislik: number }) {
  const c = usePalette();
  const govde = c.dark ? '#3A4741' : '#D7DDD8';
  const vurgu = mesh ? MESH : SU;
  const hepsi = bolge === 'beden';
  const r = (b: BolgeId | BolgeId[]) => (hepsi || (Array.isArray(b) ? b.includes(bolge) : b === bolge) ? vurgu : govde);
  const kol = (x1: number, x2: number, x3: number) => (
    <>
      <Line x1={x1} y1={50} x2={x2} y2={78} stroke={hepsi || bolge === 'omuzlar' ? vurgu : govde} strokeWidth={10} strokeLinecap="round" />
      {/* dirsek dahil ön kol */}
      <Line x1={x2} y1={78} x2={x3} y2={102} stroke={r('kollar')} strokeWidth={9} strokeLinecap="round" />
      <Circle cx={x2} cy={78} r={5} fill={r('kollar')} />
      <Circle cx={x3} cy={108} r={6} fill={r(['eller', 'kollar'])} />
    </>
  );
  const bacak = (x1: number, x2: number, ayakX: number) => (
    <>
      <Line x1={x1} y1={100} x2={x2} y2={132} stroke={govde} strokeWidth={11} strokeLinecap="round" />
      <Line x1={x2} y1={132} x2={x2} y2={146} stroke={govde} strokeWidth={10} strokeLinecap="round" />
      {/* topuk dahil ayak */}
      <Line x1={x2} y1={145} x2={x2} y2={152} stroke={r('ayak')} strokeWidth={10} strokeLinecap="round" />
      <Ellipse cx={ayakX} cy={155} rx={8} ry={4} fill={r('ayak')} />
    </>
  );
  return (
    <Svg width={genislik} height={(genislik * 164) / 120} viewBox="0 0 120 164" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {bacak(51, 49, 46)}
      {bacak(69, 71, 74)}
      <Path d="M40 47 Q60 41 80 47 L77 100 Q60 104 43 100 Z" fill={hepsi ? vurgu : govde} />
      {bolge === 'omuzlar' && <Path d="M40 47 Q60 41 80 47 L79 62 Q60 58 41 62 Z" fill={vurgu} />}
      {kol(42, 33, 30)}
      {kol(78, 87, 90)}
      <Rect x={55} y={34} width={10} height={10} rx={3} fill={r(['kulak', 'omuzlar'])} />
      {/* kulaklar */}
      <Ellipse cx={45.5} cy={24} rx={3} ry={5} fill={r(['kulak', 'omuzlar'])} />
      <Ellipse cx={74.5} cy={24} rx={3} ry={5} fill={r(['kulak', 'omuzlar'])} />
      {/* baş: üstü (saç) ve yüz */}
      <Circle cx={60} cy={22} r={14} fill={r(['bas', 'omuzlar'])} />
      <Path d="M47.5 19 Q60 14 72.5 19 Q74 34 60 37 Q46 34 47.5 19 Z" fill={r(['yuz', 'omuzlar'])} />
      {(bolge === 'agiz' || bolge === 'burun') && (
        <Path d="M47.5 19 Q60 14 72.5 19 Q74 34 60 37 Q46 34 47.5 19 Z" fill={c.dark ? '#4A5A53' : '#C6CDC7'} />
      )}
      {bolge === 'agiz' && <Ellipse cx={60} cy={30} rx={5} ry={2.6} fill={vurgu} />}
      {bolge === 'burun' && <Path d="M60 21 L57 27 L63 27 Z" fill={vurgu} />}
      {/* su damlası ya da ıslak el işareti */}
      {!mesh ? (
        <Path d="M104 14 C104 14 98 22 98 26 a6 6 0 0 0 12 0 C110 22 104 14 104 14 Z" fill={SU} />
      ) : (
        <Path d="M98 22 q6 -8 12 0 M98 28 q6 -8 12 0" stroke={MESH} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      )}
    </Svg>
  );
}

/** Teyemmüm: eller parmaklar açık, temiz toprağa konur */
function DarpCizimi({ genislik }: { genislik: number }) {
  const c = usePalette();
  const el = c.dark ? '#CFE0D8' : '#24453A';
  const toprak = c.dark ? '#6B5434' : '#C9A877';
  const parmaklar = (x: number, yon: 1 | -1) =>
    [-14, -7, 0, 7].map((dx, i) => <Line key={i} x1={x + dx * yon * 0.2 + dx} y1={58} x2={x + dx * 1.5} y2={36 - (i === 1 || i === 2 ? 4 : 0)} stroke={el} strokeWidth={5} strokeLinecap="round" />);
  return (
    <Svg width={genislik} height={(genislik * 100) / 160} viewBox="0 0 160 100" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Rect x={8} y={72} width={144} height={20} rx={8} fill={toprak} />
      {[20, 34, 120, 138, 76].map((x, i) => (
        <Circle key={i} cx={x} cy={66 - (i % 2) * 6} r={2} fill={toprak} />
      ))}
      <Ellipse cx={52} cy={64} rx={20} ry={10} fill={el} />
      {parmaklar(52, 1)}
      <Line x1={34} y1={66} x2={24} y2={56} stroke={el} strokeWidth={5} strokeLinecap="round" />
      <Ellipse cx={108} cy={64} rx={20} ry={10} fill={el} />
      {parmaklar(108, -1)}
      <Line x1={126} y1={66} x2={136} y2={56} stroke={el} strokeWidth={5} strokeLinecap="round" />
    </Svg>
  );
}

export function RehberCizimi({ id, kadin = false, genislik = 150 }: { id: CizimId; kadin?: boolean; genislik?: number }) {
  if (id === 'darp') return <DarpCizimi genislik={genislik} />;
  const [tur, ad] = id.split(':') as ['durus' | 'yika' | 'mesh', string];
  if (tur === 'durus') return <DurusCizimi id={ad as DurusId} kadin={kadin} genislik={genislik} />;
  return <BedenCizimi bolge={ad as BolgeId} mesh={tur === 'mesh'} genislik={genislik * 0.75} />;
}
