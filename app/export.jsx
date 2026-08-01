import { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";

import AppButton from "../src/components/AppButton";
import Card from "../src/components/Card";
import PageHeader from "../src/components/PageHeader";
import Screen from "../src/components/Screen";
import { useApp } from "../src/context/AppContext";
import {
  exportShiftsCsv,
  exportShiftsPdf,
  shareTextReport,
} from "../src/services/export";

export default function ExportScreen() {
  const { theme, shifts, settings } = useApp();
  const currency = settings.currencySymbol || "₹";
  const [busy, setBusy] = useState("");

  async function run(action, key) {
    if (shifts.length === 0) {
      Alert.alert("Nothing to export", "Calculate at least one shift first.");
      return;
    }
    setBusy(key);
    try {
      await action();
    } catch (error) {
      Alert.alert("Export failed", error?.message || "Unable to export on this device.");
    } finally {
      setBusy("");
    }
  }

  return (
    <Screen>
      <PageHeader title="Export" subtitle="Share offline CSV, PDF, or text reports" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Card style={{ borderRadius: 20 }}>
          <Text style={{ color: theme.text, fontSize: 16, fontWeight: "900" }}>
            {shifts.length} saved {shifts.length === 1 ? "shift" : "shifts"}
          </Text>
          <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: 6, lineHeight: 19 }}>
            Exports stay on your device. Nothing is uploaded to a server.
          </Text>
          <View style={{ gap: 10, marginTop: 18 }}>
            <AppButton
              title="Export CSV"
              loading={busy === "csv"}
              onPress={() => run(() => exportShiftsCsv(shifts), "csv")}
            />
            <AppButton
              title="Export PDF"
              variant="secondary"
              loading={busy === "pdf"}
              onPress={() => run(() => exportShiftsPdf(shifts, currency), "pdf")}
            />
            <AppButton
              title="Share Report"
              variant="outline"
              loading={busy === "share"}
              onPress={() => run(() => shareTextReport(shifts, currency), "share")}
            />
          </View>
        </Card>
      </ScrollView>
    </Screen>
  );
}
