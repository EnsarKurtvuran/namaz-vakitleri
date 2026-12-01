/**
 * Upstash Redis (REST). Vercel'de "Upstash for Redis" entegrasyonu eklenince
 * KV_REST_API_URL ve KV_REST_API_TOKEN ortam değişkenleri kendiliğinden gelir.
 */
const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL ?? '';
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? '';

export type Komut = (string | number)[];

export async function redis<T = unknown>(komut: Komut): Promise<T> {
  if (!URL_ || !TOKEN) throw new Error('Redis ayarlı değil');
  const res = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(komut) });
  const veri = (await res.json()) as { result?: T; error?: string };
  if (!res.ok || veri.error) throw new Error('Redis: ' + (veri.error ?? res.status));
  return veri.result as T;
}

export async function hatHatti<T = unknown[]>(komutlar: Komut[]): Promise<T> {
  if (!URL_ || !TOKEN) throw new Error('Redis ayarlı değil');
  const res = await fetch(URL_ + '/pipeline', { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(komutlar) });
  const veri = (await res.json()) as { result?: unknown; error?: string }[];
  if (!res.ok) throw new Error('Redis: ' + res.status);
  return veri.map((x) => {
    if (x.error) throw new Error('Redis: ' + x.error);
    return x.result;
  }) as T;
}
