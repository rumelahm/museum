import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, TextInput, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useLocalSearchParams } from "expo-router";
import { X, Check, ArrowRight } from "lucide-react-native";
import LeafField from "../src/components/LeafField";
import { getSeasonalColors, fonts } from "../src/theme";
import { PRACTICES } from "../src/data/practices";

export default function GratitudeScreen() {
  const router = useRouter();
  const { key } = useLocalSearchParams();
  const season = getSeasonalColors();
  const insets = useSafeAreaInsets();
  const practice = PRACTICES.find((p) => p.key === key) || PRACTICES.find((p) => p.type === "gratitude");

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(Array(practice.prompts.length).fill(""));
  const [complete, setComplete] = useState(false);

  function updateAnswer(text) {
    const next = [...answers];
    next[step] = text;
    setAnswers(next);
  }

  function next() {
    if (step < practice.prompts.length - 1) {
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
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={[styles.stepLabel, { color: season.headingText }]}>
              {step + 1} of {practice.prompts.length}
            </Text>
            <Text style={[styles.prompt, { color: season.headingText }]}>{practice.prompts[step]}</Text>
            <TextInput
              value={answers[step]}
              onChangeText={updateAnswer}
              placeholder="Type a few words..."
              placeholderTextColor={`${season.headingText}66`}
              multiline
              style={[styles.input, { color: season.headingText, borderColor: `${season.headingText}33` }]}
              autoFocus
              blurOnSubmit
            />
            <Pressable
              onPress={next}
              disabled={!answers[step].trim()}
              style={[
                styles.nextBtn,
                { backgroundColor: season.forest, opacity: answers[step].trim() ? 1 : 0.4 },
              ]}
            >
              <Text style={styles.nextBtnText}>{step === practice.prompts.length - 1 ? "Finish" : "Next"}</Text>
              <ArrowRight size={16} color="#fff" />
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        <View style={styles.center}>
          <View style={[styles.doneCircle, { backgroundColor: `${season.forest}22` }]}>
            <Check size={36} color={season.forest} />
          </View>
          <Text style={[styles.doneTitle, { color: season.headingText }]}>Noted</Text>
          <Text style={[styles.doneSub, { color: season.headingText }]}>Three good things, named.</Text>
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
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 26, paddingVertical: 40 },
  stepLabel: { fontSize: 12, fontFamily: fonts.bodyExtraBold, opacity: 0.55, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 },
  prompt: { fontSize: 21, fontFamily: fonts.displaySemibold, lineHeight: 28, marginBottom: 24 },
  input: {
    borderWidth: 1.5, borderRadius: 16, padding: 16, fontSize: 15, minHeight: 100,
    textAlignVertical: "top", fontFamily: fonts.bodySemibold,
  },
  nextBtn: {
    marginTop: 36, borderRadius: 16, paddingVertical: 15, flexDirection: "row",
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
