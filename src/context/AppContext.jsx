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

import {
  clearShiftsStorage,
  loadShifts,
  persistShifts,
} from "../storage/shiftsStorage";
import { FREE_HISTORY_LIMIT, STORAGE_KEYS } from "../storage/keys";
import { resolveTheme } from "../theme/themes";

export { FREE_HISTORY_LIMIT };

function generateShiftId() {
  return `shift_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export const DEFAULT_SETTINGS = {
  themeMode: "system",
  currencyCode: "INR",
  currencySymbol: "₹",
  defaultHourlyRate: "",
  defaultDailyRate: "",
  defaultWeeklyRate: "",
  defaultWeeklyWorkingDays: "6",
  regularHoursLimit: "8",
  overtimeMultiplier: "1.5",
  secondTierEnabled: false,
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
  const [shifts, setShifts] = useState([]);
  const [isPro, setIsPro] = useState(false);
  const [actionCount, setActionCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const [onboardingValue, settingsValue, proValue, countValue, loadedShifts] =
          await Promise.all([
            AsyncStorage.getItem(STORAGE_KEYS.onboarding),
            AsyncStorage.getItem(STORAGE_KEYS.settings),
            AsyncStorage.getItem(STORAGE_KEYS.pro),
            AsyncStorage.getItem(STORAGE_KEYS.actionCount),
            loadShifts(),
          ]);

        if (!active) return;

        setOnboardingComplete(onboardingValue === "true");
        setSettings({
          ...DEFAULT_SETTINGS,
          ...safeJsonParse(settingsValue, {}),
        });
        setShifts(Array.isArray(loadedShifts) ? loadedShifts : []);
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

  const saveShift = useCallback(
    async (record) => {
      setShifts((current) => {
        const existing = current.find((item) => item.id === record.id);
        const nextRecord = existing
          ? {
              ...record,
              createdAt: existing.createdAt,
              updatedAt: new Date().toISOString(),
            }
          : record;
        const next = [
          nextRecord,
          ...current.filter((item) => item.id !== record.id),
        ]
          .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
          .slice(0, 100);
        persistShifts(next).catch((error) =>
          console.warn("Unable to save shift:", error),
        );
        return next;
      });

      const nextCount = actionCount + 1;
      setActionCount(nextCount);
      AsyncStorage.setItem(STORAGE_KEYS.actionCount, String(nextCount)).catch(
        () => {},
      );

      return nextCount;
    },
    [actionCount],
  );

  const deleteShift = useCallback(async (id) => {
    setShifts((current) => {
      const next = current.filter((item) => item.id !== id);
      persistShifts(next).catch((error) =>
        console.warn("Unable to delete shift:", error),
      );
      return next;
    });
  }, []);

  const duplicateShift = useCallback(
    async (id) => {
      const source = shifts.find((item) => item.id === id);
      if (!source) return null;
      const now = new Date().toISOString();
      const copy = {
        ...source,
        id: generateShiftId(),
        shiftName: `${source.shiftName || "Work shift"} (copy)`,
        createdAt: now,
        updatedAt: now,
      };
      await saveShift(copy);
      return copy;
    },
    [shifts, saveShift],
  );

  const clearShifts = useCallback(async () => {
    setShifts([]);
    await clearShiftsStorage();
  }, []);

  const setProStatus = useCallback(async (value) => {
    const next = Boolean(value);
    setIsPro(next);
    await AsyncStorage.setItem(STORAGE_KEYS.pro, String(next));
  }, []);

  const getShift = useCallback(
    (id) => shifts.find((item) => item.id === id) || null,
    [shifts],
  );

  const visibleShifts = useMemo(
    () => (isPro ? shifts : shifts.slice(0, FREE_HISTORY_LIMIT)),
    [shifts, isPro],
  );

  const value = useMemo(
    () => ({
      ready,
      onboardingComplete,
      completeOnboarding,
      settings,
      updateSettings,
      theme,
      shifts,
      visibleShifts,
      hiddenShiftsCount: Math.max(0, shifts.length - visibleShifts.length),
      saveShift,
      deleteShift,
      duplicateShift,
      clearShifts,
      getShift,
      isPro,
      setProStatus,
      actionCount,
      // Backward-compatible aliases
      history: shifts,
      visibleHistory: visibleShifts,
      hiddenHistoryCount: Math.max(0, shifts.length - visibleShifts.length),
      saveCalculation: saveShift,
      deleteCalculation: deleteShift,
      clearHistory: clearShifts,
      getCalculation: getShift,
    }),
    [
      ready,
      onboardingComplete,
      completeOnboarding,
      settings,
      updateSettings,
      theme,
      shifts,
      visibleShifts,
      saveShift,
      deleteShift,
      duplicateShift,
      clearShifts,
      getShift,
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
