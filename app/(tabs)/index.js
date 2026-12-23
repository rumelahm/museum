import React, { useCallback, useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet, Animated, TextInput } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useFocusEffect } from "expo-router";
import { Sparkles, Wind, Sunrise, Sun, Sunset, Moon, ChevronDown, Check, Plus, X as XIcon } from "lucide-react-native";
import LeafField from "../../src/components/LeafField";
import CustomScrollbar from "../../src/components/CustomScrollbar";
import ProgressBar from "../../src/components/ProgressBar";
import { getSeasonalColors, colorForRating, fonts } from "../../src/theme";
import { loadEntries, todayKey, currentTimeOfDay, TIME_OF_DAY_LABEL } from "../../src/data/entriesStore";
import { loadPreferences } from "../../src/data/preferences";
import { loadIntentionsForToday, addIntention, toggleIntention, removeIntention } from "../../src/data/intentions";

const TIME_ICONS = { morning: Sunrise, afternoon: Sun, evening: Sunset, night: Moon };
const COLLAPSED_COUNT = 3;
const BLUR_FADE_DISTANCE = 60; // scroll distance over which the header blur ramps up

function computeDayPercent() {
  const now = new Date();
  const minutesSoFar = now.getHours() * 60 + now.getMinutes();
  return (minutesSoFar / 1440) * 100; // 1440 minutes in a day
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const season = getSeasonalColors();
  const [todayEntries, setTodayEntries] = useState([]);
  const [name, setName] = useState(null);
  const [showAllCheckins, setShowAllCheckins] = useState(false);
  const [intentions, setIntentions] = useState([]);
  const [newIntentionText, setNewIntentionText] = useState("");
  const [addingIntention, setAddingIntention] = useState(false);
  const [dayPercent, setDayPercent] = useState(() => computeDayPercent());
  const scrollY = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const t = setInterval(() => setDayPercent(computeDayPercent()), 60000);
    return () => clearInterval(t);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadEntries().then((entries) => {
        if (active) setTodayEntries(entries[todayKey()] || []);
      });
      loadPreferences().then((prefs) => {
        if (active) setName(prefs.name);
      });
      loadIntentionsForToday().then((list) => {
        if (active) setIntentions(list);
      });
      return () => { active = false; };
    }, [])
  );

  async function handleAddIntention() {
    if (!newIntentionText.trim()) {
      setAddingIntention(false);
      return;
    }
    const next = await addIntention(newIntentionText);
    setIntentions(next);
    setNewIntentionText("");
    setAddingIntention(false);
  }

  async function handleToggleIntention(id) {
    const next = await toggleIntention(id);
    setIntentions(next);
  }

  async function handleRemoveIntention(id) {
    const next = await removeIntention(id);
    setIntentions(next);
  }

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const greetFull = name ? `${greet}, ${name}` : greet;
  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const nowTimeOfDay = currentTimeOfDay();
  const TimeIcon = TIME_ICONS[nowTimeOfDay];

  const orderedEntries = todayEntries.slice().reverse();
  const visibleEntries = showAllCheckins ? orderedEntries : orderedEntries.slice(0, COLLAPSED_COUNT);
  const hiddenCount = orderedEntries.length - visibleEntries.length;

  function startCheckin(timeOfDay) {
    router.push({ pathname: "/checkin", params: timeOfDay ? { timeOfDay } : {} });
  }

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, BLUR_FADE_DISTANCE],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });
  const headerHeight = insets.top + 60;
  const [contentH, setContentH] = useState(1);
  const [viewportH, setViewportH] = useState(1);

  return (
    <LinearGradient colors={[season.bgTop, season.bgMid, season.bgBottom]} style={styles.flex}>
      <LeafField density={12} />

      <Animated.ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: headerHeight + 16 }]}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        onContentSizeChange={(w, h) => setContentH(h)}
        onLayout={(e) => setViewportH(e.nativeEvent.layout.height)}
        scrollEventThrottle={16}
      >
        <View style={styles.dayProgressWrap}>
          <ProgressBar percent={dayPercent} label="Today" />
        </View>

        <View style={[styles.heroCard, { backgroundColor: season.card }]}>
          <View style={styles.heroTitleRow}>
            <TimeIcon size={18} color={season.forest} />
            <Text style={[styles.heroTitle, { color: season.headingTextOnCard }]}>
              {TIME_OF_DAY_LABEL[nowTimeOfDay]} check-in
            </Text>
          </View>
          <Text style={[styles.heroBody, { color: season.mutedTextOnCard }]}>
            A few quick questions to find the words.
          </Text>
          <Pressable style={[styles.primaryBtn, { backgroundColor: season.forest }]} onPress={() => startCheckin(nowTimeOfDay)}>
            <Sparkles size={16} color="#fff" />
            <Text style={styles.primaryBtnText}>Begin check-in</Text>
          </Pressable>
          <Pressable style={styles.linkBtn} onPress={() => router.push("/quick-rate")}>
            <Text style={[styles.linkBtnText, { color: season.mutedTextOnCard }]}>Just rate today quickly →</Text>
          </Pressable>
        </View>

        <Text style={[styles.sectionTitle, { color: season.headingText }]}>Anytime check-in</Text>
        <Pressable style={[styles.personalBtn, { backgroundColor: season.card }]} onPress={() => startCheckin("personal")}>
          <Text style={[styles.personalBtnText, { color: season.headingTextOnCard }]}>+ New personal check-in</Text>
        </Pressable>

        {orderedEntries.length > 0 ? (
          <>
            <Text style={[styles.sectionTitle, { color: season.headingText }]}>Today's check-ins</Text>
            <View style={{ gap: 10 }}>
              {visibleEntries.map((e) => (
                <Pressable
                  key={e.id}
                  onPress={() => router.push(`/day/${todayKey()}`)}
                  style={[styles.todayRow, { backgroundColor: `${season.card}CC`, borderColor: season.cardBorder }]}
                >
                  <View style={[styles.todayBadge, { backgroundColor: colorForRating(e.rating) }]}>
                    <Text style={styles.todayBadgeText}>{e.rating}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.todayLabelSmall, { color: season.mutedTextOnCard }]}>
                      {TIME_OF_DAY_LABEL[e.timeOfDay] || "Check-in"}
                    </Text>
                    <Text style={[styles.todayLabelBig, { color: season.headingTextOnCard }]}>{e.label}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
            {hiddenCount > 0 ? (
              <Pressable onPress={() => setShowAllCheckins(true)} style={styles.showMoreBtn}>
                <Text style={[styles.showMoreText, { color: season.leafPrimary }]}>Show {hiddenCount} more</Text>
                <ChevronDown size={15} color={season.leafPrimary} />
              </Pressable>
            ) : showAllCheckins && orderedEntries.length > COLLAPSED_COUNT ? (
              <Pressable onPress={() => setShowAllCheckins(false)} style={styles.showMoreBtn}>
                <Text style={[styles.showMoreText, { color: season.leafPrimary }]}>Show less</Text>
              </Pressable>
            ) : null}
          </>
        ) : null}

        <Text style={[styles.sectionTitle, { color: season.headingText }]}>Today's intentions</Text>
        <View style={[styles.intentionsCard, { backgroundColor: season.card }]}>
          {intentions.length === 0 && !addingIntention ? (
            <Text style={[styles.intentionsEmpty, { color: season.mutedTextOnCard }]}>
              A few small things you'd like today to include — totally optional.
            </Text>
          ) : (
            <View style={{ gap: 10 }}>
              {intentions.map((item) => (
                <View key={item.id} style={styles.intentionRow}>
                  <Pressable
                    onPress={() => handleToggleIntention(item.id)}
                    style={[
                      styles.intentionCheck,
                      { borderColor: season.forest, backgroundColor: item.done ? season.forest : "transparent" },
                    ]}
                  >
                    {item.done ? <Check size={13} color="#fff" /> : null}
                  </Pressable>
                  <Text
                    style={[
                      styles.intentionText,
                      { color: season.headingTextOnCard, opacity: item.done ? 0.5 : 1, textDecorationLine: item.done ? "line-through" : "none" },
                    ]}
                  >
                    {item.text}
                  </Text>
                  <Pressable onPress={() => handleRemoveIntention(item.id)} hitSlop={8}>
                    <XIcon size={14} color={season.mutedTextOnCard} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}

          {addingIntention ? (
            <View style={styles.intentionInputRow}>
              <TextInput
                value={newIntentionText}
                onChangeText={setNewIntentionText}
                placeholder="e.g. Take a short walk"
                placeholderTextColor={season.mutedTextOnCard}
                style={[styles.intentionInput, { color: season.headingTextOnCard, borderColor: season.cardBorder }]}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleAddIntention}
                onBlur={handleAddIntention}
              />
            </View>
          ) : (
            <Pressable onPress={() => setAddingIntention(true)} style={styles.addIntentionBtn}>
              <Plus size={15} color={season.leafPrimary} />
              <Text style={[styles.addIntentionText, { color: season.leafPrimary }]}>Add an intention</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: season.headingText, marginTop: 0, marginBottom: 0 }]}>A small practice</Text>
          <Pressable onPress={() => router.push("/practices")}>
            <Text style={[styles.seeAllText, { color: season.leafPrimary }]}>See all</Text>
          </Pressable>
        </View>
        <Pressable style={[styles.practiceCard, { backgroundColor: season.card }]} onPress={() => router.push({ pathname: "/breathe", params: { key: "breathe-quick" } })}>
          <View style={[styles.practiceIconWrap, { backgroundColor: `${season.forest}22` }]}>
            <Wind size={19} color={season.forest} />
          </View>
          <View>
            <Text style={[styles.practiceTitle, { color: season.headingTextOnCard }]}>Quick breath</Text>
            <Text style={[styles.practiceSub, { color: season.mutedTextOnCard }]}>10 breaths · about 2 min</Text>
          </View>
        </Pressable>
      </Animated.ScrollView>

      <CustomScrollbar
        scrollY={scrollY}
        contentHeight={contentH}
        viewportHeight={viewportH}
        topOffset={headerHeight}
        bottomOffset={100}
      />

      {/* Floating header — greeting sits above the scroll, a soft gradient fades
          in behind it once the person scrolls past the hero card so the greeting
          stays legible over content underneath. No native blur module needed. */}
      <View style={[styles.headerWrap, { height: headerHeight }]} pointerEvents="box-none">
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: headerOpacity }]}>
          <LinearGradient
            colors={[season.bgTop, `${season.bgTop}F2`, `${season.bgTop}00`]}
            locations={[0, 0.75, 1]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <SafeAreaView edges={["top"]} style={styles.headerContent}>
          <Text style={[styles.greeting, { color: season.headingText }]} numberOfLines={1}>{greetFull}</Text>
          <Text style={[styles.date, { color: season.headingText }]}>{dateLabel}</Text>
        </SafeAreaView>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { paddingHorizontal: 22, paddingBottom: 110 },
  headerWrap: {
    position: "absolute", top: 0, left: 0, right: 0, overflow: "hidden",
  },
  headerContent: { paddingHorizontal: 22, justifyContent: "flex-end", flex: 1, paddingBottom: 8 },
  greeting: { fontSize: 22, fontFamily: fonts.displaySemibold },
  date: { fontSize: 13, marginTop: 2, fontFamily: fonts.bodyBold, opacity: 0.85 },
  heroCard: { marginTop: 4, borderRadius: 26, padding: 20 },
  dayProgressWrap: { marginBottom: 18 },
  heroTitleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  heroTitle: { fontSize: 18, fontFamily: fonts.displaySemibold },
  heroBody: { fontSize: 13.5, lineHeight: 20, marginBottom: 16, fontFamily: fonts.bodyBold },
  primaryBtn: {
    borderRadius: 18, paddingVertical: 13, flexDirection: "row",
    alignItems: "center", justifyContent: "center", gap: 8,
  },
  primaryBtnText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 15 },
  linkBtn: { paddingTop: 10, alignItems: "center" },
  linkBtnText: { fontFamily: fonts.bodyBold, fontSize: 13 },
  sectionTitle: { marginTop: 22, fontFamily: fonts.displaySemibold, fontSize: 15, marginBottom: 10 },
  sectionHeaderRow: { marginTop: 22, marginBottom: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  seeAllText: { fontSize: 12.5, fontFamily: fonts.bodyBold },
  personalBtn: { borderRadius: 18, paddingVertical: 14, alignItems: "center" },
  personalBtnText: { fontFamily: fonts.bodyBold, fontSize: 14 },
  todayRow: {
    borderRadius: 18, padding: 13, flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1,
  },
  todayBadge: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  todayBadgeText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 15 },
  todayLabelSmall: { fontSize: 11, fontFamily: fonts.bodyExtraBold, textTransform: "uppercase", letterSpacing: 0.4 },
  todayLabelBig: { fontSize: 14, fontFamily: fonts.bodyBold, marginTop: 1 },
  showMoreBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4, paddingVertical: 12 },
  showMoreText: { fontSize: 13, fontFamily: fonts.bodyBold },
  practiceCard: { borderRadius: 20, padding: 16, flexDirection: "row", alignItems: "center", gap: 14 },
  practiceIconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  practiceTitle: { fontFamily: fonts.bodyBold, fontSize: 14 },
  practiceSub: { fontSize: 12.5, fontFamily: fonts.bodyBold, marginTop: 1 },
  intentionsCard: { borderRadius: 20, padding: 16 },
  intentionsEmpty: { fontSize: 13, fontFamily: fonts.bodySemibold, lineHeight: 19, opacity: 0.85 },
  intentionRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  intentionCheck: {
    width: 22, height: 22, borderRadius: 8, borderWidth: 1.5,
    alignItems: "center", justifyContent: "center",
  },
  intentionText: { flex: 1, fontSize: 14, fontFamily: fonts.bodyBold },
  intentionInputRow: { marginTop: 10 },
  intentionInput: {
    borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11,
    fontSize: 14, fontFamily: fonts.bodySemibold,
  },
  addIntentionBtn: {
    flexDirection: "row", alignItems: "center", gap: 6, justifyContent: "center",
    marginTop: 12, paddingVertical: 4,
  },
  addIntentionText: { fontSize: 13, fontFamily: fonts.bodyBold },
});
