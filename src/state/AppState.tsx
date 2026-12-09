/**
 * Uygulamanın ortak durumu: konum, vakitler, takip, ayarlar, tercihler.
 * Her şey önce telefonda saklanır; açılışta yüklenir, değiştikçe kaydedilir.
 * Yer ve bildirim ayarlarının bir kopyası misafir girişiyle Supabase'e gider (services/bulut.ts).
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AppState as RNAppState } from 'react-native';
import { agacBirlestir, AgacKaydi, yapraklar } from '../core/agac';
import { agacKaydi, orucKaydi } from './kayitlar';
import { niyetEt } from '../core/oruc';
import { HOLY_DAYS } from '../core/calendar';
import { DayTimes } from '../core/prayer';
import { DEFAULT_SETTINGS, NotificationSettings } from '../core/scheduler';
import { newlyUnlocked, THEMES, treeStage } from '../core/themes';
import { DateKey, toLocal } from '../core/time';
import { EMPTY_TRACKING, TrackingAction, trackingReducer, TrackingState } from '../core/tracking';
import { listenForActions, setupNotifications, takePending, takePendingNiyet } from '../services/notifications';
import { gunlukYenilemeyiKaydet } from '../services/arkaPlan';
import { ayarlariGonder } from '../services/bulut';
import { fcmBaslat } from '../services/fcm';
import { DEFAULT_PLACE, getDay as readDay, Place, warmUp } from '../services/prayerData';
import { vakitleriHazirla } from '../services/prayerTimesService';
import { bildirimleriKur } from '../services/vakitPlani';
import { KEYS, loadJson, saveJson } from '../services/storage';

export type Appearance = 'light' | 'dark' | 'auto';

export interface Prefs {
  themeId: string;
  appearance: Appearance;
  fontStep: 0 | 1 | 2; // Normal, Büyük, Çok büyük
  joinedOn: DateKey | null;
  activeDays: DateKey[];
  unlockedThemes: string[];
  invites: number;
  leaves: number;
  /** Açılış adımları (konum ve bildirim seçimi) tamamlandı mı */
  onboarded: boolean;
}

const DEFAULT_PREFS: Prefs = {
  themeId: 'zumrut',
  appearance: 'auto',
  fontStep: 0,
  joinedOn: null,
  activeDays: [],
  unlockedThemes: [],
  invites: 0,
  leaves: 0,
  onboarded: false
};

interface Now {
  date: DateKey;
  minutes: number;
}

interface AppContextValue {
  ready: boolean;
  now: Now;
  place: Place;
  setPlace: (p: Place) => void;
  tracking: TrackingState;
  dispatch: (a: TrackingAction) => void;
  settings: NotificationSettings;
  setSettings: (s: NotificationSettings) => void;
  prefs: Prefs;
  setPrefs: (update: Partial<Prefs>) => void;
  replaceAll: (data: { tracking: TrackingState; settings: NotificationSettings; themeId?: string; unlockedThemes?: string[]; agac?: AgacKaydi }) => void;
  getDay: (date: DateKey) => DayTimes;
  refreshNotifications: () => Promise<void>;
  newThemeIds: string[];
}

/** Bildirimden basılan "Niyet ettim"leri oruç kaydına işler. */
async function niyetleriIsle(): Promise<void> {
  const pending = await takePendingNiyet();
  if (!pending.length) return;
  await orucKaydi.hazir();
  orucKaydi.set((k) => pending.reduce((acc, p) => (acc.niyetler[p.date] ? acc : niyetEt(acc, p.date, 'nafile')), k));
}

const AppContext = createContext<AppContextValue | null>(null);

