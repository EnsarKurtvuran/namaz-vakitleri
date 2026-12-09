/**
 * Ağacım: küçük bir oyun. Her gün 3 küçük görev, her görev 5 yaprak (günde en fazla 15).
 * Üç görev bitince art arda ek görevler gelir (src/core/ekGorev.ts): her biri 1 yaprak, günde en çok 10.
 * Ağaç 7 aşamada büyür (docs/plan-agac-temalar-plus.md); hiç küçülmez, kurumaz;
 * art arda gün şartı, sıralama ve kıyas yoktur. Yaprak satın alınamaz.
 * Sahne: gökyüzü o günün gerçek vakitlerine, ağaç gerçek mevsime göre değişir.
 */
import { HOLY_DAYS, HolyDay, holyDaysOn, isRamadanDay } from './calendar';
import { DayTimes } from './prayer';
import { AGAC_ASAMALARI, stageIndex, treeStage, TreeStage } from './themes';
import { addDays, DateKey, parseDateKey } from './time';

export const YAPRAK_GOREV = 5;
export const GUNLUK_EN_FAZLA = 3 * YAPRAK_GOREV;
/** Ek görev başına yaprak ve günlük ek yaprak sınırı */
export const EK_YAPRAK = 1;
export const EK_GUNLUK_EN_FAZLA = 10;

export type GorevId = 'zikir33' | 'sabahDuasi' | 'sozGonder' | 'kuranSayfa' | 'ayetelkursi' | 'namazIsaret' | 'aksamDuasi' | 'hatimOku';

export interface Gorev {
  id: GorevId;
  ad: string;
  nerede: string;
  /** Açılacak ekran */
  href: string;
}

export const GOREVLER: Record<GorevId, Gorev> = {
  zikir33: { id: 'zikir33', ad: '33 Sübhânallah', nerede: 'Zikirmatik', href: '/ibadet/zikirmatik' },
  sabahDuasi: { id: 'sabahDuasi', ad: 'Sabah duasını oku', nerede: 'Dualar', href: '/ibadet/dualar/sabah' },
  sozGonder: { id: 'sozGonder', ad: 'Günün sözünü birine gönder', nerede: 'Paylaş', href: '/paylas?sekme=2' },
  kuranSayfa: { id: 'kuranSayfa', ad: "Bir sayfa Kur'an oku", nerede: "Kur'an", href: '/kuran' },
  ayetelkursi: { id: 'ayetelkursi', ad: "Âyetü'l-Kürsî oku", nerede: 'Dualar', href: '/ibadet/dualar/ayetelkursi' },
  namazIsaret: { id: 'namazIsaret', ad: 'Kıldığın bir namazı işaretle', nerede: 'Bugün', href: '/' },
  aksamDuasi: { id: 'aksamDuasi', ad: 'Akşam duasını oku', nerede: 'Dualar', href: '/ibadet/dualar/aksam' },
  hatimOku: { id: 'hatimOku', ad: 'Hatimdeki cüzünden oku', nerede: 'Hatim', href: '/kuran?mod=hatim' }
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
  /** Gün gün ek görevlerden gelen yaprak (0–10) */
  ek?: Record<DateKey, number>;
}

export const BOS_AGAC: AgacKaydi = { version: 1, gunler: {}, ek: {} };

export function agacDuzelt(ham: unknown): AgacKaydi {
  const h = ham as Partial<AgacKaydi> | null;
  const gunler: Record<DateKey, GorevId[]> = {};
  if (h && typeof h.gunler === 'object' && h.gunler) {
    for (const [d, list] of Object.entries(h.gunler)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && Array.isArray(list)) gunler[d] = list.filter((x): x is GorevId => typeof x === 'string' && x in GOREVLER);
    }
  }
  const ek: Record<DateKey, number> = {};
  if (h && typeof h.ek === 'object' && h.ek) {
    for (const [d, n] of Object.entries(h.ek)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && typeof n === 'number' && n > 0) ek[d] = Math.min(EK_GUNLUK_EN_FAZLA * EK_YAPRAK, Math.round(n));
    }
  }
  return { version: 1, gunler, ek };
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

/** Yedekten geri yüklerken: iki kaydın günleri birleşir, hiçbir görev kaybolmaz. */
export function agacBirlestir(a: AgacKaydi, b: AgacKaydi): AgacKaydi {
  const gunler: Record<DateKey, GorevId[]> = { ...a.gunler };
  for (const [d, list] of Object.entries(b.gunler)) gunler[d] = Array.from(new Set([...(gunler[d] ?? []), ...list]));
  const ek: Record<DateKey, number> = { ...a.ek };
  for (const [d, n] of Object.entries(b.ek ?? {})) ek[d] = Math.max(ek[d] ?? 0, n);
  return { version: 1, gunler, ek };
}

/** Bugünün ek görev yaprağını yazar (yalnızca bugün değişir; biten günler kalıcıdır). */
export function ekYaprakYaz(k: AgacKaydi, date: DateKey, yaprak: number): AgacKaydi {
  const n = Math.max(0, Math.min(EK_GUNLUK_EN_FAZLA * EK_YAPRAK, Math.round(yaprak)));
  if ((k.ek?.[date] ?? 0) === n) return k;
  const ek = { ...k.ek };
  if (n) ek[date] = n;
  else delete ek[date];
  return { ...k, ek };
}

