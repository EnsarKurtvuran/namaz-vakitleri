/**
 * Günün içerikleri: paylaşım görselleri ve Bugün ekranındaki hikâyeler.
 *
 * - Ayetlerin Arapçası Kur'an metninden gelir (kelime sırasıyla bir bölümü alınabilir).
 *   Türkçe anlamlar bu proje için yazıldı; lisanslı meal gelince onunla değiştirilecek.
 * - Hadisler bilinen sahih kaynaklardan, kaynaklarıyla birlikte.
 * - Sözler: Yunus Emre'nin divanından (14. yüzyıl; telif süresi çoktan dolmuş) ve büyük âlimlerden.
 *   Âlimlerin sözleri bilinen eserlerde geçenlerden seçildi (kaynak alanında kimin olduğu yazar),
 *   Türkçeleri bu proje için yazıldı; çeviriler başkasından kopyalanmadı, telif sorunu yok.
 *   Sözü kime ait olduğu tartışmalı olanlar (ör. "Gel ne olursan ol", "Yaratılanı hoş gör") bilerek alınmadı.
 * - Cuma ve kandil mesajları bu proje için yazıldı.
 *
 * YAYINDAN ÖNCE: Anlamlar, hadis metinleri ve kaynak numaraları bir hocanın kontrolünden geçecek.
 */
import { SURELER } from './kuran/meta';

const k = (sure: number, ayet: number) => SURELER[sure - 1].bas + ayet - 1;

export interface GununAyeti {
  g: number;
  kirp?: { bas: number; son?: number };
  tr: string;
}

export const AYETLER: GununAyeti[] = [
  { g: k(94, 5), tr: 'Şüphesiz zorlukla beraber bir kolaylık vardır.' },
  { g: k(13, 28), kirp: { bas: 7 }, tr: 'Bilesiniz ki kalpler ancak Allah\'ı anmakla huzur bulur.' },
  { g: k(2, 152), tr: 'Siz beni anın ki ben de sizi anayım. Bana şükredin, nankörlük etmeyin.' },
  { g: k(3, 139), tr: 'Gevşemeyin, üzülmeyin. Eğer gerçekten inanıyorsanız üstün gelecek olan sizsiniz.' },
  { g: k(39, 53), kirp: { bas: 7 }, tr: "Allah'ın rahmetinden ümidinizi kesmeyin. Şüphesiz Allah bütün günahları bağışlar. O çok bağışlayan, çok merhamet edendir." },
  { g: k(2, 286), kirp: { bas: 0, son: 6 }, tr: 'Allah hiç kimseye gücünün yetmeyeceği bir yük yüklemez.' },
  { g: k(65, 3), kirp: { bas: 6, son: 12 }, tr: "Kim Allah'a güvenip dayanırsa, O ona yeter." },
  { g: k(20, 114), kirp: { bas: 15 }, tr: 'Ve de ki: Rabbim, ilmimi artır.' },
  { g: k(2, 153), tr: 'Ey iman edenler! Sabır ve namazla yardım isteyin. Şüphesiz Allah sabredenlerle beraberdir.' },
  { g: k(49, 10), kirp: { bas: 0, son: 3 }, tr: 'Müminler ancak kardeştir.' },
  { g: k(93, 5), tr: 'Rabbin sana verecek, sen de razı olacaksın.' },
  { g: k(50, 16), kirp: { bas: 9 }, tr: 'Biz ona şah damarından daha yakınız.' },
  { g: k(40, 60), kirp: { bas: 0, son: 5 }, tr: 'Rabbiniz dedi ki: Bana dua edin, size karşılık vereyim.' },
  { g: k(17, 23), kirp: { bas: 1, son: 9 }, tr: 'Rabbin, yalnız kendisine kulluk etmenizi ve anne babaya iyilik etmenizi emretti.' },
  { g: k(3, 173), kirp: { bas: 13 }, tr: 'Allah bize yeter; O ne güzel vekildir.' },
  { g: k(21, 87), kirp: { bas: 14 }, tr: 'Senden başka ilah yoktur. Seni bütün eksiklerden uzak tutarım. Gerçekten ben kendine yazık edenlerden oldum.' },
  { g: k(2, 186), kirp: { bas: 0, son: 12 }, tr: 'Kullarım sana beni sorarsa, şüphesiz ben çok yakınım. Bana dua edince dua edenin dileğine karşılık veririm.' }
];

