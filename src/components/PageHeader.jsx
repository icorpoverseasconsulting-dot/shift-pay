import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { useApp } from "../context/AppContext";

export default function PageHeader({ title, subtitle, back = true, right }) {
  const { theme } = useApp();
  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingTop: 6,
        paddingBottom: 14,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
        backgroundColor: theme.surface,
      }}
    >
      {back ? (
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={10}
          style={({ pressed }) => ({
            width: 42,
            height: 42,
            borderRadius: 14,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: pressed ? theme.surfaceStrong : theme.surfaceMuted,
          })}
        >
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </Pressable>
      ) : null}

      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.text, fontSize: 20, fontWeight: "800" }}>
          {title}
        </Text>
        {subtitle ? (
          <Text
            numberOfLines={1}
            style={{ color: theme.textSecondary, fontSize: 13, marginTop: 2 }}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right || null}
    </View>
  );
}