export function yapraklar(k: AgacKaydi): number {
  const temel = Object.values(k.gunler).reduce((t, l) => t + l.length * YAPRAK_GOREV, 0);
  return temel + Object.values(k.ek ?? {}).reduce((t, n) => t + n, 0);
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

/**
 * Sürüm 1'de 8 kuş ücretsiz gelir: bir kısmı görev yapılan gün sayısıyla, bir kısmı ağaç büyüdükçe.
 * (Nadir kuşlar Sürüm 2'de Plus ile gelecek.)
 */
export function kuslar(k: AgacKaydi): Kus[] {
  const gun = gorevGunleri(k);
  const sira = stageIndex(treeStage(yapraklar(k)));
  const gunle = (n: number) => ({ geldi: gun >= n, not: gun >= n ? 'Geldi' : n === 1 ? 'İlk görevde' : `${n}. günde` });
  const asamayla = (a: TreeStage) => {
    const ok = sira >= stageIndex(a);
    return { geldi: ok, not: ok ? 'Geldi' : `${AGAC_ASAMALARI[stageIndex(a)].ad}ta` };
  };
  return [
    { id: 'serce', ad: 'Serçe', renk: '#A0785A', ...gunle(1) },
    { id: 'kumru', ad: 'Kumru', renk: '#B7A491', ...gunle(5) },
    { id: 'bulbul', ad: 'Bülbül', renk: '#8E6B4A', ...gunle(10) },
    { id: 'kirlangic', ad: 'Kırlangıç', renk: '#2E3A55', ...asamayla('genc') },
    { id: 'saka', ad: 'Saka', renk: '#D9B23A', ...gunle(20) },
    { id: 'ispinoz', ad: 'İspinoz', renk: '#B5653E', ...asamayla('olgun') },
    { id: 'ibibik', ad: 'İbibik', renk: '#C98B4B', ...asamayla('ulu') },
    { id: 'arikusu', ad: 'Arıkuşu', renk: '#2F9C9A', ...asamayla('asirlik') }
  ];
}

export const ASAMA_ADI = Object.fromEntries(AGAC_ASAMALARI.map((a) => [a.id, a.ad])) as Record<TreeStage, string>;

export const ASAMA_SAYISI = AGAC_ASAMALARI.length;

export function ilerleme(leaves: number): { asama: TreeStage; sira: number; yuzde: number; kalan: number; sonraki: string | null } {
  const asama = treeStage(leaves);
  const i = stageIndex(asama);
  const bu = AGAC_ASAMALARI[i];
  const sonra = AGAC_ASAMALARI[i + 1];
  if (!sonra) return { asama, sira: i + 1, yuzde: 100, kalan: 0, sonraki: null };
  return {
    asama,
    sira: i + 1,
    yuzde: Math.round(((leaves - bu.esik) / (sonra.esik - bu.esik)) * 100),
    kalan: sonra.esik - leaves,
    sonraki: sonra.yonelme
  };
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

// ---------------------------------------------------------------------------
// Sahne

export type Gokyuzu = 'safak' | 'gunduz' | 'ikindi' | 'aksam' | 'gece';

export const GOKYUZU_ADI: Record<Gokyuzu, string> = {
  safak: 'şafak',
  gunduz: 'gündüz',
  ikindi: 'ikindi ışığı',
  aksam: 'gün batımı',
  gece: 'gece'
};

/**
 * İmsak → Güneş: şafak · Güneş → İkindi: gündüz · İkindi → Akşam: ikindi ışığı ·
 * Akşam → Yatsı: gün batımı · Yatsı → İmsak: gece.
 */
export function gokyuzu(times: DayTimes['times'], dakika: number): Gokyuzu {
  if (dakika < times.imsak || dakika >= times.yatsi) return 'gece';
  if (dakika < times.gunes) return 'safak';
  if (dakika < times.ikindi) return 'gunduz';
  if (dakika < times.aksam) return 'ikindi';
  return 'aksam';
}

export interface Sahne {
  gok: Gokyuzu;
  mevsim: Mevsim;
  /** Kandil ya da Kadir gecesi: dallarda kandiller (akşamdan ertesi imsaka) */
  kandil: boolean;
  /** Ramazan günü: hava kararınca mahya */
  ramazan: boolean;
  /** Bayram günü: süs */
  bayram: boolean;
}

export function sahne(date: DateKey, dakika: number, times: DayTimes['times'], holy: HolyDay[] = HOLY_DAYS): Sahne {
  const gecesi = (d: DateKey) => holy.some((h) => (h.kind === 'kandil' || h.kind === 'kadir') && h.date === d);
  return {
    gok: gokyuzu(times, dakika),
    mevsim: mevsim(date),
    kandil: (gecesi(date) && dakika >= times.aksam) || (gecesi(addDays(date, -1)) && dakika < times.imsak),
    ramazan: isRamadanDay(date, holy),
    bayram: holy.some((h) => h.kind === 'bayram' && h.date === date)
  };
}
