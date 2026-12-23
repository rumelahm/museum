import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Animated, Easing, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import Svg, { Path } from "react-native-svg";
import { X, BellRing } from "lucide-react-native";
import LeafField from "../src/components/LeafField";
import { getSeasonalColors, fonts } from "../src/theme";
import { scheduleReminderIn, scheduleReminderAt, setupAndroidChannel } from "../src/data/notifications";
import { loadPreferences } from "../src/data/preferences";

const REVEAL_DELAY = 250;

function DetailedLeaf({ size = 84, color }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 120">
      <Path
        d="M50 6
           C 78 22, 92 52, 78 78
           C 68 96, 56 106, 50 114
           C 44 106, 32 96, 22 78
           C 8 52, 22 22, 50 6
           Z"
        fill={color}
        opacity={0.96}
      />
      <Path d="M50 16 L50 108" stroke="#00000022" strokeWidth={2} fill="none" strokeLinecap="round" />
      <Path d="M50 32 C 44 36, 38 40, 33 46" stroke="#00000022" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <Path d="M50 32 C 56 36, 62 40, 67 46" stroke="#00000022" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <Path d="M50 50 C 43 55, 36 60, 30 66" stroke="#00000022" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <Path d="M50 50 C 57 55, 64 60, 70 66" stroke="#00000022" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <Path d="M50 68 C 45 73, 41 77, 37 82" stroke="#00000022" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <Path d="M50 68 C 55 73, 59 77, 63 82" stroke="#00000022" strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export default function SplashScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const season = getSeasonalColors();

  const word = "museum";
  const letterAnims = useRef(word.split("").map(() => new Animated.Value(0))).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const leafOpacity = useRef(new Animated.Value(0)).current;
  const leafScale = useRef(new Animated.Value(0.7)).current;
  const readyOpacity = useRef(new Animated.Value(0)).current;
  const readyTranslateY = useRef(new Animated.Value(12)).current;
  const readyPulse = useRef(new Animated.Value(1)).current;
  const headerOpacity = useRef(new Animated.Value(0)).current;

  const [showActions, setShowActions] = useState(false);
  const [remindPickerOpen, setRemindPickerOpen] = useState(false);
  const [reminderLabel, setReminderLabel] = useState(null);

  useEffect(() => {
    setupAndroidChannel();

    Animated.sequence([
      Animated.parallel([
        Animated.timing(leafOpacity, { toValue: 1, duration: 700, delay: REVEAL_DELAY, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.spring(leafScale, { toValue: 1, friction: 6, tension: 50, delay: REVEAL_DELAY, useNativeDriver: true }),
      ]),
      Animated.stagger(
        70,
        letterAnims.map((v) => Animated.spring(v, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }))
      ),
      Animated.timing(subtitleOpacity, { toValue: 1, duration: 500, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.delay(1000),
      // Subtitle fades out while "ready?" fades AND slides in at the same time
      // as the header — all three finish together instead of "ready" popping
      // in first and the header snapping in a beat later.
      Animated.parallel([
        Animated.timing(subtitleOpacity, { toValue: 0, duration: 600, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        Animated.timing(readyOpacity, { toValue: 1, duration: 600, delay: 150, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(readyTranslateY, { toValue: 0, duration: 600, delay: 150, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(headerOpacity, { toValue: 1, duration: 600, delay: 150, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
    ]).start(() => {
      setShowActions(true);
      Animated.loop(
        Animated.sequence([
          Animated.timing(readyPulse, { toValue: 1.06, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(readyPulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ])
      ).start();
    });
  }, []);

  async function enterCheckin() {
    const prefs = await loadPreferences();
    if (!prefs.hasSeenNamePrompt) {
      router.replace("/name-prompt");
    } else {
      router.replace("/checkin?entry=launch");
    }
  }

  function skipToApp() {
    router.replace("/(tabs)");
  }

  const REMIND_PRESETS = [
    { key: "15m", label: "in 15 min", minutes: 15 },
    { key: "1h", label: "in 1 hour", minutes: 60 },
    { key: "3h", label: "in 3 hours", minutes: 180 },
    { key: "tomorrow", label: "tomorrow morning", minutes: null },
  ];

  async function handleRemindPreset(preset) {
    if (preset.key === "tomorrow") {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(9, 0, 0, 0);
      await scheduleReminderAt(tomorrow);
    } else {
      await scheduleReminderIn(preset.minutes);
    }
    setReminderLabel(preset.label);
    setTimeout(() => router.replace("/(tabs)"), 900);
  }

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={16} opacityBoost={0.22} />

      {/* Tap-anywhere-to-begin layer, sits under the header so header buttons
          still receive their own taps first. */}
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={showActions ? enterCheckin : undefined}
        disabled={!showActions}
      />

      <View style={styles.center} pointerEvents="none">
        <Animated.View style={{ opacity: leafOpacity, transform: [{ scale: leafScale }], marginBottom: 18 }}>
          <DetailedLeaf size={86} color={season.leafPrimary} />
        </Animated.View>

        <View style={styles.wordRow}>
          {word.split("").map((ch, i) => (
            <Animated.Text
              key={i}
              style={[
                styles.letter,
                { color: season.headingText },
                {
                  opacity: letterAnims[i],
                  transform: [
                    { translateY: letterAnims[i].interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) },
                    { scale: letterAnims[i].interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
                  ],
                },
              ]}
            >
              {ch}
            </Animated.Text>
          ))}
        </View>
        <Animated.Text style={[styles.subtitle, { color: season.leafPrimary, opacity: subtitleOpacity }]}>
          feelings are art
        </Animated.Text>

        <Animated.View style={{ opacity: readyOpacity, transform: [{ translateY: readyTranslateY }, { scale: readyPulse }], marginTop: 34 }}>
          <Text style={[styles.ready, { color: season.headingText }]}>ready?</Text>
          <Text style={[styles.readySub, { color: season.headingText }]}>tap anywhere to begin</Text>
        </Animated.View>
      </View>

      {showActions ? (
        <Animated.View style={[styles.header, { paddingTop: insets.top + 10, opacity: headerOpacity }]} pointerEvents="box-none">
          <Text style={[styles.headerTitle, { color: season.headingText }]}>museum</Text>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => setRemindPickerOpen((v) => !v)}
              hitSlop={10}
              style={[styles.headerIconBtn, remindPickerOpen && { backgroundColor: `${season.headingText}18` }]}
            >
              <BellRing size={18} color={season.headingText} />
            </Pressable>
            <Pressable onPress={skipToApp} hitSlop={10} style={styles.headerIconBtn}>
              <X size={19} color={season.headingText} />
            </Pressable>
          </View>
        </Animated.View>
      ) : null}

      {remindPickerOpen ? (
        <View style={[styles.presetPanel, { top: insets.top + 56, backgroundColor: season.card }]}>
          {reminderLabel ? (
            <Text style={[styles.reminderConfirm, { color: season.headingTextOnCard }]}>
              we'll check back {reminderLabel}
            </Text>
          ) : (
            REMIND_PRESETS.map((preset) => (
              <Pressable key={preset.key} onPress={() => handleRemindPreset(preset)} style={styles.presetRow}>
                <Text style={[styles.presetText, { color: season.headingTextOnCard }]}>{preset.label}</Text>
              </Pressable>
            ))
          )}
        </View>
      ) : null}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    position: "absolute", top: 0, left: 0, right: 0, zIndex: 2,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 20, paddingBottom: 10,
  },
  headerTitle: { fontSize: 15, fontFamily: fonts.displaySemibold, letterSpacing: 0.5 },
  headerActions: { flexDirection: "row", gap: 6 },
  headerIconBtn: { width: 34, height: 34, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  presetPanel: {
    position: "absolute", right: 20, zIndex: 3, borderRadius: 16, paddingVertical: 8, paddingHorizontal: 4,
    minWidth: 170,
    shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  presetRow: { paddingVertical: 10, paddingHorizontal: 14 },
  presetText: { fontSize: 13.5, fontFamily: fonts.bodyBold },
  reminderConfirm: { fontSize: 13, fontFamily: fonts.bodyBold, paddingVertical: 10, paddingHorizontal: 14 },
  wordRow: { flexDirection: "row" },
  letter: { fontSize: 46, fontFamily: fonts.displayBold, letterSpacing: 0.5 },
  subtitle: { fontSize: 13, fontFamily: fonts.bodyBold, marginTop: 12, letterSpacing: 3, textTransform: "lowercase" },
  ready: { fontSize: 18, fontFamily: fonts.displaySemibold, textAlign: "center", letterSpacing: 0.5 },
  readySub: { fontSize: 12, fontFamily: fonts.bodySemibold, opacity: 0.6, textAlign: "center", marginTop: 4 },
});
