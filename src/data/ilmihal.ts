/**
 * İbadet rehberi: abdest, gusül, teyemmüm, namazın kılınışı ve tövbe.
 *
 * Diyanet İşleri Başkanlığı'nın İlmihal'ine göre, Hanefî mezhebi esas alınarak kendi
 * cümlelerimizle kısaca yazıldı (metin kopyalanmadı). Yayından önce bir hocanın kontrolünden
 * geçecek; kontrol edilen konunun `kontrol` alanı true yapılır (README → Yayından önce).
 *
 * Arapça kısa ifadeler (tekbir, tesbihler, selam) uygulamanın Arapça yazı tipiyle gösterilir.
 * Dualar ve sureler için `dua` alanı Dualar bölümündeki kaydı açar (src/data/dualar.ts).
 */

export type RehberId = 'abdest' | 'gusul' | 'teyemmum' | 'namaz' | 'tovbe';

/** Çizimler (src/ui/RehberCizimi.tsx): namaz duruşları, yıkanan ya da meshedilen yer, teyemmümde darp */
export type DurusId = 'tekbir' | 'kiyam' | 'ruku' | 'kavme' | 'secde' | 'celse' | 'kade' | 'selam';
export type BolgeId = 'eller' | 'agiz' | 'burun' | 'yuz' | 'kollar' | 'bas' | 'kulak' | 'ayak' | 'beden' | 'omuzlar';
export type CizimId = `durus:${DurusId}` | `yika:${BolgeId}` | `mesh:${BolgeId}` | 'darp';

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
  /** Adımın çizimi */
  cizim?: CizimId;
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
          { cizim: 'yika:eller', baslik: 'Eller', metin: 'Eller bileklere kadar üç kez yıkanır. Parmak araları ovuşturulur, yüzük varsa oynatılır.' },
          { cizim: 'yika:agiz', baslik: 'Ağız', metin: 'Sağ avuçla üç kez ağza su alınır ve her seferinde iyice çalkalanır.' },
          { cizim: 'yika:burun', baslik: 'Burun', metin: 'Sağ avuçla üç kez buruna su çekilir; sol elle sümkürülerek burun temizlenir.' },
          { cizim: 'yika:yuz', baslik: 'Yüz', metin: 'Alnın saç bitiminden çene altına, bir kulak yumuşağından ötekine kadar yüz üç kez yıkanır. Sakal varsa parmaklarla hilallenir.' },
          { cizim: 'yika:kollar', baslik: 'Kollar', metin: 'Önce sağ kol, sonra sol kol, dirseklerle birlikte üç kez yıkanır.' },
          { cizim: 'mesh:bas', baslik: 'Baş', metin: 'Eller yeniden ıslatılır ve başa bir kez mesh edilir. Başın en az dörtte birini meshetmek farzdır; tamamını meshetmek sünnettir.' },
          { cizim: 'mesh:kulak', baslik: 'Kulaklar ve boyun', metin: 'Islak şahadet parmaklarıyla kulakların içi, başparmaklarla arkası meshedilir. Ellerin dış yüzüyle boyun meshedilir.' },
          {
            cizim: 'yika:ayak', baslik: 'Ayaklar',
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
          { cizim: 'yika:eller', baslik: 'Eller ve temizlik', metin: 'Eller bileklere kadar yıkanır. Avret yerleri ve bedende pislik varsa önce o yerler yıkanır.' },
          { cizim: 'yika:agiz', baslik: 'Abdest', metin: 'Namaz abdesti gibi abdest alınır. Ağza ve burna bolca su verilir; bu ikisi guslün farzıdır.' },
          { cizim: 'yika:omuzlar', baslik: 'Baş ve omuzlar', metin: 'Önce başa, sonra sağ omza, sonra sol omza üçer kez su dökülür; her seferinde beden ovulur.' },
          {
            cizim: 'yika:beden', baslik: 'Bütün beden',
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
          { cizim: 'darp', baslik: 'Birinci darp', metin: 'Parmaklar açık olarak eller temiz toprağa konur, hafifçe ileri geri sürülüp kaldırılır; fazla toz silkelenir.' },
          { cizim: 'mesh:yuz', baslik: 'Yüz', metin: 'Avuç içleriyle bütün yüz bir kez meshedilir.' },
          { cizim: 'darp', baslik: 'İkinci darp', metin: 'Eller ikinci kez toprağa konup kaldırılır ve silkelenir.' },
          {
            cizim: 'mesh:kollar', baslik: 'Kollar',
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
            cizim: 'durus:kavme', baslik: 'Niyet',
            metin: 'Kıbleye dönülür ve kılınacak namaza niyet edilir: "Niyet ettim Allah rızası için bugünkü sabah namazının farzını kılmaya." Erkekler farzdan önce kamet getirir.'
          },
          {
            cizim: 'durus:tekbir', baslik: 'Başlama tekbiri',
            metin: 'Eller kaldırılarak "Allâhu ekber" denir ve namaza başlanır. Erkekler başparmakları kulak yumuşaklarına değecek kadar, kadınlar omuz hizasına kaldırır.',
            ifade: TEKBIR
          },
          {
            cizim: 'durus:kiyam', baslik: 'Kıyam',
            metin: "Eller bağlanır. Sübhâneke, Eûzü ve Besmele okunur; ardından Fâtiha okunup \"Âmîn\" denir. Sonra zamm-ı sure (en az kısa bir sure ya da üç kısa ayet) okunur.",
            dualar: ['subhaneke', 'fatiha', 'ihlas']
          },
          {
            cizim: 'durus:ruku', baslik: 'Rükû',
            metin: '"Allâhu ekber" diyerek eğilinir, eller dizlere konur. En az üç kez rükû tesbihi söylenir.',
            ifade: { arapca: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ', okunus: "Sübhâne rabbiye'l-azîm", anlam: 'Yüce Rabbimi tesbih ederim' }
          },
          {
            cizim: 'durus:kavme', baslik: 'Rükûdan doğrulmak',
            metin: '"Semiallâhu limen hamideh" diyerek doğrulunur; ayakta "Rabbenâ leke\'l-hamd" denir.',
            ifade: { arapca: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ\nرَبَّنَا لَكَ الْحَمْدُ', okunus: "Semiallâhu limen hamideh. Rabbenâ leke'l-hamd", anlam: "Allah kendisine hamdedeni işitir. Rabbimiz, hamd sanadır." }
          },
          {
            cizim: 'durus:secde', baslik: 'Secde',
            metin: '"Allâhu ekber" diyerek secdeye varılır: önce dizler, sonra eller, sonra burun ve alın yere konur. En az üç kez secde tesbihi söylenir.',
            ifade: { arapca: 'سُبْحَانَ رَبِّيَ الْأَعْلَى', okunus: "Sübhâne rabbiye'l-a'lâ", anlam: 'En yüce olan Rabbimi tesbih ederim' }
          },
          { cizim: 'durus:celse', baslik: 'İki secde arası', metin: '"Allâhu ekber" diyerek oturulur ve bir tesbih süresi kadar beklenir.' },
          { cizim: 'durus:secde', baslik: 'İkinci secde', metin: '"Allâhu ekber" diyerek yeniden secdeye varılır; üç kez secde tesbihi söylenir. Böylece birinci rekât biter.' },
          {
            cizim: 'durus:kiyam', baslik: 'İkinci rekât',
            metin: '"Allâhu ekber" diyerek ayağa kalkılır. Bu rekâtta Sübhâneke ve Eûzü okunmaz; Besmele, Fâtiha ve zamm-ı sure okunur, sonra rükû ve iki secde yapılır.',
            dualar: ['fatiha']
          },
          {
            cizim: 'durus:kade', baslik: 'Son oturuş',
            metin: 'İkinci secdeden sonra oturulur. Ettehiyyâtü, Allâhümme salli, Allâhümme bârik ve Rabbenâ duaları okunur.',
            dualar: ['tahiyyat', 'salli', 'barik', 'rabbena-atina', 'rabbenagfirli']
          },
          {
            cizim: 'durus:selam', baslik: 'Selam',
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
  },
  {
    id: 'tovbe',
    ad: 'Tövbe nedir, nasıl edilir?',
    alt: 'Hükmü, şartları, kul hakkı, tövbe namazı ve istiğfar',
    ozet: "Tövbe, işlenen bir günahtan pişmanlık duyup Allah'a yönelmek ve O'ndan bağışlanma dilemektir. Kelime anlamı \"dönmek\"tir. Allah, samimi tövbeleri kabul edeceğini bildirmiş; rahmetinden ümit kesilmemesini istemiştir.",
    kaynak: KAYNAK,
    kontrol: false,
    bolumler: [
      {
        baslik: 'Hükmü',
        maddeler: [
          'Günah işleyen her Müslümanın tövbe etmesi farzdır ve tövbe geciktirilmemelidir.',
          'Tövbe için belirli bir vakit yoktur; gece gündüz, her an edilebilir.',
          'Ölüm anı gelip çatmadan edilen samimi tövbe kabule şayandır; ölüm gelince "şimdi tövbe ettim" demek makbul tövbe sayılmaz.'
        ]
      },
      {
        baslik: 'Tövbenin şartları',
        maddeler: ['Günahı hemen bırakmak', 'Yaptığına içten pişman olmak', 'Bir daha yapmamaya kesin karar vermek'],
        not: 'Bu üçünden biri eksikse tövbe tamamlanmış olmaz. Aynı günah tekrar işlenirse, ümitsizliğe düşmeden yeniden tövbe edilir.'
      },
      {
        baslik: 'Kul hakkı varsa',
        maddeler: [
          'Alınan mal ya da hak, sahibine ya da varislerine geri verilir; veremiyorsa affı istenir.',
          'Sahibi bulunamıyorsa, onun adına sadaka verilmesi tavsiye edilir.',
          'Gıybet ya da kırıcı söz gibi bir hak ise kişiden helallik istenir; bu yeni bir kırgınlığa yol açacaksa onun için dua edilir ve iyilikle anılır.'
        ]
      },
      {
        baslik: 'Kılınmayan ibadetler varsa',
        maddeler: ['Kılınmayan farz namazlar kaza edilir (Gelişim → Kaza hesabı).', 'Tutulmayan farz oruçlar kaza edilir, verilmeyen zekât verilir.']
      },
      {
        baslik: 'Adım adım tövbe',
        adimlar: [
          { baslik: 'Abdest', metin: 'Abdest alınır.' },
          {
            baslik: 'Tövbe namazı',
            metin: '"Niyet ettim Allah rızası için tövbe namazı kılmaya" diye niyet edilir ve iki rekâtlı nafile namaz gibi kılınır. Kılmak güzel bir edeptir; tövbenin şartı değildir.'
          },
          {
            baslik: "Allah'a hamd ve salavat",
            metin: "Namazdan sonra Allah'a hamd edilir, Peygamberimize salavat getirilir.",
            ifade: { arapca: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', okunus: 'Allâhümme salli alâ Muhammed', anlam: "Allah'ım, Muhammed'e rahmet eyle" }
          },
          {
            baslik: 'İstiğfar',
            metin: 'Samimi bir kalple bağışlanma dilenir. En kısası "Estağfirullâh"tır; Peygamberimizin "istiğfarın efendisi" dediği Seyyidü\'l-istiğfar da okunabilir.',
            ifade: { arapca: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ', okunus: "Estağfirullâhe'l-azîm ve etûbü ileyh", anlam: "Yüce Allah'tan bağışlanma diler, O'na tövbe ederim" }
          },
          {
            baslik: 'Seyyidü\'l-istiğfar',
            metin: 'Günahı itiraf edip bağışlanma dilenen, Peygamberimizin öğrettiği istiğfar duası.',
            ifade: {
              arapca:
                'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
              okunus:
                "Allâhümme ente rabbî, lâ ilâhe illâ ente, halaktenî ve ene abdük, ve ene alâ ahdike ve va'dike me'steta'tü, eûzü bike min şerri mâ sana'tü, ebûü leke bi ni'metike aleyye, ve ebûü bi zenbî fağfirlî, fe innehû lâ yağfiru'z-zünûbe illâ ente",
              anlam:
                "Allah'ım, Sen benim Rabbimsin, Senden başka ilah yoktur. Beni Sen yarattın, ben Senin kulunum. Gücüm yettiğince Sana verdiğim söze ve vaade bağlıyım. Yaptıklarımın kötülüğünden Sana sığınırım. Bana verdiğin nimetleri ve günahımı itiraf ederim; beni bağışla, çünkü günahları Senden başkası bağışlayamaz."
            }
          },
          {
            baslik: 'Kendi dilinle dua',
            metin: 'Kişi kendi sözleriyle, içinden geldiği gibi dua eder. Tövbenin Arapça olması gerekmez; samimiyet esastır.'
          },
          {
            baslik: 'Ardından',
            metin: "Günah insanlara anlatılmaz; Allah'ın örttüğü açılmaz. Kötülüğün yerine iyilik yapılır, günaha götüren ortamdan uzak durulur."
          }
        ]
      }
    ]
  }
];

export function rehberKonusu(id: string): RehberKonu | undefined {
  return REHBER.find((k) => k.id === id);
}
