import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

import { useApp } from "../context/AppContext";
import AppButton from "./AppButton";

export default function EmptyState({ icon = "time-outline", title, message, actionTitle, onAction }) {
  const { theme } = useApp();
  return (
    <View style={{ alignItems: "center", paddingHorizontal: 24, paddingVertical: 44 }}>
      <View style={{ width: 66, height: 66, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: theme.primarySoft }}>
        <Ionicons name={icon} size={30} color={theme.primary} />
      </View>
      <Text style={{ color: theme.text, fontSize: 20, fontWeight: "800", marginTop: 18, textAlign: "center" }}>
        {title}
      </Text>
      <Text style={{ color: theme.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 8, textAlign: "center" }}>
        {message}
      </Text>
      {actionTitle ? (
        <AppButton title={actionTitle} onPress={onAction} compact style={{ marginTop: 20, minWidth: 170 }} />
      ) : null}
    </View>
  );
}
