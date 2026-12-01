/**
 * Toplu hatim sunucusu (Vercel fonksiyonu)
 *
 *   GET  /api/hatim?id=<hatim>&uye=<üye>       → { hatim }
 *   POST /api/hatim  { islem: 'olustur', ad, olusturan, uye, hedef, hedefAdi }
 *   POST /api/hatim  { islem: 'al' | 'okundu' | 'birak', id, n, uye, ad?, adina? }
 *
 * Hesap yok: telefon rastgele bir üye numarası üretir. Başkalarının üye numaraları
 * cevapta gösterilmez; böylece kimse başkasının yerine işlem yapamaz.
 * Aynı cüzü iki kişi aynı anda alamaz (sürüm kontrollü yazma).
 *
 * Kurulum: Vercel projesi (kök klasör: server) + "Upstash for Redis" entegrasyonu.
 */
import { cuzAl, cuzBirak, cuzOkundu, Hatim, HatimSonuc, yeniHatim } from '../lib/hatim.js';
import { hatHatti, redis } from '../lib/redis.js';

const GUN = 86400;
const OMUR = 400 * GUN; // hatim 400 gün saklanır
const UYE = /^[a-z0-9]{16}$/;
const ID = /^[a-z0-9]{8}$/;
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };

const anahtar = (id: string) => `hatim:${id}`;
const surum = (id: string) => `hatim:${id}:v`;

function cevap(veri: unknown, durum = 200): Response {
  return Response.json(veri, { status: durum, headers: { ...CORS, 'Cache-Control': 'no-store' } });
}

/** Başkalarının üye numaralarını gizler */
function gizle(h: Hatim, uye: string): Hatim {
  return {
    ...h,
    yonetici: h.yonetici === uye ? uye : '',
    cuzler: h.cuzler.map((c) => ({ durum: c.durum, kim: c.kim, uye: c.uye && c.uye === uye ? uye : undefined }))
  };
}

function yeniId(): string {
  const harf = 'abcdefghijkmnpqrstuvwxyz23456789';
  const b = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(b, (x) => harf[x % harf.length]).join('');
}

/** Dakikada 60 istek (IP başına) */
async function sinirAsildi(req: Request): Promise<boolean> {
  const ip = (req.headers.get('x-forwarded-for') ?? 'yok').split(',')[0].trim();
  const k = `sinir:${ip}:${Math.floor(Date.now() / 60000)}`;
  const [sayi] = await hatHatti<[number]>([
    ['INCR', k],
    ['EXPIRE', k, 70]
  ]);
  return sayi > 60;
}

async function oku(id: string): Promise<{ h: Hatim; v: string } | null> {
  const [json, v] = await hatHatti<[string | null, string | null]>([
    ['GET', anahtar(id)],
    ['GET', surum(id)]
  ]);
  if (!json || !v) return null;
  return { h: JSON.parse(json) as Hatim, v };
}

const YAZ = `if redis.call('GET', KEYS[2]) ~= ARGV[1] then return 0 end
redis.call('SET', KEYS[1], ARGV[2], 'EX', ARGV[3])
redis.call('SET', KEYS[2], tostring(tonumber(ARGV[1]) + 1), 'EX', ARGV[3])
return 1`;

/** Oku → değiştir → yalnızca arada kimse yazmadıysa yaz; çakışmada 5 kez yeniden dener. */
async function guncelle(id: string, islem: (h: Hatim) => HatimSonuc): Promise<{ ok: true; h: Hatim } | { ok: false; hata: string }> {
  for (let deneme = 0; deneme < 5; deneme++) {
    const kayit = await oku(id);
    if (!kayit) return { ok: false, hata: 'hatim-yok' };
    const r = islem(kayit.h);
    if (!r.ok) return { ok: false, hata: r.hata };
    const yazildi = await redis<number>(['EVAL', YAZ, 2, anahtar(id), surum(id), kayit.v, JSON.stringify(r.hatim), OMUR]);
    if (yazildi === 1) return { ok: true, h: r.hatim };
  }
  return { ok: false, hata: 'baglanti' };
}

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CORS });
}

export async function GET(req: Request): Promise<Response> {
  const u = new URL(req.url);
  const id = u.searchParams.get('id') ?? '';
  const uye = u.searchParams.get('uye') ?? '';
  if (!ID.test(id)) return cevap({ hata: 'hatim-yok' }, 404);
  if (await sinirAsildi(req)) return cevap({ hata: 'baglanti' }, 429);
  const kayit = await oku(id);
  if (!kayit) return cevap({ hata: 'hatim-yok' }, 404);
  return cevap({ hatim: gizle(kayit.h, UYE.test(uye) ? uye : '') });
}

export async function POST(req: Request): Promise<Response> {
  if (await sinirAsildi(req)) return cevap({ hata: 'baglanti' }, 429);
  let g: Record<string, unknown>;
  try {
    g = (await req.json()) as Record<string, unknown>;
  } catch {
    return cevap({ hata: 'istek' }, 400);
  }
  const uye = String(g.uye ?? '');
  if (!UYE.test(uye)) return cevap({ hata: 'istek' }, 400);
  const str = (x: unknown) => (typeof x === 'string' ? x : '');

  if (g.islem === 'olustur') {
    const hedef = /^\d{4}-\d{2}-\d{2}$/.test(str(g.hedef)) ? str(g.hedef) : null;
    const bugun = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
    for (let deneme = 0; deneme < 5; deneme++) {
      const id = yeniId();
      const h = yeniHatim({ id, ad: str(g.ad), olusturan: str(g.olusturan), uye, hedef, hedefAdi: str(g.hedefAdi).slice(0, 30) || undefined, bugun, uzak: true });
      const [olustu] = await hatHatti<[string | null, unknown]>([
        ['SET', anahtar(id), JSON.stringify(h), 'NX', 'EX', OMUR],
        ['SET', surum(id), '1', 'NX', 'EX', OMUR]
      ]);
      if (olustu === 'OK') return cevap({ hatim: gizle(h, uye) }, 201);
    }
    return cevap({ hata: 'baglanti' }, 500);
  }

  const id = str(g.id);
  const n = Number(g.n);
  if (!ID.test(id)) return cevap({ hata: 'hatim-yok' }, 404);
  let r;
  if (g.islem === 'al') {
    // Başlatan, telefonu olmayan biri adına cüz verebilir
    r = await guncelle(id, (h) => (g.adina === true ? (h.yonetici === uye ? cuzAl(h, n, str(g.ad), undefined) : { ok: false, hata: 'yetki-yok' }) : cuzAl(h, n, str(g.ad), uye)));
  } else if (g.islem === 'okundu') r = await guncelle(id, (h) => cuzOkundu(h, n, uye));
  else if (g.islem === 'birak') r = await guncelle(id, (h) => cuzBirak(h, n, uye));
  else return cevap({ hata: 'istek' }, 400);

  if (!r.ok) return cevap({ hata: r.hata }, r.hata === 'hatim-yok' ? 404 : r.hata === 'baglanti' ? 503 : 409);
  return cevap({ hatim: gizle(r.h, uye) });
}
