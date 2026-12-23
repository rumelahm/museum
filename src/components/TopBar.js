import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft } from "lucide-react-native";
import { getSeasonalColors, fonts } from "../theme";

// Reads safe-area insets directly rather than relying on a parent SafeAreaView,
// so this component is correct wherever it's dropped in — this is what fixed
// the "back button too close to the notch" issue on Settings/Practices, which
// weren't wrapped in a SafeAreaView the way Home/Calendar/Gallery were.
export default function TopBar({ title, onBack, right }) {
  const season = getSeasonalColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.row, { paddingTop: insets.top + 10 }]}>
      <View style={styles.side}>
        {onBack ? (
          <Pressable onPress={onBack} style={[styles.backBtn, { backgroundColor: season.card }]} hitSlop={10}>
            <ChevronLeft size={19} color={season.forest} />
          </Pressable>
        ) : null}
      </View>
      <Text style={[styles.title, { color: season.headingText }]}>{title}</Text>
      <View style={styles.side}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  side: { width: 36 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  title: {
    fontFamily: fonts.displaySemibold,
    fontSize: 17,
  },
});
