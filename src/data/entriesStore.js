import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "museum:entries:v2";

export function pad(n) {
  return n < 10 ? `0${n}` : `${n}`;
}

export function keyFor(y, m, d) {
  return `${y}-${pad(m + 1)}-${pad(d)}`;
}

export function todayKey() {
  const t = new Date();
  return keyFor(t.getFullYear(), t.getMonth(), t.getDate());
}

// Returns 'morning' | 'afternoon' | 'evening' | 'night' based on current hour.
export function currentTimeOfDay() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "morning";
  if (h >= 12 && h < 17) return "afternoon";
  if (h >= 17 && h < 21) return "evening";
  return "night";
}

export const TIME_OF_DAY_LABEL = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  night: "Night",
  personal: "Check-in",
};

// Shape: { "2026-08-07": [ { id, time, timeOfDay, rating, label, note, savedAt }, ... ] }
export async function loadEntries() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (e) {
    console.warn("Museum: failed to load entries", e);
    return {};
  }
}

// Appends a new check-in to the given day rather than overwriting it.
export async function addEntry(dateKey, payload) {
  const current = await loadEntries();
  const dayList = current[dateKey] ? [...current[dateKey]] : [];
  const entry = {
    id: `${Date.now()}`,
    time: new Date().toISOString(),
    timeOfDay: payload.timeOfDay || "personal",
    rating: payload.rating,
    label: payload.label,
    note: payload.note || "",
    savedAt: new Date().toISOString(),
  };
  dayList.push(entry);
  const updated = { ...current, [dateKey]: dayList };
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn("Museum: failed to save entry", e);
  }
  return updated;
}

// Average rating for a day's check-ins, rounded to nearest integer for display/coloring.
export function averageRatingForDay(dayList) {
  if (!dayList || dayList.length === 0) return null;
  const sum = dayList.reduce((s, e) => s + e.rating, 0);
  return Math.round((sum / dayList.length) * 10) / 10;
}

// Best single check-in for a day (used by the Gallery).
export function bestEntryForDay(dayList) {
  if (!dayList || dayList.length === 0) return null;
  return dayList.reduce((best, e) => (e.rating > best.rating ? e : best), dayList[0]);
}

export async function clearAllEntries() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.warn("Museum: failed to clear entries", e);
  }
  return {};
}