export interface Hadis {
  metin: string;
  kaynak: string;
}

export const HADISLER: Hadis[] = [
  { metin: 'Ameller niyetlere göredir.', kaynak: "Buhârî, Bed'ü'l-vahy 1; Müslim, İmâre 155" },
  { metin: 'Kolaylaştırın, zorlaştırmayın; müjdeleyin, nefret ettirmeyin.', kaynak: 'Buhârî, İlim 11; Müslim, Cihâd 8' },
  { metin: "Sizin en hayırlınız Kur'an'ı öğrenen ve öğretendir.", kaynak: "Buhârî, Fezâilü'l-Kur'ân 21" },
  { metin: 'Temizlik imanın yarısıdır.', kaynak: 'Müslim, Tahâret 1' },
  { metin: 'Güzel söz sadakadır.', kaynak: 'Buhârî, Cihâd 128; Müslim, Zekât 56' },
  { metin: 'Kişi sevdiğiyle beraberdir.', kaynak: 'Buhârî, Edeb 96; Müslim, Birr 165' },
  { metin: 'Allah sizin suretlerinize ve mallarınıza bakmaz; kalplerinize ve amellerinize bakar.', kaynak: 'Müslim, Birr 34' },
  { metin: 'Müslüman, elinden ve dilinden diğer insanların güvende olduğu kimsedir.', kaynak: 'Buhârî, Îmân 4; Müslim, Îmân 64' },
  { metin: 'Sizden biriniz kendisi için istediğini kardeşi için de istemedikçe gerçek anlamda iman etmiş olmaz.', kaynak: 'Buhârî, Îmân 7; Müslim, Îmân 71' },
  { metin: 'Kardeşine gülümsemen sadakadır.', kaynak: 'Tirmizî, Birr 36' },
  { metin: "Allah'a ve ahiret gününe iman eden ya hayır söylesin ya da sussun.", kaynak: 'Buhârî, Edeb 31; Müslim, Îmân 74' },
  { metin: 'Merhamet etmeyene merhamet olunmaz.', kaynak: 'Buhârî, Edeb 18; Müslim, Fezâil 65' },
  { metin: "Amellerin Allah'a en sevimli olanı, az da olsa devamlı olanıdır.", kaynak: 'Buhârî, Rikâk 18; Müslim, Müsâfirîn 218' },
  { metin: 'Bir hayra vesile olan, o hayrı yapan gibi sevap alır.', kaynak: 'Müslim, İmâre 133; Tirmizî, İlim 14' },
  { metin: 'Güçlü kimse güreşte rakibini yenen değil, öfkelendiğinde kendine hâkim olandır.', kaynak: 'Buhârî, Edeb 76; Müslim, Birr 107' },
  { metin: 'Dua ibadetin özüdür.', kaynak: 'Tirmizî, Deavât 1' },
  { metin: "İnsanlara teşekkür etmeyen Allah'a da şükretmez.", kaynak: 'Tirmizî, Birr 35; Ebû Dâvûd, Edeb 11' },
  { metin: 'Hayâ imandandır.', kaynak: 'Buhârî, Îmân 16; Müslim, Îmân 57' },
  { metin: 'Birbirinize hediye verin ki birbirinizi sevesiniz.', kaynak: "Buhârî, el-Edebü'l-müfred 594" },
  { metin: 'Kim bir müminin dünya sıkıntılarından birini giderirse, Allah da onun ahiret sıkıntılarından birini giderir.', kaynak: 'Müslim, Zikir 38' }
];

export interface Soz {
  metin: string;
  kaynak: string;
}

