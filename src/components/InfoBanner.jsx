import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

import { useApp } from "../context/AppContext";

const variants = {
  info: (theme) => ({
    backgroundColor: theme.primarySoft,
    icon: "information-circle-outline",
    iconColor: theme.primary,
  }),
  warning: (theme) => ({
    backgroundColor: theme.warningSoft,
    icon: "warning-outline",
    iconColor: theme.warning,
  }),
};

export default function InfoBanner({ children, variant = "info", style }) {
  const { theme } = useApp();
  const selected = variants[variant](theme);

  return (
    <View
      style={[
        {
          flexDirection: "row",
          gap: 10,
          alignItems: "flex-start",
          backgroundColor: selected.backgroundColor,
          borderRadius: 14,
          padding: 13,
        },
        style,
      ]}
    >
      <Ionicons name={selected.icon} size={20} color={selected.iconColor} />
      <Text style={{ flex: 1, color: theme.textSecondary, fontSize: 12, lineHeight: 18 }}>
        {children}
      </Text>
    </View>
  );
}
