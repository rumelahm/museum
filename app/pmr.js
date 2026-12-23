import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useLocalSearchParams } from "expo-router";
import { X, Check } from "lucide-react-native";
import LeafField from "../src/components/LeafField";
import { getSeasonalColors, fonts } from "../src/theme";
import { PRACTICES } from "../src/data/practices";

export default function PMRScreen() {
  const router = useRouter();
  const { key } = useLocalSearchParams();
  const season = getSeasonalColors();
  const insets = useSafeAreaInsets();
  const practice = PRACTICES.find((p) => p.key === key) || PRACTICES.find((p) => p.type === "pmr");

  const [groupIndex, setGroupIndex] = useState(0);
  const [phase, setPhase] = useState("tense"); // "tense" | "release"
  const [secondsLeft, setSecondsLeft] = useState(practice.tenseSeconds);
  const [complete, setComplete] = useState(false);

  const group = practice.groups[groupIndex];

  useEffect(() => {
    if (complete) return;
    if (secondsLeft <= 0) {
      if (phase === "tense") {
        setPhase("release");
        setSecondsLeft(practice.releaseSeconds);
      } else if (groupIndex < practice.groups.length - 1) {
        setGroupIndex((g) => g + 1);
        setPhase("tense");
        setSecondsLeft(practice.tenseSeconds);
      } else {
        setComplete(true);
      }
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, phase, groupIndex, complete]);

  const phaseColor = phase === "tense" ? "#C6793B" : season.forest;
  const phaseLabel = phase === "tense" ? "Tense" : "Release";

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={8} />
      <Pressable style={[styles.closeBtn, { top: insets.top + 12, backgroundColor: season.card }]} onPress={() => router.back()} hitSlop={10}>
        <X size={18} color={season.headingTextOnCard} />
      </Pressable>

      {!complete ? (
        <View style={styles.center}>
          <Text style={[styles.stepLabel, { color: season.headingText }]}>
            {groupIndex + 1} of {practice.groups.length} · {group.name}
          </Text>

          <View style={[styles.phaseRing, { borderColor: `${phaseColor}66` }]}>
            <Text style={[styles.timerText, { color: phaseColor }]}>{secondsLeft}</Text>
            <Text style={[styles.phaseLabel, { color: phaseColor }]}>{phaseLabel}</Text>
          </View>

          <Text style={[styles.instruction, { color: season.headingText }]}>
            {phase === "tense" ? group.instruction : "Let it go completely. Notice the difference."}
          </Text>
        </View>
      ) : (
        <View style={styles.center}>
          <View style={[styles.doneCircle, { backgroundColor: `${season.forest}22` }]}>
            <Check size={36} color={season.forest} />
          </View>
          <Text style={[styles.doneTitle, { color: season.headingText }]}>Fully relaxed</Text>
          <Text style={[styles.doneSub, { color: season.headingText }]}>Notice how your whole body feels now.</Text>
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
  stepLabel: { fontSize: 12, fontFamily: fonts.bodyExtraBold, opacity: 0.55, textTransform: "uppercase", letterSpacing: 1, marginBottom: 24, textAlign: "center" },
  phaseRing: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, alignItems: "center", justifyContent: "center", marginBottom: 26 },
  timerText: { fontSize: 30, fontFamily: fonts.displayBold },
  phaseLabel: { fontSize: 12, fontFamily: fonts.bodyExtraBold, textTransform: "uppercase", letterSpacing: 1, marginTop: 2 },
  instruction: { fontSize: 18, fontFamily: fonts.bodyBold, lineHeight: 25, textAlign: "center" },
  doneCircle: { width: 84, height: 84, borderRadius: 42, alignItems: "center", justifyContent: "center", marginBottom: 18 },
  doneTitle: { fontSize: 20, fontFamily: fonts.displaySemibold },
  doneSub: { fontSize: 13, fontFamily: fonts.bodySemibold, opacity: 0.7, marginTop: 4, textAlign: "center" },
  finishBtn: { marginTop: 30, borderRadius: 16, paddingHorizontal: 32, paddingVertical: 13 },
  finishBtnText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 15 },
});
