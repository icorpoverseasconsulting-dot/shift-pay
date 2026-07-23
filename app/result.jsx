import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Alert, ScrollView, Share, Text, View } from "react-native";

import BannerAdSlot from "../src/ads/BannerAdSlot";
import AppButton from "../src/components/AppButton";
import Card from "../src/components/Card";
import EmptyState from "../src/components/EmptyState";
import PageHeader from "../src/components/PageHeader";
import Screen from "../src/components/Screen";
import { useApp } from "../src/context/AppContext";
import {
  formatDate,
  formatHours,
  formatMoney,
  formatTime,
  fromDateKey,
  fromTimeString,
} from "../src/utils/formatters";

function BreakdownRow({ label, detail, value, theme, strong = false }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", paddingVertical: 11 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.text, fontSize: 14, fontWeight: strong ? "800" : "600" }}>{label}</Text>
        {detail ? <Text style={{ color: theme.textSecondary, fontSize: 11, marginTop: 3 }}>{detail}</Text> : null}
      </View>
      <Text style={{ color: strong ? theme.primary : theme.text, fontSize: strong ? 17 : 14, fontWeight: strong ? "900" : "700" }}>{value}</Text>
    </View>
  );
}

export default function ResultScreen() {
  const params = useLocalSearchParams();
  const id = typeof params.id === "string" ? params.id : "";
  const { theme, getCalculation, deleteCalculation } = useApp();
  const item = getCalculation(id);

  if (!item) {
    return (
      <Screen>
        <PageHeader title="Shift result" />
        <Card style={{ margin: 16 }}>
          <EmptyState
            icon="alert-circle-outline"
            title="Calculation not found"
            message="This result may have been removed from your device."
            actionTitle="Create a new shift"
            onAction={() => router.replace("/(tabs)/calculator")}
          />
        </Card>
      </Screen>
    );
  }

  const { input, result } = item;
  const currency = input.currencySymbol || "₹";
  const dateText =
    input.useDateRange && input.rangeEndDate && input.rangeEndDate !== item.date
      ? `${formatDate(fromDateKey(item.date))} to ${formatDate(fromDateKey(input.rangeEndDate))}`
      : formatDate(fromDateKey(item.date));

  async function shareResult() {
    const lines = [
      `ShiftPay estimate — ${item.label}`,
      `${dateText}, ${formatTime(fromTimeString(input.startTime))}–${formatTime(fromTimeString(input.endTime))}`,
      `Paid hours: ${formatHours(result.paidHours)}`,
      `Regular pay: ${formatMoney(result.regularPay, currency)}`,
      `Overtime pay: ${formatMoney(result.overtimePay, currency)}`,
      result.nightAllowance > 0 ? `Allowance: ${formatMoney(result.nightAllowance, currency)}` : null,
      `Estimated total: ${formatMoney(result.totalPay, currency)}`,
      "Estimate only. Confirm final earnings with your employer or payslip.",
    ].filter(Boolean);

    await Share.share({ message: lines.join("\n") });
  }

  function confirmDelete() {
    Alert.alert("Delete calculation?", "This result will be permanently removed from your history.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteCalculation(item.id);
          router.replace("/(tabs)/history");
        },
      },
    ]);
  }

  return (
    <Screen>
      <PageHeader title="Shift result" subtitle={item.label} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Card style={{ backgroundColor: theme.primary }}>
          <Text style={{ color: "rgba(255,255,255,0.78)", fontSize: 12, fontWeight: "800", letterSpacing: 0.8, textTransform: "uppercase" }}>
            Estimated earnings
          </Text>
          <Text style={{ color: "#FFFFFF", fontSize: 40, fontWeight: "900", marginTop: 7 }}>
            {formatMoney(result.totalPay, currency)}
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
            <View style={{ backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 999, paddingHorizontal: 11, paddingVertical: 7 }}>
              <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "700" }}>{formatHours(result.paidHours)} paid</Text>
            </View>
            <View style={{ backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 999, paddingHorizontal: 11, paddingVertical: 7 }}>
              <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "700" }}>{formatHours(result.overtimeHours)} overtime</Text>
            </View>
            {result.crossesMidnight ? (
              <View style={{ backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 999, paddingHorizontal: 11, paddingVertical: 7 }}>
                <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "700" }}>Overnight</Text>
              </View>
            ) : null}
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={{ color: theme.text, fontSize: 16, fontWeight: "900" }}>Shift summary</Text>
          <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 12 }} />
          <BreakdownRow label="Date" value={dateText} theme={theme} />
          <BreakdownRow
            label="Shift time"
            detail={result.crossesMidnight ? "Ends the following day" : null}
            value={`${formatTime(fromTimeString(input.startTime))} – ${formatTime(fromTimeString(input.endTime))}`}
            theme={theme}
          />
          <BreakdownRow label="Gross duration" value={formatHours(result.grossHours)} theme={theme} />
          <BreakdownRow label="Unpaid break" value={formatHours(result.breakMinutes / 60)} theme={theme} />
          <BreakdownRow label="Paid duration" value={formatHours(result.paidHours)} theme={theme} strong />
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={{ color: theme.text, fontSize: 16, fontWeight: "900" }}>Pay breakdown</Text>
          <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 12 }} />
          <BreakdownRow
            label="Regular pay"
            detail={`${formatHours(result.regularHours)} × ${formatMoney(result.hourlyRate, currency)}`}
            value={formatMoney(result.regularPay, currency)}
            theme={theme}
          />
          <BreakdownRow
            label="Overtime tier 1"
            detail={`${formatHours(result.overtimeTierOneHours)} × ${input.overtimeMultiplier}× rate`}
            value={formatMoney(result.overtimeTierOnePay, currency)}
            theme={theme}
          />
          {result.overtimeTierTwoHours > 0 ? (
            <BreakdownRow
              label="Overtime tier 2"
              detail={`${formatHours(result.overtimeTierTwoHours)} × ${input.secondTierMultiplier}× rate`}
              value={formatMoney(result.overtimeTierTwoPay, currency)}
              theme={theme}
            />
          ) : null}
          {result.nightAllowance > 0 ? (
            <BreakdownRow label="Night allowance" value={formatMoney(result.nightAllowance, currency)} theme={theme} />
          ) : null}
          <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 8 }} />
          <BreakdownRow label="Estimated total" value={formatMoney(result.totalPay, currency)} theme={theme} strong />
        </Card>

        <BannerAdSlot />

        <View style={{ gap: 10 }}>
          <AppButton
            title="Share Estimate"
            onPress={shareResult}
            icon={<Ionicons name="share-social-outline" size={20} color="#FFFFFF" />}
          />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <AppButton
              title="Edit"
              onPress={() => router.replace({ pathname: "/(tabs)/calculator", params: { edit: item.id } })}
              variant="outline"
              compact
              style={{ flex: 1 }}
              icon={<Ionicons name="create-outline" size={18} color={theme.text} />}
            />
            <AppButton
              title="New Shift"
              onPress={() => router.replace("/(tabs)/calculator")}
              variant="secondary"
              compact
              style={{ flex: 1 }}
              icon={<Ionicons name="add" size={18} color={theme.primary} />}
            />
          </View>
          <AppButton title="Delete Result" onPress={confirmDelete} variant="danger" compact />
        </View>

        <View style={{ flexDirection: "row", gap: 9, backgroundColor: theme.warningSoft, borderRadius: 14, padding: 13, marginTop: 16 }}>
          <Ionicons name="information-circle-outline" size={20} color={theme.warning} />
          <Text style={{ flex: 1, color: theme.textSecondary, fontSize: 12, lineHeight: 18 }}>
            This is an estimate before taxes, deductions, bonuses, and employer-specific payroll rules.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}
