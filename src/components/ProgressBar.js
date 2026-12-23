import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { getSeasonalColors, fonts } from "../theme";

// A bubbly, rounded percentage progress bar. Used for "how far through the
// day/month are we" style displays — purely a time-based fraction, not tied
// to check-ins or tasks.
export default function ProgressBar({ percent, label }) {
  const season = getSeasonalColors();
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <View style={styles.wrap}>
      {label ? (
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: season.headingText }]}>{label}</Text>
          <Text style={[styles.percent, { color: season.leafPrimary }]}>{Math.round(clamped)}%</Text>
        </View>
      ) : null}
      <View style={[styles.track, { backgroundColor: `${season.headingText}22` }]}>
        <View
          style={[
            styles.fill,
            { width: `${clamped}%`, backgroundColor: season.leafPrimary },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "100%" },
  labelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 8 },
  label: { fontSize: 13, fontFamily: fonts.bodyBold, opacity: 0.85 },
  percent: { fontSize: 15, fontFamily: fonts.displaySemibold },
  track: {
    height: 14,
    borderRadius: 10,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 10,
  },
});
