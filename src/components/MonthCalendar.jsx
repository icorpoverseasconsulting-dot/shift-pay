import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";

import { toDateKey } from "../utils/formatters";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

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

function NavButton({ theme, icon, label, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 11,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.surfaceMuted,
        }}
      >
        <Ionicons name={icon} size={18} color={theme.text} />
      </View>
    </Pressable>
  );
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
  const [yearPickerOpen, setYearPickerOpen] = useState(false);

  const currentYear = new Date().getFullYear();
  const yearOptions = useMemo(() => {
    const years = [];
    for (let y = currentYear + 5; y >= currentYear - 30; y -= 1) {
      years.push(y);
    }
    return years;
  }, [currentYear]);

  function shiftMonth(delta) {
    onChangeMonth(new Date(year, month + delta, 1, 12, 0, 0, 0));
  }

  function selectYear(nextYear) {
    onChangeMonth(new Date(nextYear, month, 1, 12, 0, 0, 0));
    setYearPickerOpen(false);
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
          marginBottom: 8,
          paddingHorizontal: 2,
        }}
      >
        <View style={{ flexDirection: "row", gap: 6 }}>
          <NavButton
            theme={theme}
            icon="chevron-back"
            label="Previous month"
            onPress={() => shiftMonth(-1)}
          />
        </View>

        <View style={{ alignItems: "center", flex: 1, paddingHorizontal: 8 }}>
          <Text style={{ color: theme.text, fontSize: 17, fontWeight: "800" }}>
            {MONTH_NAMES[month]}
          </Text>
          <Pressable
            onPress={() => setYearPickerOpen(true)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Change year"
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 2,
                gap: 4,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 999,
                backgroundColor: theme.primarySoft,
              }}
            >
              <Text style={{ color: theme.primary, fontSize: 14, fontWeight: "800" }}>
                {year}
              </Text>
              <Ionicons name="caret-down" size={12} color={theme.primary} />
            </View>
          </Pressable>
        </View>

        <View style={{ flexDirection: "row", gap: 6 }}>
          <NavButton
            theme={theme}
            icon="chevron-forward"
            label="Next month"
            onPress={() => shiftMonth(1)}
          />
        </View>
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

      <Modal visible={yearPickerOpen} transparent animationType="fade">
        <Pressable
          style={{
            flex: 1,
            backgroundColor: theme.overlay,
            justifyContent: "center",
            padding: 24,
          }}
          onPress={() => setYearPickerOpen(false)}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: theme.surface,
              borderRadius: 20,
              maxHeight: 420,
              overflow: "hidden",
            }}
          >
            <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: theme.border }}>
              <Text style={{ color: theme.text, fontSize: 18, fontWeight: "900" }}>
                Select year
              </Text>
            </View>
            <ScrollView>
              {yearOptions.map((optionYear) => {
                const active = optionYear === year;
                return (
                  <Pressable
                    key={optionYear}
                    onPress={() => selectYear(optionYear)}
                    style={{
                      paddingVertical: 14,
                      paddingHorizontal: 18,
                      backgroundColor: active ? theme.primarySoft : "transparent",
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        color: active ? theme.primary : theme.text,
                        fontSize: 16,
                        fontWeight: active ? "900" : "600",
                      }}
                    >
                      {optionYear}
                    </Text>
                    {active ? (
                      <Ionicons name="checkmark" size={18} color={theme.primary} />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
