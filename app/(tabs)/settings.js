import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Switch, Alert, TextInput, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Trash2, Clock } from "lucide-react-native";
import { getSeasonalColors, fonts } from "../../src/theme";
import LeafField from "../../src/components/LeafField";
import TimePickerModal from "../../src/components/TimePickerModal";
import { loadPreferences, savePreferences, resetPreferences } from "../../src/data/preferences";
import { scheduleDailyReminder, cancelAllReminders, setupAndroidChannel } from "../../src/data/notifications";
import { clearAllEntries } from "../../src/data/entriesStore";
import { clearAllIntentions } from "../../src/data/intentions";

export default function SettingsScreen() {
  const router = useRouter();
  const season = getSeasonalColors();
  const [prefs, setPrefs] = useState(null);
  const [nameDraft, setNameDraft] = useState("");
  const [timePickerOpen, setTimePickerOpen] = useState(false);

  useEffect(() => {
    loadPreferences().then((p) => { setPrefs(p); setNameDraft(p.name || ""); });
    setupAndroidChannel();
  }, []);

  async function update(patch) {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    await savePreferences(next);
  }

  async function toggleDailyReminder(value) {
    if (value) {
      const id = await scheduleDailyReminder(prefs.dailyReminderHour, prefs.dailyReminderMinute);
      if (!id) {
        Alert.alert(
          "notifications off",
          "museum doesn't have permission to send notifications. you can turn this on in your phone's settings."
        );
        return;
      }
    } else {
      await cancelAllReminders();
    }
    update({ dailyReminderEnabled: value });
  }

  function saveName() {
    update({ name: nameDraft.trim() || null });
  }

  async function handleTimeConfirm(hour, minute) {
    setTimePickerOpen(false);
    // Save the new time regardless of whether the reminder is currently on.
    await update({ dailyReminderHour: hour, dailyReminderMinute: minute });
    // If the reminder is already enabled, reschedule it at the new time
    // immediately rather than waiting for the next toggle.
    if (prefs.dailyReminderEnabled) {
      await cancelAllReminders();
      const id = await scheduleDailyReminder(hour, minute);
      if (!id) {
        Alert.alert(
          "notifications off",
          "museum doesn't have permission to send notifications. you can turn this on in your phone's settings."
        );
      }
    }
  }

  function formatTime(hour24, minute) {
    const ampm = hour24 >= 12 ? "PM" : "AM";
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    const paddedMinute = minute < 10 ? `0${minute}` : `${minute}`;
    return `${hour12}:${paddedMinute} ${ampm}`;
  }

  function confirmResetEverything() {
    Alert.alert(
      "Reset everything?",
      "This deletes every check-in, calendar entry, gallery piece, and intention you've logged. This can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Continue", style: "destructive", onPress: confirmResetEverythingAgain },
      ]
    );
  }

  function confirmResetEverythingAgain() {
    Alert.alert(
      "Are you sure?",
      "Really delete everything? There's no way to get it back.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete everything", style: "destructive", onPress: resetEverything },
      ]
    );
  }

  async function resetEverything() {
    await clearAllEntries();
    await clearAllIntentions();
    await cancelAllReminders();
    await resetPreferences();
    router.replace("/");
  }

  if (!prefs) {
    return <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex} />;
  }

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={6} />
      <SafeAreaView style={[styles.flex, { backgroundColor: "transparent" }]} edges={["top"]}>
        <ScrollView
          contentContainerStyle={styles.content}
          indicatorStyle="white"
          scrollIndicatorInsets={{ right: 1 }}
        >
          <Text style={[styles.pageTitle, { color: season.headingText }]}>Settings</Text>

          <Text style={[styles.sectionLabel, { color: season.headingText, marginTop: 4 }]}>Your name</Text>
          <View style={[styles.card, { backgroundColor: season.card }]}>
            <TextInput
              value={nameDraft}
              onChangeText={setNameDraft}
              onEndEditing={saveName}
              placeholder="Not set"
              placeholderTextColor={season.mutedTextOnCard}
              style={[styles.nameInput, { color: season.headingTextOnCard }]}
              returnKeyType="done"
            />
          </View>

          <Text style={[styles.sectionLabel, { color: season.headingText }]}>Notifications</Text>
          <View style={[styles.card, { backgroundColor: season.card }]}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: season.headingTextOnCard }]}>Daily reminder</Text>
                <Text style={[styles.rowSub, { color: season.mutedTextOnCard }]}>
                  a motivating nudge to check in each day
                </Text>
              </View>
              <View style={{ flexShrink: 0 }}>
                <Switch
                  value={prefs.dailyReminderEnabled}
                  onValueChange={toggleDailyReminder}
                  trackColor={{ true: season.forest, false: season.cardBorder }}
                  thumbColor="#fff"
                />
              </View>
            </View>

            {prefs.dailyReminderEnabled ? (
              <Pressable
                onPress={() => setTimePickerOpen(true)}
                style={[styles.timeRow, { borderTopColor: season.cardBorder }]}
              >
                <View style={styles.timeRowLeft}>
                  <Clock size={16} color={season.forest} />
                  <Text style={[styles.timeRowLabel, { color: season.headingTextOnCard }]}>Reminder time</Text>
                </View>
                <Text style={[styles.timeRowValue, { color: season.forest }]}>
                  {formatTime(prefs.dailyReminderHour, prefs.dailyReminderMinute)}
                </Text>
              </Pressable>
            ) : null}
          </View>

          <Text style={[styles.sectionLabel, { color: season.headingText }]}>Feedback</Text>
          <View style={[styles.card, { backgroundColor: season.card }]}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: season.headingTextOnCard }]}>Haptics</Text>
                <Text style={[styles.rowSub, { color: season.mutedTextOnCard }]}>
                  subtle vibration on taps and selections
                </Text>
              </View>
              <View style={{ flexShrink: 0 }}>
                <Switch
                  value={prefs.hapticsEnabled}
                  onValueChange={(v) => update({ hapticsEnabled: v })}
                  trackColor={{ true: season.forest, false: season.cardBorder }}
                  thumbColor="#fff"
                />
              </View>
            </View>
          </View>

          <Text style={[styles.sectionLabel, { color: season.headingText }]}>Reset</Text>
          <Pressable onPress={confirmResetEverything} style={[styles.resetCard, { backgroundColor: season.card }]}>
            <View style={[styles.resetIconWrap, { backgroundColor: "#DB8A7A22" }]}>
              <Trash2 size={17} color="#DB8A7A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.resetTitle, { color: "#B8543F" }]}>Reset all data</Text>
              <Text style={[styles.rowSub, { color: season.mutedTextOnCard }]}>
                deletes every check-in, entry, and intention
              </Text>
            </View>
          </Pressable>

          <Text style={[styles.footerNote, { color: season.headingText }]}>
            museum · feelings are art
          </Text>
        </ScrollView>
      </SafeAreaView>

      <TimePickerModal
        visible={timePickerOpen}
        hour24={prefs.dailyReminderHour}
        minute={prefs.dailyReminderMinute}
        onCancel={() => setTimePickerOpen(false)}
        onConfirm={handleTimeConfirm}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 20, paddingTop: 10, paddingBottom: 110 },
  pageTitle: { fontSize: 22, fontFamily: fonts.displaySemibold, marginBottom: 20, paddingHorizontal: 2 },
  sectionLabel: {
    fontSize: 12, fontFamily: fonts.bodyExtraBold, opacity: 0.6, textTransform: "uppercase",
    letterSpacing: 1, marginTop: 20, marginBottom: 10, paddingHorizontal: 4,
  },
  card: { borderRadius: 18, padding: 16 },
  nameInput: { fontSize: 15, fontFamily: fonts.bodyBold, padding: 0 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  timeRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    marginTop: 14, paddingTop: 14, borderTopWidth: 1,
  },
  timeRowLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  timeRowLabel: { fontFamily: fonts.bodyBold, fontSize: 13.5 },
  timeRowValue: { fontFamily: fonts.displaySemibold, fontSize: 15 },
  rowTitle: { fontFamily: fonts.bodyBold, fontSize: 14.5 },
  rowSub: { fontSize: 12, fontFamily: fonts.bodySemibold, marginTop: 2 },
  footerNote: { textAlign: "center", fontSize: 11.5, fontFamily: fonts.bodyBold, opacity: 0.4, marginTop: 40, letterSpacing: 0.5 },
  resetCard: { borderRadius: 18, padding: 16, flexDirection: "row", alignItems: "center", gap: 12 },
  resetIconWrap: { width: 38, height: 38, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  resetTitle: { fontFamily: fonts.bodyBold, fontSize: 14.5 },
});
