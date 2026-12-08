/**
 * Tecvid dersleri: Elif Be'den sonra Kur'an'ı kurallarıyla okumak.
 *
 * Türkiye'de okutulan tecvid derslerindeki sıra ve ölçüler esas alınarak (Hafs rivayeti,
 * Diyanet ve MEB ders kitapları) kendi cümlelerimizle kısaca yazıldı. Uzatma ölçüleri
 * normal okuyuşa göredir. Yayından önce bir hocanın kontrolünden geçecek (`kontrol`).
 */

export interface TecvidOrnek {
  arapca: string;
  okunus: string;
  not?: string;
}

export interface TecvidKurali {
  ad: string;
  metin: string;
  /** Kuralın harfleri ya da mushaftaki işareti (büyük gösterilir) */
  harfler?: string;
  ornekler: TecvidOrnek[];
}

export interface TecvidDersi {
  id: string;
  baslik: string;
  ozet: string;
  kurallar: TecvidKurali[];
}

export const TECVID_KONTROL = false;

export const TECVID_DERSLERI: TecvidDersi[] = [
  {
    id: 'giris',
    baslik: 'Tecvid nedir?',
    ozet: "Tecvid, Kur'an'ı her harfi yerinden çıkararak ve hakkını vererek, kurallarına uygun okumaktır. Kur'an'ı tecvidle okumak gerekir; anlamı bozacak hatalardan kaçınmak farzdır.",
    kurallar: [
      {
        ad: 'Mahreç',
        metin: 'Harfin ağızda ve boğazda çıktığı yerdir. Her harf kendi yerinden çıkarılır; örneğin ح boğazın ortasından, ه boğazın en dibinden gelir. Birbirine benzeyen harfleri karıştırmak anlamı değiştirebilir.',
        ornekler: [
          { arapca: 'الْحَمْدُ', okunus: "el-hamdü", not: 'ح: boğazın ortasından, hırıltısız' },
          { arapca: 'هُدًى', okunus: 'hüden', not: 'ه: boğazın dibinden, hafif nefesle' }
        ]
      },
      {
        ad: 'Kalın harfler',
        metin: 'Bu yedi harf her zaman kalın, ağzı doldurarak okunur. Diğer harfler ince okunur; ra ve Allah lafzındaki lam duruma göre değişir.',
        harfler: 'خ ص ض ط ظ غ ق',
        ornekler: [
          { arapca: 'صِرَاطَ', okunus: 'sırâta' },
          { arapca: 'قَالَ', okunus: 'kâle' },
          { arapca: 'الْمَغْضُوبِ', okunus: "el-mağdûbi" }
        ]
      },
      {
        ad: 'Okuma hızları',
        metin: 'Tahkik ağır ve tane tane, tedvir orta hızda, hadr hızlı okuyuştur. Hangisiyle okunursa okunsun tecvid kuralları korunur.',
        ornekler: []
      }
    ]
  },
  {
    id: 'med',
    baslik: 'Med: uzatmalar',
    ozet: 'Med, harfi uzatarak okumaktır. Med harfleri üçtür: üstünlü harften sonra gelen elif, ötreli harften sonra gelen sakin vav, esreli harften sonra gelen sakin ye. Uzunluk "elif" ile ölçülür; bir elif, iki hareke kadardır.',
    kurallar: [
      {
        ad: 'Medd-i tabii',
        metin: 'Med harfinden sonra hemze ya da sükûn gelmezse olur. Bir elif kadar uzatılır; ne kısa ne uzun.',
        harfler: 'ا و ي',
        ornekler: [
          { arapca: 'قَالَ', okunus: 'kâle' },
          { arapca: 'قِيلَ', okunus: 'kîle' },
          { arapca: 'يَقُولُ', okunus: 'yekûlü' }
        ]
      },
      {
        ad: 'Medd-i muttasıl',
        metin: 'Med harfinden sonra aynı kelimede hemze gelirse olur; mushafta üzerinde med işareti vardır. Kısa okunamaz; normal okuyuşta dört elif kadar uzatılır.',
        ornekler: [
          { arapca: 'جَٓاءَ', okunus: 'câââe' },
          { arapca: 'السَّمَٓاءِ', okunus: "es-semâââi" },
          { arapca: 'سُٓوءَ', okunus: 'sûûûe' }
        ]
      },
      {
        ad: 'Medd-i munfasıl',
        metin: 'Med harfinden sonra gelen hemze ayrı kelimede olursa olur. Bir elif ile dört elif arasında uzatılabilir; bir okuyuşta hep aynı ölçü kullanılır.',
        ornekler: [
          { arapca: 'إِنَّٓا أَعْطَيْنَاكَ', okunus: "innââ a'taynâke" },
          { arapca: 'يَٓا أَيُّهَا', okunus: 'yââ eyyühâ' },
          { arapca: 'وَمَٓا أُنْزِلَ', okunus: 've mââ ünzile' }
        ]
      },
      {
        ad: 'Medd-i lâzım',
        metin: 'Med harfinden sonra şeddeli ya da cezimli bir harf gelirse olur. Dört elif kadar uzatılır.',
        ornekler: [
          { arapca: 'وَلَا الضَّٓالِّينَ', okunus: "ve le'd-dââllîn" },
          { arapca: 'الْحَٓاقَّةُ', okunus: "el-hââkkatü" },
          { arapca: 'الٓمٓ', okunus: 'elif lââm mîîm' }
        ]
      },
      {
        ad: 'Medd-i ârız',
        metin: 'Ayet sonunda durulunca son harf sakin okunur; ondan önceki med harfi uzatılır. Bir elif ile dört elif arasında uzatılabilir.',
        ornekler: [
          { arapca: 'الْعَالَمِينَ', okunus: "el-âlemîîn", not: 'durulunca' },
          { arapca: 'نَسْتَعِينُ', okunus: "neste'îîn", not: 'durulunca' },
          { arapca: 'يَعْلَمُونَ', okunus: "ya'lemûûn", not: 'durulunca' }
        ]
      },
      {
        ad: 'Medd-i lîn',
        metin: 'Üstünlü harften sonra sakin vav ya da ye gelir ve ardından durulursa hafifçe uzatılır.',
        ornekler: [
          { arapca: 'قُرَيْشٍ', okunus: 'kureyş', not: 'durulunca' },
          { arapca: 'خَوْفٍ', okunus: 'havf', not: 'durulunca' },
          { arapca: 'الْبَيْتِ', okunus: "el-beyt", not: 'durulunca' }
        ]
      }
    ]
  },
  {
    id: 'nun',
    baslik: 'Tenvin ve sakin nun',
    ozet: 'Tenvin (iki üstün, iki esre, iki ötre) okunuşta sakin bir nun sesidir. Sakin nun ya da tenvinden sonra gelen harfe göre beş türlü okunur.',
    kurallar: [
      {
        ad: 'İzhar',
        metin: 'Bu boğaz harflerinden biri gelirse nun açıkça, genizden getirilmeden okunur.',
        harfler: 'ء ه ع ح غ خ',
        ornekler: [
          { arapca: 'مَنْ آمَنَ', okunus: 'men âmene' },
          { arapca: 'أَنْعَمْتَ', okunus: "en'amte" },
          { arapca: 'عَلِيمٌ حَكِيمٌ', okunus: 'alîmün hakîm' }
        ]
      },
      {
        ad: 'İdğam maa’l-ğunne',
        metin: 'Bu dört harften biri gelirse nun sonraki harfe katılır ve genizden (ğunneli) okunur.',
        harfler: 'ي ن م و',
        ornekler: [
          { arapca: 'مَنْ يَقُولُ', okunus: 'mey yekûlü' },
          { arapca: 'مِنْ وَالٍ', okunus: 'miv vâl' },
          { arapca: 'خَيْرًا يَرَهُ', okunus: 'hayray yerah' }
        ]
      },
      {
        ad: 'İdğam bilâ-ğunne',
        metin: 'Lam ya da ra gelirse nun sonraki harfe katılır; genizden getirilmez.',
        harfler: 'ل ر',
        ornekler: [
          { arapca: 'مِنْ رَبِّهِمْ', okunus: 'mir rabbihim' },
          { arapca: 'هُدًى لِلْمُتَّقِينَ', okunus: 'hüdel lil-müttakîn' }
        ]
      },
      {
        ad: 'İklab',
        metin: 'Be gelirse nun sesi mim\'e döner ve genizden okunur.',
        harfler: 'ب',
        ornekler: [
          { arapca: 'مِنْ بَعْدِ', okunus: "mim ba'di" },
          { arapca: 'سَمِيعٌ بَصِيرٌ', okunus: 'semî\'um basîr' },
          { arapca: 'أَنْبِئْهُمْ', okunus: "embi'hüm" }
        ]
      },
      {
        ad: 'İhfa',
        metin: 'Kalan on beş harften biri gelirse nun gizlenir: dil nunun yerine değmeden, ses genizden çıkarak okunur.',
        harfler: 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك',
        ornekler: [
          { arapca: 'مِنْ قَبْلِ', okunus: 'min kabli', not: 'nun gizli, genizden' },
          { arapca: 'أَنْتُمْ', okunus: 'entüm', not: 'nun gizli, genizden' },
          { arapca: 'مِنْ شَرِّ', okunus: 'min şerri', not: 'nun gizli, genizden' }
        ]
      }
    ]
  },
  {
    id: 'mim',
    baslik: 'Sakin mim',
    ozet: 'Cezimli (sakin) mimden sonra gelen harfe göre üç türlü okunur.',
    kurallar: [
      {
        ad: 'İhfa-i şefevî',
        metin: 'Be gelirse mim, dudaklar hafifçe kapanarak genizden okunur.',
        harfler: 'ب',
        ornekler: [
          { arapca: 'تَرْمِيهِمْ بِحِجَارَةٍ', okunus: 'termîhim bi hicâratin' },
          { arapca: 'وَهُمْ بِالْآخِرَةِ', okunus: "ve hüm bil-âhirati" }
        ]
      },
      {
        ad: 'İdğam-ı misleyn',
        metin: 'Mim gelirse iki mim birleşir; şeddeli gibi genizden okunur.',
        harfler: 'م',
        ornekler: [
          { arapca: 'لَهُمْ مَا', okunus: 'lehüm mâ' },
          { arapca: 'كَمْ مِنْ', okunus: 'kem min' }
        ]
      },
      {
        ad: 'İzhar-ı şefevî',
        metin: 'Diğer harflerden biri gelirse mim açıkça okunur. Özellikle vav ve fe önünde gizlenmemesine dikkat edilir.',
        ornekler: [
          { arapca: 'عَلَيْهِمْ وَلَا', okunus: 'aleyhim ve lâ' },
          { arapca: 'هُمْ فِيهَا', okunus: 'hüm fîhâ' },
          { arapca: 'أَلَمْ تَرَ', okunus: 'elem tera' }
        ]
      }
    ]
  },
  {
    id: 'gunne',
    baslik: 'Ğunne',
    ozet: 'Ğunne, sesin genizden gelmesidir. Şeddeli nun ve şeddeli mim her zaman ğunneli okunur.',
    kurallar: [
      {
        ad: 'Şeddeli nun ve mim',
        metin: 'Şeddeli nun ve mim, bir elif kadar genizde tutularak okunur.',
        harfler: 'نّ مّ',
        ornekler: [
          { arapca: 'إِنَّ', okunus: 'in-ne' },
          { arapca: 'ثُمَّ', okunus: 'süm-me' },
          { arapca: 'النَّاسِ', okunus: "en-nâs" },
          { arapca: 'عَمَّ', okunus: 'am-me' }
        ]
      }
    ]
  },
  {
    id: 'kalkale',
    baslik: 'Kalkale',
    ozet: 'Kalkale, sakin bir harfi okurken sesin hafifçe sekmesidir. "Kutbu cedd" diye ezberlenen beş harfte olur.',
    kurallar: [
      {
        ad: 'Kalkale harfleri',
        metin: 'Bu harfler cezimli olunca ya da üzerinde durulunca ses hafifçe yankılanarak okunur. Kelime sonunda durulunca kalkale daha belirgindir.',
        harfler: 'ق ط ب ج د',
        ornekler: [
          { arapca: 'أَحَدٌ', okunus: 'ehad', not: 'durulunca' },
          { arapca: 'الْفَلَقِ', okunus: "el-felak", not: 'durulunca' },
          { arapca: 'وَتَبَّ', okunus: 've tebb', not: 'durulunca' },
          { arapca: 'يَدْخُلُونَ', okunus: 'yedhulûne' }
        ]
      }
    ]
  },
  {
    id: 'ra',
    baslik: 'Ra ve Allah lafzı',
    ozet: 'Ra harfi ve "Allah" lafzındaki lam, önündeki harekeye göre kalın ya da ince okunur.',
    kurallar: [
      {
        ad: 'Kalın ra',
        metin: 'Ra üstün ya da ötreli olursa kalın okunur.',
        harfler: 'رَ رُ',
        ornekler: [
          { arapca: 'رَبِّ', okunus: 'rabbi' },
          { arapca: 'رُسُلُ', okunus: 'rusulü' }
        ]
      },
      {
        ad: 'İnce ra',
        metin: 'Ra esreli olursa ya da sakin ra\'dan önceki harf esreli olursa ince okunur.',
        harfler: 'رِ',
        ornekler: [
          { arapca: 'رِجَالٌ', okunus: 'ricâl' },
          { arapca: 'فِرْعَوْنَ', okunus: "fir'avne" }
        ]
      },
      {
        ad: 'Allah lafzı',
        metin: '"Allah" lafzından önceki harf üstün ya da ötreli olursa lam kalın; esreli olursa ince okunur.',
        ornekler: [
          { arapca: 'قَالَ اللَّهُ', okunus: 'kâlallâhu', not: 'kalın' },
          { arapca: 'عَبْدُ اللَّهِ', okunus: 'abdullâhi', not: 'kalın' },
          { arapca: 'بِسْمِ اللَّهِ', okunus: 'bismillâhi', not: 'ince' }
        ]
      }
    ]
  },
  {
    id: 'vakf',
    baslik: 'Durma işaretleri',
    ozet: 'Mushafta ayetlerin üzerindeki işaretler nerede durulup nerede geçileceğini gösterir. Durulan kelimenin son harfi sakin okunur.',
    kurallar: [
      { ad: 'Vakf-ı lâzım', metin: 'Durmak gerekir; geçilirse anlam bozulabilir.', harfler: 'م', ornekler: [] },
      { ad: 'Vakf-ı mutlak', metin: 'Durmak iyi olur.', harfler: 'ط', ornekler: [] },
      { ad: 'Vakf-ı câiz', metin: 'Durmak da geçmek de olur; durmak daha iyidir.', harfler: 'ج', ornekler: [] },
      { ad: 'Vakf-ı mücevvez', metin: 'Durulabilir ama geçmek daha iyidir.', harfler: 'ز', ornekler: [] },
      { ad: 'Vakf-ı murahhas', metin: 'Nefes yetmezse durulabilir; geçmek daha iyidir.', harfler: 'ص', ornekler: [] },
      { ad: 'Lâ', metin: 'Durulmaz. Nefes biterse durulup bir önceki kelimeden tekrar okunur.', harfler: 'لا', ornekler: [] },
      { ad: 'Muânaka', metin: 'Üç noktalı iki işaret bir arada bulunur; ikisinden birinde durulur, ikisinde birden durulmaz.', ornekler: [] },
      { ad: 'Sekte', metin: 'Nefes almadan sesi kısa bir an kesip okumaya devam edilir.', harfler: 'سكتة', ornekler: [] }
    ]
  }
];
