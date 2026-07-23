import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { Pressable, Text, View } from "react-native";

import { toDateKey } from "../utils/formatters";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function buildMonthCells(year, month) {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < startOffset; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day, 12, 0, 0, 0));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function MonthCalendar({
  theme,
  visibleMonth,
  selectedDateKey,
  onChangeMonth,
  onSelectDate,
}) {
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const todayKey = toDateKey(new Date());
  const cells = useMemo(() => buildMonthCells(year, month), [year, month]);
  const monthLabel = visibleMonth.toLocaleDateString([], {
    month: "long",
    year: "numeric",
  });

  function shiftMonth(delta) {
    onChangeMonth(new Date(year, month + delta, 1, 12, 0, 0, 0));
  }

  return (
    <View
      style={{
        backgroundColor: theme.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: theme.border,
        paddingHorizontal: 10,
        paddingTop: 12,
        paddingBottom: 8,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
          paddingHorizontal: 2,
        }}
      >
        <Pressable
          onPress={() => shiftMonth(-1)}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          hitSlop={10}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.surfaceMuted,
            }}
          >
            <Ionicons name="chevron-back" size={20} color={theme.text} />
          </View>
        </Pressable>

        <Text style={{ color: theme.text, fontSize: 17, fontWeight: "800" }}>
          {monthLabel}
        </Text>

        <Pressable
          onPress={() => shiftMonth(1)}
          accessibilityRole="button"
          accessibilityLabel="Next month"
          hitSlop={10}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.surfaceMuted,
            }}
          >
            <Ionicons name="chevron-forward" size={20} color={theme.text} />
          </View>
        </Pressable>
      </View>

      <View style={{ flexDirection: "row", marginBottom: 6 }}>
        {WEEKDAYS.map((day) => (
          <View key={day} style={{ flex: 1, alignItems: "center", paddingVertical: 4 }}>
            <Text
              style={{
                color: theme.textMuted,
                fontSize: 12,
                fontWeight: "700",
              }}
            >
              {day}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {cells.map((date, index) => {
          if (!date) {
            return <View key={`empty-${index}`} style={{ width: "14.285%", height: 46 }} />;
          }

          const key = toDateKey(date);
          const selected = key === selectedDateKey;
          const isToday = key === todayKey;

          return (
            <View
              key={key}
              style={{
                width: "14.285%",
                height: 46,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Pressable
                onPress={() => onSelectDate(key, date)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={date.toLocaleDateString([], {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              >
                <View
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: selected ? theme.primary : "transparent",
                    borderWidth: !selected && isToday ? 1.5 : 0,
                    borderColor: theme.primary,
                  }}
                >
                  <Text
                    style={{
                      color: selected ? "#FFFFFF" : theme.text,
                      fontSize: 15,
                      fontWeight: selected || isToday ? "800" : "600",
                    }}
                  >
                    {date.getDate()}
                  </Text>
                </View>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}
