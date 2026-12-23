import React, { useCallback, useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet, Animated } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useFocusEffect } from "expo-router";
import LeafField from "../../src/components/LeafField";
import CustomScrollbar from "../../src/components/CustomScrollbar";
import ProgressBar from "../../src/components/ProgressBar";
import TopBar from "../../src/components/TopBar";
import { getSeasonalColors, colorForRating, fonts } from "../../src/theme";
import { loadEntries, keyFor, pad, averageRatingForDay } from "../../src/data/entriesStore";

function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

export default function CalendarScreen() {
  const router = useRouter();
  const season = getSeasonalColors();
  const [entries, setEntries] = useState({});
  const today = new Date();
  const [viewY, setViewY] = useState(today.getFullYear());
  const [viewM, setViewM] = useState(today.getMonth());
  const scrollY = useRef(new Animated.Value(0)).current;
  const [contentH, setContentH] = useState(1);
  const [viewportH, setViewportH] = useState(1);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadEntries().then((e) => { if (active) setEntries(e); });
      return () => { active = false; };
    }, [])
  );

  const dim = daysInMonth(viewY, viewM);
  const firstDow = new Date(viewY, viewM, 1).getDay();
  const cells = [...Array(firstDow).fill(null), ...Array.from({ length: dim }, (_, i) => i + 1)];

  function shift(delta) {
    let m = viewM + delta, y = viewY;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setViewM(m); setViewY(y);
  }

  const monthKeys = Object.keys(entries).filter((key) => key.startsWith(`${viewY}-${pad(viewM + 1)}`));
  const monthAverages = monthKeys.map((k) => averageRatingForDay(entries[k])).filter((v) => v !== null);
  const avg = monthAverages.length ? (monthAverages.reduce((s, v) => s + v, 0) / monthAverages.length).toFixed(1) : "–";
  const best = monthAverages.length ? Math.max(...monthAverages) : "–";
  const logged = monthKeys.length;

  const isViewingCurrentMonth = viewY === today.getFullYear() && viewM === today.getMonth();
  const daysInViewedMonth = daysInMonth(viewY, viewM);
  const monthPercent = isViewingCurrentMonth ? (today.getDate() / daysInViewedMonth) * 100 : null;

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={10} />
      <View style={styles.flex}>
        <Animated.ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
          onContentSizeChange={(w, h) => setContentH(h)}
          onLayout={(e) => setViewportH(e.nativeEvent.layout.height)}
          scrollEventThrottle={16}
        >
          <TopBar title="Calendar" />

          <View style={styles.contentPadded}>
            <View style={[styles.calCard, { backgroundColor: season.card }]}>
              <View style={styles.calHeader}>
                <Pressable onPress={() => shift(-1)} style={[styles.calNavBtn, { backgroundColor: `${season.forest}18` }]}>
                  <Text style={[styles.calNavText, { color: season.forest }]}>‹</Text>
                </Pressable>
                <Text style={[styles.calMonthLabel, { color: season.headingTextOnCard }]}>
                  {new Date(viewY, viewM).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
                </Text>
                <Pressable onPress={() => shift(1)} style={[styles.calNavBtn, { backgroundColor: `${season.forest}18` }]}>
                  <Text style={[styles.calNavText, { color: season.forest }]}>›</Text>
                </Pressable>
              </View>

              <View style={styles.dowRow}>
                {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                  <Text key={i} style={[styles.dowText, { color: season.mutedTextOnCard }]}>{d}</Text>
                ))}
              </View>

              <View style={styles.grid}>
                {cells.map((day, i) => {
                  if (!day) return <View key={i} style={styles.cellEmpty} />;
                  const k = keyFor(viewY, viewM, day);
                  const dayAvg = averageRatingForDay(entries[k]);
                  const isToday = viewY === today.getFullYear() && viewM === today.getMonth() && day === today.getDate();
                  return (
                    <Pressable
                      key={i}
                      disabled={dayAvg === null}
                      onPress={() => router.push(`/day/${k}`)}
                      style={[
                        styles.cell,
                        { backgroundColor: dayAvg !== null ? colorForRating(dayAvg) : `${season.forest}10` },
                        isToday && { borderColor: season.forest, borderWidth: 2 },
                      ]}
                    >
                      <Text style={[styles.cellText, { color: dayAvg !== null ? "#fff" : season.mutedTextOnCard }]}>{day}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {monthPercent !== null ? (
              <View style={styles.monthProgressWrap}>
                <ProgressBar percent={monthPercent} label={`Through ${today.toLocaleDateString(undefined, { month: "long" })}`} />
              </View>
            ) : null}

            <View style={styles.legendRow}>
              <Text style={[styles.legendLabel, { color: season.headingText }]}>Rough</Text>
              <LinearGradient
                colors={["#DB8A7A", "#E0B278", "#D6C98C", "#96BD8A", "#609463"]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.legendBar}
              />
              <Text style={[styles.legendLabel, { color: season.headingText }]}>Amazing</Text>
            </View>

            <Text style={[styles.sectionTitle, { color: season.headingText }]}>This month</Text>
            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: season.card }]}>
                <Text style={[styles.statValue, { color: season.headingTextOnCard }]}>{avg}</Text>
                <Text style={[styles.statLabel, { color: season.mutedTextOnCard }]}>Average</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: season.card }]}>
                <Text style={[styles.statValue, { color: season.headingTextOnCard }]}>{best}</Text>
                <Text style={[styles.statLabel, { color: season.mutedTextOnCard }]}>Best day</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: season.card }]}>
                <Text style={[styles.statValue, { color: season.headingTextOnCard }]}>{logged}</Text>
                <Text style={[styles.statLabel, { color: season.mutedTextOnCard }]}>Days logged</Text>
              </View>
            </View>
          </View>
        </Animated.ScrollView>

        <CustomScrollbar
          scrollY={scrollY}
          contentHeight={contentH}
          viewportHeight={viewportH}
          bottomOffset={100}
        />
      </View>
    </LinearGradient>
  );
}

