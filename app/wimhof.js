import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useLocalSearchParams } from "expo-router";
import { X, Check, ArrowRight, AlertTriangle } from "lucide-react-native";
import LeafField from "../src/components/LeafField";
import { getSeasonalColors, fonts } from "../src/theme";
import { PRACTICES } from "../src/data/practices";

// Phases per round: safety (shown once) -> breathing (tap-through counter,
// since pace is personal, not a fixed timer) -> hold (self-timed, person
// decides when they're ready to continue) -> recovery (15s held breath).
const PHASE = { SAFETY: "safety", BREATHING: "breathing", HOLD: "hold", RECOVERY: "recovery", DONE: "done" };

export default function WimHofScreen() {
  const router = useRouter();
  const { key } = useLocalSearchParams();
  const season = getSeasonalColors();
  const insets = useSafeAreaInsets();
  const practice = PRACTICES.find((p) => p.key === key) || PRACTICES.find((p) => p.type === "wimhof");

  const [phase, setPhase] = useState(PHASE.SAFETY);
  const [round, setRound] = useState(1);
  const [breathCount, setBreathCount] = useState(0);
  const [recoverySeconds, setRecoverySeconds] = useState(practice.recoveryHoldSeconds);

  React.useEffect(() => {
    if (phase !== PHASE.RECOVERY) return;
    if (recoverySeconds <= 0) {
      if (round < practice.rounds) {
        setRound((r) => r + 1);
        setBreathCount(0);
        setRecoverySeconds(practice.recoveryHoldSeconds);
        setPhase(PHASE.BREATHING);
      } else {
        setPhase(PHASE.DONE);
      }
      return;
    }
    const t = setTimeout(() => setRecoverySeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, recoverySeconds, round]);

  function tapBreath() {
    if (breathCount + 1 >= practice.breathsPerRound) {
      setPhase(PHASE.HOLD);
    } else {
      setBreathCount((c) => c + 1);
    }
  }

  function readyForRecovery() {
    setPhase(PHASE.RECOVERY);
    setRecoverySeconds(practice.recoveryHoldSeconds);
  }

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={8} />
      <Pressable style={[styles.closeBtn, { top: insets.top + 12, backgroundColor: season.card }]} onPress={() => router.back()} hitSlop={10}>
        <X size={18} color={season.headingTextOnCard} />
      </Pressable>

      {phase === PHASE.SAFETY ? (
        <ScrollView contentContainerStyle={styles.safetyContent}>
          <View style={[styles.warnCircle, { backgroundColor: "#DB8A7A22" }]}>
            <AlertTriangle size={30} color="#DB8A7A" />
          </View>
          <Text style={[styles.safetyTitle, { color: season.headingText }]}>Before you start</Text>
          <Text style={[styles.safetyText, { color: season.headingText }]}>{practice.safetyNote}</Text>
          <Pressable onPress={() => setPhase(PHASE.BREATHING)} style={[styles.beginBtn, { backgroundColor: season.forest }]}>
            <Text style={styles.beginBtnText}>I understand, begin</Text>
          </Pressable>
        </ScrollView>
      ) : phase === PHASE.BREATHING ? (
        <Pressable style={styles.center} onPress={tapBreath}>
          <Text style={[styles.stepLabel, { color: season.headingText }]}>Round {round} of {practice.rounds}</Text>
          <View style={[styles.breathCircle, { backgroundColor: season.forest }]}>
            <Text style={styles.breathNumber}>{breathCount + 1}</Text>
          </View>
          <Text style={[styles.instruction, { color: season.headingText }]}>
            Deep breath in, easy breath out — no pause
          </Text>
          <Text style={[styles.tapHint, { color: season.headingText }]}>Tap the circle after each breath</Text>
        </Pressable>
      ) : phase === PHASE.HOLD ? (
        <View style={styles.center}>
          <Text style={[styles.stepLabel, { color: season.headingText }]}>Round {round} of {practice.rounds}</Text>
          <View style={[styles.holdCircle, { borderColor: `${season.forest}55` }]}>
            <Text style={[styles.holdLabel, { color: season.headingText }]}>Hold</Text>
          </View>
          <Text style={[styles.instruction, { color: season.headingText }]}>
            After your last exhale, hold your breath until you feel the urge to breathe.
          </Text>
          <Pressable onPress={readyForRecovery} style={[styles.beginBtn, { backgroundColor: season.forest }]}>
            <Text style={styles.beginBtnText}>I need to breathe now</Text>
          </Pressable>
        </View>
      ) : phase === PHASE.RECOVERY ? (
        <View style={styles.center}>
          <Text style={[styles.stepLabel, { color: season.headingText }]}>Round {round} of {practice.rounds}</Text>
          <View style={[styles.breathCircle, { backgroundColor: season.forest }]}>
            <Text style={styles.breathNumber}>{recoverySeconds}</Text>
          </View>
          <Text style={[styles.instruction, { color: season.headingText }]}>
            Deep breath in — hold it here
          </Text>
        </View>
      ) : (
        <View style={styles.center}>
          <View style={[styles.doneCircle, { backgroundColor: `${season.forest}22` }]}>
            <Check size={36} color={season.forest} />
          </View>
          <Text style={[styles.doneTitle, { color: season.headingText }]}>{practice.rounds} rounds complete</Text>
          <Text style={[styles.doneSub, { color: season.headingText }]}>Sit for a moment before you get up.</Text>
          <Pressable onPress={() => router.back()} style={[styles.finishBtn, { backgroundColor: season.forest }]}>
            <Text style={styles.finishBtnText}>Done</Text>
          </Pressable>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  closeBtn: { position: "absolute", right: 22, zIndex: 2, width: 34, height: 34, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  safetyContent: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 30, paddingVertical: 40 },
  warnCircle: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", marginBottom: 20 },
  safetyTitle: { fontSize: 22, fontFamily: fonts.displaySemibold, marginBottom: 14 },
  safetyText: { fontSize: 14.5, fontFamily: fonts.bodyBold, lineHeight: 22, textAlign: "center", opacity: 0.9 },
  beginBtn: { marginTop: 30, borderRadius: 16, paddingHorizontal: 28, paddingVertical: 15 },
  beginBtnText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 15 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 30 },
  stepLabel: { fontSize: 12, fontFamily: fonts.bodyExtraBold, opacity: 0.55, textTransform: "uppercase", letterSpacing: 1, marginBottom: 24 },
  breathCircle: { width: 120, height: 120, borderRadius: 60, alignItems: "center", justifyContent: "center", marginBottom: 24 },
  breathNumber: { fontSize: 44, fontFamily: fonts.displayBold, color: "#fff" },
  holdCircle: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, alignItems: "center", justifyContent: "center", marginBottom: 24 },
  holdLabel: { fontSize: 18, fontFamily: fonts.displaySemibold },
  instruction: { fontSize: 16, fontFamily: fonts.bodyBold, lineHeight: 23, textAlign: "center", marginBottom: 8 },
  tapHint: { fontSize: 12.5, fontFamily: fonts.bodySemibold, opacity: 0.55, textAlign: "center" },
  doneCircle: { width: 84, height: 84, borderRadius: 42, alignItems: "center", justifyContent: "center", marginBottom: 18 },
  doneTitle: { fontSize: 20, fontFamily: fonts.displaySemibold },
  doneSub: { fontSize: 13, fontFamily: fonts.bodySemibold, opacity: 0.7, marginTop: 4, textAlign: "center" },
  finishBtn: { marginTop: 30, borderRadius: 16, paddingHorizontal: 32, paddingVertical: 13 },
  finishBtnText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 15 },
});
