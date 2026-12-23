import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Animated, Easing, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useLocalSearchParams } from "expo-router";
import { X, Check } from "lucide-react-native";
import LeafField from "../src/components/LeafField";
import { getSeasonalColors, fonts } from "../src/theme";
import { PRACTICES } from "../src/data/practices";

const PHASE_ORDER = ["in", "hold", "out"];
const PHASE_LABEL = { in: "Breathe in", hold: "Hold", out: "Breathe out" };

export default function BreatheScreen() {
  const router = useRouter();
  const { key } = useLocalSearchParams();
  const season = getSeasonalColors();
  const insets = useSafeAreaInsets();

  const practice = PRACTICES.find((p) => p.key === key) || PRACTICES[0];
  const goal = practice.goalBreaths || 10;
  const pattern = practice.pattern || { in: 4, hold: 4, out: 6 };

  const scale = useRef(new Animated.Value(1)).current;
  const [phaseKey, setPhaseKey] = useState("in");
  const [breathCount, setBreathCount] = useState(0);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    let cancelled = false;

    function runPhase(phaseIndex, completedBreaths) {
      if (cancelled) return;
      if (completedBreaths >= goal) {
        setComplete(true);
        return;
      }
      const key = PHASE_ORDER[phaseIndex];
      setPhaseKey(key);
      const duration = (pattern[key] || 4) * 1000;
      const toValue = key === "out" ? 1 : 1.55;

      Animated.timing(scale, {
        toValue,
        duration,
        easing: key === "hold" ? Easing.linear : Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }).start(() => {
        if (cancelled) return;
        const nextIndex = (phaseIndex + 1) % PHASE_ORDER.length;
        const nextBreaths = nextIndex === 0 ? completedBreaths + 1 : completedBreaths;
        if (nextIndex === 0) setBreathCount(nextBreaths);
        runPhase(nextIndex, nextBreaths);
      });
    }

    runPhase(0, 0);
    return () => { cancelled = true; };
  }, []);

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={8} />
      <Pressable style={[styles.closeBtn, { top: insets.top + 12, backgroundColor: season.card }]} onPress={() => router.back()} hitSlop={10}>
        <X size={18} color={season.headingTextOnCard} />
      </Pressable>

      {!complete ? (
        <>
          <View style={styles.center}>
            <Animated.View
              style={[styles.ring, { borderColor: `${season.leafPrimary}55`, transform: [{ scale: Animated.multiply(scale, 1.18) }] }]}
            />
            <Animated.View style={[styles.circle, { backgroundColor: season.forest, transform: [{ scale }] }]} />
            <Text style={[styles.phaseLabel, { color: season.headingText }]}>{PHASE_LABEL[phaseKey]}</Text>
          </View>
          <Text style={[styles.progress, { color: season.headingText }]}>
            {breathCount} of {goal} breaths
          </Text>
        </>
      ) : (
        <View style={styles.center}>
          <View style={[styles.doneCircle, { backgroundColor: `${season.forest}22` }]}>
            <Check size={36} color={season.forest} />
          </View>
          <Text style={[styles.doneTitle, { color: season.headingText }]}>Nicely done</Text>
          <Text style={[styles.doneSub, { color: season.headingText }]}>{goal} breaths complete</Text>
          <Pressable onPress={() => router.back()} style={[styles.finishBtn, { backgroundColor: season.forest }]}>
            <Text style={styles.finishBtnText}>Finish</Text>
          </Pressable>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  closeBtn: { position: "absolute", right: 22, zIndex: 2, width: 34, height: 34, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  ring: { position: "absolute", width: 140, height: 140, borderRadius: 70, borderWidth: 1.5 },
  circle: { width: 140, height: 140, borderRadius: 70, alignItems: "center", justifyContent: "center" },
  phaseLabel: { position: "absolute", fontSize: 17, fontFamily: fonts.bodyBold, bottom: -50 },
  progress: { textAlign: "center", fontSize: 13, fontFamily: fonts.bodySemibold, opacity: 0.7, paddingBottom: 60 },
  doneCircle: { width: 84, height: 84, borderRadius: 42, alignItems: "center", justifyContent: "center", marginBottom: 18 },
  doneTitle: { fontSize: 20, fontFamily: fonts.bodyBold },
  doneSub: { fontSize: 13, fontFamily: fonts.bodySemibold, opacity: 0.7, marginTop: 4 },
  finishBtn: { marginTop: 30, borderRadius: 16, paddingHorizontal: 32, paddingVertical: 13 },
  finishBtnText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 15 },
});
