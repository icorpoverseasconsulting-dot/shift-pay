import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

import { useApp } from "../context/AppContext";

export default function SettingRow({
  icon,
  title,
  subtitle,
  value,
  onPress,
  danger = false,
  titleColor,
  iconColor,
  iconBackgroundColor,
  showChevron = true,
  style,
}) {
  const { theme } = useApp();
  const resolvedIconColor = iconColor || (danger ? theme.danger : theme.primary);
  const resolvedTitleColor = titleColor || (danger ? theme.danger : theme.text);
  const resolvedIconBackground =
    iconBackgroundColor || (danger ? theme.dangerSoft : theme.primarySoft);

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      style={({ pressed }) => [
        {
          backgroundColor: pressed && onPress ? theme.surfaceMuted : "transparent",
        },
        style,
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 14,
          paddingVertical: 13,
          minHeight: 64,
        }}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: resolvedIconBackground,
            marginRight: 12,
            flexShrink: 0,
          }}
        >
          <Ionicons name={icon} size={20} color={resolvedIconColor} />
        </View>

        <View style={{ flex: 1, minWidth: 0, paddingRight: 10 }}>
          <Text
            numberOfLines={2}
            style={{
              color: resolvedTitleColor,
              fontSize: 15,
              fontWeight: "700",
              lineHeight: 20,
            }}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={{
                color: theme.textSecondary,
                fontSize: 12,
                marginTop: 3,
                lineHeight: 17,
              }}
            >
              {subtitle}
            </Text>
          ) : null}
          {value ? (
            <Text
              numberOfLines={1}
              style={{
                color: theme.primary,
                fontSize: 13,
                marginTop: 4,
                fontWeight: "700",
              }}
            >
              {value}
            </Text>
          ) : null}
        </View>

        {onPress && showChevron ? (
          <View
            style={{
              width: 20,
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
