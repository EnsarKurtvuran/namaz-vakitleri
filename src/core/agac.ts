/**
 * Ağacım: küçük bir oyun. Her gün 3 küçük görev, her görev 5 yaprak.
 * Ağaç yalnızca büyür, hiç kurumaz; art arda gün şartı, sıralama ve kıyas yoktur.
 */
import { holyDaysOn } from './calendar';
import { treeStage, TreeStage } from './themes';
import { DateKey, parseDateKey } from './time';

export const YAPRAK_GOREV = 5;
export const GENC_ESIK = 60;
export const ULU_ESIK = 170;

export type GorevId = 'zikir33' | 'sabahDuasi' | 'sozGonder' | 'kuranSayfa' | 'ayetelkursi' | 'namazIsaret' | 'aksamDuasi' | 'hatimOku';

export interface Gorev {
  id: GorevId;
  ad: string;
  nerede: string;
  /** Açılacak ekran */
  href: string;
}

export const GOREVLER: Record<GorevId, Gorev> = {
  zikir33: { id: 'zikir33', ad: '33 Sübhânallah', nerede: 'Zikirmatik', href: '/zikirmatik' },
  sabahDuasi: { id: 'sabahDuasi', ad: 'Sabah duasını oku', nerede: 'Dualar', href: '/dualar/sabah' },
  sozGonder: { id: 'sozGonder', ad: 'Günün sözünü birine gönder', nerede: 'Paylaş', href: '/paylas?sekme=2' },
  kuranSayfa: { id: 'kuranSayfa', ad: "Bir sayfa Kur'an oku", nerede: "Kur'an", href: '/kuran' },
  ayetelkursi: { id: 'ayetelkursi', ad: "Âyetü'l-Kürsî oku", nerede: 'Dualar', href: '/dualar/ayetelkursi' },
  namazIsaret: { id: 'namazIsaret', ad: 'Kıldığın bir namazı işaretle', nerede: 'Bugün', href: '/' },
  aksamDuasi: { id: 'aksamDuasi', ad: 'Akşam duasını oku', nerede: 'Dualar', href: '/dualar/aksam' },
  hatimOku: { id: 'hatimOku', ad: 'Hatimdeki cüzünden oku', nerede: 'Hatim', href: '/hatim' }
};

/** Her gün sırayla değişen üçlüler; ilk görev hep kolay olanlardan */
const UCLULER: GorevId[][] = [
  ['zikir33', 'sabahDuasi', 'sozGonder'],
  ['namazIsaret', 'ayetelkursi', 'kuranSayfa'],
  ['zikir33', 'aksamDuasi', 'kuranSayfa'],
  ['namazIsaret', 'sabahDuasi', 'sozGonder'],
  ['zikir33', 'ayetelkursi', 'hatimOku'],
  ['namazIsaret', 'aksamDuasi', 'sozGonder'],
  ['zikir33', 'kuranSayfa', 'sabahDuasi']
];

function gunNo(date: DateKey): number {
  const { year, month, day } = parseDateKey(date);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}

export function bugununGorevleri(date: DateKey): Gorev[] {
  return UCLULER[gunNo(date) % UCLULER.length].map((id) => GOREVLER[id]);
}

export interface AgacKaydi {
  version: 1;
  /** Gün gün tamamlanan görevler */
  gunler: Record<DateKey, GorevId[]>;
}

export const BOS_AGAC: AgacKaydi = { version: 1, gunler: {} };

export function agacDuzelt(ham: unknown): AgacKaydi {
  const h = ham as Partial<AgacKaydi> | null;
  const gunler: Record<DateKey, GorevId[]> = {};
  if (h && typeof h.gunler === 'object' && h.gunler) {
    for (const [d, list] of Object.entries(h.gunler)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && Array.isArray(list)) gunler[d] = list.filter((x): x is GorevId => typeof x === 'string' && x in GOREVLER);
    }
  }
  return { version: 1, gunler };
}

/** Görevi işaretle ya da işareti kaldır (yalnızca bugünün görevleri). */
export function gorevDegistir(k: AgacKaydi, date: DateKey, id: GorevId, yapildi: boolean): AgacKaydi {
  const bugun = bugununGorevleri(date).map((g) => g.id);
  if (!bugun.includes(id)) return k;
  const simdi = k.gunler[date] ?? [];
  const yeni = yapildi ? Array.from(new Set([...simdi, id])) : simdi.filter((x) => x !== id);
  if (yeni.length === simdi.length && yeni.every((x) => simdi.includes(x))) return k;
  return { ...k, gunler: { ...k.gunler, [date]: yeni } };
}

export function yapraklar(k: AgacKaydi): number {
  return Object.values(k.gunler).reduce((t, l) => t + l.length * YAPRAK_GOREV, 0);
}

/** En az bir görev yapılan gün sayısı (art arda olması gerekmez) */
export function gorevGunleri(k: AgacKaydi): number {
  return Object.values(k.gunler).filter((l) => l.length > 0).length;
}

export interface Kus {
  id: string;
  ad: string;
  renk: string;
  geldi: boolean;
  not: string;
}

export function kuslar(k: AgacKaydi): Kus[] {
  const gun = gorevGunleri(k);
  const asama = treeStage(yapraklar(k));
  return [
    { id: 'serce', ad: 'Serçe', renk: '#A0785A', geldi: gun >= 1, not: gun >= 1 ? 'Geldi' : 'İlk görevde' },
    { id: 'kumru', ad: 'Kumru', renk: '#B7A491', geldi: gun >= 5, not: gun >= 5 ? 'Geldi' : '5. günde' },
    { id: 'bulbul', ad: 'Bülbül', renk: '#8E6B4A', geldi: gun >= 10, not: gun >= 10 ? 'Geldi' : '10. günde' },
    { id: 'ibibik', ad: 'İbibik', renk: '#C98B4B', geldi: asama === 'ulu', not: asama === 'ulu' ? 'Geldi' : 'Ulu ağaçta' }
  ];
}

export const ASAMA_ADI: Record<TreeStage, string> = { fidan: 'Fidan', genc: 'Genç ağaç', ulu: 'Ulu ağaç' };

export function ilerleme(leaves: number): { asama: TreeStage; sira: number; yuzde: number; kalan: number; sonraki: string | null } {
  const asama = treeStage(leaves);
  if (asama === 'fidan') return { asama, sira: 1, yuzde: Math.round((leaves / GENC_ESIK) * 100), kalan: GENC_ESIK - leaves, sonraki: 'Genç ağaca' };
  if (asama === 'genc')
    return { asama, sira: 2, yuzde: Math.round(((leaves - GENC_ESIK) / (ULU_ESIK - GENC_ESIK)) * 100), kalan: ULU_ESIK - leaves, sonraki: 'Ulu ağaca' };
  return { asama, sira: 3, yuzde: 100, kalan: 0, sonraki: null };
}

export type Mevsim = 'ilkbahar' | 'yaz' | 'sonbahar' | 'kis';

export function mevsim(date: DateKey): Mevsim {
  const { month } = parseDateKey(date);
  if (month >= 3 && month <= 5) return 'ilkbahar';
  if (month >= 6 && month <= 8) return 'yaz';
  if (month >= 9 && month <= 11) return 'sonbahar';
  return 'kis';
}

/** Kandil gecesi: kandilin olduğu gün akşamdan sabaha */
export function kandilGecesi(date: DateKey): boolean {
  return holyDaysOn(date).some((h) => h.kind === 'kandil' || h.kind === 'kadir');
}
