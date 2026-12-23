import React, { useCallback, useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet, Animated } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useFocusEffect } from "expo-router";
import { Image as ImageIcon, Leaf } from "lucide-react-native";
import LeafField from "../../src/components/LeafField";
import CustomScrollbar from "../../src/components/CustomScrollbar";
import TopBar from "../../src/components/TopBar";
import { getSeasonalColors, colorForRating, fonts } from "../../src/theme";
import { loadEntries, averageRatingForDay, bestEntryForDay } from "../../src/data/entriesStore";

export default function GalleryScreen() {
  const router = useRouter();
  const season = getSeasonalColors();
  const [entries, setEntries] = useState({});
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

  const good = Object.entries(entries)
    .map(([key, dayList]) => ({ key, dayList, avg: averageRatingForDay(dayList), best: bestEntryForDay(dayList) }))
    .filter((d) => d.avg !== null && d.avg >= 7)
    .sort((a, b) => b.key.localeCompare(a.key));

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
          <TopBar title="Gallery" />

          <View style={styles.contentPadded}>
            <Text style={[styles.intro, { color: season.headingText }]}>
              Your best days, framed.
            </Text>

            {good.length === 0 ? (
              <View style={styles.empty}>
                <ImageIcon size={36} color={season.headingText} opacity={0.4} />
                <Text style={[styles.emptyTitle, { color: season.headingText }]}>No pieces yet</Text>
                <Text style={[styles.emptySub, { color: season.headingText }]}>Days averaging 7+ hang here.</Text>
              </View>
            ) : (
              <View style={styles.grid}>
                {good.map(({ key, avg, best }) => {
                  const d = new Date(key + "T00:00:00");
                  return (
                    <Pressable key={key} style={styles.piece} onPress={() => router.push(`/day/${key}`)}>
                      {/* Outer wood frame */}
                      <View style={[styles.woodFrame, { backgroundColor: season.frameWood }]}>
                        {/* Matting border — this is what reads as "art frame" vs a photo card */}
                        <View style={styles.matting}>
                          <View style={[styles.canvas, { backgroundColor: colorForRating(avg) }]}>
                            <Leaf size={22} color="#fff" strokeWidth={1.5} />
                            <Text style={styles.canvasRating}>{avg}</Text>
                          </View>
                        </View>
                      </View>
                      {/* Museum placard */}
                      <View style={[styles.plaque, { backgroundColor: season.frameWood, borderColor: `${season.frameWoodText}33` }]}>
                        <Text style={[styles.plaqueTitle, { color: season.frameWoodText }]} numberOfLines={1}>{best?.label || "—"}</Text>
                        <Text style={[styles.plaqueDate, { color: season.frameWoodText }]}>
                          {d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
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

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { paddingTop: 4, paddingBottom: 110 },
  contentPadded: { paddingHorizontal: 20 },
  intro: { fontSize: 13, fontFamily: fonts.bodySemibold, paddingHorizontal: 4, paddingBottom: 16, opacity: 0.8 },
  empty: { alignItems: "center", marginTop: 60 },
  emptyTitle: { fontFamily: fonts.displaySemibold, fontSize: 15, marginTop: 10, opacity: 0.6 },
  emptySub: { fontSize: 12.5, marginTop: 4, opacity: 0.5 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  piece: {
    width: "48%", marginBottom: 20,
    shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 8 },
  },
  woodFrame: {
    padding: 10,
    borderRadius: 3,
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  matting: {
    backgroundColor: "#F5F0E4",
    padding: 8,
    borderRadius: 1,
  },
  canvas: {
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  canvasRating: { fontFamily: fonts.bodyBold, fontSize: 20, color: "#fff" },
  plaque: {
    marginTop: -2,
    borderRadius: 3,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    alignItems: "center",
  },
  plaqueTitle: { fontFamily: fonts.bodyBold, fontSize: 12, letterSpacing: 0.3 },
  plaqueDate: { fontSize: 9.5, fontFamily: fonts.bodySemibold, marginTop: 1, opacity: 0.75, letterSpacing: 0.5, textTransform: "uppercase" },
});