function readNow(offsetMin: number): Now {
  return toLocal(Date.now(), offsetMin);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [place, setPlaceState] = useState<Place>(DEFAULT_PLACE);
  const [tracking, dispatch] = useReducer(trackingReducer, EMPTY_TRACKING);
  const [settings, setSettingsState] = useState<NotificationSettings>(DEFAULT_SETTINGS);
  const [prefs, setPrefsState] = useState<Prefs>(DEFAULT_PREFS);
  const [now, setNow] = useState<Now>(() => readNow(DEFAULT_PLACE.coords.offsetMin));
  const [newThemeIds, setNewThemeIds] = useState<string[]>([]);
  /** Aylık vakit verisi yeni indiğinde artar; ekranlar ve bildirim planı yenilenir. */
  const [vakitSurumu, setVakitSurumu] = useState(0);
  const restored = useRef(false);

  // Ağacım'daki yapraklar temaların kilidi için profile yansır.
  useEffect(() => agacKaydi.abone((k) => setPrefsState((p) => (p.leaves === yapraklar(k) ? p : { ...p, leaves: yapraklar(k) }))), []);

  // Açılış: kayıtları yükle. Bir adım hata verse de uygulama açılır.
  useEffect(() => {
    (async () => {
      try {
        const [t, s, p, pr] = await Promise.all([
          loadJson<TrackingState>(KEYS.tracking, EMPTY_TRACKING),
          loadJson<NotificationSettings>(KEYS.settings, DEFAULT_SETTINGS),
          loadJson<Place>(KEYS.place, DEFAULT_PLACE),
          loadJson<Prefs>(KEYS.prefs, DEFAULT_PREFS)
        ]);
        await warmUp();
        dispatch({ type: 'yukle', state: t });
        setSettingsState({ ...DEFAULT_SETTINGS, ...s, ramazan: { ...DEFAULT_SETTINGS.ramazan, ...(s.ramazan ?? {}) } });
        setPlaceState(p);
        const today = readNow(p.coords.offsetMin).date;
        // Seçili tema artık kilitli bir temaysa (eski sürümde açıktı) kullanıcıda açık kalır.
        const secili = THEMES.find((th) => th.id === pr.themeId);
        const koru = secili && secili.unlock.type !== 'acik' && !(pr.unlockedThemes ?? []).includes(secili.id) ? [secili.id] : [];
        setPrefsState({
          ...DEFAULT_PREFS,
          ...pr,
          unlockedThemes: [...(pr.unlockedThemes ?? []), ...koru],
          joinedOn: pr.joinedOn ?? today,
          activeDays: pr.activeDays.includes(today) ? pr.activeDays : [...pr.activeDays, today].slice(-400),
          leaves: yapraklar(await agacKaydi.hazir())
        });
        for (const k of await takePending()) dispatch({ type: 'set', date: k.date, namaz: k.namaz, value: true });
        await niyetleriIsle().catch(() => {});
        await setupNotifications().catch(() => {});
      } finally {
        restored.current = true;
        setReady(true);
      }
    })();
  }, []);

  // Saat: her 20 saniyede ve uygulama öne gelince
  useEffect(() => {
    const tick = () => setNow(readNow(place.coords.offsetMin));
    tick();
    const id = setInterval(tick, 20000);
    const sub = RNAppState.addEventListener('change', async (state) => {
      if (state === 'active') {
        tick();
        for (const k of await takePending()) dispatch({ type: 'set', date: k.date, namaz: k.namaz, value: true });
        await niyetleriIsle().catch(() => {});
      }
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [place]);

  // Bildirimdeki "Kıldım" (uygulama açıkken)
  useEffect(
    () =>
      listenForActions(async () => {
        for (const k of await takePending()) dispatch({ type: 'set', date: k.date, namaz: k.namaz, value: true });
        await niyetleriIsle().catch(() => {});
      }),
    []
  );

  // Kaydet
  useEffect(() => {
    if (restored.current) saveJson(KEYS.tracking, tracking);
  }, [tracking]);
  useEffect(() => {
    if (restored.current) saveJson(KEYS.settings, settings);
  }, [settings]);
  useEffect(() => {
    if (restored.current) saveJson(KEYS.place, place);
  }, [place]);
  useEffect(() => {
    if (restored.current) saveJson(KEYS.prefs, prefs);
  }, [prefs]);

  // Yeni açılan temalar
  useEffect(() => {
    if (!ready || !prefs.joinedOn) return;
    const fresh = newlyUnlocked({
      today: now.date,
      joinedOn: prefs.joinedOn,
      invites: prefs.invites,
      activeDays: prefs.activeDays.length,
      treeStage: treeStage(prefs.leaves),
      alreadyUnlocked: prefs.unlockedThemes,
      holyDays: HOLY_DAYS
    });
    if (fresh.length) {
      setNewThemeIds(fresh.map((t) => t.id));
      setPrefsState((p) => ({ ...p, unlockedThemes: [...p.unlockedThemes, ...fresh.map((t) => t.id)] }));
    }
  }, [ready, now.date, prefs.joinedOn, prefs.invites, prefs.activeDays.length, prefs.leaves, prefs.unlockedThemes]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const getDay = useCallback((date: DateKey) => readDay(place, date), [place, vakitSurumu]);

  // Vakitleri indir (yer değişince ve gün dönünce): Diyanet ilçe vakitleri, olmazsa Aladhan.
  // İnternet yoksa telefondaki kayıt, o da yoksa telefonun hesabı kullanılır. Yeni veri inince bildirimler yeniden kurulur.
  useEffect(() => {
    if (!ready) return;
    let iptal = false;
    vakitleriHazirla(place, now.date)
      .then((yeni) => {
        if (yeni && !iptal) setVakitSurumu((v) => v + 1);
      })
      .catch(() => {});
    return () => {
      iptal = true;
    };
  }, [ready, place, now.date]);

  // Günlük arka plan yenilemesi ve Firebase hatırlatıcıları (bir kez)
  useEffect(() => {
    if (!ready) return;
    gunlukYenilemeyiKaydet().catch(() => {});
    fcmBaslat().catch(() => {});
  }, [ready]);

  // Ayarların bulut kopyası (Supabase, misafir girişi). Değişiklikten 3 sn sonra gönderilir.
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      ayarlariGonder({ name: place.name, diyanetId: place.diyanetId }, settings).catch(() => {});
    }, 3000);
    return () => clearTimeout(t);
  }, [ready, place.name, place.diyanetId, settings]);

  // Niyet edilen oruçlar değişince (oruç ekranı ya da bildirim) sahur alarmları yeniden kurulsun
  const [oruc] = orucKaydi.use();
  const niyetImzasi = Object.keys(oruc.niyetler).sort().join(',');

  const refreshNotifications = useCallback(async () => {
    if (!ready) return;
    await bildirimleriKur(place, settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, place, settings, now.date, vakitSurumu, niyetImzasi]);

  useEffect(() => {
    if (ready) refreshNotifications();
  }, [ready, refreshNotifications]);

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      now,
      place,
      setPlace: setPlaceState,
      tracking,
      dispatch,
      settings,
      setSettings: setSettingsState,
      prefs,
      setPrefs: (update) => setPrefsState((p) => ({ ...p, ...update })),
      replaceAll: (data) => {
        dispatch({ type: 'yukle', state: data.tracking });
        setSettingsState(data.settings);
        setPrefsState((p) => ({
          ...p,
          themeId: data.themeId ?? p.themeId,
          unlockedThemes: Array.from(new Set([...p.unlockedThemes, ...(data.unlockedThemes ?? [])]))
        }));
        // Ağacım: yedekteki günler telefondakilerle birleşir, yaprak kaybolmaz.
        const yedekAgac = data.agac;
        if (yedekAgac) agacKaydi.hazir().then(() => agacKaydi.set((k) => agacBirlestir(k, yedekAgac)));
      },
      getDay,
      refreshNotifications,
      newThemeIds
    }),
    [ready, now, place, tracking, settings, prefs, getDay, refreshNotifications, newThemeIds]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp, AppProvider içinde kullanılmalı');
  return ctx;
}
