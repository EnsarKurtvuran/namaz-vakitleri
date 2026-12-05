/**
 * Zikirmatik'in gün gün toplamları, Ağacım ek görevleri için başka ekranlardan da okunabilsin diye.
 * Zikirmatik her sayımda `zikirToplamlariniYaz` çağırır; diğer ekranlar `useZikirToplami` ile okur.
 * Kalıcı kayıt zikirmatiğin kendi kaydıdır (KEYS.zikir); bu dosya yalnızca onu dinletir.
 */
import { useEffect, useState } from 'react';
import { ZikirState } from '../core/zikir';
import { DateKey } from '../core/time';
import { KEYS, loadJson } from '../services/storage';

let toplamlar: Record<DateKey, number> | null = null;
let yukleniyor: Promise<void> | null = null;
const dinleyenler = new Set<() => void>();

function yukle(): Promise<void> {
  if (toplamlar) return Promise.resolve();
  if (!yukleniyor) {
    yukleniyor = loadJson<ZikirState | null>(KEYS.zikir, null).then((z) => {
      if (!toplamlar) toplamlar = { ...(z?.totals ?? {}) };
      dinleyenler.forEach((f) => f());
    });
  }
  return yukleniyor;
}

export function zikirToplamlariniYaz(t: Record<DateKey, number>): void {
  toplamlar = { ...t };
  dinleyenler.forEach((f) => f());
}

export function useZikirToplami(tarih: DateKey): number {
  const [, yenile] = useState(0);
  useEffect(() => {
    const f = () => yenile((x) => x + 1);
    dinleyenler.add(f);
    yukle();
    return () => {
      dinleyenler.delete(f);
    };
  }, []);
  return toplamlar?.[tarih] ?? 0;
}
