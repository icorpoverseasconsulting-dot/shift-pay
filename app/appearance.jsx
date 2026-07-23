import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

import AppButton from "../src/components/AppButton";
import PageHeader from "../src/components/PageHeader";
import Screen from "../src/components/Screen";
import { useApp } from "../src/context/AppContext";
import { useState } from "react";

const options = [
  { value: "system", title: "Use system setting", icon: "phone-portrait-outline", description: "Follow your phone’s light or dark appearance." },
  { value: "light", title: "Light", icon: "sunny-outline", description: "Always use the light ShiftPay theme." },
  { value: "dark", title: "Dark", icon: "moon-outline", description: "Always use the dark ShiftPay theme." },
];

export default function AppearanceScreen() {
  const { theme, settings, updateSettings } = useApp();
  const [selected, setSelected] = useState(settings.themeMode);

  async function save() {
    await updateSettings({ themeMode: selected });
    router.back();
  }

  return (
    <Screen>
      <PageHeader title="Appearance" subtitle="Choose how ShiftPay looks" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <View style={{ gap: 12 }}>
          {options.map((option) => {
            const active = selected === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => setSelected(option.value)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 13,
                  padding: 16,
                  borderRadius: 18,
                  borderWidth: 1.5,
                  borderColor: active ? theme.primary : theme.border,
                  backgroundColor: active ? theme.primarySoft : theme.surface,
                }}
              >
                <View style={{ width: 44, height: 44, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: active ? theme.surface : theme.surfaceMuted }}>
                  <Ionicons name={option.icon} size={22} color={active ? theme.primary : theme.textSecondary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.text, fontSize: 15, fontWeight: "800" }}>{option.title}</Text>
                  <Text style={{ color: theme.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 3 }}>{option.description}</Text>
                </View>
                <Ionicons name={active ? "radio-button-on" : "radio-button-off"} size={23} color={active ? theme.primary : theme.textMuted} />
              </Pressable>
            );
          })}
        </View>
        <AppButton title="Save Appearance" onPress={save} style={{ marginTop: 20 }} />
      </ScrollView>
    </Screen>
  );
}
