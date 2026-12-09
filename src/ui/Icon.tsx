import Svg, { Path } from 'react-native-svg';

/** Tasarımdaki çizgi simgeler (24x24). */
export const ICONS = {
  ev: 'M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1Z',
  kuran: 'M12 6c-2-1.5-4.5-2-8-2v14c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4c-3.5 0-6 .5-8 2ZM12 6v14',
  hatim: 'M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 6.5a2.5 2.5 0 1 0 0 5M16 14.2c2.8.4 5 2.8 5 5.8',
  gelisim: 'M12 21v-9M12 12c0-4.4 3.1-7 8-7 0 4.6-3.2 7.4-8 7ZM12 14.5c0-3.3-2.4-5.5-7-5.5 0 3.8 2.6 5.9 7 5.5Z',
  konum: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21ZM12 7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z',
  agac: 'M12 21v-7M12 3a5 5 0 0 0-4.9 6A4 4 0 0 0 8 17h8a4 4 0 0 0 .9-8A5 5 0 0 0 12 3ZM12 15l-2.5-2.5M12 13l2-2',
  dualar: 'M10 20v-7.5L7.3 8.4a1.3 1.3 0 0 1 2.1-1.5L12 10.5M14 20v-7.5l2.7-4.1a1.3 1.3 0 0 0-2.1-1.5L12 10.5M8 20h8',
  zikir: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 8v8M8 12h8',
  kible: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM15.5 8.5l-2 5-5 2 2-5Z',
  imsakiye: 'M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM8 3v4M16 3v4M4 10h16',
  kaza: 'M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4M12 8v4l3 2',
  takvim: 'M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM4 10h16M8 14h2M12 14h2M8 17h2M12 17h2M16 14h.01',
  gorsel: 'M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM20 15l-4.5-4.5L7 19',
  ayet: 'M12 6c-2-1.5-4.5-2-8-2v14c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4c-3.5 0-6 .5-8 2ZM12 6v14',
  hadis: 'M4 5h16v11H9l-5 4Z',
  soz: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
  cuma: 'M6 20v-8a6 6 0 0 1 12 0v8M12 6V3M4 20h16',
  tik: 'm5 12.5 4.5 4.5L19 7.5',
  ileri: 'm9 5 7 7-7 7',
  kilit: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1Z',
  zil: 'M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9ZM10 20a2 2 0 0 0 4 0',
  indir: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  yukle: 'M12 20V9M7 14l5-5 5 5M5 4h14',
  ara: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4',
  im: 'M7 4h10v16l-5-4-5 4Z',
  imDolu: 'M7 4h10v16l-5-4-5 4Z',
  arti: 'M12 5v14M5 12h14',
  kapat: 'M6 6l12 12M18 6 6 18',
  kitap: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3ZM5 17a3 3 0 0 1 3-3h11',
  whatsapp: 'M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3ZM9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8a5 5 0 0 1-2.7-2.7l.8-1-1-2Z',
  kaydet: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  paylas: 'M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5',
  geri: 'm15 5-7 7 7 7',
  uyari: 'M12 4 2.5 20h19ZM12 10v4M12 17h.01',
  telefon: 'M9.5 2.5h5A2.5 2.5 0 0 1 17 5v14a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 7 19V5a2.5 2.5 0 0 1 2.5-2.5ZM11 18.5h2',
  yazdir: 'M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7Z',
  oynat: 'M8 5.5v13l10.5-6.5Z',
  duraklat: 'M8.5 5.5v13M15.5 5.5v13',
  onceki: 'M18 6.5 9.5 12l8.5 5.5ZM6.5 6v12',
  sonraki: 'M6 6.5l8.5 5.5L6 17.5ZM17.5 6v12',
  tekrar: 'M4.5 11a7.5 7.5 0 0 1 13-4.5L19.5 8.5M19.5 4v4.5H15M19.5 13a7.5 7.5 0 0 1-13 4.5L4.5 15.5M4.5 20v-4.5H9',
  ses: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11',
  hilal: 'M15.5 4.5a8 8 0 1 0 4.5 13A7 7 0 0 1 15.5 4.5Z',
  para: 'M12 4c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3ZM4 7v5c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5',
  kabe: 'M4 8.5 12 5l8 3.5v9L12 21l-8-3.5ZM4 8.5 12 12l8-3.5M12 12v9M4 11.5l8 3.5 8-3.5',
  kisi: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20.5c0-3.9 3.6-7 8-7s8 3.1 8 7',
  ibadet: 'M5 20v-8.5a7 7 0 0 1 14 0V20M3 20h18M12 4.5V2.5M9.5 20v-3.5a2.5 2.5 0 0 1 5 0V20',
  takip: 'M5 20v-8M11 20V5M17 20v-10M3 20h18',
  sunnet: 'M12 20.5s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z',
  esma: 'M12 2.8l2.4 3.9 4.5-1-1 4.5 3.9 2.4-3.9 2.4 1 4.5-4.5-1-2.4 3.9-2.4-3.9-4.5 1 1-4.5L2.2 12.6l3.9-2.4-1-4.5 4.5 1Z',
  gorunum: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.5 0-1.2-1-1.5-1-2.5s.8-1.5 2-1.5H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5ZM7.5 11h.01M10 7.5h.01M15 7.5h.01',
  yardim: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5V14M12 17h.01',
  bilgi: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v6M12 7.5h.01'
} as const;

export type IconName = keyof typeof ICONS;

/** Dolu çizilen simgeler */
const DOLU: Partial<Record<IconName, true>> = { imDolu: true, oynat: true, onceki: true, sonraki: true };

export function Icon({ name, size = 24, color, strokeWidth = 1.8 }: { name: IconName; size?: number; color: string; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={DOLU[name] ? color : 'none'} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <Path d={ICONS[name]} />
    </Svg>
  );
}
