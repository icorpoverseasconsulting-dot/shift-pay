import { Text } from "react-native";

import { useApp } from "../context/AppContext";

export default function SectionTitle({ children, style }) {
  const { theme } = useApp();
  return (
    <Text
      style={[
        {
          color: theme.textMuted,
          fontSize: 11,
          fontWeight: "800",
          letterSpacing: 1,
          textTransform: "uppercase",
          marginTop: 24,
          marginBottom: 8,
          marginLeft: 2,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
