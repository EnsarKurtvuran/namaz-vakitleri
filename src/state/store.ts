/**
 * Telefonda kalan küçük kayıtlar için ortak yardımcı. Aynı kaydı kullanan
 * bütün ekranlar birlikte güncellenir; değişiklik hemen diske yazılır.
 *
 *   const kuranKaydi = kayit('vakit.kuran.v1', { son: null, imler: [] }, duzelt);
 *   const [k, setK] = kuranKaydi.use();
 */
import { useEffect, useState } from 'react';
import { loadJson, saveJson } from '../services/storage';

export interface Kayit<T> {
  get(): T;
  set(next: T | ((prev: T) => T)): void;
  use(): [T, (next: T | ((prev: T) => T)) => void, boolean];
  hazir(): Promise<T>;
  /** Değişiklikleri dinle; dinlemeyi bırakmak için dönen işlevi çağır. */
  abone(f: (v: T) => void): () => void;
}

export function kayit<T>(key: string, varsayilan: T, duzelt: (ham: unknown) => T = (h) => (h as T) ?? varsayilan): Kayit<T> {
  let deger = varsayilan;
  let yuklendi = false;
  let yukleniyor: Promise<T> | null = null;
  const dinleyenler = new Set<(v: T) => void>();

  const hazir = () => {
    if (yuklendi) return Promise.resolve(deger);
    if (!yukleniyor) {
      yukleniyor = loadJson<unknown>(key, null).then((ham) => {
        try {
          if (ham != null) deger = duzelt(ham);
        } catch {
          deger = varsayilan;
        }
        yuklendi = true;
        dinleyenler.forEach((f) => f(deger));
        return deger;
      });
    }
    return yukleniyor;
  };

  const set = (next: T | ((prev: T) => T)) => {
    deger = typeof next === 'function' ? (next as (p: T) => T)(deger) : next;
    yuklendi = true;
    dinleyenler.forEach((f) => f(deger));
    saveJson(key, deger);
  };

  return {
    get: () => deger,
    set,
    hazir,
    abone(f) {
      dinleyenler.add(f);
      hazir().then(f);
      return () => {
        dinleyenler.delete(f);
      };
    },
    use() {
      const [v, setV] = useState<T>(deger);
      const [ok, setOk] = useState(yuklendi);
      useEffect(() => {
        const f = (x: T) => {
          setV(x);
          setOk(true);
        };
        dinleyenler.add(f);
        hazir().then(f);
        return () => {
          dinleyenler.delete(f);
        };
      }, []);
      return [v, set, ok];
    }
  };
}
