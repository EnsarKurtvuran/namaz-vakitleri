/**
 * İbadet rehberi: abdest, gusül, teyemmüm ve namazın kılınışı.
 *
 * Diyanet İşleri Başkanlığı'nın İlmihal'ine göre, Hanefî mezhebi esas alınarak kendi
 * cümlelerimizle kısaca yazıldı (metin kopyalanmadı). Yayından önce bir hocanın kontrolünden
 * geçecek; kontrol edilen konunun `kontrol` alanı true yapılır (README → Yayından önce).
 *
 * Arapça kısa ifadeler (tekbir, tesbihler, selam) uygulamanın Arapça yazı tipiyle gösterilir.
 * Dualar ve sureler için `dua` alanı Dualar bölümündeki kaydı açar (src/data/dualar.ts).
 */

export type RehberId = 'abdest' | 'gusul' | 'teyemmum' | 'namaz';

export interface RehberIfade {
  arapca: string;
  okunus: string;
  anlam?: string;
}

export interface RehberAdim {
  baslik: string;
  metin: string;
  /** Bu adımda söylenen kısa ifade */
  ifade?: RehberIfade;
  /** Dualar bölümünde açılacak dua ya da sure (ör. 'subhaneke') */
  dualar?: string[];
}

export interface RehberBolum {
  baslik: string;
  /** Madde madde bilgi */
  maddeler?: string[];
  /** Numaralı adımlar */
  adimlar?: RehberAdim[];
  not?: string;
}

export interface RehberKonu {
  id: RehberId;
  ad: string;
  alt: string;
  ozet: string;
  bolumler: RehberBolum[];
  kaynak: string;
  kontrol: boolean;
}

const KAYNAK = "Diyanet İşleri Başkanlığı, İlmihal (Hanefî mezhebine göre özetlendi)";

export const TEKBIR: RehberIfade = { arapca: 'اللَّهُ أَكْبَرُ', okunus: 'Allâhu ekber', anlam: 'Allah en büyüktür' };
export const EUZU: RehberIfade = {
  arapca: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ',
  okunus: "Eûzü billâhi mine'ş-şeytâni'r-racîm",
  anlam: "Kovulmuş şeytandan Allah'a sığınırım"
};
export const KELIME_I_SEHADET: RehberIfade = {
  arapca: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
  okunus: 'Eşhedü en lâ ilâhe illallâh ve eşhedü enne Muhammeden abdühû ve rasûlüh',
  anlam: "Şahitlik ederim ki Allah'tan başka ilah yoktur; yine şahitlik ederim ki Muhammed O'nun kulu ve elçisidir."
};

