import AsyncStorage from "@react-native-async-storage/async-storage";

import { migrateLegacyRecord } from "../models/shift";
import { MAX_SHIFTS, STORAGE_KEYS } from "./keys";

function safeJsonParse(value, fallback) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export async function loadShifts() {
  const [shiftsValue, legacyValue] = await Promise.all([
    AsyncStorage.getItem(STORAGE_KEYS.shifts),
    AsyncStorage.getItem(STORAGE_KEYS.historyLegacy),
  ]);

  const existing = safeJsonParse(shiftsValue, null);
  if (Array.isArray(existing)) {
    return existing.map((item) => migrateLegacyRecord(item)).filter(Boolean);
  }

  const legacy = safeJsonParse(legacyValue, []);
  if (!Array.isArray(legacy) || legacy.length === 0) {
    return [];
  }

  const migrated = legacy
    .map((item) => migrateLegacyRecord(item))
    .filter(Boolean)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, MAX_SHIFTS);

  await AsyncStorage.setItem(STORAGE_KEYS.shifts, JSON.stringify(migrated));
  await AsyncStorage.removeItem(STORAGE_KEYS.historyLegacy);
  return migrated;
}

export async function persistShifts(shifts) {
  const next = (Array.isArray(shifts) ? shifts : [])
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, MAX_SHIFTS);
  await AsyncStorage.setItem(STORAGE_KEYS.shifts, JSON.stringify(next));
  return next;
}

export async function clearShiftsStorage() {
  await AsyncStorage.multiRemove([
    STORAGE_KEYS.shifts,
    STORAGE_KEYS.historyLegacy,
  ]);
}
