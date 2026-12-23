import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Tabs } from "expo-router";
import { Home, Calendar, Image as ImageIcon, Settings } from "lucide-react-native";
import { getSeasonalColors, fonts } from "../../src/theme";

const TAB_CONFIG = [
  { name: "index", label: "Today", Icon: Home },
  { name: "calendar", label: "Calendar", Icon: Calendar },
  { name: "gallery", label: "Gallery", Icon: ImageIcon },
  { name: "settings", label: "Settings", Icon: Settings },
];

// Fully custom tab bar, solid (no glass/blur) — reverted per feedback.
// Floats via absolute positioning so it overlays content instead of
// reserving its own layout row (that reserved space was the earlier
// "white rectangle" bug).
function CustomTabBar({ state, navigation }) {
  const season = getSeasonalColors();
  return (
    <View style={styles.tabBarWrap} pointerEvents="box-none">
      <View style={[styles.tabBar, { backgroundColor: season.card }]}>
        {state.routes.map((route, index) => {
          const config = TAB_CONFIG.find((t) => t.name === route.name);
          if (!config) return null;
          const focused = state.index === index;
          const Icon = config.Icon;
          const iconColor = focused ? "#FFFFFF" : season.mutedTextOnCard;
          return (
            <Pressable
              key={route.key}
              onPress={() => navigation.navigate(route.name)}
              style={[
                styles.tabItem,
                focused && { backgroundColor: season.forest },
              ]}
            >
              <Icon size={19} color={iconColor} strokeWidth={focused ? 2.4 : 2} />
              <Text
                numberOfLines={1}
                style={[
                  styles.tabLabel,
                  { color: focused ? "#FFFFFF" : season.mutedTextOnCard },
                ]}
              >
                {config.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: "transparent" } }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="calendar" />
      <Tabs.Screen name="gallery" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingBottom: 30,
    paddingTop: 10,
  },
  tabBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderRadius: 28,
    paddingVertical: 8,
    paddingHorizontal: 6,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  tabItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 11,
    paddingHorizontal: 4,
    borderRadius: 22,
  },
  tabLabel: {
    fontSize: 11.5,
    fontFamily: fonts.bodyBold,
  },
});