export const REHBER: RehberKonu[] = [
  {
    id: 'abdest',
    ad: 'Abdest nasıl alınır?',
    alt: 'Farzları, adım adım alınışı, bozan şeyler',
    ozet: "Abdest; namaz kılmak, Kur'an'a dokunmak ve Kâbe'yi tavaf etmek için alınan temizliktir. Kadın ve erkek için alınışı aynıdır.",
    kaynak: KAYNAK,
    kontrol: false,
    bolumler: [
      {
        baslik: 'Abdestin farzları (4)',
        maddeler: [
          'Yüzü bir kez yıkamak',
          'Kolları dirseklerle birlikte bir kez yıkamak',
          'Başın dörtte birini meshetmek (ıslak elle sıvazlamak)',
          'Ayakları topuklarla birlikte bir kez yıkamak'
        ],
        not: 'Farzlardan biri eksik kalırsa abdest olmaz. Aşağıdaki adımlar abdestin sünnetleriyle birlikte alınışıdır.'
      },
      {
        baslik: 'Adım adım abdest',
        adimlar: [
          {
            baslik: 'Niyet ve besmele',
            metin: 'Kollar dirseklerin üstüne kadar sıvanır. "Niyet ettim Allah rızası için abdest almaya" diye niyet edilir; Eûzü ve Besmele çekilir.',
            ifade: EUZU
          },
          { baslik: 'Eller', metin: 'Eller bileklere kadar üç kez yıkanır. Parmak araları ovuşturulur, yüzük varsa oynatılır.' },
          { baslik: 'Ağız', metin: 'Sağ avuçla üç kez ağza su alınır ve her seferinde iyice çalkalanır.' },
          { baslik: 'Burun', metin: 'Sağ avuçla üç kez buruna su çekilir; sol elle sümkürülerek burun temizlenir.' },
          { baslik: 'Yüz', metin: 'Alnın saç bitiminden çene altına, bir kulak yumuşağından ötekine kadar yüz üç kez yıkanır. Sakal varsa parmaklarla hilallenir.' },
          { baslik: 'Kollar', metin: 'Önce sağ kol, sonra sol kol, dirseklerle birlikte üç kez yıkanır.' },
          { baslik: 'Baş', metin: 'Eller yeniden ıslatılır ve başa bir kez mesh edilir. Başın en az dörtte birini meshetmek farzdır; tamamını meshetmek sünnettir.' },
          { baslik: 'Kulaklar ve boyun', metin: 'Islak şahadet parmaklarıyla kulakların içi, başparmaklarla arkası meshedilir. Ellerin dış yüzüyle boyun meshedilir.' },
          {
            baslik: 'Ayaklar',
            metin: 'Önce sağ ayak, sonra sol ayak, parmak uçlarından başlanarak topuklarla birlikte üç kez yıkanır. Parmak araları iyice temizlenir.'
          },
          { baslik: 'Abdestin sonunda', metin: 'Abdest bitince Kelime-i şehâdet getirilebilir.', ifade: KELIME_I_SEHADET }
        ]
      },
      {
        baslik: 'Abdestin sünnetlerinden bazıları',
        maddeler: [
          'Niyet etmek ve besmele ile başlamak',
          'Elleri bileklere kadar yıkamak',
          'Ağza ve burna su vermek, dişleri temizlemek',
          'Yıkanan yerleri üçer kez yıkamak ve ovmak',
          'Başın tamamını ve kulakları meshetmek',
          'Sıraya uymak, ara vermeden almak, sağdan başlamak',
          'Parmak aralarını hilallemek'
        ]
      },
      {
        baslik: 'Abdesti bozan şeyler',
        maddeler: [
          'Önden ya da arkadan herhangi bir şeyin çıkması (idrar, dışkı, yel gibi)',
          'Vücudun bir yerinden kan, irin gibi şeylerin çıkıp yayılması',
          'Ağız dolusu kusmak',
          'Uzanarak ya da bir yere yaslanarak uyumak',
          'Bayılmak, aklın gitmesi, sarhoş olmak',
          'Rükûlu, secdeli namazda yanındakinin duyacağı kadar sesli gülmek'
        ]
      }
    ]
  },
  {
    id: 'gusul',
    ad: 'Gusül nasıl alınır?',
    alt: 'Ne zaman gerekir, farzları, adım adım',
    ozet: 'Gusül, bütün bedenin yıkanmasıdır; boy abdesti de denir. Gusül abdesti alan kişi ayrıca abdest almadan namaz kılabilir.',
    kaynak: KAYNAK,
    kontrol: false,
    bolumler: [
      {
        baslik: 'Ne zaman gerekir?',
        maddeler: ['Cünüplük (eşlerin birlikteliği ya da meninin gelmesi)', 'Kadınlarda özel günlerin (hayız) bitmesi', 'Doğum sonrası lohusalığın (nifas) bitmesi']
      },
      {
        baslik: 'Guslün farzları (3)',
        maddeler: [
          'Ağza su vermek: suyun ağzın her yerine ulaşması',
          'Burna su vermek: suyun burnun yumuşak yerine kadar ulaşması',
          'Bütün bedeni, kuru yer kalmayacak şekilde yıkamak'
        ],
        not: 'Bu üçü yerine getirilirse gusül olur. Aşağıdaki adımlar sünnetine uygun alınışıdır.'
      },
      {
        baslik: 'Adım adım gusül',
        adimlar: [
          { baslik: 'Niyet ve besmele', metin: 'Besmele çekilir ve "Niyet ettim Allah rızası için gusül abdesti almaya" diye niyet edilir.' },
          { baslik: 'Eller ve temizlik', metin: 'Eller bileklere kadar yıkanır. Avret yerleri ve bedende pislik varsa önce o yerler yıkanır.' },
          { baslik: 'Abdest', metin: 'Namaz abdesti gibi abdest alınır. Ağza ve burna bolca su verilir; bu ikisi guslün farzıdır.' },
          { baslik: 'Baş ve omuzlar', metin: 'Önce başa, sonra sağ omza, sonra sol omza üçer kez su dökülür; her seferinde beden ovulur.' },
          {
            baslik: 'Bütün beden',
            metin: 'Bedende iğne ucu kadar kuru yer kalmamalı. Saç dipleri, kulakların içi, göbek, küpe delikleri ve sakal altı ıslatılır.'
          },
          { baslik: 'Ayaklar', metin: 'Su biriken bir yerde durulduysa ayaklar en sonda yıkanır.' }
        ]
      },
      {
        baslik: 'Dikkat edilecekler',
        maddeler: [
          'Yüzük oynatılır; suyun tene ulaşmasını engelleyen şey (oje, yapışkan boya gibi) çıkarılır.',
          'Örgülü saçı olan kadının, saç dipleri ıslanıyorsa örgüsünü çözmesi gerekmez.',
          'Gusül yaparken dua okunmaz, gereksiz konuşulmaz; avret yeri açıkken kıbleye dönülmez.'
        ]
      }
    ]
  },
  {
    id: 'teyemmum',
    ad: 'Teyemmüm nasıl alınır?',
    alt: 'Su olmadığında abdest ve gusül yerine',
    ozet: 'Teyemmüm; su bulunamadığında ya da kullanılamadığında, abdest ve gusül yerine temiz toprakla yapılan temizliktir. Abdest için de gusül için de aynı şekilde yapılır; yalnızca niyet farklıdır.',
    kaynak: KAYNAK,
    kontrol: false,
    bolumler: [
      {
        baslik: 'Ne zaman yapılır?',
        maddeler: [
          'Yakında abdest ya da gusül için yeterli su yoksa',
          'Suyu kullanmak hastalığa yol açacak ya da hastalığı artıracaksa',
          'Suya ulaşmak tehlikeliyse ya da su içmek için gerekiyorsa',
          'Bedenin çoğu yaralıysa (azı yaralıysa sağlam yerler yıkanır, yaralar meshedilir)'
        ]
      },
      {
        baslik: 'Teyemmümün farzları (2)',
        maddeler: ['Niyet etmek', 'İki darp: elleri temiz toprağa vurup yüzü, tekrar vurup kolları dirseklerle birlikte meshetmek']
      },
      {
        baslik: 'Neyle yapılır?',
        maddeler: [
          'Toprak, kum, taş, kireç, tuğla, kiremit gibi toprak cinsinden temiz bir şeyle',
          'Ağaç, demir, altın gibi yanıp kül olan ya da eriyen şeylerle yapılmaz'
        ]
      },
      {
        baslik: 'Adım adım teyemmüm',
        adimlar: [
          { baslik: 'Hazırlık', metin: 'Kollar dirseklerin üstüne kadar sıvanır.' },
          {
            baslik: 'Niyet',
            metin: '"Niyet ettim Allah rızası için abdest yerine (ya da gusül yerine) teyemmüm etmeye" diye niyet edilir ve besmele çekilir.'
          },
          { baslik: 'Birinci darp', metin: 'Parmaklar açık olarak eller temiz toprağa konur, hafifçe ileri geri sürülüp kaldırılır; fazla toz silkelenir.' },
          { baslik: 'Yüz', metin: 'Avuç içleriyle bütün yüz bir kez meshedilir.' },
          { baslik: 'İkinci darp', metin: 'Eller ikinci kez toprağa konup kaldırılır ve silkelenir.' },
          {
            baslik: 'Kollar',
            metin: 'Sol elin içiyle sağ kol parmak uçlarından dirsek dahil meshedilir; sonra sağ elin içiyle sol kol aynı şekilde meshedilir. Yüzük varsa oynatılır.'
          }
        ]
      },
      {
        baslik: 'Teyemmümü bozan şeyler',
        maddeler: [
          'Abdesti bozan her şey',
          'Su bulunması ya da suyu kullanmaya engel olan durumun kalkması',
          'Gusül yerine yapılan teyemmüm, guslü gerektiren bir durumla bozulur'
        ],
        not: 'Teyemmüm vakit girmeden de yapılabilir; bozulmadıkça bir teyemmümle birden çok namaz kılınabilir.'
      }
    ]
  },
  {
    id: 'namaz',
    ad: 'Namaz nasıl kılınır?',
    alt: 'Rekâtlar, farzlar, adım adım kılınış, kadınlarda farklar',
    ozet: 'Namaz, günde beş vakit kılınan farz ibadettir. Aşağıda örnek olarak iki rekâtlı bir namazın kılınışı adım adım anlatılır; diğer namazlar da aynı hareketlerle kılınır.',
    kaynak: KAYNAK,
    kontrol: false,
    bolumler: [
      {
        baslik: 'Vakitler ve rekâtlar',
        maddeler: [
          'Sabah: 2 sünnet, 2 farz',
          'Öğle: 4 ilk sünnet, 4 farz, 2 son sünnet',
          'İkindi: 4 sünnet, 4 farz',
          'Akşam: 3 farz, 2 sünnet',
          'Yatsı: 4 ilk sünnet, 4 farz, 2 son sünnet, 3 vitir (vacip)',
          'Cuma: 4 ilk sünnet, 2 farz (cemaatle), 4 son sünnet'
        ]
      },
      {
        baslik: 'Namazın farzları (12)',
        maddeler: [
          'Abdestli olmak (hadesten taharet)',
          'Beden, elbise ve namaz yerinin temiz olması (necasetten taharet)',
          'Örtülmesi gereken yerleri örtmek (setr-i avret)',
          'Kıbleye dönmek',
          'Vaktin girmiş olması',
          'Niyet etmek',
          'Başlama tekbiri (iftitah tekbiri)',
          'Ayakta durmak (kıyam)',
          "Kur'an okumak (kıraat)",
          'Rükû',
          'Secde',
          'Son oturuş (ka‘de-i âhire)'
        ],
        not: 'İlk altısı namazdan önce (şartları), son altısı namazın içinde (rükünleri) yerine getirilir.'
      },
      {
        baslik: 'İki rekâtlı namaz adım adım',
        adimlar: [
          {
            baslik: 'Niyet',
            metin: 'Kıbleye dönülür ve kılınacak namaza niyet edilir: "Niyet ettim Allah rızası için bugünkü sabah namazının farzını kılmaya." Erkekler farzdan önce kamet getirir.'
          },
          {
            baslik: 'Başlama tekbiri',
            metin: 'Eller kaldırılarak "Allâhu ekber" denir ve namaza başlanır. Erkekler başparmakları kulak yumuşaklarına değecek kadar, kadınlar omuz hizasına kaldırır.',
            ifade: TEKBIR
          },
          {
            baslik: 'Kıyam',
            metin: "Eller bağlanır. Sübhâneke, Eûzü ve Besmele okunur; ardından Fâtiha okunup \"Âmîn\" denir. Sonra zamm-ı sure (en az kısa bir sure ya da üç kısa ayet) okunur.",
            dualar: ['subhaneke', 'fatiha', 'ihlas']
          },
          {
            baslik: 'Rükû',
            metin: '"Allâhu ekber" diyerek eğilinir, eller dizlere konur. En az üç kez rükû tesbihi söylenir.',
            ifade: { arapca: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ', okunus: "Sübhâne rabbiye'l-azîm", anlam: 'Yüce Rabbimi tesbih ederim' }
          },
          {
            baslik: 'Rükûdan doğrulmak',
            metin: '"Semiallâhu limen hamideh" diyerek doğrulunur; ayakta "Rabbenâ leke\'l-hamd" denir.',
            ifade: { arapca: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ\nرَبَّنَا لَكَ الْحَمْدُ', okunus: "Semiallâhu limen hamideh. Rabbenâ leke'l-hamd", anlam: "Allah kendisine hamdedeni işitir. Rabbimiz, hamd sanadır." }
          },
          {
            baslik: 'Secde',
            metin: '"Allâhu ekber" diyerek secdeye varılır: önce dizler, sonra eller, sonra burun ve alın yere konur. En az üç kez secde tesbihi söylenir.',
            ifade: { arapca: 'سُبْحَانَ رَبِّيَ الْأَعْلَى', okunus: "Sübhâne rabbiye'l-a'lâ", anlam: 'En yüce olan Rabbimi tesbih ederim' }
          },
          { baslik: 'İki secde arası', metin: '"Allâhu ekber" diyerek oturulur ve bir tesbih süresi kadar beklenir.' },
          { baslik: 'İkinci secde', metin: '"Allâhu ekber" diyerek yeniden secdeye varılır; üç kez secde tesbihi söylenir. Böylece birinci rekât biter.' },
          {
            baslik: 'İkinci rekât',
            metin: '"Allâhu ekber" diyerek ayağa kalkılır. Bu rekâtta Sübhâneke ve Eûzü okunmaz; Besmele, Fâtiha ve zamm-ı sure okunur, sonra rükû ve iki secde yapılır.',
            dualar: ['fatiha']
          },
          {
            baslik: 'Son oturuş',
            metin: 'İkinci secdeden sonra oturulur. Ettehiyyâtü, Allâhümme salli, Allâhümme bârik ve Rabbenâ duaları okunur.',
            dualar: ['tahiyyat', 'salli', 'barik', 'rabbena-atina', 'rabbenagfirli']
          },
          {
            baslik: 'Selam',
            metin: 'Baş önce sağa, sonra sola çevrilerek her iki tarafa selam verilir. Böylece namaz tamamlanır.',
            ifade: { arapca: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ', okunus: 'Es-selâmü aleyküm ve rahmetullâh', anlam: "Allah'ın selamı ve rahmeti üzerinize olsun" }
          }
        ]
      },
      {
        baslik: 'Üç ve dört rekâtlı namazlarda',
        maddeler: [
          'İkinci rekâttan sonra oturulur (ilk oturuş) ve yalnız Ettehiyyâtü okunur; "Allâhu ekber" diyerek üçüncü rekâta kalkılır.',
          "Farzların üçüncü ve dördüncü rekâtlarında yalnız Fâtiha okunur; sünnetlerde Fâtiha'dan sonra zamm-ı sure de okunur.",
          "İkindinin sünneti ile yatsının ilk sünnetinde ilk oturuşta Ettehiyyâtü'den sonra Salli ve Bârik de okunur; üçüncü rekâta Sübhâneke ile başlanır.",
          'Akşamın farzında üçüncü rekât son rekâttır; son oturuşta dualar okunup selam verilir.'
        ]
      },
      {
        baslik: 'Vitir namazı',
        maddeler: [
          'Yatsıdan sonra kılınan 3 rekâtlı vacip namazdır.',
          'İkinci rekâtta oturulup yalnız Ettehiyyâtü okunur.',
          'Üçüncü rekâtta Fâtiha ve zamm-ı sureden sonra "Allâhu ekber" diyerek eller kaldırılır, tekrar bağlanır ve Kunut duaları okunur; sonra rükûya gidilir.'
        ]
      },
      {
        baslik: 'Kadınlarda farklar',
        maddeler: [
          'Başlama tekbirinde eller omuz hizasına kaldırılır.',
          'Kıyamda eller göğüs üzerinde bağlanır (erkekler sağ eli sol elin üzerine koyarak göbek altında bağlar).',
          'Rükûda erkekler kadar eğilmez; eller dizlerin üzerine konur.',
          'Secdede kollar yanlara bitiştirilir, karın uyluklara yakın tutulur.',
          'Oturuşta ayaklar sağ tarafa çıkarılarak yere oturulur.'
        ]
      },
      {
        baslik: 'Namazı bozan bazı şeyler',
        maddeler: [
          'Konuşmak, yemek ya da içmek',
          'Abdestin bozulması',
          'Göğsü kıbleden çevirmek',
          'Dışarıdan bakanın namazda olmadığını düşüneceği kadar namaz dışı iş yapmak',
          'Namazda sesli gülmek',
          'Namazın bir farzını yerine getirmemek'
        ]
      }
    ]
  }
];

export function rehberKonusu(id: string): RehberKonu | undefined {
  return REHBER.find((k) => k.id === id);
}
