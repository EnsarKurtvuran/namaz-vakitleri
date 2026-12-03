import json,unicodedata,sys
base='/tmp/quran/'
A={(v['surah'],v['ayah']):v['text'] for v in json.load(open(base+'quran-validator_1.3.0/package/data/quran-verses.json',encoding='utf-8'))}
B={}
for s in json.load(open(base+'quran-json/package/dist/quran.json',encoding='utf-8')):
    for v in s['verses']: B[(s['id'],v['id'])]=v['text']
W=json.load(open(base+'_quran.ws_text_0.1.0/package/data/hafs.json',encoding='utf-8'))
words=W['words']; starts=W['ayah_starts']+[len(words)]
keys=sorted(A)
C={}
for i,k in enumerate(keys): C[k]=' '.join(words[starts[i]:starts[i+1]])
MAP={'ٱ':'ا','أ':'ا','إ':'ا','آ':'ا','ى':'ي','ئ':'ي','ؤ':'و','ة':'ه','ۥ':'','ۦ':'','ـ':'','ٔ':'','ء':'ء'}
def skel(t):
    out=[]
    for ch in unicodedata.normalize('NFD',t):
        cat=unicodedata.category(ch)
        if cat in('Mn','Me','Cf','Zs','Lm','So','Po','Nd') or ch in '   ': continue
        ch=MAP.get(ch,ch)
        out.append(ch)
    return ''.join(out)
def cmp(X,Y,nx,ny):
    d=[k for k in keys if skel(X[k])!=skel(Y[k])]
    print(f'{nx} vs {ny}: farklı ayet {len(d)}')
    for k in d[:6]:
        print('  ',k, skel(X[k])[:70]); print('  ',k, skel(Y[k])[:70])
    return d
print('ayet sayısı', len(A),len(B),len(C))
d1=cmp(A,B,'QUL','QuranEnc'); d2=cmp(A,C,'QUL','KFGQPC'); d3=cmp(B,C,'QuranEnc','KFGQPC')

# Hareke karşılaştırması: Kral Fahd kodlamasındaki işaretleri standart karşılıklarına eşle
HMAP={'\u06df':'\u0652','\u06e1':'\u0652','\u065e':'\u064c','\u0657':'\u064b','\u0656':'\u064d','\u08f0':'\u064b','\u08f1':'\u064c','\u08f2':'\u064d'}
KEEP=set('ًٌٍَُِّْ')
def har(t):
    out=[]
    for ch in unicodedata.normalize('NFD',t):
        ch=HMAP.get(ch,ch)
        if ch in KEEP: out.append(ch)
        elif unicodedata.category(ch) in ('Lo',) and ch not in 'ـ':
            out.append('|')
    s=''.join(out)
    return s.replace('|','')
same=sum(1 for k in keys if har(A[k])==har(B[k]))
print('hareke dizisi aynı ayet (QUL-QuranEnc):', same, '/', len(keys))
bad=[k for k in keys if har(A[k])!=har(B[k])]
import collections
cnt=collections.Counter()
for k in bad[:2000]:
    a=har(A[k]); b=har(B[k])
    if len(a)==len(b):
        for x,y in zip(a,b):
            if x!=y: cnt[(unicodedata.name(x),unicodedata.name(y))]+=1
    else: cnt[('uzunluk',str(len(a)-len(b)))]+=1
print(cnt.most_common(8))

def letters(t):
    res=[]
    for ch in unicodedata.normalize('NFD',t):
        cat=unicodedata.category(ch)
        if cat=='Mn':
            m=HMAP.get(ch,ch)
            if m in KEEP and res: res[-1][1].add(m)
            continue
        if cat in('Me','Cf','Zs','Lm','So','Po','Nd') or ch in '   ': continue
        c2=MAP.get(ch,ch)
        if c2=='': continue
        res.append([c2,set()])
    return res
tot=0; diff=0; ex=collections.Counter(); ayah_bad=set()
for k in keys:
    if k==(2,72): continue
    la=letters(A[k]); lb=letters(B[k])
    if len(la)!=len(lb): print('hizasız',k); continue
    for (ca,ma),(cb,mb) in zip(la,lb):
        tot+=1
        if ma!=mb:
            diff+=1; ayah_bad.add(k)
            ex[(''.join(sorted(unicodedata.name(x)[7:] for x in ma)) or '-', ''.join(sorted(unicodedata.name(x)[7:] for x in mb)) or '-')]+=1
print('harf', tot, 'işareti farklı harf', diff, 'etkilenen ayet', len(ayah_bad))
for (a,b),n in ex.most_common(10): print(f'  QUL[{a}]  QuranEnc[{b}]  x{n}')
