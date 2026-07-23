import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { useApp } from "../context/AppContext";

export default function AppButton({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = "primary",
  icon,
  compact = false,
  style,
}) {
  const { theme } = useApp();
  const isDisabled = disabled || loading;

  const variants = {
    primary: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
      textColor: "#FFFFFF",
    },
    secondary: {
      backgroundColor: theme.primarySoft,
      borderColor: theme.primarySoft,
      textColor: theme.primary,
    },
    outline: {
      backgroundColor: theme.surface,
      borderColor: theme.border,
      textColor: theme.text,
    },
    ghost: {
      backgroundColor: "transparent",
      borderColor: "transparent",
      textColor: theme.primary,
    },
    danger: {
      backgroundColor: theme.dangerSoft,
      borderColor: theme.dangerSoft,
      textColor: theme.danger,
    },
  };

  const selected = variants[variant] || variants.primary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={isDisabled}
      onPress={onPress}
      style={[{ opacity: isDisabled ? 0.48 : 1 }, style]}
    >
      {({ pressed }) => (
        <View
          style={{
            minHeight: compact ? 46 : 56,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            borderRadius: 14,
            paddingHorizontal: compact ? 14 : 20,
            borderWidth: 1,
            backgroundColor: selected.backgroundColor,
            borderColor: selected.borderColor,
            opacity: pressed && !isDisabled ? 0.9 : 1,
            elevation: variant === "primary" ? 3 : 0,
            shadowColor: variant === "primary" ? theme.primary : "transparent",
            shadowOpacity: variant === "primary" ? 0.25 : 0,
            shadowRadius: variant === "primary" ? 8 : 0,
            shadowOffset: { width: 0, height: variant === "primary" ? 4 : 0 },
          }}
        >
          {loading ? (
            <ActivityIndicator color={selected.textColor} />
          ) : (
            <>
              {icon ? <View style={{ marginRight: 8 }}>{icon}</View> : null}
              <Text
                style={{
                  color: selected.textColor,
                  fontSize: compact ? 14 : 16,
                  fontWeight: "800",
                }}
              >
                {title}
              </Text>
            </>
          )}
        </View>
      )}
    </Pressable>
  );
}
