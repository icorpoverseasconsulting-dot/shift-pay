import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SystemUI from "expo-system-ui";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useColorScheme } from "react-native";

import { resolveTheme } from "../theme/themes";

const STORAGE_KEYS = {
  onboarding: "@shiftpay/onboarding",
  settings: "@shiftpay/settings",
  history: "@shiftpay/history",
  pro: "@shiftpay/pro",
  actionCount: "@shiftpay/action-count",
};

export const FREE_HISTORY_LIMIT = 10;

export const DEFAULT_SETTINGS = {
  themeMode: "system",
  currencyCode: "INR",
  currencySymbol: "₹",
  defaultHourlyRate: "",
  regularHoursLimit: "8",
  overtimeMultiplier: "1.5",
  secondTierEnabled: true,
  secondTierAfterHours: "12",
  secondTierMultiplier: "2",
  defaultNightAllowance: "0",
};

const AppContext = createContext(null);

function safeJsonParse(value, fallback) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const systemColorScheme = useColorScheme();
  const [ready, setReady] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [history, setHistory] = useState([]);
  const [isPro, setIsPro] = useState(false);
  const [actionCount, setActionCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const [onboardingValue, settingsValue, historyValue, proValue, countValue] =
          await Promise.all([
            AsyncStorage.getItem(STORAGE_KEYS.onboarding),
            AsyncStorage.getItem(STORAGE_KEYS.settings),
            AsyncStorage.getItem(STORAGE_KEYS.history),
            AsyncStorage.getItem(STORAGE_KEYS.pro),
            AsyncStorage.getItem(STORAGE_KEYS.actionCount),
          ]);

        if (!active) return;

        setOnboardingComplete(onboardingValue === "true");
        setSettings({
          ...DEFAULT_SETTINGS,
          ...safeJsonParse(settingsValue, {}),
        });
        const storedHistory = safeJsonParse(historyValue, []);
        setHistory(Array.isArray(storedHistory) ? storedHistory : []);
        setIsPro(proValue === "true");
        setActionCount(Number(countValue || 0));
      } catch (error) {
        console.warn("ShiftPay storage hydration failed:", error);
      } finally {
        if (active) setReady(true);
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  const theme = useMemo(
    () => resolveTheme(settings.themeMode, systemColorScheme),
    [settings.themeMode, systemColorScheme],
  );

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(theme.background).catch(() => {});
  }, [theme.background]);

  const completeOnboarding = useCallback(async () => {
    setOnboardingComplete(true);
    await AsyncStorage.setItem(STORAGE_KEYS.onboarding, "true");
  }, []);

  const updateSettings = useCallback(async (updates) => {
    setSettings((current) => {
      const next = { ...current, ...updates };
      AsyncStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(next)).catch(
        (error) => console.warn("Unable to save settings:", error),
      );
      return next;
    });
  }, []);

  const saveCalculation = useCallback(async (record) => {
    setHistory((current) => {
      const existing = current.find((item) => item.id === record.id);
      const nextRecord = existing
        ? { ...record, createdAt: existing.createdAt, updatedAt: new Date().toISOString() }
        : record;
      const next = [
        nextRecord,
        ...current.filter((item) => item.id !== record.id),
      ]
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 100);
      AsyncStorage.setItem(STORAGE_KEYS.history, JSON.stringify(next)).catch(
        (error) => console.warn("Unable to save calculation:", error),
      );
      return next;
    });

    const nextCount = actionCount + 1;
    setActionCount(nextCount);
    AsyncStorage.setItem(STORAGE_KEYS.actionCount, String(nextCount)).catch(
      () => {},
    );

    return nextCount;
  }, [actionCount]);

  const deleteCalculation = useCallback(async (id) => {
    setHistory((current) => {
      const next = current.filter((item) => item.id !== id);
      AsyncStorage.setItem(STORAGE_KEYS.history, JSON.stringify(next)).catch(
        (error) => console.warn("Unable to delete calculation:", error),
      );
      return next;
    });
  }, []);

  const clearHistory = useCallback(async () => {
    setHistory([]);
    await AsyncStorage.removeItem(STORAGE_KEYS.history);
  }, []);

  const setProStatus = useCallback(async (value) => {
    const next = Boolean(value);
    setIsPro(next);
    await AsyncStorage.setItem(STORAGE_KEYS.pro, String(next));
  }, []);

  const getCalculation = useCallback(
    (id) => history.find((item) => item.id === id) || null,
    [history],
  );

  const visibleHistory = useMemo(
    () => (isPro ? history : history.slice(0, FREE_HISTORY_LIMIT)),
    [history, isPro],
  );

  const value = useMemo(
    () => ({
      ready,
      onboardingComplete,
      completeOnboarding,
      settings,
      updateSettings,
      theme,
      history,
      visibleHistory,
      hiddenHistoryCount: Math.max(0, history.length - visibleHistory.length),
      saveCalculation,
      deleteCalculation,
      clearHistory,
      getCalculation,
      isPro,
      setProStatus,
      actionCount,
    }),
    [
      ready,
      onboardingComplete,
      completeOnboarding,
      settings,
      updateSettings,
      theme,
      history,
      visibleHistory,
      saveCalculation,
      deleteCalculation,
      clearHistory,
      getCalculation,
      isPro,
      setProStatus,
      actionCount,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) {
    throw new Error("useApp must be used inside AppProvider.");
  }
  return value;
}
