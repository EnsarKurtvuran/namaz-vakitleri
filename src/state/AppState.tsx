/**
 * Uygulamanın ortak durumu: konum, vakitler, takip, ayarlar, tercihler.
 * Her şey telefonda saklanır; açılışta yüklenir, değiştikçe kaydedilir.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Platform, AppState as RNAppState } from 'react-native';
import { HOLY_DAYS } from '../core/calendar';
import { DayTimes } from '../core/prayer';
import { DEFAULT_SETTINGS, NotificationSettings, planNotifications } from '../core/scheduler';
import { newlyUnlocked, THEMES } from '../core/themes';
import { addDays, DateKey, toLocal } from '../core/time';
import { EMPTY_TRACKING, prayedCount, TrackingAction, trackingReducer, TrackingState } from '../core/tracking';
import { EMPTY_LEAVES, LeafState, leafReducer, totalLeaves, treeStage } from '../core/tree';
import { applyPlan, listenForActions, setupNotifications, takePending } from '../services/notifications';
import * as Notifications from 'expo-notifications';
import { DEFAULT_PLACE, getDay as readDay, getDays, Place, warmUp } from '../services/prayerData';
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
  /** Eski sürümün yaprak sayısı; yapraklar artık ayrı kayıtta (KEYS.leaves) tutulur, bu yalnızca taşıma için okunur. */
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
  replaceAll: (data: {
    tracking: TrackingState;
    settings: NotificationSettings;
    themeId?: string;
    unlockedThemes?: string[];
    tree?: { leaves: number };
  }) => void;
  /** Ağacım: toplam yaprak ve bugünün sayıları */
  leaves: number;
  leafState: LeafState;
  /** Okuma ve zikir yaprağı (namaz yaprağı takipten kendiliğinden gelir) */
  earnLeaf: (source: 'okuma' | 'zikir') => void;
  getDay: (date: DateKey) => DayTimes;
  refreshNotifications: () => Promise<void>;
  newThemeIds: string[];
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
  const [leafState, leafDispatch] = useReducer(leafReducer, EMPTY_LEAVES);
  const restored = useRef(false);
  const trackingRef = useRef(tracking);
  trackingRef.current = tracking;
  const nowRef = useRef(now);
  nowRef.current = now;

  // Açılış: kayıtları yükle. Bir adım hata verse de uygulama açılır.
  useEffect(() => {
    (async () => {
      try {
        const [t, s, p, pr, lv] = await Promise.all([
          loadJson<TrackingState>(KEYS.tracking, EMPTY_TRACKING),
          loadJson<NotificationSettings>(KEYS.settings, DEFAULT_SETTINGS),
          loadJson<Place>(KEYS.place, DEFAULT_PLACE),
          loadJson<Prefs>(KEYS.prefs, DEFAULT_PREFS),
          loadJson<unknown>(KEYS.leaves, null)
        ]);
        await warmUp();
        dispatch({ type: 'yukle', state: t });
        setSettingsState({ ...DEFAULT_SETTINGS, ...s, ramazan: { ...DEFAULT_SETTINGS.ramazan, ...(s.ramazan ?? {}) } });
        setPlaceState(p);
        const today = readNow(p.coords.offsetMin).date;
        leafDispatch({ type: 'yukle', state: lv, legacy: pr.leaves });
        // Seçili tema artık kilitli bir temaysa (eski sürümde açıktı) kullanıcıda açık kalır.
        const chosen = THEMES.find((th) => th.id === pr.themeId);
        const keep = chosen && chosen.unlock.type !== 'acik' && !(pr.unlockedThemes ?? []).includes(chosen.id) ? [chosen.id] : [];
        setPrefsState({
          ...DEFAULT_PREFS,
          ...pr,
          joinedOn: pr.joinedOn ?? today,
          activeDays: pr.activeDays.includes(today) ? pr.activeDays : [...pr.activeDays, today].slice(-400),
          unlockedThemes: [...(pr.unlockedThemes ?? []), ...keep]
        });
        for (const k of await takePending()) dispatch({ type: 'set', date: k.date, namaz: k.namaz, value: true });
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
        // Önce bildirimden gelen "Kıldım"lar işlenir, sonra saat ilerler (dünün yaprağı eksik kalmasın).
        for (const k of await takePending()) dispatch({ type: 'set', date: k.date, namaz: k.namaz, value: true });
        tick();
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
  useEffect(() => {
    if (restored.current) saveJson(KEYS.leaves, leafState);
  }, [leafState]);

  // Ağacım: bugünün kılınan vakitleri namaz yaprağı olur. Gün değişince önceki gün bankaya yazılır.
  useEffect(() => {
    if (ready) leafDispatch({ type: 'namaz', today: now.date, count: prayedCount(tracking, now.date) });
  }, [ready, tracking, now.date]);

  const leaves = totalLeaves(leafState);

  // Yeni açılan temalar
  useEffect(() => {
    if (!ready || !prefs.joinedOn) return;
    const fresh = newlyUnlocked({
      today: now.date,
      joinedOn: prefs.joinedOn,
      invites: prefs.invites,
      activeDays: prefs.activeDays.length,
      treeStage: treeStage(leaves),
      alreadyUnlocked: prefs.unlockedThemes,
      holyDays: HOLY_DAYS
    });
    if (fresh.length) {
      setNewThemeIds(fresh.map((t) => t.id));
      setPrefsState((p) => ({ ...p, unlockedThemes: [...p.unlockedThemes, ...fresh.map((t) => t.id)] }));
    }
  }, [ready, now.date, prefs.joinedOn, prefs.invites, prefs.activeDays.length, leaves, prefs.unlockedThemes]);

  const getDay = useCallback((date: DateKey) => readDay(place, date), [place]);

  // Kaza "Kıldım" da namaz yaprağı sayılır (kaza borcu sıfırsa sayılmaz).
  const dispatchAll = useCallback((a: TrackingAction) => {
    if (a.type === 'kazaKildim' && trackingRef.current.kaza[a.id] > 0) leafDispatch({ type: 'kaza', today: nowRef.current.date });
    dispatch(a);
  }, []);

  const earnLeaf = useCallback((source: 'okuma' | 'zikir') => leafDispatch({ type: source, today: nowRef.current.date }), []);

  const refreshNotifications = useCallback(async () => {
    if (Platform.OS === 'web') return;
    const perm = await Notifications.getPermissionsAsync();
    if (!perm.granted) return;
    const days = getDays(place, now.date, 7, addDays);
    const plan = planNotifications(days, settings, { nowUtcMs: Date.now(), offsetMin: place.coords.offsetMin });
    await applyPlan(plan);
  }, [place, settings, now.date]);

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
      dispatch: dispatchAll,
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
        if (data.tree) {
          const today = nowRef.current.date;
          leafDispatch({ type: 'geriYukle', leaves: data.tree.leaves, today, namazToday: prayedCount(data.tracking, today) });
        }
      },
      getDay,
      refreshNotifications,
      newThemeIds,
      leaves,
      leafState,
      earnLeaf
    }),
    [ready, now, place, tracking, dispatchAll, settings, prefs, getDay, refreshNotifications, newThemeIds, leaves, leafState, earnLeaf]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp, AppProvider içinde kullanılmalı');
  return ctx;
}
