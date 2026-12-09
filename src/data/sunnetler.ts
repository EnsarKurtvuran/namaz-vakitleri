/**
 * Peygamber Efendimizin (s.a.v.) günlük hayattaki sünnetleri.
 *
 * Her sünnet kısa bir açıklama ve ilgili hadisin özüyle (kendi cümlelerimizle, birebir alıntı
 * değil) verildi; kaynak olarak hadis kitabı ve bölümü yazıldı. Yayından önce bir hocanın
 * kontrolünden geçecek (SUNNET_KONTROL).
 */

export interface Sunnet {
  id: string;
  baslik: string;
  /** Ne yapılır */
  aciklama: string;
  /** İlgili hadisin özü (kendi cümlelerimizle) */
  hadis: string;
  kaynak: string;
  /** Dualar bölümünde açılacak dua */
  dua?: string;
  /** Uygulamada açılacak ekran */
  href?: string;
}

export interface SunnetKonusu {
  id: string;
  ad: string;
  sunnetler: Sunnet[];
}

export const SUNNET_KONULARI: SunnetKonusu[] = [
  {
    id: 'yemek',
    ad: 'Yemek ve içmek',
    sunnetler: [
      {
        id: 'besmele-sag',
        baslik: 'Besmeleyle başlamak, sağ elle ve önünden yemek',
        aciklama: 'Yemeğe "Bismillâh" diyerek başlanır; sağ elle ve tabağın önündeki kısmından yenir.',
        hadis: 'Peygamberimiz yanında yemek yiyen bir çocuğa besmele çekmesini, sağ eliyle ve önünden yemesini öğretti.',
        kaynak: 'Buhârî, Et‘ime; Müslim, Eşribe',
        dua: 'yemek-once'
      },
      {
        id: 'ayiplamamak',
        baslik: 'Yemeği ayıplamamak',
        aciklama: 'Beğenilmeyen yemek kötülenmez; istenirse yenir, istenmezse bırakılır.',
        hadis: 'Peygamberimiz hiçbir yemeği ayıplamaz, canı çekerse yer, çekmezse bırakırdı.',
        kaynak: 'Buhârî, Et‘ime; Müslim, Eşribe'
      },
      {
        id: 'hamd',
        baslik: "Yemekten sonra Allah'a hamd etmek",
        aciklama: 'Yemek bitince "Elhamdülillâh" denir, yemek duası okunur.',
        hadis: "Allah, yediği lokma ve içtiği yudum için kendisine hamd eden kuldan razı olur.",
        kaynak: 'Müslim, Zikir',
        dua: 'yemek-sonra'
      },
      {
        id: 'su',
        baslik: 'Suyu oturarak ve üç yudumda içmek',
        aciklama: 'Su oturarak, nefes bardağın dışında alınarak üç seferde içilir.',
        hadis: 'Peygamberimiz su içerken üç kez nefes alır; böylesinin daha kandırıcı ve daha sağlıklı olduğunu söylerdi.',
        kaynak: 'Müslim, Eşribe'
      },
      {
        id: 'az-yemek',
        baslik: 'Ölçülü yemek',
        aciklama: 'Mideyi tıka basa doldurmadan, ölçülü yenir.',
        hadis: "İnsanoğlu midesinden daha kötü bir kap doldurmamıştır; mideyi üçe ayırıp bir kısmını yemeğe, bir kısmını suya, bir kısmını nefese bırakmak tavsiye edilmiştir.",
        kaynak: 'Tirmizî, Zühd; İbn Mâce, Et‘ime'
      }
    ]
  },
  {
    id: 'temizlik',
    ad: 'Temizlik ve giyim',
    sunnetler: [
      {
        id: 'misvak',
        baslik: 'Dişleri temizlemek (misvak)',
        aciklama: 'Abdest alırken ve namazdan önce dişler misvak ya da fırçayla temizlenir.',
        hadis: 'Peygamberimiz, ümmetine zor gelmeyecek olsa her namazda misvak kullanmalarını emredeceğini söyledi.',
        kaynak: 'Buhârî, Cuma; Müslim, Tahâret'
      },
      {
        id: 'sagdan',
        baslik: 'Sağdan başlamak',
        aciklama: 'Giyinirken, ayakkabı giyerken, taranırken ve temizlenirken sağ taraftan başlanır.',
        hadis: 'Peygamberimiz ayakkabı giymede, taranmada, temizlikte, kısacası bütün işlerinde sağdan başlamayı severdi.',
        kaynak: 'Buhârî, Vudû; Müslim, Tahâret'
      },
      {
        id: 'cuma-gusul',
        baslik: 'Cuma günü gusül ve güzel koku',
        aciklama: 'Cuma namazından önce gusledilir, temiz elbise giyilir, güzel koku sürülür.',
        hadis: 'Cuma günü gusledip temizlenen, güzel koku sürünen ve namaza giden kişinin iki Cuma arasındaki günahlarının bağışlanacağı müjdelendi.',
        kaynak: 'Buhârî, Cuma',
        href: '/ibadet/rehber/gusul'
      },
      {
        id: 'guzellik',
        baslik: 'Temiz ve güzel görünmek',
        aciklama: 'Elbise ve beden temiz tutulur, düzgün giyinilir.',
        hadis: 'Allah güzeldir, güzelliği sever.',
        kaynak: 'Müslim, Îmân'
      }
    ]
  },
  {
    id: 'uyku',
    ad: 'Uyku',
    sunnetler: [
      {
        id: 'abdestli-yatmak',
        baslik: 'Abdestli yatmak ve sağ tarafa yatmak',
        aciklama: 'Yatmadan önce abdest alınır, sağ yan üzerine yatılır.',
        hadis: 'Peygamberimiz, yatağa gireceği zaman namaz abdesti gibi abdest alıp sağ tarafa yatmayı tavsiye etti.',
        kaynak: 'Buhârî, Vudû; Müslim, Zikir',
        dua: 'yatarken'
      },
      {
        id: 'uc-sure',
        baslik: 'Yatmadan önce İhlâs, Felak ve Nâs',
        aciklama: 'Üç sure okunur, avuçlara üflenir ve eller bedenin üzerinde gezdirilir.',
        hadis: 'Peygamberimiz her gece yatağına girince bu üç sureyi okur, avuçlarına üfler ve elleriyle bedenini sıvazlardı.',
        kaynak: 'Buhârî, Fezâilü’l-Kur’ân',
        dua: 'ihlas'
      },
      {
        id: 'erken-yatmak',
        baslik: 'Yatsıdan sonra erken yatmak',
        aciklama: 'Yatsıdan sonra gereksiz sohbet uzatılmaz; sabaha dinç kalkmak için erken yatılır.',
        hadis: 'Peygamberimiz yatsıdan önce uyumayı ve yatsıdan sonra boş sohbeti hoş görmezdi.',
        kaynak: 'Buhârî, Mevâkît'
      },
      {
        id: 'uyaninca',
        baslik: 'Uyanınca hamd etmek',
        aciklama: 'Uyanınca uyandırdığı için Allah’a hamd edilir.',
        hadis: 'Peygamberimiz uyanınca, ölümden (uykudan) sonra kendisini dirilten Allah’a hamd ederdi.',
        kaynak: 'Buhârî, Daavât',
        dua: 'uyaninca'
      }
    ]
  },
  {
    id: 'insanlar',
    ad: 'Aile ve insanlarla',
    sunnetler: [
      {
        id: 'selam',
        baslik: 'Selamı yaymak',
        aciklama: 'Tanıyan tanımayan herkese selam verilir, selam alınır.',
        hadis: 'Peygamberimiz, birbirini sevmenin yolunun aranızda selamı yaymak olduğunu söyledi.',
        kaynak: 'Müslim, Îmân'
      },
      {
        id: 'guler-yuz',
        baslik: 'Güler yüzlü olmak',
        aciklama: 'İnsanlar tebessümle karşılanır.',
        hadis: 'Hiçbir iyiliği küçük görme; kardeşini güler yüzle karşılamak bile olsa.',
        kaynak: 'Müslim, Birr'
      },
      {
        id: 'guzel-soz',
        baslik: 'Güzel söz söylemek',
        aciklama: 'Kırıcı sözden kaçınılır, gönül alan söz söylenir.',
        hadis: 'Güzel söz sadakadır.',
        kaynak: 'Buhârî, Edeb; Müslim, Zekât'
      },
      {
        id: 'hediye',
        baslik: 'Hediyeleşmek',
        aciklama: 'Küçük de olsa hediye verilir, verilen hediye kabul edilir.',
        hadis: 'Hediyeleşin ki birbirinizi sevesiniz.',
        kaynak: 'Buhârî, el-Edebü’l-müfred'
      },
      {
        id: 'komsu',
        baslik: 'Komşuya iyilik',
        aciklama: 'Komşunun hali sorulur, ihtiyacı görülür, ona eziyet edilmez.',
        hadis: 'Cebrâil komşu hakkında o kadar çok tavsiyede bulundu ki Peygamberimiz komşuyu mirasçı kılacağını sandı.',
        kaynak: 'Buhârî, Edeb; Müslim, Birr'
      },
      {
        id: 'hasta',
        baslik: 'Hastayı ziyaret etmek',
        aciklama: 'Hasta olan yakın, komşu ve arkadaş ziyaret edilir, ona dua edilir.',
        hadis: 'Müslümanın Müslüman üzerindeki haklarından biri, hastalandığında onu ziyaret etmektir.',
        kaynak: 'Buhârî, Cenâiz; Müslim, Selâm'
      },
      {
        id: 'aile',
        baslik: 'Evde aileye yardım etmek',
        aciklama: 'Ev işlerinde aileye yardım edilir.',
        hadis: 'Hz. Âişe, Peygamberimizin evde ailesinin işlerine yardım ettiğini, namaz vakti gelince namaza çıktığını anlattı.',
        kaynak: 'Buhârî, Ezân'
      },
      {
        id: 'hapsirmak',
        baslik: 'Hapşırınca hamd etmek',
        aciklama: 'Hapşıran "Elhamdülillâh" der; duyan "Yerhamükellâh" (Allah sana rahmet etsin) diye karşılık verir.',
        hadis: 'Peygamberimiz hapşıranın Allah’a hamd etmesini, duyanın da ona rahmet dilemesini öğretti.',
        kaynak: 'Buhârî, Edeb'
      },
      {
        id: 'kolaylastirmak',
        baslik: 'Kolaylaştırmak',
        aciklama: 'İnsanlara kolaylık gösterilir; müjdelenir, nefret ettirilmez.',
        hadis: 'Kolaylaştırın, zorlaştırmayın; müjdeleyin, nefret ettirmeyin.',
        kaynak: 'Buhârî, İlim; Müslim, Cihâd'
      },
      {
        id: 'ofke',
        baslik: 'Öfkeye hâkim olmak',
        aciklama: 'Öfke anında susulur, gerekirse oturulur ya da abdest alınır.',
        hadis: 'Kendisinden öğüt isteyen birine Peygamberimiz tekrar tekrar "Öfkelenme" dedi.',
        kaynak: 'Buhârî, Edeb'
      }
    ]
  },
  {
    id: 'ibadet',
    ad: 'İbadet',
    sunnetler: [
      {
        id: 'sunnet-namazlar',
        baslik: 'Farzlarla birlikte sünnetleri kılmak',
        aciklama: 'Sabahın, öğlenin, akşamın ve yatsının sünnetleri farzlarla birlikte kılınır.',
        hadis: 'Günde on iki rekât sünnet namaz kılan kimse için cennette bir ev yapılacağı müjdelendi.',
        kaynak: 'Müslim, Salâtü’l-müsâfirîn',
        href: '/ibadet/rehber/namaz'
      },
      {
        id: 'tesbihat',
        baslik: 'Namazdan sonra tesbihat',
        aciklama: 'Farz namazdan sonra 33 kez Sübhânallâh, 33 kez Elhamdülillâh, 33 kez Allâhu ekber denir.',
        hadis: 'Peygamberimiz her namazın ardından bu tesbihleri yapmayı tavsiye etti.',
        kaynak: 'Müslim, Mesâcid',
        href: '/ibadet/zikirmatik'
      },
      {
        id: 'pazartesi-persembe',
        baslik: 'Pazartesi ve perşembe orucu',
        aciklama: 'İsteyen pazartesi ve perşembe günleri nafile oruç tutar.',
        hadis: 'Peygamberimiz, amellerin pazartesi ve perşembe günleri Allah’a arz edildiğini, kendi amelinin oruçluyken arz edilmesini sevdiğini söyledi.',
        kaynak: 'Tirmizî, Savm'
      },
      {
        id: 'cuma-salavat',
        baslik: 'Cuma günü çokça salavat',
        aciklama: 'Cuma gecesi ve gününde Peygamberimize çokça salavat getirilir.',
        hadis: 'Peygamberimiz, Cuma günü kendisine çokça salavat getirilmesini istedi.',
        kaynak: 'Ebû Dâvûd, Salât',
        dua: 'salli'
      },
      {
        id: 'kuran',
        baslik: "Her gün biraz Kur'an okumak",
        aciklama: "Az da olsa her gün Kur'an okunur.",
        hadis: 'Allah katında amellerin en sevimlisi, az da olsa devamlı olanıdır.',
        kaynak: 'Buhârî, Rikâk; Müslim, Salâtü’l-müsâfirîn',
        href: '/kuran'
      }
    ]
  }
];

export const SUNNETLER: Sunnet[] = SUNNET_KONULARI.flatMap((k) => k.sunnetler);

export const SUNNET_KONTROL = false;

/** Günün sünneti: her gün sırayla bir sünnet */
export function gununSunneti(gunNo: number): Sunnet {
  return SUNNETLER[((gunNo % SUNNETLER.length) + SUNNETLER.length) % SUNNETLER.length];
}
