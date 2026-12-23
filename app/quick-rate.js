import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import RatingSlider from "../src/components/RatingSlider";
import LeafField from "../src/components/LeafField";
import TopBar from "../src/components/TopBar";
import { getSeasonalColors, colorForRating, fonts } from "../src/theme";
import { addEntry, todayKey } from "../src/data/entriesStore";

export default function QuickRateScreen() {
  const router = useRouter();
  const season = getSeasonalColors();
  const [rating, setRating] = useState(6);
  const ratingColor = colorForRating(rating);

  async function handleSave() {
    await addEntry(todayKey(), { rating, label: "Quick rated", note: "", timeOfDay: "personal" });
    router.replace("/(tabs)");
  }

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={10} />
      <View style={styles.flex}>
        <TopBar title="Quick rating" onBack={() => router.back()} />

        <View style={styles.contentPadded}>
          <View style={styles.center}>
            <View style={[styles.badge, { backgroundColor: ratingColor }]}>
              <Text style={styles.badgeText}>{rating}</Text>
            </View>
            <RatingSlider
              style={{ width: "88%", height: 40 }}
              minimumValue={1}
              maximumValue={10}
              step={1}
              value={rating}
              onValueChange={setRating}
              minimumTrackTintColor={ratingColor}
              maximumTrackTintColor={season.cardBorder}
              thumbTintColor={ratingColor}
            />
            <View style={styles.labelsRow}>
              <Text style={[styles.labelText, { color: season.headingText }]}>Rough</Text>
              <Text style={[styles.labelText, { color: season.headingText }]}>Amazing</Text>
            </View>
          </View>

          <Pressable style={[styles.saveBtn, { backgroundColor: season.forest }]} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save</Text>
          </Pressable>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  contentPadded: { paddingHorizontal: 22 },
  center: { alignItems: "center", marginTop: 34 },
  badge: { width: 96, height: 96, borderRadius: 24, alignItems: "center", justifyContent: "center", marginBottom: 18 },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 34, color: "#fff" },
  labelsRow: { flexDirection: "row", justifyContent: "space-between", width: "88%", marginTop: 4 },
  labelText: { fontSize: 11, fontFamily: fonts.bodyBold, opacity: 0.8 },
  saveBtn: { marginTop: 40, borderRadius: 18, paddingVertical: 14, alignItems: "center" },
  saveBtnText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 15.5 },
});
