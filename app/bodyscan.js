import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, Animated } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useLocalSearchParams } from "expo-router";
import { X, Check } from "lucide-react-native";
import LeafField from "../src/components/LeafField";
import { getSeasonalColors, fonts } from "../src/theme";
import { PRACTICES } from "../src/data/practices";

const STEP_SECONDS = 20;

export default function BodyScanScreen() {
  const router = useRouter();
  const { key } = useLocalSearchParams();
  const season = getSeasonalColors();
  const insets = useSafeAreaInsets();
  const practice = PRACTICES.find((p) => p.key === key) || PRACTICES.find((p) => p.type === "bodyscan");

  const [step, setStep] = useState(0);
  const [complete, setComplete] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(STEP_SECONDS);

  useEffect(() => {
    if (complete) return;
    if (secondsLeft <= 0) {
      if (step < practice.checkpoints.length - 1) {
        setStep((s) => s + 1);
        setSecondsLeft(STEP_SECONDS);
      } else {
        setComplete(true);
      }
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, step, complete]);

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={8} />
      <Pressable style={[styles.closeBtn, { top: insets.top + 12, backgroundColor: season.card }]} onPress={() => router.back()} hitSlop={10}>
        <X size={18} color={season.headingTextOnCard} />
      </Pressable>

      {!complete ? (
        <View style={styles.center}>
          <Text style={[styles.stepLabel, { color: season.headingText }]}>
            {step + 1} of {practice.checkpoints.length}
          </Text>
          <Text style={[styles.prompt, { color: season.headingText }]}>{practice.checkpoints[step]}</Text>
          <View style={[styles.timerRing, { borderColor: `${season.leafPrimary}55` }]}>
            <Text style={[styles.timerText, { color: season.headingText }]}>{secondsLeft}</Text>
          </View>
        </View>
      ) : (
        <View style={styles.center}>
          <View style={[styles.doneCircle, { backgroundColor: `${season.forest}22` }]}>
            <Check size={36} color={season.forest} />
          </View>
          <Text style={[styles.doneTitle, { color: season.headingText }]}>Scan complete</Text>
          <Text style={[styles.doneSub, { color: season.headingText }]}>Notice how your body feels now.</Text>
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
  center: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 30 },
  stepLabel: { fontSize: 12, fontFamily: fonts.bodyExtraBold, opacity: 0.55, textTransform: "uppercase", letterSpacing: 1, marginBottom: 16 },
  prompt: { fontSize: 20, fontFamily: fonts.bodyBold, lineHeight: 27, textAlign: "center", marginBottom: 34 },
  timerRing: { width: 68, height: 68, borderRadius: 34, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  timerText: { fontSize: 22, fontFamily: fonts.bodyBold },
  doneCircle: { width: 84, height: 84, borderRadius: 42, alignItems: "center", justifyContent: "center", marginBottom: 18 },
  doneTitle: { fontSize: 20, fontFamily: fonts.bodyBold },
  doneSub: { fontSize: 13, fontFamily: fonts.bodySemibold, opacity: 0.7, marginTop: 4, textAlign: "center" },
  finishBtn: { marginTop: 30, borderRadius: 16, paddingHorizontal: 32, paddingVertical: 13 },
  finishBtnText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 15 },
});
