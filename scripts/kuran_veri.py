import json,sys
base='/tmp/quran/'
out='/home/claude/namaz-vakitleri/src/data/kuran/'
A=json.load(open(base+'quran-validator_1.3.0/package/data/quran-verses.json',encoding='utf-8'))
W=json.load(open(base+'_quran.ws_text_0.1.0/package/data/hafs.json',encoding='utf-8'))
M=json.load(open(base+'_muslims-community_quran_1.1.0/package/dist/quran.json',encoding='utf-8'))
# metin: 114 dizi
metin=[[] for _ in range(114)]
for v in sorted(A,key=lambda v:(v['surah'],v['ayah'])):
    assert len(metin[v['surah']-1])==v['ayah']-1
    metin[v['surah']-1].append(v['text'])
assert sum(map(len,metin))==6236
json.dump(metin,open(out+'metin.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
# global ayet indeksleri
starts=W['ayah_starts']; words=W['words']
keys=[(s+1,a+1) for s in range(114) for a in range(len(metin[s]))]
import bisect
def word_to_ayah(wi):
    return bisect.bisect_right(starts,wi)-1
cuz=[]
for wi in W['juz_starts']:
    g=word_to_ayah(wi); assert starts[g]==wi, 'cüz ayet ortasında'; cuz.append(g)
assert len(cuz)==30 and cuz[0]==0
sayfa=[]
for wi in W['page_starts']:
    g=word_to_ayah(wi); sayfa.append(g)
assert len(sayfa)==604
TR="""Fâtiha|Bakara|Âl-i İmrân|Nisâ|Mâide|En'âm|A'râf|Enfâl|Tevbe|Yûnus|Hûd|Yûsuf|Ra'd|İbrâhîm|Hicr|Nahl|İsrâ|Kehf|Meryem|Tâhâ|Enbiyâ|Hac|Mü'minûn|Nûr|Furkân|Şuarâ|Neml|Kasas|Ankebût|Rûm|Lokmân|Secde|Ahzâb|Sebe'|Fâtır|Yâsîn|Sâffât|Sâd|Zümer|Mü'min|Fussılet|Şûrâ|Zuhruf|Duhân|Câsiye|Ahkâf|Muhammed|Fetih|Hucurât|Kâf|Zâriyât|Tûr|Necm|Kamer|Rahmân|Vâkıa|Hadîd|Mücâdele|Haşr|Mümtehine|Saf|Cuma|Münâfikûn|Teğâbün|Talâk|Tahrîm|Mülk|Kalem|Hâkka|Meâric|Nûh|Cin|Müzzemmil|Müddessir|Kıyâme|İnsân|Mürselât|Nebe'|Nâziât|Abese|Tekvîr|İnfitâr|Mutaffifîn|İnşikâk|Bürûc|Târık|A'lâ|Gâşiye|Fecr|Beled|Şems|Leyl|Duhâ|İnşirâh|Tîn|Alak|Kadir|Beyyine|Zilzâl|Âdiyât|Kâria|Tekâsür|Asr|Hümeze|Fîl|Kureyş|Mâûn|Kevser|Kâfirûn|Nasr|Tebbet|İhlâs|Felak|Nâs""".split('|')
assert len(TR)==114, len(TR)
sur=[]
g=0
for i,s in enumerate(W['surahs']):
    n=i+1; cnt=len(metin[i]); assert s['ayah_count']==cnt
    page=bisect.bisect_right(sayfa,g)  # 1-based page of first ayah
    sur.append({'n':n,'ad':TR[i],'ar':M['surahs'][i]['name'],'yer':'Mekkî' if s['revelation']=='makki' else 'Medenî','ayet':cnt,'bas':g,'sayfa':page})
    g+=cnt
lines=["/**"," * Kur'an-ı Kerim sure, cüz ve sayfa bilgileri.",
" * Kaynak: Medine Mushafı (KFGQPC Hafs) düzeni; @quran.ws/text 0.1.0 veri setinden (CC BY 4.0) üretildi.",
" * Sure adlarının Arapçası Tanzil Projesi verisinden (CC BY 3.0). Türkçe adlar Diyanet yazımına yakın tutuldu.",
" * Bu dosya scripts/kuran_veri.py ile üretilir; elle değiştirmeyin.",
" */","",
"export interface Sure {","  n: number;","  ad: string;","  ar: string;","  yer: 'Mekkî' | 'Medenî';","  ayet: number;","  /** İlk ayetin genel sırası (0–6235) */","  bas: number;","  /** Mushafta başladığı sayfa (1–604) */","  sayfa: number;","}","",
"export const SURELER: Sure[] = ["]
for s in sur:
    lines.append("  { n: %d, ad: %s, ar: %s, yer: '%s', ayet: %d, bas: %d, sayfa: %d }," % (s['n'],json.dumps(s['ad'],ensure_ascii=False),json.dumps(s['ar'],ensure_ascii=False),s['yer'],s['ayet'],s['bas'],s['sayfa']))
lines[-1]=lines[-1].rstrip(',')
lines+=["];","","/** Her cüzün ilk ayetinin genel sırası (30 cüz) */","export const CUZ_BASLARI: number[] = "+json.dumps(cuz)+";","",
"/** Her sayfanın ilk ayetinin genel sırası (604 sayfa) */","export const SAYFA_BASLARI: number[] = "+json.dumps(sayfa)+";",""]
open(out+'meta.ts','w',encoding='utf-8').write('\n'.join(lines))
print('ok', cuz[:5], sayfa[:5], sur[1])
