import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { X, ArrowRight, Heart, Sparkles } from "lucide-react-native";
import LeafField from "../src/components/LeafField";
import { getSeasonalColors, fonts } from "../src/theme";
import {
  DEEPER_STEP_SOURCE,
  DEEPER_STEP_DETAIL,
  DEEPER_STEP_DURATION,
  buildReflection,
  getGentleSuggestion,
} from "../src/data/feelings";

export default function DeeperScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { label } = useLocalSearchParams();
  const season = getSeasonalColors();

  // 0 source, 1 detail, 2 duration, 3 reflection, 4 optional suggestion
  const [step, setStep] = useState(0);
  const [source, setSource] = useState(null);
  const [detail, setDetail] = useState(null);
  const [duration, setDuration] = useState(null);
  const [showSuggestion, setShowSuggestion] = useState(false);

  function pickSource(key) {
    setSource(key);
    if (key === "unsure") {
      setStep(2); // skip the detail step for "not sure yet" — nothing to narrow
    } else {
      setStep(1);
    }
  }
  function pickDetail(key) {
    setDetail(key);
    if (key === "prefer_not") {
      finish();
      return;
    }
    setStep(2);
  }
  function pickDuration(key) {
    setDuration(key);
    setStep(3);
  }

  function finish() {
    router.replace("/(tabs)");
  }

  const detailOptions = source ? DEEPER_STEP_DETAIL[source] || [] : [];
  const reflection = step >= 3 ? buildReflection({ source, detail, duration, label }) : "";
  const suggestion = getGentleSuggestion({ source, detail });

  const prompts = [
    `Want to go a little deeper? Where's this "${label}" coming from?`,
    "A bit more specific — which of these fits closest?",
    "How long has this been around?",
  ];

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={8} />
      <View style={[styles.headerRow, { paddingTop: insets.top + 4 }]}>
        <Text style={[styles.eyebrow, { color: season.headingText }]}>Optional</Text>
        <Pressable onPress={finish} hitSlop={10} style={[styles.closeBtn, { backgroundColor: season.card }]}>
          <X size={18} color={season.headingTextOnCard} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {step < 3 ? (
          <>
            <Text style={[styles.prompt, { color: season.headingText }]}>{prompts[step]}</Text>
            <View style={{ gap: 12 }}>
              {(step === 0 ? DEEPER_STEP_SOURCE : step === 1 ? detailOptions : DEEPER_STEP_DURATION).map((opt) => (
                <Pressable
                  key={opt.key}
                  onPress={() => (step === 0 ? pickSource(opt.key) : step === 1 ? pickDetail(opt.key) : pickDuration(opt.key))}
                  style={[styles.choiceBtn, { backgroundColor: season.card, borderColor: season.cardBorder }]}
                >
                  <Text style={[styles.choiceText, { color: season.headingTextOnCard }]}>{opt.label}</Text>
                  <ArrowRight size={16} color={season.mutedTextOnCard} />
                </Pressable>
              ))}
            </View>
          </>
        ) : !showSuggestion ? (
          <View style={styles.reflectionWrap}>
            <View style={[styles.heartCircle, { backgroundColor: `${season.forest}22` }]}>
              <Heart size={30} color={season.forest} />
            </View>
            <Text style={[styles.reflectionText, { color: season.headingText }]}>{reflection}</Text>
            <Text style={[styles.reflectionSub, { color: season.headingText }]}>
              You don't need to fix it right now. Naming it clearly is enough for today.
            </Text>

            {suggestion ? (
              <Pressable onPress={() => setShowSuggestion(true)} style={[styles.suggestionPrompt, { backgroundColor: `${season.forest}18` }]}>
                <Sparkles size={15} color={season.forest} />
                <Text style={[styles.suggestionPromptText, { color: season.headingText }]}>See a small suggestion</Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <View style={styles.reflectionWrap}>
            <View style={[styles.heartCircle, { backgroundColor: `${season.forest}22` }]}>
              <Sparkles size={28} color={season.forest} />
            </View>
            <Text style={[styles.suggestionText, { color: season.headingText }]}>{suggestion}</Text>
            <Text style={[styles.reflectionSub, { color: season.headingText }]}>
              Take it or leave it — no pressure either way.
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footerRow}>
        <Pressable onPress={finish} style={styles.skipLink}>
          <Text style={[styles.skipLinkText, { color: season.headingText }]}>
            {step === 3 ? "Not right now" : "Skip"}
          </Text>
        </Pressable>
        {step === 3 ? (
          <Pressable onPress={finish} style={[styles.doneBtn, { backgroundColor: season.forest }]}>
            <Text style={styles.doneBtnText}>Done</Text>
          </Pressable>
        ) : null}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 12,
  },
  eyebrow: { fontSize: 12, fontFamily: fonts.bodyExtraBold, opacity: 0.6, textTransform: "uppercase", letterSpacing: 1 },
  closeBtn: { width: 34, height: 34, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 },
  prompt: { fontFamily: fonts.displaySemibold, fontSize: 20, lineHeight: 27, marginBottom: 24 },
  choiceBtn: {
    borderWidth: 1.5, borderRadius: 18,
    paddingVertical: 15, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  choiceText: { fontFamily: fonts.bodyBold, fontSize: 15 },
  reflectionWrap: { alignItems: "center", paddingVertical: 20, marginTop: 60 },
  heartCircle: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", marginBottom: 20 },
  reflectionText: { fontSize: 19, fontFamily: fonts.displaySemibold, lineHeight: 27, textAlign: "center", marginBottom: 14 },
  reflectionSub: { fontSize: 13.5, opacity: 0.7, textAlign: "center", lineHeight: 20, fontFamily: fonts.bodySemibold },
  suggestionPrompt: {
    marginTop: 22, flexDirection: "row", alignItems: "center", gap: 8,
    borderRadius: 14, paddingVertical: 11, paddingHorizontal: 18,
  },
  suggestionPromptText: { fontFamily: fonts.bodyBold, fontSize: 13.5 },
  suggestionText: { fontSize: 16.5, fontFamily: fonts.bodyBold, lineHeight: 25, textAlign: "center", marginBottom: 14 },
  footerRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 20, paddingBottom: 40, paddingTop: 10,
  },
  skipLink: { padding: 8 },
  skipLinkText: { fontSize: 13, fontFamily: fonts.bodyBold, opacity: 0.6, textDecorationLine: "underline" },
  doneBtn: { borderRadius: 16, paddingHorizontal: 28, paddingVertical: 13 },
  doneBtnText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 14.5 },
});
