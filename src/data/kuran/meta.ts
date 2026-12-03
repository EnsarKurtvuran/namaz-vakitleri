/**
 * Kur'an-ı Kerim sure, cüz ve sayfa bilgileri.
 * Kaynak: Medine Mushafı (KFGQPC Hafs) düzeni; @quran.ws/text 0.1.0 veri setinden (CC BY 4.0) üretildi.
 * Sure adlarının Arapçası Tanzil Projesi verisinden (CC BY 3.0). Türkçe adlar Diyanet yazımına yakın tutuldu.
 * Bu dosya scripts/kuran_veri.py ile üretilir; elle değiştirmeyin.
 */

export interface Sure {
  n: number;
  ad: string;
  ar: string;
  yer: 'Mekkî' | 'Medenî';
  ayet: number;
  /** İlk ayetin genel sırası (0–6235) */
  bas: number;
  /** Mushafta başladığı sayfa (1–604) */
  sayfa: number;
}

export const SURELER: Sure[] = [
  { n: 1, ad: "Fâtiha", ar: "الفاتحة", yer: 'Mekkî', ayet: 7, bas: 0, sayfa: 1 },
  { n: 2, ad: "Bakara", ar: "البقرة", yer: 'Medenî', ayet: 286, bas: 7, sayfa: 2 },
  { n: 3, ad: "Âl-i İmrân", ar: "آل عمران", yer: 'Medenî', ayet: 200, bas: 293, sayfa: 50 },
  { n: 4, ad: "Nisâ", ar: "النساء", yer: 'Medenî', ayet: 176, bas: 493, sayfa: 77 },
  { n: 5, ad: "Mâide", ar: "المائدة", yer: 'Medenî', ayet: 120, bas: 669, sayfa: 106 },
  { n: 6, ad: "En'âm", ar: "الأنعام", yer: 'Mekkî', ayet: 165, bas: 789, sayfa: 128 },
  { n: 7, ad: "A'râf", ar: "الأعراف", yer: 'Mekkî', ayet: 206, bas: 954, sayfa: 151 },
  { n: 8, ad: "Enfâl", ar: "الأنفال", yer: 'Medenî', ayet: 75, bas: 1160, sayfa: 177 },
  { n: 9, ad: "Tevbe", ar: "التوبة", yer: 'Medenî', ayet: 129, bas: 1235, sayfa: 187 },
  { n: 10, ad: "Yûnus", ar: "يونس", yer: 'Mekkî', ayet: 109, bas: 1364, sayfa: 208 },
  { n: 11, ad: "Hûd", ar: "هود", yer: 'Mekkî', ayet: 123, bas: 1473, sayfa: 221 },
  { n: 12, ad: "Yûsuf", ar: "يوسف", yer: 'Mekkî', ayet: 111, bas: 1596, sayfa: 235 },
  { n: 13, ad: "Ra'd", ar: "الرعد", yer: 'Medenî', ayet: 43, bas: 1707, sayfa: 249 },
  { n: 14, ad: "İbrâhîm", ar: "ابراهيم", yer: 'Mekkî', ayet: 52, bas: 1750, sayfa: 255 },
  { n: 15, ad: "Hicr", ar: "الحجر", yer: 'Mekkî', ayet: 99, bas: 1802, sayfa: 262 },
  { n: 16, ad: "Nahl", ar: "النحل", yer: 'Mekkî', ayet: 128, bas: 1901, sayfa: 267 },
  { n: 17, ad: "İsrâ", ar: "الإسراء", yer: 'Mekkî', ayet: 111, bas: 2029, sayfa: 282 },
  { n: 18, ad: "Kehf", ar: "الكهف", yer: 'Mekkî', ayet: 110, bas: 2140, sayfa: 293 },
  { n: 19, ad: "Meryem", ar: "مريم", yer: 'Mekkî', ayet: 98, bas: 2250, sayfa: 305 },
  { n: 20, ad: "Tâhâ", ar: "طه", yer: 'Mekkî', ayet: 135, bas: 2348, sayfa: 312 },
  { n: 21, ad: "Enbiyâ", ar: "الأنبياء", yer: 'Mekkî', ayet: 112, bas: 2483, sayfa: 322 },
  { n: 22, ad: "Hac", ar: "الحج", yer: 'Mekkî', ayet: 78, bas: 2595, sayfa: 332 },
  { n: 23, ad: "Mü'minûn", ar: "المؤمنون", yer: 'Mekkî', ayet: 118, bas: 2673, sayfa: 342 },
  { n: 24, ad: "Nûr", ar: "النور", yer: 'Medenî', ayet: 64, bas: 2791, sayfa: 350 },
  { n: 25, ad: "Furkân", ar: "الفرقان", yer: 'Mekkî', ayet: 77, bas: 2855, sayfa: 359 },
  { n: 26, ad: "Şuarâ", ar: "الشعراء", yer: 'Mekkî', ayet: 227, bas: 2932, sayfa: 367 },
  { n: 27, ad: "Neml", ar: "النمل", yer: 'Mekkî', ayet: 93, bas: 3159, sayfa: 377 },
  { n: 28, ad: "Kasas", ar: "القصص", yer: 'Mekkî', ayet: 88, bas: 3252, sayfa: 385 },
  { n: 29, ad: "Ankebût", ar: "العنكبوت", yer: 'Mekkî', ayet: 69, bas: 3340, sayfa: 396 },
  { n: 30, ad: "Rûm", ar: "الروم", yer: 'Mekkî', ayet: 60, bas: 3409, sayfa: 404 },
  { n: 31, ad: "Lokmân", ar: "لقمان", yer: 'Mekkî', ayet: 34, bas: 3469, sayfa: 411 },
  { n: 32, ad: "Secde", ar: "السجدة", yer: 'Mekkî', ayet: 30, bas: 3503, sayfa: 415 },
  { n: 33, ad: "Ahzâb", ar: "الأحزاب", yer: 'Medenî', ayet: 73, bas: 3533, sayfa: 418 },
  { n: 34, ad: "Sebe'", ar: "سبإ", yer: 'Mekkî', ayet: 54, bas: 3606, sayfa: 428 },
  { n: 35, ad: "Fâtır", ar: "فاطر", yer: 'Mekkî', ayet: 45, bas: 3660, sayfa: 434 },
  { n: 36, ad: "Yâsîn", ar: "يس", yer: 'Mekkî', ayet: 83, bas: 3705, sayfa: 440 },
  { n: 37, ad: "Sâffât", ar: "الصافات", yer: 'Mekkî', ayet: 182, bas: 3788, sayfa: 446 },
  { n: 38, ad: "Sâd", ar: "ص", yer: 'Mekkî', ayet: 88, bas: 3970, sayfa: 453 },
  { n: 39, ad: "Zümer", ar: "الزمر", yer: 'Mekkî', ayet: 75, bas: 4058, sayfa: 458 },
  { n: 40, ad: "Mü'min", ar: "غافر", yer: 'Mekkî', ayet: 85, bas: 4133, sayfa: 467 },
  { n: 41, ad: "Fussılet", ar: "فصلت", yer: 'Mekkî', ayet: 54, bas: 4218, sayfa: 477 },
  { n: 42, ad: "Şûrâ", ar: "الشورى", yer: 'Mekkî', ayet: 53, bas: 4272, sayfa: 483 },
  { n: 43, ad: "Zuhruf", ar: "الزخرف", yer: 'Mekkî', ayet: 89, bas: 4325, sayfa: 489 },
  { n: 44, ad: "Duhân", ar: "الدخان", yer: 'Mekkî', ayet: 59, bas: 4414, sayfa: 496 },
  { n: 45, ad: "Câsiye", ar: "الجاثية", yer: 'Mekkî', ayet: 37, bas: 4473, sayfa: 499 },
  { n: 46, ad: "Ahkâf", ar: "الأحقاف", yer: 'Mekkî', ayet: 35, bas: 4510, sayfa: 502 },
  { n: 47, ad: "Muhammed", ar: "محمد", yer: 'Medenî', ayet: 38, bas: 4545, sayfa: 507 },
  { n: 48, ad: "Fetih", ar: "الفتح", yer: 'Medenî', ayet: 29, bas: 4583, sayfa: 511 },
  { n: 49, ad: "Hucurât", ar: "الحجرات", yer: 'Medenî', ayet: 18, bas: 4612, sayfa: 515 },
  { n: 50, ad: "Kâf", ar: "ق", yer: 'Mekkî', ayet: 45, bas: 4630, sayfa: 518 },
  { n: 51, ad: "Zâriyât", ar: "الذاريات", yer: 'Mekkî', ayet: 60, bas: 4675, sayfa: 520 },
  { n: 52, ad: "Tûr", ar: "الطور", yer: 'Mekkî', ayet: 49, bas: 4735, sayfa: 523 },
  { n: 53, ad: "Necm", ar: "النجم", yer: 'Mekkî', ayet: 62, bas: 4784, sayfa: 526 },
  { n: 54, ad: "Kamer", ar: "القمر", yer: 'Mekkî', ayet: 55, bas: 4846, sayfa: 528 },
  { n: 55, ad: "Rahmân", ar: "الرحمن", yer: 'Mekkî', ayet: 78, bas: 4901, sayfa: 531 },
  { n: 56, ad: "Vâkıa", ar: "الواقعة", yer: 'Mekkî', ayet: 96, bas: 4979, sayfa: 534 },
  { n: 57, ad: "Hadîd", ar: "الحديد", yer: 'Medenî', ayet: 29, bas: 5075, sayfa: 537 },
  { n: 58, ad: "Mücâdele", ar: "المجادلة", yer: 'Medenî', ayet: 22, bas: 5104, sayfa: 542 },
  { n: 59, ad: "Haşr", ar: "الحشر", yer: 'Medenî', ayet: 24, bas: 5126, sayfa: 545 },
  { n: 60, ad: "Mümtehine", ar: "الممتحنة", yer: 'Medenî', ayet: 13, bas: 5150, sayfa: 549 },
  { n: 61, ad: "Saf", ar: "الصف", yer: 'Medenî', ayet: 14, bas: 5163, sayfa: 551 },
  { n: 62, ad: "Cuma", ar: "الجمعة", yer: 'Medenî', ayet: 11, bas: 5177, sayfa: 553 },
  { n: 63, ad: "Münâfikûn", ar: "المنافقون", yer: 'Medenî', ayet: 11, bas: 5188, sayfa: 554 },
  { n: 64, ad: "Teğâbün", ar: "التغابن", yer: 'Medenî', ayet: 18, bas: 5199, sayfa: 556 },
  { n: 65, ad: "Talâk", ar: "الطلاق", yer: 'Medenî', ayet: 12, bas: 5217, sayfa: 558 },
  { n: 66, ad: "Tahrîm", ar: "التحريم", yer: 'Medenî', ayet: 12, bas: 5229, sayfa: 560 },
  { n: 67, ad: "Mülk", ar: "الملك", yer: 'Mekkî', ayet: 30, bas: 5241, sayfa: 562 },
  { n: 68, ad: "Kalem", ar: "القلم", yer: 'Mekkî', ayet: 52, bas: 5271, sayfa: 564 },
  { n: 69, ad: "Hâkka", ar: "الحاقة", yer: 'Mekkî', ayet: 52, bas: 5323, sayfa: 566 },
  { n: 70, ad: "Meâric", ar: "المعارج", yer: 'Mekkî', ayet: 44, bas: 5375, sayfa: 568 },
  { n: 71, ad: "Nûh", ar: "نوح", yer: 'Mekkî', ayet: 28, bas: 5419, sayfa: 570 },
  { n: 72, ad: "Cin", ar: "الجن", yer: 'Mekkî', ayet: 28, bas: 5447, sayfa: 572 },
  { n: 73, ad: "Müzzemmil", ar: "المزمل", yer: 'Mekkî', ayet: 20, bas: 5475, sayfa: 574 },
  { n: 74, ad: "Müddessir", ar: "المدثر", yer: 'Mekkî', ayet: 56, bas: 5495, sayfa: 575 },
  { n: 75, ad: "Kıyâme", ar: "القيامة", yer: 'Mekkî', ayet: 40, bas: 5551, sayfa: 577 },
  { n: 76, ad: "İnsân", ar: "الانسان", yer: 'Mekkî', ayet: 31, bas: 5591, sayfa: 578 },
  { n: 77, ad: "Mürselât", ar: "المرسلات", yer: 'Mekkî', ayet: 50, bas: 5622, sayfa: 580 },
  { n: 78, ad: "Nebe'", ar: "النبإ", yer: 'Mekkî', ayet: 40, bas: 5672, sayfa: 582 },
  { n: 79, ad: "Nâziât", ar: "النازعات", yer: 'Mekkî', ayet: 46, bas: 5712, sayfa: 583 },
  { n: 80, ad: "Abese", ar: "عبس", yer: 'Mekkî', ayet: 42, bas: 5758, sayfa: 585 },
  { n: 81, ad: "Tekvîr", ar: "التكوير", yer: 'Mekkî', ayet: 29, bas: 5800, sayfa: 586 },
  { n: 82, ad: "İnfitâr", ar: "الإنفطار", yer: 'Mekkî', ayet: 19, bas: 5829, sayfa: 587 },
  { n: 83, ad: "Mutaffifîn", ar: "المطففين", yer: 'Mekkî', ayet: 36, bas: 5848, sayfa: 587 },
  { n: 84, ad: "İnşikâk", ar: "الإنشقاق", yer: 'Mekkî', ayet: 25, bas: 5884, sayfa: 589 },
  { n: 85, ad: "Bürûc", ar: "البروج", yer: 'Mekkî', ayet: 22, bas: 5909, sayfa: 590 },
  { n: 86, ad: "Târık", ar: "الطارق", yer: 'Mekkî', ayet: 17, bas: 5931, sayfa: 591 },
  { n: 87, ad: "A'lâ", ar: "الأعلى", yer: 'Mekkî', ayet: 19, bas: 5948, sayfa: 591 },
  { n: 88, ad: "Gâşiye", ar: "الغاشية", yer: 'Mekkî', ayet: 26, bas: 5967, sayfa: 592 },
  { n: 89, ad: "Fecr", ar: "الفجر", yer: 'Mekkî', ayet: 30, bas: 5993, sayfa: 593 },
  { n: 90, ad: "Beled", ar: "البلد", yer: 'Mekkî', ayet: 20, bas: 6023, sayfa: 594 },
  { n: 91, ad: "Şems", ar: "الشمس", yer: 'Mekkî', ayet: 15, bas: 6043, sayfa: 595 },
  { n: 92, ad: "Leyl", ar: "الليل", yer: 'Mekkî', ayet: 21, bas: 6058, sayfa: 595 },
  { n: 93, ad: "Duhâ", ar: "الضحى", yer: 'Mekkî', ayet: 11, bas: 6079, sayfa: 596 },
  { n: 94, ad: "İnşirâh", ar: "الشرح", yer: 'Mekkî', ayet: 8, bas: 6090, sayfa: 596 },
  { n: 95, ad: "Tîn", ar: "التين", yer: 'Mekkî', ayet: 8, bas: 6098, sayfa: 597 },
  { n: 96, ad: "Alak", ar: "العلق", yer: 'Mekkî', ayet: 19, bas: 6106, sayfa: 597 },
  { n: 97, ad: "Kadir", ar: "القدر", yer: 'Mekkî', ayet: 5, bas: 6125, sayfa: 598 },
  { n: 98, ad: "Beyyine", ar: "البينة", yer: 'Medenî', ayet: 8, bas: 6130, sayfa: 598 },
  { n: 99, ad: "Zilzâl", ar: "الزلزلة", yer: 'Medenî', ayet: 8, bas: 6138, sayfa: 599 },
  { n: 100, ad: "Âdiyât", ar: "العاديات", yer: 'Mekkî', ayet: 11, bas: 6146, sayfa: 599 },
  { n: 101, ad: "Kâria", ar: "القارعة", yer: 'Mekkî', ayet: 11, bas: 6157, sayfa: 600 },
  { n: 102, ad: "Tekâsür", ar: "التكاثر", yer: 'Mekkî', ayet: 8, bas: 6168, sayfa: 600 },
  { n: 103, ad: "Asr", ar: "العصر", yer: 'Mekkî', ayet: 3, bas: 6176, sayfa: 601 },
  { n: 104, ad: "Hümeze", ar: "الهمزة", yer: 'Mekkî', ayet: 9, bas: 6179, sayfa: 601 },
  { n: 105, ad: "Fîl", ar: "الفيل", yer: 'Mekkî', ayet: 5, bas: 6188, sayfa: 601 },
  { n: 106, ad: "Kureyş", ar: "قريش", yer: 'Mekkî', ayet: 4, bas: 6193, sayfa: 602 },
  { n: 107, ad: "Mâûn", ar: "الماعون", yer: 'Mekkî', ayet: 7, bas: 6197, sayfa: 602 },
  { n: 108, ad: "Kevser", ar: "الكوثر", yer: 'Mekkî', ayet: 3, bas: 6204, sayfa: 602 },
  { n: 109, ad: "Kâfirûn", ar: "الكافرون", yer: 'Mekkî', ayet: 6, bas: 6207, sayfa: 603 },
  { n: 110, ad: "Nasr", ar: "النصر", yer: 'Medenî', ayet: 3, bas: 6213, sayfa: 603 },
  { n: 111, ad: "Tebbet", ar: "المسد", yer: 'Mekkî', ayet: 5, bas: 6216, sayfa: 603 },
  { n: 112, ad: "İhlâs", ar: "الإخلاص", yer: 'Mekkî', ayet: 4, bas: 6221, sayfa: 604 },
  { n: 113, ad: "Felak", ar: "الفلق", yer: 'Mekkî', ayet: 5, bas: 6225, sayfa: 604 },
  { n: 114, ad: "Nâs", ar: "الناس", yer: 'Mekkî', ayet: 6, bas: 6230, sayfa: 604 }
];

