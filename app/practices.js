import React from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Wind, Heart, Scan, Eye, Zap, Flame } from "lucide-react-native";
import LeafField from "../src/components/LeafField";
import TopBar from "../src/components/TopBar";
import { getSeasonalColors, fonts } from "../src/theme";
import { PRACTICES } from "../src/data/practices";

const TYPE_ICON = {
  breathe: Wind,
  gratitude: Heart,
  bodyscan: Scan,
  grounding: Eye,
  pmr: Zap,
  wimhof: Flame,
};

// Every practice type routes to a screen of the same name (e.g. type
// "grounding" -> /grounding), except "breathe" which has two variants
// (quick/long) both served by /breathe.
const TYPE_ROUTE = {
  breathe: "/breathe",
  gratitude: "/gratitude",
  bodyscan: "/bodyscan",
  grounding: "/grounding",
  pmr: "/pmr",
  wimhof: "/wimhof",
};

export default function PracticesScreen() {
  const router = useRouter();
  const season = getSeasonalColors();

  function openPractice(practice) {
    const route = TYPE_ROUTE[practice.type];
    if (route) {
      router.push({ pathname: route, params: { key: practice.key } });
    }
  }

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={8} />
      <ScrollView
        contentContainerStyle={styles.content}
        indicatorStyle="white"
        scrollIndicatorInsets={{ right: 1 }}
      >
        <TopBar title="Practices" onBack={() => router.back()} />

        <View style={styles.contentPadded}>
          <Text style={[styles.intro, { color: season.headingText }]}>
            Small, guided moments. Each one has a clear end.
          </Text>

          <View style={{ gap: 12 }}>
            {PRACTICES.map((p) => {
              const Icon = TYPE_ICON[p.type];
              return (
                <Pressable
                  key={p.key}
                  onPress={() => openPractice(p)}
                  style={[styles.card, { backgroundColor: season.card }]}
                >
                  <View style={[styles.iconWrap, { backgroundColor: `${season.forest}22` }]}>
                    <Icon size={20} color={season.forest} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardTitle, { color: season.headingTextOnCard }]}>{p.title}</Text>
                    <Text style={[styles.cardSub, { color: season.mutedTextOnCard }]}>{p.subtitle}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: 30 },
  contentPadded: { paddingHorizontal: 20 },
  intro: { fontSize: 13, fontFamily: fonts.bodyBold, paddingHorizontal: 4, paddingTop: 4, paddingBottom: 18, opacity: 0.8 },
  card: {
    borderRadius: 20, padding: 16, flexDirection: "row", alignItems: "center", gap: 14,
  },
  iconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  cardTitle: { fontFamily: fonts.displaySemibold, fontSize: 15 },
  cardSub: { fontSize: 12.5, fontFamily: fonts.bodySemibold, marginTop: 2 },
});
