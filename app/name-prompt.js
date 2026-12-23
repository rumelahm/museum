import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import LeafField from "../src/components/LeafField";
import { getSeasonalColors, fonts } from "../src/theme";
import { loadPreferences, savePreferences } from "../src/data/preferences";

export default function NamePromptScreen() {
  const router = useRouter();
  const season = getSeasonalColors();
  const [name, setName] = useState("");

  async function finish(skipped) {
    const prefs = await loadPreferences();
    await savePreferences({
      ...prefs,
      name: skipped ? null : name.trim() || null,
      hasSeenNamePrompt: true,
    });
    router.replace("/checkin?entry=launch");
  }

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={10} />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.flex}>
        <View style={styles.content}>
          <Text style={[styles.eyebrow, { color: season.headingText }]}>Before we begin</Text>
          <Text style={[styles.prompt, { color: season.headingText }]}>What should we call you?</Text>
          <Text style={[styles.sub, { color: season.headingText }]}>
            Just so this feels a little more like yours.
          </Text>

          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={`${season.headingText}55`}
            style={[styles.input, { color: season.headingText, borderColor: `${season.headingText}33` }]}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={() => finish(false)}
          />

          <Pressable
            onPress={() => finish(false)}
            style={[styles.continueBtn, { backgroundColor: season.forest, opacity: name.trim() ? 1 : 0.5 }]}
            disabled={!name.trim()}
          >
            <Text style={styles.continueText}>Continue</Text>
          </Pressable>

          <Pressable onPress={() => finish(true)} style={styles.skipBtn}>
            <Text style={[styles.skipText, { color: season.headingText }]}>I'd rather not say</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flex: 1, justifyContent: "center", paddingHorizontal: 28 },
  eyebrow: { fontSize: 12, fontFamily: fonts.bodyExtraBold, opacity: 0.55, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 10 },
  prompt: { fontSize: 26, fontFamily: fonts.displaySemibold, marginBottom: 8 },
  sub: { fontSize: 13.5, fontFamily: fonts.bodySemibold, opacity: 0.7, marginBottom: 28 },
  input: {
    borderWidth: 1.5, borderRadius: 16, padding: 16, fontSize: 17,
    fontFamily: fonts.bodyBold, marginBottom: 20,
  },
  continueBtn: { borderRadius: 16, paddingVertical: 15, alignItems: "center" },
  continueText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 15.5 },
  skipBtn: { marginTop: 18, alignItems: "center" },
  skipText: { fontSize: 13, fontFamily: fonts.bodyBold, opacity: 0.55, textDecorationLine: "underline" },
});