/** Her cüzün ilk ayetinin genel sırası (30 cüz) */
export const CUZ_BASLARI: number[] = [0, 148, 259, 384, 516, 640, 750, 899, 1041, 1200, 1328, 1478, 1648, 1802, 2029, 2214, 2483, 2673, 2875, 3214, 3385, 3563, 3732, 4089, 4264, 4510, 4705, 5104, 5241, 5672];

/** Her sayfanın ilk ayetinin genel sırası (604 sayfa) */
export const SAYFA_BASLARI: number[] = [0, 7, 12, 23, 31, 36, 44, 55, 64, 68, 76, 83, 90, 95, 100, 108, 112, 119, 126, 133, 141, 148, 152, 160, 170, 176, 183, 188, 193, 197, 203, 209, 217, 222, 226, 231, 237, 240, 244, 252, 255, 259, 263, 266, 271, 276, 281, 288, 289, 293, 302, 308, 315, 322, 330, 338, 345, 354, 363, 370, 376, 384, 393, 401, 408, 414, 425, 433, 441, 446, 450, 458, 466, 473, 479, 487, 493, 499, 504, 507, 512, 516, 519, 526, 530, 537, 544, 552, 558, 567, 572, 579, 584, 587, 594, 598, 606, 614, 620, 627, 633, 640, 647, 655, 663, 668, 671, 674, 678, 682, 686, 692, 700, 705, 710, 714, 719, 726, 733, 739, 746, 752, 759, 764, 772, 777, 782, 789, 797, 807, 816, 824, 833, 841, 848, 857, 862, 870, 879, 883, 890, 899, 907, 913, 919, 926, 931, 935, 940, 946, 954, 965, 976, 984, 991, 997, 1005, 1011, 1021, 1027, 1035, 1041, 1049, 1058, 1074, 1084, 1091, 1097, 1103, 1109, 1113, 1117, 1124, 1132, 1141, 1149, 1160, 1168, 1176, 1185, 1193, 1200, 1205, 1212, 1221, 1229, 1235, 1241, 1248, 1255, 1261, 1266, 1271, 1275, 1282, 1289, 1296, 1303, 1307, 1314, 1321, 1328, 1334, 1341, 1346, 1352, 1357, 1364, 1370, 1378, 1384, 1389, 1397, 1406, 1417, 1425, 1434, 1442, 1452, 1461, 1470, 1478, 1485, 1492, 1501, 1510, 1518, 1526, 1535, 1544, 1554, 1561, 1570, 1581, 1590, 1600, 1610, 1618, 1626, 1633, 1639, 1648, 1659, 1665, 1674, 1682, 1691, 1699, 1707, 1712, 1720, 1725, 1735, 1741, 1749, 1755, 1760, 1768, 1774, 1783, 1792, 1802, 1817, 1833, 1853, 1872, 1892, 1907, 1915, 1927, 1935, 1943, 1955, 1965, 1973, 1980, 1988, 1994, 2003, 2011, 2019, 2029, 2036, 2046, 2056, 2067, 2078, 2087, 2095, 2104, 2115, 2125, 2133, 2144, 2155, 2160, 2167, 2174, 2185, 2193, 2201, 2214, 2223, 2237, 2250, 2261, 2275, 2288, 2301, 2314, 2326, 2345, 2360, 2385, 2399, 2412, 2424, 2435, 2446, 2461, 2473, 2483, 2493, 2507, 2518, 2527, 2540, 2555, 2564, 2573, 2584, 2595, 2600, 2610, 2618, 2625, 2633, 2641, 2650, 2659, 2667, 2673, 2690, 2700, 2715, 2732, 2747, 2762, 2777, 2791, 2801, 2811, 2818, 2822, 2827, 2834, 2844, 2849, 2852, 2857, 2866, 2875, 2887, 2898, 2910, 2922, 2932, 2951, 2971, 2992, 3015, 3043, 3068, 3091, 3115, 3138, 3159, 3172, 3181, 3194, 3203, 3214, 3222, 3235, 3247, 3257, 3265, 3273, 3280, 3287, 3295, 3302, 3311, 3322, 3329, 3336, 3346, 3354, 3363, 3370, 3378, 3385, 3392, 3403, 3414, 3424, 3433, 3441, 3450, 3459, 3469, 3480, 3488, 3497, 3503, 3514, 3523, 3533, 3539, 3548, 3555, 3563, 3568, 3576, 3583, 3587, 3595, 3606, 3613, 3620, 3628, 3637, 3645, 3654, 3663, 3671, 3678, 3690, 3698, 3704, 3717, 3732, 3745, 3759, 3775, 3788, 3812, 3839, 3864, 3890, 3914, 3941, 3970, 3986, 3996, 4012, 4031, 4053, 4063, 4068, 4079, 4089, 4098, 4105, 4114, 4125, 4132, 4140, 4149, 4158, 4166, 4173, 4182, 4191, 4199, 4210, 4218, 4229, 4238, 4247, 4256, 4264, 4272, 4282, 4287, 4294, 4303, 4316, 4323, 4335, 4347, 4358, 4372, 4385, 4398, 4414, 4432, 4453, 4473, 4486, 4495, 4505, 4515, 4524, 4530, 4538, 4545, 4556, 4564, 4574, 4583, 4592, 4598, 4606, 4611, 4616, 4623, 4630, 4645, 4665, 4681, 4705, 4726, 4749, 4766, 4784, 4810, 4828, 4852, 4873, 4895, 4919, 4942, 4970, 4995, 5029, 5055, 5078, 5086, 5093, 5099, 5104, 5110, 5115, 5125, 5129, 5135, 5142, 5150, 5155, 5161, 5168, 5177, 5185, 5192, 5199, 5208, 5217, 5222, 5229, 5236, 5241, 5253, 5267, 5287, 5313, 5331, 5358, 5385, 5415, 5429, 5447, 5460, 5475, 5494, 5513, 5542, 5570, 5596, 5616, 5641, 5672, 5702, 5728, 5758, 5798, 5829, 5852, 5881, 5908, 5931, 5958, 5989, 6015, 6041, 6067, 6092, 6118, 6135, 6151, 6176, 6193, 6207, 6221];
