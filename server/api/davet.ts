/**
 * Davet sayfası: https://<sunucu>/h/<id> (vercel.json bu adresi buraya yönlendirir).
 * WhatsApp'ta önizleme (başlık, açıklama) gösterir; "Uygulamada aç" düğmesi
 * vakit://hatim/katil?id=<id> bağlantısını açar. Uygulama yüklü değilse mağaza bağlantıları.
 */
import { Hatim } from '../lib/hatim.js';
import { redis } from '../lib/redis.js';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export async function GET(req: Request): Promise<Response> {
  const id = new URL(req.url).searchParams.get('id') ?? '';
  let h: Hatim | null = null;
  if (/^[a-z0-9]{8}$/.test(id)) {
    try {
      const json = await redis<string | null>(['GET', `hatim:${id}`]);
      h = json ? (JSON.parse(json) as Hatim) : null;
    } catch {
      h = null;
    }
  }
  const bos = h ? h.cuzler.filter((c) => c.durum === 'bos').length : 0;
  const baslik = h ? `${h.olusturan} seni hatme davet ediyor` : 'Hatim daveti';
  const aciklama = h ? `${h.ad} · ${bos} cüz boşta${h.hedefAdi ? ' · Hedef: ' + h.hedefAdi : ''}` : 'Bu davet bağlantısı geçersiz ya da süresi dolmuş.';
  const uygulama = `vakit://hatim/katil?id=${encodeURIComponent(id)}`;
  const play = process.env.PLAY_STORE_URL ?? '';
  const appStore = process.env.APP_STORE_URL ?? '';

  const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(baslik)}</title>
<meta property="og:title" content="${esc(baslik)}">
<meta property="og:description" content="${esc(aciklama)}">
<meta property="og:type" content="website">
<style>
  :root { color-scheme: light dark; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #F5F5F0; color: #14201B; font: 17px/1.5 -apple-system, "Segoe UI", Roboto, Arial, sans-serif; }
  main { width: min(420px, 100% - 32px); padding: 28px 22px; border-radius: 22px; background: #fff; box-shadow: 0 10px 40px rgba(0,0,0,.08); text-align: center; }
  h1 { font-size: 24px; line-height: 1.25; margin: 0 0 8px; }
  p { margin: 0 0 20px; color: #55605B; }
  a.ana { display: block; padding: 16px; border-radius: 14px; background: #0F5A44; color: #fff; font-weight: 600; text-decoration: none; }
  .magaza { margin-top: 14px; display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
  .magaza a { color: #0F5A44; font-weight: 600; }
  @media (prefers-color-scheme: dark) { body { background: #0E1714; color: #EEF3F0; } main { background: #16211C; } p { color: #A9B8B1; } }
</style>
</head>
<body>
<main>
  <h1>${esc(baslik)}</h1>
  <p>${esc(aciklama)}</p>
  ${h ? `<a class="ana" href="${esc(uygulama)}">Uygulamada aç ve cüz seç</a>` : ''}
  <div class="magaza">
    ${play ? `<a href="${esc(play)}">Google Play'den indir</a>` : ''}
    ${appStore ? `<a href="${esc(appStore)}">App Store'dan indir</a>` : ''}
  </div>
</main>
</body>
</html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, s-maxage=60' } });
}
