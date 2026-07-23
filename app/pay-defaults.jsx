import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";

import AppButton from "../src/components/AppButton";
import Card from "../src/components/Card";
import FormField from "../src/components/FormField";
import PageHeader from "../src/components/PageHeader";
import Screen from "../src/components/Screen";
import { useApp } from "../src/context/AppContext";
import { CURRENCIES } from "../src/utils/formatters";
import { useState } from "react";
import { Pressable } from "react-native";

export default function PayDefaultsScreen() {
  const { theme, settings, updateSettings } = useApp();
  const [currencyCode, setCurrencyCode] = useState(settings.currencyCode);
  const [currencySymbol, setCurrencySymbol] = useState(settings.currencySymbol);
  const [defaultHourlyRate, setDefaultHourlyRate] = useState(settings.defaultHourlyRate);
  const [defaultNightAllowance, setDefaultNightAllowance] = useState(settings.defaultNightAllowance);
  const [error, setError] = useState("");

  async function save() {
    if (defaultHourlyRate && Number(defaultHourlyRate) <= 0) {
      setError("Default hourly rate must be greater than 0 or left empty.");
      return;
    }
    if (Number(defaultNightAllowance || 0) < 0) {
      setError("Default allowance cannot be negative.");
      return;
    }
    await updateSettings({ currencyCode, currencySymbol, defaultHourlyRate, defaultNightAllowance });
    router.back();
  }

  return (
    <Screen>
      <PageHeader title="Pay defaults" subtitle="Used when starting a new calculation" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Text style={{ color: theme.text, fontSize: 14, fontWeight: "800", marginBottom: 10 }}>Currency</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {CURRENCIES.map((currency) => {
            const selected = currency.code === currencyCode;
            return (
              <Pressable
                key={currency.code}
                onPress={() => {
                  setCurrencyCode(currency.code);
                  setCurrencySymbol(currency.symbol);
                }}
                style={{
                  width: "31%",
                  minWidth: 96,
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: selected ? theme.primary : theme.border,
                  backgroundColor: selected ? theme.primarySoft : theme.surface,
                  padding: 13,
                }}
              >
                <Text style={{ color: selected ? theme.primary : theme.text, fontSize: 20, fontWeight: "900" }}>{currency.symbol}</Text>
                <Text style={{ color: theme.textSecondary, fontSize: 11, marginTop: 4 }}>{currency.code}</Text>
              </Pressable>
            );
          })}
        </View>

        <Card style={{ marginTop: 18 }}>
          <FormField
            label="Default hourly rate (optional)"
            value={defaultHourlyRate}
            onChangeText={setDefaultHourlyRate}
            keyboardType="decimal-pad"
            placeholder="Leave empty to enter each time"
            prefix={currencySymbol}
          />
          <FormField
            label="Default night-shift allowance"
            value={defaultNightAllowance}
            onChangeText={setDefaultNightAllowance}
            keyboardType="decimal-pad"
            placeholder="0.00"
            prefix={currencySymbol}
            helper="You can change this for any individual calculation."
          />
        </Card>

        {error ? (
          <View style={{ flexDirection: "row", gap: 8, backgroundColor: theme.dangerSoft, borderRadius: 14, padding: 12, marginTop: 14 }}>
            <Ionicons name="alert-circle-outline" size={19} color={theme.danger} />
            <Text style={{ flex: 1, color: theme.danger, fontSize: 12, lineHeight: 18 }}>{error}</Text>
          </View>
        ) : null}

        <AppButton title="Save Pay Defaults" onPress={save} style={{ marginTop: 18 }} />
      </ScrollView>
    </Screen>
  );
}
