/**
 * Dualar ve sureler.
 *
 * - Surelerin ve Kur'an'dan alınan duaların Arapçası doğrudan Kur'an metninden
 *   (src/data/kuran/metin.json) gelir; burada yalnızca yerleri yazılıdır.
 * - Okunuşlar ve Türkçe anlamlar bu proje için yazıldı.
 * - Kur'an dışı duaların (Sübhâneke, Ettehiyyâtü, Salli-Bârik, Kunut, hadislerdeki dualar)
 *   Arapçası standart metinden yazıldı.
 *
 * YAYINDAN ÖNCE: Bütün okunuş, anlam ve Kur'an dışı Arapça metinler bir hocanın
 * kontrolünden geçecek. Kontrol edilen duanın `kontrol` alanı true yapılır.
 */
import { SURELER } from './kuran/meta';

export type KategoriId = 'namaz' | 'sabah-aksam' | 'yemek' | 'yolculuk' | 'sifa' | 'ramazan';

export const KATEGORILER: { id: KategoriId; ad: string }[] = [
  { id: 'namaz', ad: 'Namaz duaları ve sureleri' },
  { id: 'sabah-aksam', ad: 'Sabah-akşam' },
  { id: 'yemek', ad: 'Yemek' },
  { id: 'yolculuk', ad: 'Yolculuk' },
  { id: 'sifa', ad: 'Şifa' },
  { id: 'ramazan', ad: 'Ramazan' }
];

export interface Satir {
  /** Kur'an dışı dua için Arapça metin */
  ar?: string;
  /** Kur'an'dan bir ayet: genel sırası */
  kuran?: number;
  /** Ayetin yalnızca bir bölümü: kelime sırasıyla (0'dan), son dahil değil */
  kirp?: { bas: number; son?: number };
  ok: string;
  tr: string;
}

export interface Dua {
  id: string;
  ad: string;
  alt: string;
  kategori: KategoriId[];
  kaynak: string;
  satirlar: Satir[];
  /** Kur'an sekmesinde açılacak sure (uzun sureler için) */
  kuranSure?: number;
  kontrol: boolean;
}

/** Sure ve ayet numarasından genel sıra */
const k = (sure: number, ayet: number) => SURELER[sure - 1].bas + ayet - 1;

function sure(id: string, ad: string, n: number, ok: string[], tr: string[]): Dua {
  if (ok.length !== SURELER[n - 1].ayet || tr.length !== ok.length) throw new Error(`${ad}: satır sayısı ayet sayısıyla aynı değil`);
  return {
    id,
    ad,
    alt: `Kur'an · ${SURELER[n - 1].ad} suresi`,
    kategori: ['namaz'],
    kaynak: `${SURELER[n - 1].ad} suresi (${n})`,
    satirlar: ok.map((o, i) => ({ kuran: k(n, i + 1), ok: o, tr: tr[i] })),
    kontrol: false
  };
}

