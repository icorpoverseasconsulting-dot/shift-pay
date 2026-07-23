import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

import { useApp } from "../context/AppContext";

export default function PickerField({
  label,
  value,
  onPress,
  icon = "time-outline",
  error,
  compact = false,
  style,
}) {
  const { theme } = useApp();
  return (
    <View style={[{ flex: 1, minWidth: 0 }, style]}>
      {label ? (
        <Text
          style={{
            color: theme.text,
            fontSize: 14,
            fontWeight: "700",
            marginBottom: 8,
          }}
        >
          {label}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label ? `${label}, ${value}` : value}
        onPress={onPress}
        style={({ pressed }) => ({
          minHeight: compact ? 52 : 56,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: error ? theme.danger : theme.border,
          backgroundColor: pressed ? theme.surfaceMuted : theme.surface,
        })}
      >
        <View
          style={{
            minHeight: compact ? 52 : 56,
            paddingHorizontal: compact ? 12 : 14,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Ionicons
            name={icon}
            size={compact ? 18 : 19}
            color={theme.primary}
            style={{ marginRight: compact ? 8 : 10 }}
          />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              numberOfLines={1}
              style={{
                color: theme.text,
                fontSize: compact ? 14 : 16,
                fontWeight: "700",
              }}
            >
              {value}
            </Text>
            {!compact ? (
              <Text style={{ color: theme.textMuted, fontSize: 11, marginTop: 2 }}>
                Tap to change
              </Text>
            ) : null}
          </View>
          <Ionicons
            name="chevron-down"
            size={compact ? 16 : 18}
            color={theme.textMuted}
          />
        </View>
      </Pressable>
      {error ? (
        <Text style={{ color: theme.danger, fontSize: 12, marginTop: 6 }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
