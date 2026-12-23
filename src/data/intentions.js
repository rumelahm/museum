import AsyncStorage from "@react-native-async-storage/async-storage";
import { todayKey } from "./entriesStore";

const KEY_PREFIX = "museum:intentions:";

// Shape per day: [{ id, text, done }]
export async function loadIntentionsForToday() {
  try {
    const raw = await AsyncStorage.getItem(KEY_PREFIX + todayKey());
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

export async function saveIntentionsForToday(list) {
  try {
    await AsyncStorage.setItem(KEY_PREFIX + todayKey(), JSON.stringify(list));
  } catch (e) {
    console.warn("Museum: failed to save intentions", e);
  }
  return list;
}

export async function addIntention(text) {
  const current = await loadIntentionsForToday();
  const next = [...current, { id: `${Date.now()}`, text: text.trim(), done: false }];
  await saveIntentionsForToday(next);
  return next;
}

export async function toggleIntention(id) {
  const current = await loadIntentionsForToday();
  const next = current.map((i) => (i.id === id ? { ...i, done: !i.done } : i));
  await saveIntentionsForToday(next);
  return next;
}

export async function removeIntention(id) {
  const current = await loadIntentionsForToday();
  const next = current.filter((i) => i.id !== id);
  await saveIntentionsForToday(next);
  return next;
}

// Wipes every day's intentions, not just today's — used by Settings' reset-all.
export async function clearAllIntentions() {
  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const intentionKeys = allKeys.filter((k) => k.startsWith(KEY_PREFIX));
    if (intentionKeys.length) {
      await AsyncStorage.multiRemove(intentionKeys);
    }
  } catch (e) {
    console.warn("Museum: failed to clear intentions", e);
  }
}
