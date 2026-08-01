import { Ionicons } from "@expo/vector-icons";
import { useMemo, useRef } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export default function MonthFilterStrip({
  theme,
  selectedMonth,
  onChangeMonth,
}) {
  const scrollRef = useRef(null);
  const year = selectedMonth.getFullYear();
  const activeMonth = selectedMonth.getMonth();

  const months = useMemo(
    () =>
      MONTH_SHORT.map((label, index) => ({
        label,
        index,
        date: new Date(year, index, 1, 12, 0, 0, 0),
      })),
    [year],
  );

  function shiftYear(delta) {
    onChangeMonth(new Date(year + delta, activeMonth, 1, 12, 0, 0, 0));
  }

  function selectMonth(index) {
    onChangeMonth(new Date(year, index, 1, 12, 0, 0, 0));
  }

  return (
    <View style={{ marginBottom: 14 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <Pressable
          onPress={() => shiftYear(-1)}
          hitSlop={8}
          accessibilityLabel="Previous year"
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.primarySoft,
            }}
          >
            <Ionicons name="chevron-back" size={18} color={theme.primary} />
          </View>
        </Pressable>

        <Text
          style={{
            flex: 1,
            textAlign: "center",
            color: theme.text,
            fontSize: 15,
            fontWeight: "800",
          }}
        >
          {year}
        </Text>

        <Pressable
          onPress={() => shiftYear(1)}
          hitSlop={8}
          accessibilityLabel="Next year"
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.primarySoft,
            }}
          >
            <Ionicons name="chevron-forward" size={18} color={theme.primary} />
          </View>
        </Pressable>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Pressable
          onPress={() => {
            const next = activeMonth === 0 ? 11 : activeMonth - 1;
            const nextYear = activeMonth === 0 ? year - 1 : year;
            onChangeMonth(new Date(nextYear, next, 1, 12, 0, 0, 0));
          }}
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={20} color={theme.primary} />
        </Pressable>

        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 8,
            gap: 8,
            alignItems: "center",
          }}
          style={{ flex: 1 }}
        >
          {months.map((item) => {
            const active = item.index === activeMonth;
            return (
              <Pressable
                key={item.label}
                onPress={() => selectMonth(item.index)}
                style={{
                  minWidth: 52,
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: 12,
                  backgroundColor: active ? theme.primary : theme.surfaceMuted,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: active ? "#FFFFFF" : theme.textSecondary,
                    fontSize: 13,
                    fontWeight: "800",
                  }}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Pressable
          onPress={() => {
            const next = activeMonth === 11 ? 0 : activeMonth + 1;
            const nextYear = activeMonth === 11 ? year + 1 : year;
            onChangeMonth(new Date(nextYear, next, 1, 12, 0, 0, 0));
          }}
          hitSlop={8}
        >
          <Ionicons name="chevron-forward" size={20} color={theme.primary} />
        </Pressable>
      </View>
    </View>
  );
}
