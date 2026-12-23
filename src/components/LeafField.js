import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Dimensions, Easing } from "react-native";
import Svg, { Path } from "react-native-svg";
import { getSeasonalColors } from "../theme";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

// A simple, recognizable leaf silhouette — pointed tip, rounded lobes, small
// stem notch — matching the splash screen's hero leaf shape.
function LeafShape({ size, color }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 120">
      <Path
        d="M50 6
           C 78 22, 92 52, 78 78
           C 68 96, 56 106, 50 114
           C 44 106, 32 96, 22 78
           C 8 52, 22 22, 50 6
           Z"
        fill={color}
        opacity={0.85}
      />
      <Path d="M50 16 L50 108" stroke="#00000018" strokeWidth={2} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

// Each leaf gets its own motion "personality" — sway width, rotation range,
// starting angle, spin direction and speed, and easing character. Generated
// fresh for every fall (not just once), so a leaf's motion keeps changing
// across loops instead of repeating the same rotation forever.
function makeMotionProfile() {
  const swayStyle = Math.random();
  const spinDirection = Math.random() > 0.5 ? 1 : -1;
  const spinStyle = Math.random();
  // Rotation total varies wildly: some leaves barely turn, some do a lazy
  // half-spin, some tumble through multiple full rotations — this is the
  // main thing that was making every leaf look the same.
  const totalRotation =
    spinStyle < 0.25 ? 10 + Math.random() * 20 :        // barely rotates
    spinStyle < 0.6 ? 60 + Math.random() * 120 :        // gentle tumble
    spinStyle < 0.85 ? 220 + Math.random() * 260 :      // one-ish full spin
    400 + Math.random() * 500;                           // multiple spins

  const startAngle = -30 + Math.random() * 60; // varied starting tilt, not all near 0

  return {
    swayWidth: swayStyle < 0.3 ? 6 + Math.random() * 8 : swayStyle < 0.7 ? 20 + Math.random() * 20 : 34 + Math.random() * 24,
    swaySegments: Math.random() > 0.5 ? 3 : 5, // some drift in one smooth arc, others in a few small zigzags
    rotateFrom: startAngle,
    rotateTo: startAngle + spinDirection * totalRotation,
    easing: Math.random() > 0.5 ? Easing.inOut(Easing.sin) : Easing.inOut(Easing.quad),
  };
}

function FallingLeaf({ initialDelay, duration, left, size, color, opacity }) {
  const translateY = useRef(new Animated.Value(-60)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const [profile, setProfile] = useState(() => makeMotionProfile());

  useEffect(() => {
    let cancelled = false;

    function fall(delay, fallDuration, currentProfile) {
      if (cancelled) return;
      translateY.setValue(-60);
      translateX.setValue(0);
      rotate.setValue(0);

      const swaySteps = currentProfile.swaySegments;
      const swaySequence = [];
      for (let i = 0; i < swaySteps; i++) {
        const target = i % 2 === 0 ? currentProfile.swayWidth : -currentProfile.swayWidth * 0.7;
        swaySequence.push(
          Animated.timing(translateX, {
            toValue: i === swaySteps - 1 ? 0 : target,
            duration: fallDuration / swaySteps,
            delay: i === 0 ? delay : 0,
            easing: currentProfile.easing,
            useNativeDriver: true,
          })
        );
      }

      Animated.parallel([
        Animated.timing(translateY, {
          toValue: SCREEN_H + 60,
          duration: fallDuration,
          delay,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.sequence(swaySequence),
        Animated.timing(rotate, { toValue: 1, duration: fallDuration, delay, easing: Easing.linear, useNativeDriver: true }),
      ]).start(({ finished }) => {
        if (finished && !cancelled) {
          // Fresh motion profile + re-randomized gap and duration on every
          // pass, so a leaf's rotation and sway keep changing over time
          // instead of repeating the same pattern on every loop.
          const nextProfile = makeMotionProfile();
          setProfile(nextProfile);
          fall(1200 + Math.random() * 6000, 11000 + Math.random() * 11000, nextProfile);
        }
      });
    }

    fall(initialDelay, duration, profile);
    return () => { cancelled = true; };
  }, []);

  const rotateInterpolate = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: [`${profile.rotateFrom}deg`, `${profile.rotateTo}deg`],
  });

  return (
    <Animated.View
      style={{
        position: "absolute",
        left,
        top: 0,
        opacity,
        transform: [{ translateY }, { translateX }, { rotate: rotateInterpolate }],
      }}
    >
      <LeafShape size={size} color={color} />
    </Animated.View>
  );
}

export default function LeafField({ density = 10, opacityBoost = 0 }) {
  const season = getSeasonalColors();
  const leaves = useMemo(
    () =>
      Array.from({ length: density }).map((_, i) => ({
        id: i,
        left: Math.random() * (SCREEN_W - 30),
        initialDelay: Math.random() * 9000,
        duration: 11000 + Math.random() * 11000,
        size: 12 + Math.random() * 18,
        opacity: 0.2 + Math.random() * 0.24 + opacityBoost,
        color: Math.random() > 0.5 ? season.leafPrimary : season.leafSecondary,
      })),
    [density, opacityBoost]
  );

  return (
    <Animated.View pointerEvents="none" style={{ position: "absolute", inset: 0 }}>
      {leaves.map((lf) => (
        <FallingLeaf key={lf.id} {...lf} />
      ))}
    </Animated.View>
  );
}
