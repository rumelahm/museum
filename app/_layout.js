import React, { useCallback, useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useFonts, Fredoka_600SemiBold, Fredoka_700Bold } from "@expo-google-fonts/fredoka";
import { Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold } from "@expo-google-fonts/nunito";
import { View } from "react-native";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded || fontError) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    // Native splash stays visible during this — no flash of unstyled text.
    return null;
  }

  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, gestureEnabled: true, gestureResponseDistance: 120 }}>
        <Stack.Screen name="index" options={{ gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
        <Stack.Screen name="checkin" options={{ presentation: "modal" }} />
        <Stack.Screen name="reveal" options={{ presentation: "modal" }} />
        <Stack.Screen name="quick-rate" options={{ presentation: "modal" }} />
        <Stack.Screen name="breathe" options={{ presentation: "modal" }} />
        <Stack.Screen name="gratitude" options={{ presentation: "modal" }} />
        <Stack.Screen name="bodyscan" options={{ presentation: "modal" }} />
        <Stack.Screen name="grounding" options={{ presentation: "modal" }} />
        <Stack.Screen name="pmr" options={{ presentation: "modal" }} />
        <Stack.Screen name="wimhof" options={{ presentation: "modal" }} />
        <Stack.Screen name="practices" options={{ presentation: "card" }} />
        <Stack.Screen name="deeper" options={{ presentation: "modal" }} />
        <Stack.Screen name="name-prompt" options={{ gestureEnabled: false }} />
        <Stack.Screen name="day/[date]" options={{ presentation: "card" }} />
      </Stack>
    </View>
  );
}
