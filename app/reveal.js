import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import RatingSlider from "../src/components/RatingSlider";
import { X, Leaf } from "lucide-react-native";
import LeafField from "../src/components/LeafField";
import { getSeasonalColors, colorForRating, fonts } from "../src/theme";
import { FEELINGS_TREE, NEXT_STEP_COPY } from "../src/data/feelings";
import { addEntry, todayKey } from "../src/data/entriesStore";

export default function RevealScreen() {
  const router = useRouter();
  const { root, label, suggested, timeOfDay } = useLocalSearchParams();
  const [rating, setRating] = useState(Number(suggested) || 5);
  const [note, setNote] = useState("");

  const season = getSeasonalColors();
  const advice = NEXT_STEP_COPY[label] || "Naming this feeling is already a meaningful step. Sit with it for a moment before moving on.";
  const color = FEELINGS_TREE[root]?.color || season.leafPrimary;
  const ratingColor = colorForRating(rating);

  async function handleSave() {
    await addEntry(todayKey(), { rating, label, note, timeOfDay });
    router.replace({ pathname: "/deeper", params: { label, rating: String(rating) } });
  }

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={10} />
      <SafeAreaView style={[styles.flex, { backgroundColor: "transparent" }]} edges={["top"]}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.closeRow}>
            <Pressable onPress={() => router.replace("/(tabs)")} hitSlop={10} style={[styles.closeBtn, { backgroundColor: season.card }]}>
              <X size={18} color={season.headingTextOnCard} />
            </Pressable>
          </View>

          <View style={styles.heroWrap}>
            <View style={[styles.iconCircle, { backgroundColor: `${color}33` }]}>
              <Leaf size={40} color={color} />
            </View>
            <Text style={[styles.heroEyebrow, { color: season.headingText }]}>Right now, you're feeling</Text>
            <Text style={[styles.heroLabel, { color: season.headingText }]}>{label}</Text>
          </View>

        <View style={[styles.adviceCard, { backgroundColor: season.card }]}>
          <Text style={[styles.adviceText, { color: season.bodyTextOnCard }]}>{advice}</Text>
        </View>

        <Text style={[styles.sectionTitle, { color: season.headingText }]}>Rate this moment</Text>
        <View style={[styles.ratingCard, { backgroundColor: season.card }]}>
          <View style={styles.ratingBadgeWrap}>
            <View style={[styles.ratingBadge, { backgroundColor: ratingColor }]}>
              <Text style={styles.ratingBadgeText}>{rating}</Text>
            </View>
          </View>
          <RatingSlider
            style={{ width: "100%", height: 36 }}
            minimumValue={1}
            maximumValue={10}
            step={1}
            value={rating}
            onValueChange={setRating}
            minimumTrackTintColor={ratingColor}
            maximumTrackTintColor={season.cardBorder}
            thumbTintColor={ratingColor}
          />
          <View style={styles.ratingLabelsRow}>
            <Text style={[styles.ratingLabelText, { color: season.mutedTextOnCard }]}>Rough</Text>
            <Text style={[styles.ratingLabelText, { color: season.mutedTextOnCard }]}>Amazing</Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: season.headingText }]}>
          Anything you want to remember? <Text style={{ opacity: 0.6, fontFamily: fonts.bodySemibold }}>(optional)</Text>
        </Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="What happened, what helped, what you noticed..."
          placeholderTextColor={season.mutedTextOnCard}
          multiline
          numberOfLines={3}
          style={[styles.noteInput, { backgroundColor: season.card, borderColor: season.cardBorder, color: season.headingTextOnCard }]}
        />

        <Pressable style={[styles.saveBtn, { backgroundColor: season.forest }]} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Save this check-in</Text>
        </Pressable>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 22, paddingBottom: 40 },
  closeRow: { alignItems: "flex-end" },
  closeBtn: { width: 34, height: 34, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  heroWrap: { alignItems: "center", marginTop: 6 },
  iconCircle: { width: 90, height: 90, borderRadius: 45, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  heroEyebrow: { fontSize: 13, fontFamily: fonts.bodyBold, textTransform: "uppercase", letterSpacing: 0.6, opacity: 0.8 },
  heroLabel: { fontFamily: fonts.displaySemibold, fontSize: 28, marginTop: 4 },
  adviceCard: { marginTop: 22, borderRadius: 20, padding: 18 },
  adviceText: { fontSize: 14, lineHeight: 21, fontFamily: fonts.bodySemibold },
  sectionTitle: { marginTop: 24, fontFamily: fonts.bodyBold, fontSize: 15, marginBottom: 10 },
  ratingCard: { borderRadius: 20, padding: 18, paddingTop: 18, paddingBottom: 14 },
  ratingBadgeWrap: { alignItems: "center", marginBottom: 6 },
  ratingBadge: { width: 56, height: 56, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  ratingBadgeText: { fontFamily: fonts.bodyBold, fontSize: 22, color: "#fff" },
  ratingLabelsRow: { flexDirection: "row", justifyContent: "space-between" },
  ratingLabelText: { fontSize: 11, fontFamily: fonts.bodyBold },
  noteInput: {
    borderWidth: 1.5, borderRadius: 16, padding: 14,
    fontSize: 13.5, textAlignVertical: "top", minHeight: 80,
  },
  saveBtn: { marginTop: 22, borderRadius: 18, paddingVertical: 14, alignItems: "center" },
  saveBtnText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 15.5 },
});
