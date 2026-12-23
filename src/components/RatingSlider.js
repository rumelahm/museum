import React, { useRef, useState } from "react";
import { View, StyleSheet, PanResponder } from "react-native";

// A custom-built discrete slider (no native dependency). Built to replace
// @react-native-community/slider, which hit a real codegen/build
// incompatibility on this React Native + Xcode combination — a known,
// reported issue on the library's own GitHub, not something specific to
// this project.
//
// Uses the touch's absolute position within the track (measured via
// pageX/locationX at gesture time) rather than relative deltas from
// gesture start — this avoids a real bug the first version had, where
// touching anywhere off the thumb's exact center (which the hitSlop
// deliberately invites) caused the first move event's delta to jump,
// snapping the value to the minimum on nearly every touch.
export default function RatingSlider({
  minimumValue = 1,
  maximumValue = 10,
  step = 1,
  value,
  onValueChange,
  minimumTrackTintColor = "#8FB88A",
  maximumTrackTintColor = "#E0E0E0",
  thumbTintColor = "#8FB88A",
  style,
}) {
  const [trackWidth, setTrackWidth] = useState(0);
  const trackLayoutRef = useRef({ x: 0, width: 0 });
  const thumbSize = 26;

  const valueToRatio = (v) => (v - minimumValue) / (maximumValue - minimumValue);

  const xToValue = (localX) => {
    const width = trackLayoutRef.current.width;
    if (width <= 0) return value;
    const ratio = Math.max(0, Math.min(1, localX / width));
    const raw = minimumValue + ratio * (maximumValue - minimumValue);
    const stepped = Math.round(raw / step) * step;
    return Math.max(minimumValue, Math.min(maximumValue, stepped));
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        // locationX here is relative to the track View itself (since the
        // responder is attached to the track, not just the thumb), so this
        // is already the correct absolute position — no delta math needed.
        const localX = evt.nativeEvent.locationX;
        const newValue = xToValue(localX);
        if (newValue !== value) onValueChange(newValue);
      },
      onPanResponderMove: (evt) => {
        const localX = evt.nativeEvent.locationX;
        const newValue = xToValue(localX);
        if (newValue !== value) onValueChange(newValue);
      },
    })
  ).current;

  const ratio = valueToRatio(value);
  const thumbCenterX = ratio * trackWidth;

  return (
    <View
      style={[styles.wrap, style]}
      onLayout={(e) => {
        const { width } = e.nativeEvent.layout;
        trackLayoutRef.current = { x: 0, width };
        setTrackWidth(width);
      }}
      // Responder lives on the whole track, not just the small thumb — this
      // means tapping anywhere on the track (not just precisely on the
      // thumb) immediately jumps the value there, which is both more
      // reliable and matches how native sliders actually behave.
      {...panResponder.panHandlers}
      hitSlop={{ top: 14, bottom: 14 }}
    >
      <View style={[styles.track, { backgroundColor: maximumTrackTintColor }]} />
      <View style={[styles.fill, { width: thumbCenterX, backgroundColor: minimumTrackTintColor }]} />
      <View
        style={[
          styles.thumb,
          {
            left: thumbCenterX - thumbSize / 2,
            backgroundColor: thumbTintColor,
            width: thumbSize,
            height: thumbSize,
            borderRadius: thumbSize / 2,
          },
        ]}
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 40, justifyContent: "center" },
  track: {
    position: "absolute",
    left: 0, right: 0,
    height: 6, borderRadius: 3,
  },
  fill: {
    position: "absolute",
    left: 0,
    height: 6, borderRadius: 3,
  },
  thumb: {
    position: "absolute",
    top: "50%",
    marginTop: -13,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});
