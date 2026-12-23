import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import LeafField from "../../src/components/LeafField";
import TopBar from "../../src/components/TopBar";
import { getSeasonalColors, colorForRating, fonts } from "../../src/theme";
import { loadEntries, averageRatingForDay, TIME_OF_DAY_LABEL } from "../../src/data/entriesStore";

export default function DayDetailScreen() {
  const router = useRouter();
  const { date } = useLocalSearchParams();
  const season = getSeasonalColors();
  const [dayList, setDayList] = useState(null);

  useEffect(() => {
    loadEntries().then((entries) => setDayList(entries[date] || null));
  }, [date]);

  if (!dayList || dayList.length === 0) {
    return (
      <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
        <TopBar title="" onBack={() => router.back()} />
        <Text style={[styles.notFound, { color: season.headingText }]}>No entries found for this day.</Text>
      </LinearGradient>
    );
  }

  const d = new Date(date + "T00:00:00");
  const avg = averageRatingForDay(dayList);
  const sorted = [...dayList].sort((a, b) => new Date(a.time) - new Date(b.time));

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={8} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TopBar title="" onBack={() => router.back()} />

        <View style={styles.contentPadded}>
          <View style={styles.center}>
            <Text style={[styles.dateLabel, { color: season.headingText }]}>
              {d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
            </Text>
            <View style={[styles.badge, { backgroundColor: colorForRating(avg) }]}>
              <Text style={styles.badgeText}>{avg}</Text>
            </View>
            <Text style={[styles.avgLabel, { color: season.headingText }]}>
              Average across {dayList.length} check-in{dayList.length > 1 ? "s" : ""}
            </Text>
          </View>

          <Text style={[styles.sectionTitle, { color: season.headingText }]}>Check-ins that day</Text>
          <View style={{ gap: 10 }}>
            {sorted.map((e) => (
              <View key={e.id} style={[styles.entryCard, { backgroundColor: season.card }]}>
                <View style={styles.entryHeaderRow}>
                  <View style={[styles.entryBadge, { backgroundColor: colorForRating(e.rating) }]}>
                    <Text style={styles.entryBadgeText}>{e.rating}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.entryTime, { color: season.mutedTextOnCard }]}>
                      {TIME_OF_DAY_LABEL[e.timeOfDay] || "Check-in"} · {new Date(e.time).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                    </Text>
                    <Text style={[styles.entryLabel, { color: season.headingTextOnCard }]}>{e.label}</Text>
                  </View>
                </View>
                {e.note ? (
                  <Text style={[styles.entryNote, { color: season.bodyTextOnCard }]}>{e.note}</Text>
                ) : null}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { paddingBottom: 30 },
  contentPadded: { paddingHorizontal: 22 },
  notFound: { textAlign: "center", marginTop: 60, opacity: 0.6, fontFamily: fonts.bodyBold },
  center: { alignItems: "center", marginTop: 4 },
  dateLabel: { fontSize: 13, fontFamily: fonts.bodyBold, opacity: 0.85 },
  badge: { width: 84, height: 84, borderRadius: 22, alignItems: "center", justifyContent: "center", marginVertical: 16 },
  badgeText: { fontFamily: fonts.displaySemibold, fontSize: 30, color: "#fff" },
  avgLabel: { fontSize: 13, fontFamily: fonts.bodySemibold, opacity: 0.7 },
  sectionTitle: { marginTop: 26, fontFamily: fonts.displaySemibold, fontSize: 15, marginBottom: 10 },
  entryCard: { borderRadius: 18, padding: 14 },
  entryHeaderRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  entryBadge: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  entryBadgeText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 15 },
  entryTime: { fontSize: 11, fontFamily: fonts.bodyExtraBold, textTransform: "uppercase", letterSpacing: 0.3 },
  entryLabel: { fontSize: 14.5, fontFamily: fonts.bodyBold, marginTop: 1 },
  entryNote: { fontSize: 13, lineHeight: 19, fontFamily: fonts.bodySemibold, marginTop: 10, opacity: 0.9 },
});