export const DUALAR: Dua[] = [
  sure('fatiha', 'Fâtiha', 1, [
    'Bismillâhirrahmânirrahîm',
    "Elhamdü lillâhi rabbi'l-âlemîn",
    'Errahmânirrahîm',
    "Mâliki yevmi'd-dîn",
    "İyyâke na'büdü ve iyyâke neste'în",
    "İhdine's-sırâta'l-müstakîm",
    "Sırâta'llezîne en'amte aleyhim ğayri'l-mağdûbi aleyhim ve le'd-dâllîn"
  ], [
    "Rahmân ve Rahîm olan Allah'ın adıyla.",
    "Hamd, âlemlerin Rabbi olan Allah'a mahsustur.",
    "O, Rahmân'dır, Rahîm'dir.",
    'Din (hesap) gününün sahibidir.',
    'Yalnız sana kulluk eder, yalnız senden yardım dileriz.',
    'Bizi doğru yola ilet.',
    'Kendilerine nimet verdiklerinin yoluna; gazaba uğramışların ve yolunu şaşırmışların yoluna değil.'
  ]),
  {
    id: 'subhaneke',
    ad: 'Sübhâneke',
    alt: 'Namaz duası',
    kategori: ['namaz'],
    kaynak: 'Namazın başında okunur',
    kontrol: false,
    satirlar: [
      { ar: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ', ok: 'Sübhânekellâhümme ve bi hamdik', tr: "Allah'ım! Seni her türlü eksiklikten uzak tutar, sana hamd ederim." },
      { ar: 'وَتَبَارَكَ اسْمُكَ', ok: 've tebârakesmük', tr: 'Senin adın mübarektir.' },
      { ar: 'وَتَعَالَى جَدُّكَ', ok: 've teâlâ ceddük', tr: 'Şanın her şeyden yücedir.' },
      { ar: 'وَلَا إِلَهَ غَيْرُكَ', ok: 've lâ ilâhe ğayrük', tr: 'Senden başka ilah yoktur.' }
    ]
  },
  {
    id: 'tahiyyat',
    ad: 'Ettehiyyâtü',
    alt: 'Namaz duası',
    kategori: ['namaz'],
    kaynak: 'Oturuşlarda okunur',
    kontrol: false,
    satirlar: [
      { ar: 'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ', ok: 'Ettehiyyâtü lillâhi vessalevâtü vettayyibât', tr: "Bütün dualar, ibadetler ve güzel sözler Allah'a aittir." },
      { ar: 'السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ', ok: "Esselâmü aleyke eyyühe'n-nebiyyü ve rahmetullâhi ve berekâtüh", tr: "Ey Peygamber! Allah'ın selamı, rahmeti ve bereketi senin üzerine olsun." },
      { ar: 'السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ', ok: "Esselâmü aleynâ ve alâ ibâdillâhi's-sâlihîn", tr: "Selam bizim üzerimize ve Allah'ın salih kulları üzerine olsun." },
      { ar: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ', ok: 'Eşhedü en lâ ilâhe illallâh ve eşhedü enne Muhammeden abdühû ve resûlüh', tr: "Şahitlik ederim ki Allah'tan başka ilah yoktur; yine şahitlik ederim ki Muhammed O'nun kulu ve elçisidir." }
    ]
  },
  {
    id: 'salli',
    ad: 'Allâhümme salli',
    alt: 'Namaz duası',
    kategori: ['namaz'],
    kaynak: 'Son oturuşta okunur',
    kontrol: false,
    satirlar: [
      { ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ', ok: 'Allâhümme salli alâ Muhammedin ve alâ âli Muhammed', tr: "Allah'ım! Muhammed'e ve Muhammed'in ailesine rahmet eyle." },
      { ar: 'كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ', ok: 'Kemâ salleyte alâ İbrâhîme ve alâ âli İbrâhîm, inneke hamîdün mecîd', tr: "İbrahim'e ve İbrahim'in ailesine rahmet ettiğin gibi. Şüphesiz sen övülmeye layıksın, şanı yücesin." }
    ]
  },
  {
    id: 'barik',
    ad: 'Allâhümme bârik',
    alt: 'Namaz duası',
    kategori: ['namaz'],
    kaynak: 'Son oturuşta okunur',
    kontrol: false,
    satirlar: [
      { ar: 'اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ', ok: 'Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed', tr: "Allah'ım! Muhammed'e ve Muhammed'in ailesine bereket ver." },
      { ar: 'كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ', ok: 'Kemâ bârekte alâ İbrâhîme ve alâ âli İbrâhîm, inneke hamîdün mecîd', tr: "İbrahim'e ve İbrahim'in ailesine bereket verdiğin gibi. Şüphesiz sen övülmeye layıksın, şanı yücesin." }
    ]
  },
  {
    id: 'rabbena-atina',
    ad: 'Rabbenâ âtinâ',
    alt: 'Namaz duası · Kur\'an',
    kategori: ['namaz'],
    kaynak: 'Bakara suresi, 201',
    kontrol: false,
    satirlar: [
      { kuran: k(2, 201), kirp: { bas: 3 }, ok: "Rabbenâ âtinâ fi'd-dünyâ haseneten ve fi'l-âhirati haseneten ve kınâ azâbe'n-nâr", tr: 'Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver ve bizi ateş azabından koru.' }
    ]
  },
  {
    id: 'rabbenagfirli',
    ad: 'Rabbenâğfirlî',
    alt: 'Namaz duası · Kur\'an',
    kategori: ['namaz'],
    kaynak: 'İbrâhîm suresi, 41',
    kontrol: false,
    satirlar: [
      { kuran: k(14, 41), ok: "Rabbenâğfirlî ve li vâlideyye ve li'l-mü'minîne yevme yekûmü'l-hisâb", tr: 'Rabbimiz! Hesap gününde beni, anne babamı ve bütün müminleri bağışla.' }
    ]
  },
  {
    id: 'kunut',
    ad: 'Kunut duaları',
    alt: 'Vitir namazında',
    kategori: ['namaz'],
    kaynak: 'Vitir namazının üçüncü rekâtında okunur',
    kontrol: false,
    satirlar: [
      { ar: 'اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنَسْتَهْدِيكَ', ok: 'Allâhümme innâ nesteînüke ve nestağfirüke ve nestehdîk', tr: "Allah'ım! Senden yardım isteriz, bağışlanma dileriz, bizi doğru yola iletmeni isteriz." },
      { ar: 'وَنُؤْمِنُ بِكَ وَنَتُوبُ إِلَيْكَ وَنَتَوَكَّلُ عَلَيْكَ', ok: "Ve nü'minü bike ve netûbü ileyk ve netevekkelü aleyk", tr: 'Sana inanır, sana tövbe eder ve sana güveniriz.' },
      { ar: 'وَنُثْنِي عَلَيْكَ الْخَيْرَ كُلَّهُ نَشْكُرُكَ وَلَا نَكْفُرُكَ', ok: "Ve nüsnî aleyke'l-hayra küllehû neşkürüke ve lâ nekfürük", tr: 'Seni bütün iyiliklerle överiz; sana şükrederiz, nimetlerini inkâr etmeyiz.' },
      { ar: 'وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ', ok: 'Ve nahleu ve netrükü men yefcürük', tr: 'Sana karşı geleni bırakır, ondan uzak dururuz.' },
      { ar: 'اللَّهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ', ok: "Allâhümme iyyâke na'büdü ve leke nusallî ve nescüdü", tr: "Allah'ım! Yalnız sana kulluk ederiz; yalnız senin için namaz kılar, sana secde ederiz." },
      { ar: 'وَإِلَيْكَ نَسْعَى وَنَحْفِدُ نَرْجُو رَحْمَتَكَ وَنَخْشَى عَذَابَكَ', ok: "Ve ileyke nes'â ve nahfidü nercû rahmeteke ve nahşâ azâbek", tr: 'Sana koşar, sana yaklaştıran işleri yapmaya çalışırız; rahmetini umar, azabından korkarız.' },
      { ar: 'إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ', ok: "İnne azâbeke bi'l-küffâri mülhik", tr: 'Şüphesiz senin azabın inkâr edenlere ulaşacaktır.' }
    ]
  },
  {
    id: 'ayetelkursi',
    ad: "Âyetü'l-Kürsî",
    alt: "Kur'an · Bakara 255",
    kategori: ['namaz', 'sabah-aksam'],
    kaynak: 'Bakara suresi, 255',
    kontrol: false,
    satirlar: [
      {
        kuran: k(2, 255),
        ok: "Allâhü lâ ilâhe illâ hüve'l-hayyü'l-kayyûm, lâ te'huzühû sinetün ve lâ nevm, lehû mâ fi's-semâvâti ve mâ fi'l-ard, men zellezî yeşfeu indehû illâ bi iznih, ya'lemü mâ beyne eydîhim ve mâ halfehüm, ve lâ yuhîtûne bi şey'in min ilmihî illâ bi mâ şâ', vesia kürsiyyühü's-semâvâti ve'l-ard, ve lâ yeûdühû hıfzuhümâ ve hüve'l-aliyyü'l-azîm",
        tr: "Allah, kendisinden başka ilah olmayandır. Diridir, her şeyi ayakta tutandır. O'nu ne uyuklama ne de uyku tutar. Göklerde ve yerde ne varsa O'nundur. İzni olmadan O'nun katında kim şefaat edebilir? O, insanların önlerindekini ve arkalarındakini bilir. Onlar O'nun bilgisinden, dilediği kadarından başkasını kavrayamazlar. O'nun kürsüsü gökleri ve yeri kaplamıştır. Onları korumak O'na ağır gelmez. O yücedir, büyüktür."
      }
    ]
  },
  sure('fil', 'Fîl suresi', 105, [
    "Elem tera keyfe fe'ale rabbüke bi ashâbi'l-fîl",
    'Elem yec\'al keydehüm fî tadlîl',
    'Ve ersele aleyhim tayran ebâbîl',
    'Termîhim bi hıcâratin min siccîl',
    "Fe cealehüm ke asfin me'kûl"
  ], [
    'Rabbinin fil sahiplerine ne yaptığını görmedin mi?',
    'Onların tuzaklarını boşa çıkarmadı mı?',
    'Üzerlerine sürü sürü kuşlar gönderdi.',
    'O kuşlar onlara pişmiş çamurdan taşlar atıyordu.',
    'Sonunda onları yenip çiğnenmiş ekin yaprağı gibi yaptı.'
  ]),
  sure('kureys', 'Kureyş suresi', 106, [
    'Li îlâfi kureyş',
    "Îlâfihim rihlete'ş-şitâi ve's-sayf",
    "Felya'büdû rabbe hâze'l-beyt",
    "Ellezî et'amehüm min cû'in ve âmenehüm min havf"
  ], [
    "Kureyş'i alıştırdığı için,",
    'onları kış ve yaz yolculuklarına alıştırdığı için,',
    "onlar bu evin (Kâbe'nin) Rabbine kulluk etsinler.",
    'O ki onları açlıktan doyurdu ve korkudan emin kıldı.'
  ]),
  sure('maun', 'Mâûn suresi', 107, [
    "Era'eytellezî yükezzibü bi'd-dîn",
    "Fe zâlikellezî yedu'u'l-yetîm",
    "Ve lâ yehuddu alâ taâmi'l-miskîn",
    "Fe veylün li'l-musallîn",
    'Ellezîne hüm an salâtihim sâhûn',
    'Ellezîne hüm yürâûn',
    "Ve yemneûne'l-mâûn"
  ], [
    'Dini yalanlayanı gördün mü?',
    'İşte o, yetimi itip kakar,',
    'yoksulu doyurmaya teşvik etmez.',
    'Yazıklar olsun o namaz kılanlara ki,',
    'onlar namazlarını önemsemezler,',
    'gösteriş yaparlar,',
    've en küçük yardımı bile esirgerler.'
  ]),
  sure('kevser', 'Kevser suresi', 108, ["İnnâ a'taynâke'l-kevser", "Fe salli li rabbike ve'nhar", "İnne şânieke hüve'l-ebter"], [
    "Şüphesiz biz sana Kevser'i verdik.",
    'Öyleyse Rabbin için namaz kıl ve kurban kes.',
    'Asıl soyu kesik olan, sana kin besleyendir.'
  ]),
  sure('kafirun', 'Kâfirûn suresi', 109, [
    "Kul yâ eyyühe'l-kâfirûn",
    "Lâ a'büdü mâ ta'büdûn",
    "Ve lâ entüm âbidûne mâ a'büd",
    'Ve lâ ene âbidün mâ abedtüm',
    "Ve lâ entüm âbidûne mâ a'büd",
    'Leküm dînüküm ve liye dîn'
  ], [
    'De ki: Ey inkâr edenler!',
    'Ben sizin taptıklarınıza tapmam.',
    'Siz de benim kulluk ettiğime kulluk etmezsiniz.',
    'Ben de sizin taptıklarınıza tapacak değilim.',
    'Siz de benim kulluk ettiğime kulluk edecek değilsiniz.',
    'Sizin dininiz size, benim dinim banadır.'
  ]),
  sure('nasr', 'Nasr suresi', 110, ["İzâ câe nasrullâhi ve'l-feth", "Ve raeyte'n-nâse yedhulûne fî dînillâhi efvâcâ", 'Fe sebbih bi hamdi rabbike vestağfirh, innehû kâne tevvâbâ'], [
    "Allah'ın yardımı ve fetih geldiğinde,",
    "ve insanların bölük bölük Allah'ın dinine girdiğini gördüğünde,",
    "Rabbini hamd ile tesbih et ve O'ndan bağışlanma dile. Şüphesiz O, tövbeleri çok kabul edendir."
  ]),
  sure('tebbet', 'Tebbet suresi', 111, [
    'Tebbet yedâ ebî lehebin ve tebb',
    'Mâ ağnâ anhü mâlühû ve mâ keseb',
    'Se yaslâ nâran zâte leheb',
    "Vemraetühû hammâlete'l-hatab",
    'Fî cîdihâ hablün min mesed'
  ], [
    "Ebû Leheb'in elleri kurusun; kurudu da.",
    'Ne malı ne de kazandıkları ona fayda verdi.',
    'O, alevli bir ateşe girecek.',
    'Odun taşıyıcı karısı da,',
    'boynunda hurma lifinden bir ip olduğu hâlde.'
  ]),
  sure('ihlas', 'İhlâs suresi', 112, ['Kul hüvallâhü ehad', "Allâhü's-samed", 'Lem yelid ve lem yûled', 'Ve lem yekün lehû küfüven ehad'], [
    "De ki: O, Allah'tır, birdir.",
    "Allah sameddir; her şey O'na muhtaçtır, O hiçbir şeye muhtaç değildir.",
    'O doğurmamış ve doğurulmamıştır.',
    "Hiçbir şey O'na denk değildir."
  ]),
  sure('felak', 'Felak suresi', 113, [
    "Kul eûzü bi rabbi'l-felak",
    'Min şerri mâ halak',
    'Ve min şerri ğâsikın izâ vekab',
    "Ve min şerri'n-neffâsâti fi'l-ukad",
    'Ve min şerri hâsidin izâ hased'
  ], [
    'De ki: Sabahın Rabbine sığınırım,',
    'yarattığı şeylerin şerrinden,',
    'karanlığı çöktüğünde gecenin şerrinden,',
    'düğümlere üfleyenlerin şerrinden,',
    've kıskandığı zaman kıskancın şerrinden.'
  ]),
  sure('nas', 'Nâs suresi', 114, [
    "Kul eûzü bi rabbi'n-nâs",
    "Meliki'n-nâs",
    "İlâhi'n-nâs",
    "Min şerri'l-vesvâsi'l-hannâs",
    "Ellezî yüvesvisü fî sudûri'n-nâs",
    "Mine'l-cinneti ve'n-nâs"
  ], [
    'De ki: İnsanların Rabbine sığınırım,',
    "insanların Melik'ine (hükümdarına),",
    "insanların İlah'ına,",
    'sinsice vesvese verenin şerrinden;',
    'o ki insanların göğüslerine vesvese verir,',
    'gerek cinlerden gerek insanlardan.'
  ]),
  {
    id: 'sabah',
    ad: 'Sabah duası',
    alt: 'Güne başlarken',
    kategori: ['sabah-aksam'],
    kaynak: 'Tirmizî, Deavât 13; Ebû Dâvûd, Edeb 101',
    kontrol: false,
    satirlar: [
      { ar: 'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا', ok: 'Allâhümme bike asbahnâ ve bike emseynâ', tr: "Allah'ım! Senin izninle sabaha ve akşama ulaştık." },
      { ar: 'وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ', ok: "Ve bike nahyâ ve bike nemûtü ve ileyke'n-nüşûr", tr: 'Senin izninle yaşar, senin izninle ölürüz. Dönüş de sanadır.' }
    ]
  },
  {
    id: 'aksam',
    ad: 'Akşam duası',
    alt: 'Akşam olunca',
    kategori: ['sabah-aksam'],
    kaynak: 'Tirmizî, Deavât 13',
    kontrol: false,
    satirlar: [
      { ar: 'اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا', ok: 'Allâhümme bike emseynâ ve bike asbahnâ', tr: "Allah'ım! Senin izninle akşama ve sabaha ulaştık." },
      { ar: 'وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ', ok: "Ve bike nahyâ ve bike nemûtü ve ileyke'l-masîr", tr: 'Senin izninle yaşar, senin izninle ölürüz. Varış da sanadır.' }
    ]
  },
  {
    id: 'yatarken',
    ad: 'Yatarken',
    alt: 'Uyumadan önce',
    kategori: ['sabah-aksam'],
    kaynak: 'Buhârî, Deavât 7',
    kontrol: false,
    satirlar: [{ ar: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', ok: 'Bismike Allâhümme emûtü ve ahyâ', tr: "Allah'ım! Senin adınla uyur, senin adınla uyanırım." }]
  },
  {
    id: 'uyaninca',
    ad: 'Uyanınca',
    alt: 'Güne uyanınca',
    kategori: ['sabah-aksam'],
    kaynak: 'Buhârî, Deavât 7',
    kontrol: false,
    satirlar: [
      { ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', ok: "Elhamdü lillâhillezî ahyânâ ba'de mâ emâtenâ ve ileyhi'n-nüşûr", tr: "Bizi uyuttuktan sonra uyandıran Allah'a hamd olsun. Dönüş O'nadır." }
    ]
  },
  {
    id: 'yemek-once',
    ad: 'Yemeğe başlarken',
    alt: 'Sofraya otururken',
    kategori: ['yemek'],
    kaynak: 'Tirmizî, Et\'ime 47; Ebû Dâvûd, Et\'ime 15',
    kontrol: false,
    satirlar: [
      { ar: 'بِسْمِ اللَّهِ', ok: 'Bismillâh', tr: "Allah'ın adıyla." },
      { ar: 'بِسْمِ اللَّهِ أَوَّلَهُ وَآخِرَهُ', ok: 'Bismillâhi evvelehû ve âhirahû', tr: "Başında söylemeyi unutursan: Başında da sonunda da Allah'ın adıyla." }
    ]
  },
  {
    id: 'yemek-sonra',
    ad: 'Yemekten sonra',
    alt: 'Sofradan kalkarken',
    kategori: ['yemek'],
    kaynak: 'Ebû Dâvûd, Et\'ime 53; Tirmizî, Deavât 56',
    kontrol: false,
    satirlar: [
      { ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ', ok: "Elhamdü lillâhillezî et'amenâ ve sekânâ ve cealenâ müslimîn", tr: "Bizi yediren, içiren ve Müslüman kılan Allah'a hamd olsun." }
    ]
  },
  {
    id: 'yolculuk',
    ad: 'Yolculuk duası',
    alt: 'Araca binerken',
    kategori: ['yolculuk'],
    kaynak: 'Zuhruf suresi, 13-14',
    kontrol: false,
    satirlar: [
      { kuran: k(43, 13), kirp: { bas: 11 }, ok: 'Sübhânellezî sahhara lenâ hâzâ ve mâ künnâ lehû mukrinîn', tr: "Bunu bizim hizmetimize veren Allah'ın şanı yücedir; yoksa biz buna güç yetiremezdik." },
      { kuran: k(43, 14), ok: 'Ve innâ ilâ rabbinâ le münkalibûn', tr: 'Şüphesiz biz Rabbimize döneceğiz.' }
    ]
  },
  {
    id: 'sifa',
    ad: 'Şifa duası',
    alt: 'Hastaya okunur',
    kategori: ['sifa'],
    kaynak: 'Buhârî, Merdâ 20; Müslim, Selâm 46',
    kontrol: false,
    satirlar: [
      { ar: 'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَأْسَ اشْفِ أَنْتَ الشَّافِي', ok: "Allâhümme rabbe'n-nâs, ezhibi'l-be's, işfi ente'ş-şâfî", tr: "Ey insanların Rabbi olan Allah'ım! Sıkıntıyı gider, şifa ver; şifa veren sensin." },
      { ar: 'لَا شِفَاءَ إِلَّا شِفَاؤُكَ شِفَاءً لَا يُغَادِرُ سَقَمًا', ok: 'Lâ şifâe illâ şifâük, şifâen lâ yüğâdiru sekamâ', tr: 'Senin şifandan başka şifa yoktur. Hiçbir hastalık bırakmayan bir şifa ver.' }
    ]
  },
  {
    id: 'iftar',
    ad: 'İftar duası',
    alt: 'Orucu açarken',
    kategori: ['ramazan'],
    kaynak: 'Ebû Dâvûd, Savm 22',
    kontrol: false,
    satirlar: [{ ar: 'اللَّهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ', ok: 'Allâhümme leke sumtü ve alâ rızkıke eftartü', tr: "Allah'ım! Senin rızan için oruç tuttum, senin rızkınla orucumu açtım." }]
  },
  {
    id: 'kadir',
    ad: 'Kadir Gecesi duası',
    alt: 'Kadir Gecesi',
    kategori: ['ramazan'],
    kaynak: 'Tirmizî, Deavât 84; İbn Mâce, Dua 5',
    kontrol: false,
    satirlar: [{ ar: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي', ok: "Allâhümme inneke afüvvün tühibbü'l-afve fa'fu annî", tr: "Allah'ım! Sen affedicisin, affetmeyi seversin; beni affet." }]
  },
  {
    id: 'mulk',
    ad: 'Mülk suresi',
    alt: "Kur'an · 30 ayet",
    kategori: ['sabah-aksam'],
    kaynak: 'Mülk suresi (67)',
    kuranSure: 67,
    kontrol: false,
    satirlar: []
  },
  {
    id: 'yasin',
    ad: 'Yâsîn suresi',
    alt: "Kur'an · 83 ayet",
    kategori: [],
    kaynak: 'Yâsîn suresi (36)',
    kuranSure: 36,
    kontrol: false,
    satirlar: []
  }
];

/** Namaz duaları ve sureleri bölümündeki sıra */
export const NAMAZ_SIRASI = [
  'subhaneke',
  'fatiha',
  'tahiyyat',
  'salli',
  'barik',
  'rabbena-atina',
  'rabbenagfirli',
  'kunut',
  'ayetelkursi',
  'fil',
  'kureys',
  'maun',
  'kevser',
  'kafirun',
  'nasr',
  'tebbet',
  'ihlas',
  'felak',
  'nas'
];

export const VARSAYILAN_LISTE = ['sabah', 'ayetelkursi', 'mulk'];

export function duaBul(id: string): Dua | undefined {
  return DUALAR.find((d) => d.id === id);
}

/** Satırın Arapçası: Kur'an satırları metinden alınır, gerekirse ayetin bir bölümü. */
export function satirArapca(s: Satir, metin: string[][]): string {
  if (s.ar) return s.ar;
  if (s.kuran == null) return '';
  let sureNo = 0;
  while (sureNo < 113 && SURELER[sureNo + 1].bas <= s.kuran) sureNo++;
  const ayet = metin[sureNo][s.kuran - SURELER[sureNo].bas];
  if (!s.kirp) return ayet;
  return ayet.split(' ').slice(s.kirp.bas, s.kirp.son).join(' ');
}

/**
 * Okuma listesi grupları: önce kullanıcının her gün okudukları, sonra konular (Namaz duaları ve
 * sureleri ilk sırada), en sonda konusu olmayan sureler. Her dua yalnızca ilk konusunda görünür.
 */
export function okumaGruplari(herGun: Dua[]): { id: string; ad: string; dualar: Dua[] }[] {
  const out: { id: string; ad: string; dualar: Dua[] }[] = [{ id: 'hergun', ad: 'Her gün okuduklarım', dualar: herGun }];
  const namazSira = (d: Dua) => {
    const i = NAMAZ_SIRASI.indexOf(d.id);
    return i < 0 ? 999 : i;
  };
  for (const kt of KATEGORILER) {
    let dualar = DUALAR.filter((d) => d.kategori[0] === kt.id);
    if (kt.id === 'namaz') dualar = [...dualar].sort((a, b) => namazSira(a) - namazSira(b));
    if (dualar.length) out.push({ id: kt.id, ad: kt.ad, dualar });
  }
  const diger = DUALAR.filter((d) => d.kategori.length === 0);
  if (diger.length) out.push({ id: 'diger', ad: 'Diğer sureler', dualar: diger });
  return out;
}
