import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ScrollView, Switch, Text, View } from "react-native";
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
  const [secondTierEnabled, setSecondTierEnabled] = useState(settings.secondTierEnabled);
  const [secondTierAfterHours, setSecondTierAfterHours] = useState(settings.secondTierAfterHours);
  const [secondTierMultiplier, setSecondTierMultiplier] = useState(settings.secondTierMultiplier);
  const [errors, setErrors] = useState({});

  async function save() {
    const nextErrors = {};
    const regular = Number(regularHoursLimit);
    const overtime = Number(overtimeMultiplier);
    const threshold = Number(secondTierAfterHours);
    const secondMultiplier = Number(secondTierMultiplier);

    if (!Number.isFinite(regular) || regular <= 0 || regular > 24) nextErrors.regularHoursLimit = "Enter a value between 0 and 24.";
    if (!Number.isFinite(overtime) || overtime < 1) nextErrors.overtimeMultiplier = "Multiplier must be at least 1.";
    if (secondTierEnabled && (!Number.isFinite(threshold) || threshold <= regular || threshold > 24)) nextErrors.secondTierAfterHours = "Must be greater than regular hours and no more than 24.";
    if (secondTierEnabled && (!Number.isFinite(secondMultiplier) || secondMultiplier < 1)) nextErrors.secondTierMultiplier = "Multiplier must be at least 1.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    await updateSettings({ regularHoursLimit, overtimeMultiplier, secondTierEnabled, secondTierAfterHours, secondTierMultiplier });
    router.back();
  }

  return (
    <Screen>
      <PageHeader title="Overtime rules" subtitle="Configure your usual pay policy" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <View style={{ flexDirection: "row", gap: 9, backgroundColor: theme.warningSoft, borderRadius: 14, padding: 13, marginBottom: 14 }}>
          <Ionicons name="warning-outline" size={20} color={theme.warning} />
          <Text style={{ flex: 1, color: theme.textSecondary, fontSize: 12, lineHeight: 18 }}>
            Overtime rules vary by employer and location. Enter the rules that apply to you rather than treating these defaults as legal advice.
          </Text>
        </View>

        <Card>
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

          <View style={{ height: 1, backgroundColor: theme.border, marginBottom: 16 }} />
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: secondTierEnabled ? 16 : 0 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontSize: 14, fontWeight: "800" }}>Second overtime tier</Text>
              <Text style={{ color: theme.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 3 }}>Apply a higher rate after a later number of paid hours.</Text>
            </View>
            <Switch
              value={secondTierEnabled}
              onValueChange={setSecondTierEnabled}
              trackColor={{ false: theme.surfaceStrong, true: theme.primarySoft }}
              thumbColor={secondTierEnabled ? theme.primary : theme.textMuted}
            />
          </View>

          {secondTierEnabled ? (
            <>
              <FormField
                label="Second tier starts after"
                value={secondTierAfterHours}
                onChangeText={setSecondTierAfterHours}
                keyboardType="decimal-pad"
                suffix="paid hours"
                error={errors.secondTierAfterHours}
              />
              <FormField
                label="Second-tier multiplier"
                value={secondTierMultiplier}
                onChangeText={setSecondTierMultiplier}
                keyboardType="decimal-pad"
                suffix="× hourly rate"
                error={errors.secondTierMultiplier}
              />
            </>
          ) : null}
        </Card>

        <AppButton title="Save Overtime Rules" onPress={save} style={{ marginTop: 18 }} />
      </ScrollView>
    </Screen>
  );
}
