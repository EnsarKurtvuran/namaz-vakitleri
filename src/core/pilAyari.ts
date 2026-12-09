/**
 * Bazı Android telefonlar pil tasarrufu için uygulamaları uyutur ve ezan bildirimi gecikir ya da hiç
 * gelmez (en çok Xiaomi, Samsung, Huawei, Oppo, Vivo). Telefonun markasına göre kullanıcıya yapacağı
 * ayarları adım adım verir. Menü adları sürüme göre biraz değişebilir; adımlar "genelde" diye anlatılır.
 */
export type TelefonMarkasi = 'xiaomi' | 'samsung' | 'huawei' | 'oppo' | 'vivo' | 'diger';

export interface PilRehberi {
  marka: TelefonMarkasi;
  ad: string;
  adimlar: string[];
}

/** Android'in bildirdiği üretici/marka adından ("Xiaomi", "Redmi", "samsung"…) markayı bulur */
export function markaBul(uretici: string | null | undefined, marka?: string | null): TelefonMarkasi {
  const s = `${uretici ?? ''} ${marka ?? ''}`.toLowerCase();
  if (/xiaomi|redmi|poco/.test(s)) return 'xiaomi';
  if (/samsung/.test(s)) return 'samsung';
  if (/huawei|honor/.test(s)) return 'huawei';
  if (/oppo|realme|oneplus/.test(s)) return 'oppo';
  if (/vivo|iqoo/.test(s)) return 'vivo';
  return 'diger';
}

const ORTAK_SON = 'Son açılan uygulamalar ekranında Vakit\'i kaydırıp kapatma; kapatırsan bazı telefonlar bildirimleri de durdurur.';

export const PIL_REHBERI: Record<TelefonMarkasi, PilRehberi> = {
  xiaomi: {
    marka: 'xiaomi',
    ad: 'Xiaomi, Redmi, Poco',
    adimlar: [
      'Ayarlar › Uygulamalar › Vakit › Pil tasarrufu: "Kısıtlama yok"u seç.',
      'Aynı sayfada "Otomatik başlatma"yı aç.',
      'Bildirimler › Vakit: bildirimleri ve "Kilit ekranında göster"i aç.',
      'Son uygulamalar ekranında Vakit\'i aşağı çekip kilitle (asma kilit simgesi).'
    ]
  },
  samsung: {
    marka: 'samsung',
    ad: 'Samsung',
    adimlar: [
      'Ayarlar › Uygulamalar › Vakit › Pil: "Kısıtlanmamış"ı seç.',
      'Ayarlar › Pil › Arka plan kullanım sınırları: Vakit\'i "Hiç uyumayan uygulamalar"a ekle; "Uyuyan uygulamalar" listesinde olmasın.',
      'Ayarlar › Uygulamalar › Vakit › Alarmlar ve hatırlatıcılar: izni aç.'
    ]
  },
  huawei: {
    marka: 'huawei',
    ad: 'Huawei, Honor',
    adimlar: [
      'Ayarlar › Pil › Uygulama başlatma › Vakit: "Otomatik yönet"i kapat, açılan üç seçeneğin üçünü de aç.',
      'Ayarlar › Uygulamalar › Vakit › Bildirimler: bildirimleri aç.'
    ]
  },
  oppo: {
    marka: 'oppo',
    ad: 'Oppo, Realme, OnePlus',
    adimlar: [
      'Ayarlar › Uygulamalar › Vakit › Pil kullanımı: "Arka planda etkinliğe izin ver"i aç.',
      'Aynı yerde "Otomatik başlatma"yı aç.',
      'Ayarlar › Pil › Daha fazla ayar: "Uyku modunda pil optimizasyonu"nu Vakit için kapat.'
    ]
  },
  vivo: {
    marka: 'vivo',
    ad: 'Vivo',
    adimlar: ['Ayarlar › Pil › Arka plan güç tüketimi yönetimi: Vakit\'e izin ver.', 'Ayarlar › Uygulamalar › Otomatik başlatma: Vakit\'i aç.']
  },
  diger: {
    marka: 'diger',
    ad: 'Diğer Android telefonlar',
    adimlar: [
      'Ayarlar › Uygulamalar › Vakit › Pil: "Kısıtlama yok" ya da "Optimize etme"yi seç.',
      'Ayarlar › Uygulamalar › Vakit › Alarmlar ve hatırlatıcılar: izni aç.'
    ]
  }
};

export function pilRehberi(marka: TelefonMarkasi): PilRehberi {
  const r = PIL_REHBERI[marka];
  return { ...r, adimlar: [...r.adimlar, ORTAK_SON] };
}
