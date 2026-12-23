import React, { useRef } from "react";
import { View, Text, StyleSheet, Modal, Pressable, ScrollView } from "react-native";
import { getSeasonalColors, fonts } from "../theme";

const ITEM_HEIGHT = 44;
const HOURS_12 = Array.from({ length: 12 }, (_, i) => (i === 0 ? 12 : i)); // 12,1,2...11
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

function Wheel({ items, selectedValue, onSelect, formatLabel }) {
  const season = getSeasonalColors();
  const scrollRef = useRef(null);
  const index = items.indexOf(selectedValue);

  function handleScrollEnd(e) {
    const y = e.nativeEvent.contentOffset.y;
    const idx = Math.round(y / ITEM_HEIGHT);
    const clamped = Math.max(0, Math.min(items.length - 1, idx));
    onSelect(items[clamped]);
  }

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.wheel}
      contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
      showsVerticalScrollIndicator={false}
      snapToInterval={ITEM_HEIGHT}
      decelerationRate="fast"
      contentOffset={{ y: index * ITEM_HEIGHT, x: 0 }}
      onMomentumScrollEnd={handleScrollEnd}
    >
      {items.map((item) => (
        <View key={item} style={styles.wheelItem}>
          <Text
            style={[
              styles.wheelText,
              { color: item === selectedValue ? season.forest : season.mutedTextOnCard },
              item === selectedValue && styles.wheelTextActive,
            ]}
          >
            {formatLabel ? formatLabel(item) : item}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

// A fully custom, no-native-dependency time picker — three wheels (hour,
// minute, AM/PM) rendered as scrollable lists, since native date/time
// picker components carry the same Expo Go compatibility risk seen with
// other native modules in this project.
export default function TimePickerModal({ visible, hour24, minute, onCancel, onConfirm }) {
  const season = getSeasonalColors();

  const initialAmPm = hour24 >= 12 ? "PM" : "AM";
  const initialHour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;

  const [hour12, setHour12] = React.useState(initialHour12);
  const [min, setMin] = React.useState(minute);
  const [ampm, setAmpm] = React.useState(initialAmPm);

  React.useEffect(() => {
    if (visible) {
      setHour12(hour24 % 12 === 0 ? 12 : hour24 % 12);
      setMin(minute);
      setAmpm(hour24 >= 12 ? "PM" : "AM");
    }
  }, [visible]);

  function confirm() {
    let h24 = hour12 % 12;
    if (ampm === "PM") h24 += 12;
    onConfirm(h24, min);
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: season.card }]}>
          <Text style={[styles.title, { color: season.headingTextOnCard }]}>Reminder time</Text>

          <View style={styles.wheelsRow}>
            <View style={[styles.selectionHighlight, { borderColor: `${season.forest}55`, top: ITEM_HEIGHT }]} pointerEvents="none" />
            <Wheel items={HOURS_12} selectedValue={hour12} onSelect={setHour12} />
            <Text style={[styles.colon, { color: season.headingTextOnCard }]}>:</Text>
            <Wheel
              items={MINUTES}
              selectedValue={min}
              onSelect={setMin}
              formatLabel={(m) => (m < 10 ? `0${m}` : `${m}`)}
            />
            <Wheel items={["AM", "PM"]} selectedValue={ampm} onSelect={setAmpm} />
          </View>

          <View style={styles.actionsRow}>
            <Pressable onPress={onCancel} style={styles.cancelBtn}>
              <Text style={[styles.cancelText, { color: season.mutedTextOnCard }]}>Cancel</Text>
            </Pressable>
            <Pressable onPress={confirm} style={[styles.confirmBtn, { backgroundColor: season.forest }]}>
              <Text style={styles.confirmText}>Set time</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "#00000066", alignItems: "center", justifyContent: "center", padding: 24 },
  sheet: { width: "100%", maxWidth: 340, borderRadius: 24, padding: 22 },
  title: { fontSize: 17, fontFamily: fonts.displaySemibold, textAlign: "center", marginBottom: 16 },
  wheelsRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    height: ITEM_HEIGHT * 3, position: "relative",
  },
  wheel: { width: 64 },
  wheelItem: { height: ITEM_HEIGHT, alignItems: "center", justifyContent: "center" },
  wheelText: { fontSize: 17, fontFamily: fonts.bodyBold },
  wheelTextActive: { fontSize: 20, fontFamily: fonts.displaySemibold },
  colon: { fontSize: 20, fontFamily: fonts.displayBold, marginHorizontal: 2 },
  selectionHighlight: {
    position: "absolute",
    left: 20, right: 20,
    height: ITEM_HEIGHT,
    borderTopWidth: 1.5, borderBottomWidth: 1.5,
  },
  actionsRow: { flexDirection: "row", gap: 10, marginTop: 20 },
  cancelBtn: { flex: 1, paddingVertical: 13, alignItems: "center" },
  cancelText: { fontFamily: fonts.bodyBold, fontSize: 14.5 },
  confirmBtn: { flex: 1, borderRadius: 14, paddingVertical: 13, alignItems: "center" },
  confirmText: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 14.5 },
});