export const SOZLER: Soz[] = [
  { metin: 'Gelin tanış olalım, işi kolay kılalım\nSevelim sevilelim, dünya kimseye kalmaz', kaynak: 'Yunus Emre' },
  { metin: 'Hesaba çekilmeden önce kendinizi hesaba çekin.', kaynak: 'Hz. Ömer' },
  { metin: 'Nice küçük amel vardır ki niyet onu büyütür; nice büyük amel de vardır ki niyet onu küçültür.', kaynak: 'Abdullah b. Mübârek' },
  { metin: 'Ben gelmedim dava için, benim işim sevi için\nDostun evi gönüllerdir, gönüller yapmaya geldim', kaynak: 'Yunus Emre' },
  { metin: 'Ey insan! Sen ancak günlerden ibaretsin; bir gün geçince senden de bir parça gider.', kaynak: 'Hasan-ı Basrî' },
  { metin: 'İlim ezberlenen değil, fayda verendir.', kaynak: 'İmam Şâfiî' },
  { metin: 'Söz ola kese savaşı, söz ola kestire başı\nSöz ola ağulu aşı bal ile yağ ede bir söz', kaynak: 'Yunus Emre' },
  { metin: 'Niyetimi düzeltmek kadar zorlandığım hiçbir şey olmadı.', kaynak: 'Süfyân-ı Sevrî' },
  { metin: 'Sözünü amelinden sayan az konuşur.', kaynak: 'Ömer b. Abdülazîz' },
  { metin: 'Bir kez gönül yıktın ise, bu kıldığın namaz değil\nYetmiş iki millet dahi elin yüzün yumaz değil', kaynak: 'Yunus Emre' },
  { metin: 'İnsanlar için ameli bırakmak riyâdır; insanlar için amel etmek şirktir. İhlâs, Allah\'ın seni bu ikisinden korumasıdır.', kaynak: 'Fudayl b. Iyâz' },
  { metin: 'İlim çok rivayet etmek değildir; ilim, Allah\'ın dilediği kalbe koyduğu bir nurdur.', kaynak: 'İmam Mâlik' },
  { metin: 'Mal sahibi mülk sahibi, hani bunun ilk sahibi\nMal da yalan mülk de yalan, var biraz da sen oyalan', kaynak: 'Yunus Emre' },
  { metin: 'Fıkıh, kişinin lehine ve aleyhine olanı bilmesidir.', kaynak: 'İmam-ı Âzam Ebû Hanîfe' },
  { metin: 'Kardeşine gizlice öğüt veren onu güzelleştirmiş, herkesin önünde öğüt veren onu utandırmış olur.', kaynak: 'İmam Şâfiî' },
  { metin: 'Bir hata işlediğinde ümidinin azalması, amellerine güvendiğinin işaretidir.', kaynak: "İbn Atâullah el-İskenderî, el-Hikem" },
  { metin: 'Sen sana ne sanırsan ayruğa da onu san\nDört kitabın manası budur eğer var ise', kaynak: 'Yunus Emre' },
  { metin: 'Amelsiz ilim deliliktir; ilimsiz amel ise olmaz.', kaynak: "İmam Gazâlî, Eyyühe'l-veled" },
  { metin: 'Kalpte bir dağınıklık vardır ki onu ancak Allah\'a yönelmek toparlar.', kaynak: 'İbnü\'l-Kayyim' },
  { metin: 'Hak bir gönül verdi bana, hâ demeden hayran olur\nBir dem gelir şâdân olur, bir dem gelir giryân olur', kaynak: 'Yunus Emre' },
  { metin: 'Mürekkep hokkasıyla mezara kadar.', kaynak: 'Ahmed b. Hanbel (ölene kadar öğrenmek üzerine)' },
  { metin: 'Dinle, bu ney nasıl anlatıyor; ayrılıklardan nasıl şikâyet ediyor.', kaynak: 'Mevlânâ, Mesnevî' }
];

/**
 * Cuma mesajları: anlamlı, biraz iğneleyici ama güzel. Bu proje için yazıldı.
 * Perşembe akşam ezanından Cuma akşam ezanına kadar görünür; her hafta sıradaki gelir (core/cuma.ts).
 */
