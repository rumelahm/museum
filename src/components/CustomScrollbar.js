import React, { useRef, useState } from "react";
import { Animated, View, StyleSheet } from "react-native";
import { getSeasonalColors } from "../theme";

// A small green, rounded "bubbly" scroll indicator that overlays a ScrollView.
// Native scroll indicators can't be recolored (they only support default
// white/black/system tint), so this replaces it with a custom thumb driven
// by the same scroll position.
//
// Usage: wrap the ScrollView's content area, pass the Animated scroll value
// and layout measurements up via the provided handlers, e.g.
//
//   const scrollY = useRef(new Animated.Value(0)).current;
//   const [contentH, setContentH] = useState(1);
//   const [viewportH, setViewportH] = useState(1);
//   <View style={{ flex: 1 }}>
//     <Animated.ScrollView
//       onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
//       onContentSizeChange={(w, h) => setContentH(h)}
//       onLayout={(e) => setViewportH(e.nativeEvent.layout.height)}
//       scrollEventThrottle={16}
//       showsVerticalScrollIndicator={false}
//     >
//       ...
//     </Animated.ScrollView>
//     <CustomScrollbar scrollY={scrollY} contentHeight={contentH} viewportHeight={viewportH} />
//   </View>

export default function CustomScrollbar({ scrollY, contentHeight, viewportHeight, topOffset = 0, bottomOffset = 0 }) {
  const season = getSeasonalColors();
  const trackHeight = Math.max(viewportHeight - topOffset - bottomOffset, 1);
  const thumbHeight = Math.max((viewportHeight / Math.max(contentHeight, 1)) * trackHeight, 34);
  const maxScroll = Math.max(contentHeight - viewportHeight, 1);
  const maxThumbTravel = trackHeight - thumbHeight;

  const translateY = scrollY.interpolate({
    inputRange: [0, maxScroll],
    outputRange: [0, maxThumbTravel],
    extrapolate: "clamp",
  });

  if (contentHeight <= viewportHeight) return null; // nothing to scroll, no thumb needed

  return (
    <View style={[styles.track, { top: topOffset, bottom: bottomOffset }]} pointerEvents="none">
      <Animated.View
        style={[
          styles.thumb,
          {
            height: thumbHeight,
            backgroundColor: season.forest,
            transform: [{ translateY }],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    position: "absolute",
    right: 4,
    width: 5,
  },
  thumb: {
    width: 5,
    borderRadius: 3,
  },
});