const CELL_GAP = 4;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { paddingTop: 4, paddingBottom: 110 },
  contentPadded: { paddingHorizontal: 20 },
  monthProgressWrap: { marginTop: 14, marginBottom: 6 },
  calCard: { marginTop: 8, borderRadius: 24, padding: 16 },
  calHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  calNavBtn: { width: 28, height: 28, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  calNavText: { fontFamily: fonts.bodyExtraBold, fontSize: 16 },
  calMonthLabel: { fontFamily: fonts.displaySemibold, fontSize: 16 },
  dowRow: { flexDirection: "row", marginBottom: 6 },
  dowText: { flex: 1, textAlign: "center", fontSize: 11, fontFamily: fonts.bodyExtraBold },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: {
    width: `${100 / 7}%`, aspectRatio: 1, borderRadius: 10, alignItems: "center", justifyContent: "center",
    marginBottom: CELL_GAP, borderWidth: 1, borderColor: "transparent",
  },
  cellEmpty: { width: `${100 / 7}%`, aspectRatio: 1, marginBottom: CELL_GAP },
  cellText: { fontSize: 12, fontFamily: fonts.bodyBold },
  legendRow: { flexDirection: "row", alignItems: "center", gap: 8, justifyContent: "center", marginTop: 16 },
  legendLabel: { fontSize: 11, fontFamily: fonts.bodyBold, opacity: 0.8 },
  legendBar: { width: 90, height: 8, borderRadius: 4 },
  sectionTitle: { marginTop: 22, fontFamily: fonts.displaySemibold, fontSize: 15, marginBottom: 10 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, borderRadius: 16, padding: 12, alignItems: "center" },
  statValue: { fontFamily: fonts.bodyBold, fontSize: 18 },
  statLabel: { fontSize: 10.5, fontFamily: fonts.bodyBold, marginTop: 2 },
});