export const CUMA_MESAJLARI: string[] = [
  "Cuma'yı yalnızca \"Hayırlı Cumalar\" yazıp geçmeyelim; bir dua edelim, bir gönül alalım. Hayır mesajla değil, hâlle olur.",
  'Bu Cuma telefona bakmadan önce bir salavat getirelim. Bildirimler bekler, dua beklemez.',
  "\"Hayırlı Cumalar\" diyenlerden değil, Cuma'yı hayırla geçirenlerden olalım.",
  'Bir haftadır "çok yoğunum" diyoruz. Bugün en önemli randevumuz öğle vakti; geç kalmayalım.',
  'Cuma, küsleri barıştırmak için de güzel bir gün. Mesaj atacağın kişi belli, değil mi?',
  "Herkese \"Cuman mübarek olsun\" gönderiyoruz; bir de annemizi babamızı arayalım ki mübareklik eve de gelsin.",
  'Bu hafta kırdığın bir kalp varsa, Cuma onu onarmak için en güzel gün. Ustası da sensin.',
  "Cuma'da duaların kabul olduğu bir saat var. O saati kaçırmamanın tek yolu bütün günü duayla geçirmek.",
  "Kehf suresini paylaşmakla kalmayalım; bu Cuma birlikte okuyalım.",
  'Mesajı ileten çok, duayı ileten az. Bu Cuma birinin adını anarak dua edelim.',
  "Cuma'yı gül resmiyle değil, güler yüzle kutlayalım.",
  "Kimin hakkını yediysek helalleşelim; Cuma'nın bereketi borçlu gönle sığmaz.",
  'Salavatı çok getirelim ki dilimiz başkasını çekiştirmeye vakit bulamasın.',
  'Ezanla başlayan, duayla devam eden, iyilikle biten bir Cuma olsun. Arada gıybete yer kalmasın.',
  'Camiye erken gidenin sevabı büyük. Erken olmasa da geç kalmayalım; saflar bizi bekler, telefon değil.',
  "Sevdiklerimize \"Allah razı olsun\" demeyi unutmayalım. Cuma'nın en güzel hediyesi dua.",
  'Bu Cuma bir yetimin başını okşayalım, bir büyüğün elini öpelim. Bereket paylaşınca çoğalır.',
  'Bir haftalık yorgunluğu secdeye bırakalım. Hafiflemenin en kısa yolu orası.',
  'Hayırlı Cumalar dilerken hayırlı insan olmayı da dileyelim.',
  'Cuma sabahı ilk iş: kalbin tozunu almak. Gerisi kolay.',
  "Herkes Cuma'yı tebrik ediyor; biz de Cuma'yı hak edelim.",
  'Komşunun kapısını yalnızca bir şey istemek için çalmayalım; bu Cuma bir tabak ikram götürelim.',
  'Bu mesajı gönderdiğin kadar, gelen selamlara da cevap ver. Selam güzel, karşılığı daha güzel.',
  'Cuma namazına giderken ayakkabımızı cami kapısının önüne değil, kenara bırakalım. Edep ayrıntıda saklı.',
  'Dua listemizin başına kendimizi değil, bu hafta canımızı sıkanları yazalım. Kalp böyle genişler.',
  'Bugün kimseyi kırmadan akşamı edebilirsek, Cuma bizden razı demektir.'
];

export function kandilMesaji(kandil: string): { baslik: string; metin: string } {
  return { baslik: `${kandil} Kandiliniz mübarek olsun`, metin: 'Rabbim dualarımızı kabul eylesin, bu geceyi hepimize hayırlara vesile kılsın.' };
}

/** Yılın günü (0'dan); içerik her gün sırayla değişsin diye */
export function gunSirasi(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000);
}

export function gununOgesi<T>(liste: T[], date: string): T {
  const [y] = date.split('-').map(Number);
  return liste[(gunSirasi(date) + y) % liste.length];
}
