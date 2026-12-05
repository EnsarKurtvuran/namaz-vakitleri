/**
 * Web (tarayıcı önizlemesi) için boş sürüm. Telefonda fcm.native.ts kullanılır.
 */
export const FCM_KONU = 'genel_hatirlaticilar';

export interface FcmDurumu {
  hazir: boolean;
  token: string | null;
  konu: string | null;
}

export function fcmArkaPlanDinleyicisi(): void {}

export async function fcmBaslat(): Promise<FcmDurumu> {
  return { hazir: false, token: null, konu: null };
}
