import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "museum:preferences:v1";

const DEFAULTS = {
  hapticsEnabled: true,
  dailyReminderEnabled: false,
  dailyReminderHour: 9,
  dailyReminderMinute: 0,
  name: null,
  hasSeenNamePrompt: false,
};

export async function loadPreferences() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch (e) {
    return DEFAULTS;
  }
}

export async function savePreferences(prefs) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(prefs));
  } catch (e) {
    console.warn("Museum: failed to save preferences", e);
  }
  return prefs;
}

// Wipes preferences back to true defaults — used by Settings' reset-all.
// This also resets hasSeenNamePrompt, so the next launch shows the
// name-prompt flow again, matching a genuinely fresh install.
export async function resetPreferences() {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch (e) {
    console.warn("Museum: failed to reset preferences", e);
  }
  return DEFAULTS;
}
