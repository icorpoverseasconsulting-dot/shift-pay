import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useState } from "react";

import AppButton from "../src/components/AppButton";
import Card from "../src/components/Card";
import FormField from "../src/components/FormField";
import PageHeader from "../src/components/PageHeader";
import Screen from "../src/components/Screen";
import { useApp } from "../src/context/AppContext";

export default function OvertimeRulesScreen() {
  const { theme, settings, updateSettings } = useApp();
  const [regularHoursLimit, setRegularHoursLimit] = useState(settings.regularHoursLimit);
  const [overtimeMultiplier, setOvertimeMultiplier] = useState(settings.overtimeMultiplier);
  const [errors, setErrors] = useState({});

  async function save() {
    const nextErrors = {};
    const regular = Number(regularHoursLimit);
    const overtime = Number(overtimeMultiplier);

    if (!Number.isFinite(regular) || regular <= 0 || regular > 24) {
      nextErrors.regularHoursLimit = "Enter a value between 0 and 24.";
    }
    if (!Number.isFinite(overtime) || overtime < 1) {
      nextErrors.overtimeMultiplier = "Multiplier must be at least 1.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    await updateSettings({
      regularHoursLimit,
      overtimeMultiplier,
      secondTierEnabled: false,
    });
    router.back();
  }

  return (
    <Screen>
      <PageHeader title="Overtime rules" subtitle="Configure your usual pay policy" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      >
        <View
          style={{
            flexDirection: "row",
            gap: 9,
            backgroundColor: theme.warningSoft,
            borderRadius: 14,
            padding: 13,
            marginBottom: 14,
          }}
        >
          <Ionicons name="warning-outline" size={20} color={theme.warning} />
          <Text style={{ flex: 1, color: theme.textSecondary, fontSize: 12, lineHeight: 18 }}>
            Hours beyond your regular limit are paid at the overtime multiplier. Enter the
            rule that applies to you.
          </Text>
        </View>

        <Card style={{ borderRadius: 20 }}>
          <FormField
            label="Regular hours per shift"
            value={regularHoursLimit}
            onChangeText={setRegularHoursLimit}
            keyboardType="decimal-pad"
            suffix="hours"
            error={errors.regularHoursLimit}
          />
          <FormField
            label="Overtime multiplier"
            value={overtimeMultiplier}
            onChangeText={setOvertimeMultiplier}
            keyboardType="decimal-pad"
            suffix="× hourly rate"
            error={errors.overtimeMultiplier}
          />
        </Card>

        <AppButton title="Save Overtime Rules" onPress={save} style={{ marginTop: 18 }} />
      </ScrollView>
    </Screen>
  );
}
