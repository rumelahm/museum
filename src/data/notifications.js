import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// All notification copy is intentionally lowercase per the app's tone —
// warm and encouraging rather than clinical or generic-corporate.
const PROMPTS = [
  "you've got this — how are you feeling right now?",
  "one small check-in, that's all it takes today",
  "you showed up yesterday. show up for yourself again",
  "however today's going, it's worth a moment",
  "you're doing better than you think — check in and see",
  "small steps count. this is one of them",
  "museum's here whenever you're ready",
  "no pressure, just a moment for you",
];

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (current.canAskAgain) {
    const requested = await Notifications.requestPermissionsAsync();
    return requested.granted;
  }
  return false; // previously denied — caller should direct to Settings
}

function randomPrompt() {
  return PROMPTS[Math.floor(Math.random() * PROMPTS.length)];
}

// Every trigger needs a `type`. Without one, expo-notifications doesn't
// complain: it ignores the time and sends the notification immediately.
const TRIGGER = Notifications.SchedulableTriggerInputTypes;

// Schedules a one-off reminder some number of minutes from now.
export async function scheduleReminderIn(minutes) {
  const granted = await ensureNotificationPermission();
  if (!granted) return null;

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "museum",
      body: randomPrompt(),
      sound: false,
    },
    trigger: {
      type: TRIGGER.TIME_INTERVAL,
      seconds: Math.max(60, Math.round(minutes * 60)),
      channelId: Platform.OS === "android" ? "museum-checkins" : undefined,
    },
  });
  return id;
}

// Schedules a repeating daily reminder at a given hour/minute (24h format).
export async function scheduleDailyReminder(hour, minute) {
  const granted = await ensureNotificationPermission();
  if (!granted) return null;

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "museum",
      body: randomPrompt(),
      sound: false,
    },
    trigger: {
      type: TRIGGER.DAILY,
      hour,
      minute,
      channelId: Platform.OS === "android" ? "museum-checkins" : undefined,
    },
  });
  return id;
}

// Schedules a one-off reminder for a specific future Date object.
export async function scheduleReminderAt(date) {
  const granted = await ensureNotificationPermission();
  if (!granted) return null;

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "museum",
      body: randomPrompt(),
      sound: false,
    },
    trigger: {
      type: TRIGGER.DATE,
      date,
      channelId: Platform.OS === "android" ? "museum-checkins" : undefined,
    },
  });
  return id;
}

export async function cancelAllReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function setupAndroidChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("museum-checkins", {
      name: "check-in reminders",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}
