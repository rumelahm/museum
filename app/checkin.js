import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ChevronLeft, X, ArrowRight, Leaf } from "lucide-react-native";
import LeafField from "../src/components/LeafField";
import { getSeasonalColors, fonts } from "../src/theme";
import { FEELINGS_TREE, RATING_SUGGEST } from "../src/data/feelings";
import { currentTimeOfDay, TIME_OF_DAY_LABEL } from "../src/data/entriesStore";

export default function CheckinScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { entry, timeOfDay: paramTimeOfDay } = useLocalSearchParams();
  const isLaunch = entry === "launch";
  const timeOfDay = paramTimeOfDay || (isLaunch ? currentTimeOfDay() : "personal");

  const season = getSeasonalColors();
  const [step, setStep] = useState(0); // 0 root, 1 branch, 2 leaf
  const [rootKey, setRootKey] = useState(null);
  const [branchKey, setBranchKey] = useState(null);
  const [leaves, setLeaves] = useState([]);

  const rootChoices = Object.entries(FEELINGS_TREE);
  const branchChoices = rootKey ? Object.entries(FEELINGS_TREE[rootKey].branches) : [];
  const leafChoices = rootKey && branchKey ? FEELINGS_TREE[rootKey].branches[branchKey].options : [];

  function pickRoot(key) {
    setRootKey(key);
    setLeaves((l) => [...l, FEELINGS_TREE[key].color]);
    setStep(1);
  }
  function pickBranch(key) {
    setBranchKey(key);
    setLeaves((l) => [...l, FEELINGS_TREE[rootKey].color]);
    setStep(2);
  }
  function pickLeaf(label) {
    router.replace({
      pathname: "/reveal",
      params: {
        root: rootKey,
        branch: branchKey,
        label,
        suggested: String(RATING_SUGGEST[rootKey]),
        timeOfDay,
      },
    });
  }

  function goBack() {
    if (step === 0) { handleExit(); return; }
    if (step === 1) { setStep(0); setRootKey(null); setLeaves((l) => l.slice(0, -1)); }
    else if (step === 2) { setStep(1); setBranchKey(null); setLeaves((l) => l.slice(0, -1)); }
  }

  function handleExit() {
    // From launch, exiting goes to the tabs (there's nothing "back" to).
    if (isLaunch) router.replace("/(tabs)");
    else router.back();
  }

  const timeLabel = TIME_OF_DAY_LABEL[timeOfDay] || "Check-in";
  const prompts = [
    isLaunch ? `${timeLabel} check-in — how are you feeling right now?` : "How are you feeling right now?",
    `A little more — which kind of "${rootKey ? FEELINGS_TREE[rootKey].label.toLowerCase() : ""}" feels closest?`,
    "Getting closer. Pick the word that fits best.",
  ];

  const choices = step === 0 ? rootChoices : step === 1 ? branchChoices : leafChoices.map((l) => [l, { label: l }]);

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={10} />
      <View style={[styles.headerRow, { paddingTop: insets.top + 4 }]}>
        <Pressable onPress={goBack} style={[styles.iconBtn, { backgroundColor: season.card }]} hitSlop={8}>
          <ChevronLeft size={18} color={season.forest} />
        </Pressable>

        {isLaunch ? (
          <Pressable onPress={() => router.replace("/(tabs)")} hitSlop={8} style={styles.hardSkipBtn}>
            <Text style={[styles.hardSkipText, { color: season.headingText }]}>Skip for now</Text>
          </Pressable>
        ) : (
          <Pressable onPress={handleExit} hitSlop={10} style={[styles.iconBtn, { backgroundColor: season.card }]}>
            <X size={18} color={season.forest} />
          </Pressable>
        )}
      </View>

      <View style={styles.leafRow}>
        {leaves.map((c, i) => (
          <Leaf key={i} size={18} color={c} />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.prompt, { color: season.headingText }]}>{prompts[step]}</Text>

        <View style={{ gap: 12 }}>
          {choices.map(([key, val]) => (
            <Pressable
              key={key}
              onPress={() => (step === 0 ? pickRoot(key) : step === 1 ? pickBranch(key) : pickLeaf(val.label))}
              style={({ pressed }) => [
                styles.choiceBtn,
                { backgroundColor: season.card, borderColor: season.cardBorder },
                pressed && { transform: [{ scale: 0.97 }] },
              ]}
            >
              <Text style={[styles.choiceText, { color: season.headingTextOnCard }]}>{val.label}</Text>
              <ArrowRight size={16} color={season.mutedTextOnCard} />
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <Text style={[styles.footer, { color: season.headingText }]}>No wrong answers — just the closest fit</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  iconBtn: {
    width: 32, height: 32, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  hardSkipBtn: { paddingHorizontal: 10, paddingVertical: 6 },
  hardSkipText: { fontSize: 13, fontFamily: fonts.bodyBold, opacity: 0.8, textDecorationLine: "underline" },
  leafRow: { flexDirection: "row", gap: 6, paddingHorizontal: 20, marginTop: 22, minHeight: 18 },
  content: { paddingHorizontal: 22, paddingTop: 16, paddingBottom: 20 },
  prompt: { fontFamily: fonts.displaySemibold, fontSize: 21, lineHeight: 28, marginBottom: 22 },
  choiceBtn: {
    borderWidth: 1.5, borderRadius: 18,
    paddingVertical: 15, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 1,
  },
  choiceText: { fontFamily: fonts.bodyBold, fontSize: 15.5 },
  footer: { textAlign: "center", fontSize: 12, fontFamily: fonts.bodySemibold, paddingBottom: 20, opacity: 0.7 },
});
