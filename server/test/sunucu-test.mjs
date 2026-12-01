// Hatim sunucusunu taklit bir Upstash Redis ile uçtan uca dener.
// Çalıştırmak için: npm run test:server
import http from 'node:http';
const db = new Map(); // key -> {v, exp}
const get = (k) => db.get(k)?.v ?? null;
function run(cmd) {
  const [op, ...a] = cmd.map(String);
  switch (op.toUpperCase()) {
    case 'GET': return get(a[0]);
    case 'SET': {
      const nx = a.includes('NX');
      if (nx && db.has(a[0])) return null;
      db.set(a[0], { v: a[1] }); return 'OK';
    }
    case 'INCR': { const n = Number(get(a[0]) ?? 0) + 1; db.set(a[0], { v: String(n) }); return n; }
    case 'EXPIRE': return 1;
    case 'EVAL': {
      // yalnızca sunucudaki sürüm kontrollü yazma betiği
      const [, , k1, k2, v, json] = a;
      if (get(k2) !== v) return 0;
      db.set(k1, { v: json }); db.set(k2, { v: String(Number(v) + 1) }); return 1;
    }
  }
  throw new Error('desteklenmeyen ' + op);
}
const srv = http.createServer((req, res) => {
  let body = ''; req.on('data', (d) => (body += d)); req.on('end', async () => {
    await new Promise((r) => setTimeout(r, Math.random() * 15)); // eşzamanlılık için rastgele gecikme
    const j = JSON.parse(body);
    const out = req.url === '/pipeline' ? j.map((c) => ({ result: run(c) })) : { result: run(j) };
    res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(out));
  });
});
await new Promise((r) => srv.listen(8799, r));
process.env.KV_REST_API_URL = 'http://localhost:8799';
process.env.KV_REST_API_TOKEN = 'x';
const dist = new URL('../../build/server/', import.meta.url);
const fs = await import('node:fs');
fs.writeFileSync(new URL('package.json', dist), '{"type":"module"}');
const api = await import(new URL('api/hatim.js', dist).href);
const davet = await import(new URL('api/davet.js', dist).href);
const post = async (b) => { const r = await api.POST(new Request('https://x/api/hatim', { method: 'POST', body: JSON.stringify(b), headers: { 'x-forwarded-for': '1.1.1.1' } })); return [r.status, await r.json()]; };
const getH = async (id, uye) => { const r = await api.GET(new Request(`https://x/api/hatim?id=${id}&uye=${uye}`)); return [r.status, await r.json()]; };
const A = 'aaaaaaaaaaaaaaaa', B = 'bbbbbbbbbbbbbbbb', C = 'cccccccccccccccc';
const ok = (c, m) => { if (!c) { console.log('HATA:', m); process.exitCode = 1; } else console.log('tamam:', m); };

let [s, r] = await post({ islem: 'olustur', ad: 'Aile hatmi', olusturan: 'Ayşe', uye: A, hedef: '2027-03-05', hedefAdi: 'Kadir Gecesi' });
ok(s === 201 && /^[a-z0-9]{8}$/.test(r.hatim.id) && r.hatim.yonetici === A, 'hatim oluşturuldu');
const id = r.hatim.id;
// Aynı cüzü iki kişi aynı anda almaya çalışsın
const [x, y] = await Promise.all([post({ islem: 'al', id, n: 5, ad: 'Zeynep', uye: B }), post({ islem: 'al', id, n: 5, ad: 'Mehmet', uye: C })]);
ok([x[0], y[0]].sort().join() === '200,409', 'aynı cüzü yalnızca biri alabildi (' + x[0] + ',' + y[0] + ')');
// Farklı cüzleri aynı anda alsınlar: ikisi de yazılmalı (çakışmada yeniden deneme)
const [p1, p2] = await Promise.all([post({ islem: 'al', id, n: 6, ad: 'Zeynep', uye: B }), post({ islem: 'al', id, n: 7, ad: 'Mehmet', uye: C })]);
ok(p1[0] === 200 && p2[0] === 200, 'farklı cüzler aynı anda alındı');
[s, r] = await getH(id, B);
ok(r.hatim.cuzler.filter((c) => c.durum === 'okunuyor').length === 3, 'üç cüz okunuyor');
ok(r.hatim.yonetici === '' && r.hatim.cuzler[5].uye === B && r.hatim.cuzler[6].uye === undefined, 'başkalarının üye numarası gizli');
// Başkası Zeynep'in cüzünü okundu yapamaz; başlatan yapabilir
[s] = await post({ islem: 'okundu', id, n: 6, uye: C }); ok(s === 409, 'yetkisiz okundu reddedildi');
[s, r] = await post({ islem: 'okundu', id, n: 6, uye: A }); ok(s === 200 && r.hatim.cuzler[5].durum === 'okundu', 'başlatan okundu işaretledi');
// Adına verme yalnızca başlatan
[s] = await post({ islem: 'al', id, n: 9, ad: 'Babaanne', uye: B, adina: true }); ok(s === 409, 'başlatan olmayan adına veremedi');
[s, r] = await post({ islem: 'al', id, n: 9, ad: 'Babaanne', uye: A, adina: true }); ok(s === 200 && r.hatim.cuzler[8].kim === 'Babaanne', 'başlatan adına verdi');
// Geçersiz istekler
[s] = await post({ islem: 'al', id, n: 31, ad: 'X', uye: B }); ok(s === 409, 'geçersiz cüz');
[s] = await post({ islem: 'al', id: 'yokyokyo', n: 1, ad: 'X', uye: B }); ok(s === 404, 'olmayan hatim');
[s] = await post({ islem: 'al', id, n: 1, ad: 'X', uye: 'kisa' }); ok(s === 400, 'geçersiz üye numarası');
// Davet sayfası
const html = await (await davet.GET(new Request('https://x/api/davet?id=' + id))).text();
ok(html.includes('Ayşe seni hatme davet ediyor') && html.includes('vakit://hatim/katil?id=' + id) && html.includes('26 cüz boşta'), 'davet sayfası');
const kotu = await (await davet.GET(new Request('https://x/api/davet?id=<script>'))).text();
ok(!kotu.includes('<script>') && kotu.includes('geçersiz'), 'geçersiz davet güvenli');
srv.close();
