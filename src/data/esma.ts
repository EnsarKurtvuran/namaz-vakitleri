/**
 * Esmâü'l-Hüsnâ: Allah'ın güzel isimleri.
 *
 * Sıra Tirmizî'nin rivayetindeki listeye göredir (Tirmizî, Daavât 82); "Allah" lafzıyla birlikte 99 isim.
 * Arapça yazımlar harekesizdir. Okunuşlar Diyanet'in kullandığı yazımla, anlamlar bu proje için kısa ve
 * sade olarak yazıldı (telifsiz).
 *
 * YAYINDAN ÖNCE: anlamlar bir hocanın kontrolünden geçecek.
 */
export interface Isim {
  n: number;
  ar: string;
  okunus: string;
  anlam: string;
}

export const ESMA_AYET = {
  metin: "En güzel isimler Allah'ındır. O hâlde O'na bu isimlerle dua edin.",
  kaynak: "A'râf suresi, 180. ayet"
};

export const ESMA_HADIS = {
  metin: "Allah'ın doksan dokuz ismi vardır. Kim onları sayar (anlamlarını bilip ona göre yaşar) ise cennete girer.",
  kaynak: 'Buhârî, Tevhîd 12; Müslim, Zikir 5'
};

const L: [string, string, string][] = [
  ['الله', 'Allah', 'Bütün güzel isimlerin sahibi, eşi ve benzeri olmayan, ibadete layık tek ilah.'],
  ['الرحمن', 'er-Rahmân', 'Dünyada bütün yaratılmışlara merhamet eden.'],
  ['الرحيم', 'er-Rahîm', 'Ahirette müminlere sonsuz merhamet eden.'],
  ['الملك', 'el-Melik', 'Her şeyin gerçek sahibi ve hükümdarı.'],
  ['القدوس', 'el-Kuddûs', 'Her türlü eksiklikten uzak, tertemiz olan.'],
  ['السلام', 'es-Selâm', 'Her kusurdan salim olan, kullarını esenliğe çıkaran.'],
  ['المؤمن', "el-Mü'min", 'Güven veren, kalplere iman nuru veren.'],
  ['المهيمن', 'el-Müheymin', 'Her şeyi gözetip koruyan.'],
  ['العزيز', 'el-Azîz', 'İzzet sahibi, hiçbir zaman yenilmeyen.'],
  ['الجبار', 'el-Cebbâr', 'Dilediğini yaptırmaya gücü yeten, kırıkları onaran.'],
  ['المتكبر', 'el-Mütekebbir', 'Büyüklükte eşi olmayan.'],
  ['الخالق', 'el-Hâlık', 'Yoktan var eden, yaratan.'],
  ['البارئ', "el-Bâri'", 'Her şeyi kusursuz ve birbirine uyumlu yaratan.'],
  ['المصور', 'el-Musavvir', 'Her varlığa kendine özgü şekil veren.'],
  ['الغفار', 'el-Gaffâr', 'Günahları tekrar tekrar bağışlayan.'],
  ['القهار', 'el-Kahhâr', 'Her şeye galip gelen.'],
  ['الوهاب', 'el-Vehhâb', 'Karşılık beklemeden bol bol veren.'],
  ['الرزاق', 'er-Rezzâk', 'Bütün canlıların rızkını veren.'],
  ['الفتاح', 'el-Fettâh', 'Hayır kapılarını açan, hakkı ortaya çıkaran.'],
  ['العليم', 'el-Alîm', 'Her şeyi bilen.'],
  ['القابض', 'el-Kâbız', 'Dilediğine rızkı daraltan, ruhları alan.'],
  ['الباسط', 'el-Bâsıt', 'Dilediğine rızkı genişleten.'],
  ['الخافض', 'el-Hâfıd', 'Dilediğini alçaltan.'],
  ['الرافع', "er-Râfi'", 'Dilediğini yükselten.'],
  ['المعز', 'el-Muiz', 'Dilediğini aziz kılan.'],
  ['المذل', 'el-Müzil', 'Dilediğini zelil kılan.'],
  ['السميع', "es-Semî'", 'Her şeyi işiten.'],
  ['البصير', 'el-Basîr', 'Her şeyi gören.'],
  ['الحكم', 'el-Hakem', 'Hükmeden, hakkı yerine getiren.'],
  ['العدل', 'el-Adl', 'Mutlak adalet sahibi.'],
  ['اللطيف', 'el-Latîf', 'Lütfu bol, en ince şeyleri bilen.'],
  ['الخبير', 'el-Habîr', 'Her şeyin içyüzünden haberdar olan.'],
  ['الحليم', 'el-Halîm', 'Cezalandırmakta acele etmeyen, yumuşak davranan.'],
  ['العظيم', 'el-Azîm', 'Pek yüce, azamet sahibi.'],
  ['الغفور', 'el-Gafûr', 'Affı ve bağışlaması bol olan.'],
  ['الشكور', 'eş-Şekûr', 'Az amele çok karşılık veren.'],
  ['العلي', 'el-Aliyy', 'Yüceler yücesi.'],
  ['الكبير', 'el-Kebîr', 'Büyüklüğü sınırsız olan.'],
  ['الحفيظ', 'el-Hafîz', 'Her şeyi koruyup gözeten.'],
  ['المقيت', 'el-Mukît', 'Her canlının azığını ve gücünü veren.'],
  ['الحسيب', 'el-Hasîb', 'Kullarını hesaba çeken, kuluna yeten.'],
  ['الجليل', 'el-Celîl', 'Celal ve azamet sahibi.'],
  ['الكريم', 'el-Kerîm', 'Cömertliği sonsuz olan.'],
  ['الرقيب', 'er-Rakîb', 'Her an gözeten.'],
  ['المجيب', 'el-Mücîb', 'Dualara karşılık veren.'],
  ['الواسع', "el-Vâsi'", 'İlmi ve rahmeti her şeyi kuşatan.'],
  ['الحكيم', 'el-Hakîm', 'Her işi hikmetli olan.'],
  ['الودود', 'el-Vedûd', 'Kullarını seven, sevilmeye layık olan.'],
  ['المجيد', 'el-Mecîd', 'Şanı yüce, şerefi büyük olan.'],
  ['الباعث', 'el-Bâis', 'Ölüleri dirilten, peygamberler gönderen.'],
  ['الشهيد', 'eş-Şehîd', 'Her şeye şahit olan.'],
  ['الحق', 'el-Hak', 'Varlığı gerçek ve değişmez olan.'],
  ['الوكيل', 'el-Vekîl', 'Kendisine güvenilip dayanılan.'],
  ['القوي', 'el-Kaviyy', 'Kuvveti sonsuz olan.'],
  ['المتين', 'el-Metîn', 'Pek sağlam, sarsılmaz.'],
  ['الولي', 'el-Veliyy', 'Müminlerin dostu ve yardımcısı.'],
  ['الحميد', 'el-Hamîd', 'Övülmeye layık olan.'],
  ['المحصي', 'el-Muhsî', 'Her şeyin sayısını bilen.'],
  ['المبدئ', "el-Mübdi'", 'Örneksiz yaratan.'],
  ['المعيد', 'el-Muîd', 'Yarattığını yeniden dirilten.'],
  ['المحيي', 'el-Muhyî', 'Hayat veren.'],
  ['المميت', 'el-Mümît', 'Ölümü yaratan.'],
  ['الحي', 'el-Hayy', 'Diri, ölümsüz.'],
  ['القيوم', 'el-Kayyûm', 'Kendi zatıyla var olan, her şeyi ayakta tutan.'],
  ['الواجد', 'el-Vâcid', 'İstediğini bulan, hiçbir şeye muhtaç olmayan.'],
  ['الماجد', 'el-Mâcid', 'Şanı yüce, cömert olan.'],
  ['الواحد', 'el-Vâhid', 'Tek olan, ortağı olmayan.'],
  ['الصمد', 'es-Samed', 'Hiçbir şeye muhtaç olmayan, her şeyin kendisine muhtaç olduğu.'],
  ['القادر', 'el-Kâdir', 'Her şeye gücü yeten.'],
  ['المقتدر', 'el-Muktedir', 'Kudreti her şeye hâkim olan.'],
  ['المقدم', 'el-Mukaddim', 'Dilediğini öne alan.'],
  ['المؤخر', 'el-Muahhir', 'Dilediğini geriye bırakan.'],
  ['الأول', 'el-Evvel', 'Başlangıcı olmayan.'],
  ['الآخر', 'el-Âhir', 'Sonu olmayan.'],
  ['الظاهر', 'ez-Zâhir', 'Varlığı her şeyde apaçık görünen.'],
  ['الباطن', 'el-Bâtın', 'Gözlerden gizli olan, her şeyin içyüzünü bilen.'],
  ['الوالي', 'el-Vâlî', 'Her şeyi yöneten.'],
  ['المتعالي', 'el-Müteâlî', 'Her türlü eksiklikten yüce olan.'],
  ['البر', 'el-Berr', 'İyiliği bol olan.'],
  ['التواب', 'et-Tevvâb', 'Tövbeleri kabul eden.'],
  ['المنتقم', 'el-Müntekim', 'Suçluyu hak ettiği şekilde cezalandıran.'],
  ['العفو', 'el-Afüvv', 'Affı çok olan, günahları silen.'],
  ['الرءوف', 'er-Raûf', 'Çok şefkatli olan.'],
  ['مالك الملك', "Mâlikü'l-mülk", 'Mülkün ebedî sahibi.'],
  ['ذو الجلال والإكرام', "Zü'l-celâli ve'l-ikrâm", 'Celal ve ikram sahibi.'],
  ['المقسط', 'el-Muksit', 'Adaletle hükmeden.'],
  ['الجامع', "el-Câmi'", 'Her şeyi bir araya getiren, kıyamet günü herkesi toplayan.'],
  ['الغني', 'el-Ganiyy', 'Hiçbir şeye muhtaç olmayan.'],
  ['المغني', 'el-Muğnî', 'Dilediğini zengin kılan.'],
  ['المانع', "el-Mâni'", 'Dilemediği şeye engel olan.'],
  ['الضار', 'ed-Dârr', 'Zarar veren şeyleri de yaratan.'],
  ['النافع', "en-Nâfi'", 'Fayda veren şeyleri yaratan.'],
  ['النور', 'en-Nûr', 'Âlemleri nurlandıran.'],
  ['الهادي', 'el-Hâdî', 'Doğru yola ileten.'],
  ['البديع', "el-Bedî'", 'Eşsiz ve örneksiz yaratan.'],
  ['الباقي', 'el-Bâkî', 'Varlığı sonsuz olan.'],
  ['الوارث', 'el-Vâris', 'Her şey yok olduktan sonra kalan.'],
  ['الرشيد', 'er-Reşîd', 'Her işi doğru ve yerinde olan.'],
  ['الصبور', 'es-Sabûr', 'Çok sabırlı olan.']
];

export const ESMA: Isim[] = L.map(([ar, okunus, anlam], i) => ({ n: i + 1, ar, okunus, anlam }));

/** Dua ederken kullanılan hitap: "er-Rahmân" → "Yâ Rahmân" */
export function hitap(i: Isim): string {
  if (i.n === 1) return 'Yâ Allah';
  if (i.okunus.startsWith("Mâlikü'l")) return "Yâ Mâlike'l-mülk";
  if (i.okunus.startsWith("Zü'l")) return "Yâ Ze'l-celâli ve'l-ikrâm";
  const ad = i.okunus.replace(/^(el|er|es|eş|ez|ed|et|en)-/, '');
  return `Yâ ${ad.charAt(0).toUpperCase()}${ad.slice(1)}`;
}

/** Günün ismi: her gün sıradaki */
export function gununIsmi(date: string): Isim {
  const [y, m, d] = date.split('-').map(Number);
  const gun = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  return ESMA[gun % ESMA.length];
}
