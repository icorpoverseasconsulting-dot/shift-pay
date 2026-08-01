import { View } from "react-native";

import { useApp } from "../context/AppContext";

export default function Card({ children, style, padded = true }) {
  const { theme } = useApp();
  return (
    <View
      style={[
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderWidth: 1,
          borderRadius: 20,
          padding: padded ? 16 : 0,
          shadowColor: "#0B1220",
          shadowOpacity: theme.mode === "dark" ? 0.25 : 0.06,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 2,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
