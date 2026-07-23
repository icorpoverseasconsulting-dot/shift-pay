import { ActivityIndicator, Text, View } from "react-native";

import { useApp } from "../context/AppContext";

export default function LoadingScreen() {
  const { theme } = useApp();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: theme.background }}>
      <ActivityIndicator size="large" color={theme.primary} />
      <Text style={{ color: theme.textSecondary, marginTop: 12 }}>Preparing ShiftPay…</Text>
    </View>
  );
}
