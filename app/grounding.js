import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useLocalSearchParams } from "expo-router";
import { X, Check, ArrowRight } from "lucide-react-native";
import LeafField from "../src/components/LeafField";
import { getSeasonalColors, fonts } from "../src/theme";
import { PRACTICES } from "../src/data/practices";

export default function GroundingScreen() {
  const router = useRouter();
  const { key } = useLocalSearchParams();
  const season = getSeasonalColors();
  const insets = useSafeAreaInsets();
  const practice = PRACTICES.find((p) => p.key === key) || PRACTICES.find((p) => p.type === "grounding");

  const [step, setStep] = useState(0);
  const [complete, setComplete] = useState(false);

  const current = practice.steps[step];

  function next() {
    if (step < practice.steps.length - 1) {
      setStep(step + 1);
    } else {
      setComplete(true);
    }
  }

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={8} />
      <Pressable style={[styles.closeBtn, { top: insets.top + 12, backgroundColor: season.card }]} onPress={() => router.back()} hitSlop={10}>
        <X size={18} color={season.headingTextOnCard} />
      </Pressable>

      {!complete ? (
        <View style={styles.content}>
          <Text style={[styles.stepLabel, { color: season.headingText }]}>
            {step + 1} of {practice.steps.length}
          </Text>

          <View style={[styles.countCircle, { backgroundColor: `${season.forest}22` }]}>
            <Text style={[styles.countNumber, { color: season.forest }]}>{current.count}</Text>
          </View>

          <Text style={[styles.prompt, { color: season.headingText }]}>{current.prompt}</Text>
          <Text style={[styles.hint, { color: season.headingText }]}>
            Take your time — say them out loud or just notice them.
          </Text>

          <Pressable onPress={next} style={[styles.nextBtn, { backgroundColor: season.forest }]}>
            <Text style={styles.nextBtnText}>{step === practice.steps.length - 1 ? "Finish" : "Next"}</Text>
            <ArrowRight size={16} color="#fff" />
          </Pressable>
        </View>
      ) : (
        <View style={styles.center}>
          <View style={[styles.doneCircle, { backgroundColor: `${season.forest}22` }]}>
            <Check size={36} color={season.forest} />
          </View>
          <Text style={[styles.doneTitle, { color: season.headingText }]}>Grounded</Text>
          <Text style={[styles.doneSub, { color: season.headingText }]}>All five senses, noticed.</Text>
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
  content: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 30 },
  stepLabel: { fontSize: 12, fontFamily: fonts.bodyExtraBold, opacity: 0.55, textTransform: "uppercase", letterSpacing: 1, marginBottom: 24 },
  countCircle: { width: 84, height: 84, borderRadius: 42, alignItems: "center", justifyContent: "center", marginBottom: 24 },
  countNumber: { fontSize: 38, fontFamily: fonts.displayBold },
  prompt: { fontSize: 21, fontFamily: fonts.displaySemibold, lineHeight: 28, textAlign: "center", marginBottom: 10 },
  hint: { fontSize: 13, fontFamily: fonts.bodySemibold, opacity: 0.6, textAlign: "center" },
  nextBtn: {
    marginTop: 40, borderRadius: 16, paddingVertical: 15, paddingHorizontal: 32, flexDirection: "row",
    alignItems: "center", justifyContent: "center", gap: 8,
  },
  nextBtnText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 15 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  doneCircle: { width: 84, height: 84, borderRadius: 42, alignItems: "center", justifyContent: "center", marginBottom: 18 },
  doneTitle: { fontSize: 20, fontFamily: fonts.displaySemibold },
  doneSub: { fontSize: 13, fontFamily: fonts.bodySemibold, opacity: 0.7, marginTop: 4 },
  finishBtn: { marginTop: 30, borderRadius: 16, paddingHorizontal: 32, paddingVertical: 13 },
  finishBtnText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 15 },
});
