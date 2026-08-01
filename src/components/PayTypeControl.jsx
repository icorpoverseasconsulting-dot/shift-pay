import { Pressable, Text, View } from "react-native";

import { useApp } from "../context/AppContext";

const OPTIONS = [
  { key: "hourly", label: "Hourly" },
  { key: "daily", label: "Daily" },
  { key: "weekly", label: "Weekly" },
];

export default function PayTypeControl({ value, onChange }) {
  const { theme } = useApp();
  return (
    <View style={{ marginBottom: 14 }}>
      <Text
        style={{
          color: theme.textMuted,
          fontSize: 12,
          fontWeight: "700",
          marginBottom: 8,
        }}
      >
        Pay Type
      </Text>
      <View
        style={{
          flexDirection: "row",
          backgroundColor: theme.surfaceMuted,
          borderRadius: 14,
          padding: 4,
        }}
      >
        {OPTIONS.map((option) => {
          const active = value === option.key;
          return (
            <Pressable
              key={option.key}
              onPress={() => onChange(option.key)}
              style={{
                flex: 1,
                minHeight: 40,
                borderRadius: 11,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: active ? theme.primary : "transparent",
              }}
            >
              <Text
                style={{
                  color: active ? "#FFFFFF" : theme.textSecondary,
                  fontSize: 13,
                  fontWeight: "800",
                }}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
