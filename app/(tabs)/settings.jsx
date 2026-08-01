import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Alert, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Card from "../../src/components/Card";
import Screen from "../../src/components/Screen";
import SettingRow from "../../src/components/SettingRow";
import { useApp } from "../../src/context/AppContext";

function SectionLabel({ children, theme, first = false }) {
  return (
    <Text
      style={{
        color: theme.textMuted,
        fontSize: 11,
        fontWeight: "800",
        letterSpacing: 1.1,
        textTransform: "uppercase",
        marginTop: first ? 22 : 24,
        marginBottom: 10,
        marginLeft: 4,
      }}
    >
      {children}
    </Text>
  );
}

function SettingsDivider({ theme }) {
  return (
    <View
      style={{
        height: 1,
        backgroundColor: theme.border,
        marginLeft: 66,
      }}
    />
  );
}

function SettingsCard({ children, theme, style }) {
  return (
    <Card
      padded={false}
      style={[
        {
          borderRadius: 20,
          overflow: "hidden",
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderWidth: 1,
        },
        style,
      ]}
    >
      {children}
    </Card>
  );
}

export default function SettingsScreen() {
  const { theme, settings, shifts, clearShifts, isPro } = useApp();
  const insets = useSafeAreaInsets();

  function confirmClear() {
    if (shifts.length === 0) {
      Alert.alert("History is empty", "There are no saved shifts to remove.");
      return;
    }
    Alert.alert(
      "Clear all shifts?",
      "This permanently removes every saved shift from this device.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Clear", style: "destructive", onPress: clearShifts },
      ],
    );
  }

  const appearanceLabel =
    settings.themeMode === "system"
      ? "System"
      : settings.themeMode === "dark"
        ? "Dark"
        : "Light";

  return (
    <Screen edges={["top", "left", "right"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 10,
          paddingBottom: 32 + insets.bottom + 58,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 2 }}>
          <View style={{ flex: 1, paddingRight: 14 }}>
            <Text
              style={{
                color: theme.text,
                fontSize: 30,
                fontWeight: "900",
                letterSpacing: -0.5,
              }}
            >
              Settings
            </Text>
            <Text
              style={{
                color: theme.textSecondary,
                fontSize: 14,
                lineHeight: 20,
                marginTop: 6,
              }}
            >
              Defaults, statistics, and exports for your earnings tracker.
            </Text>
          </View>
        </View>

        <SectionLabel theme={theme} first>
          Pay preferences
        </SectionLabel>
        <SettingsCard theme={theme}>
          <SettingRow
            icon="cash-outline"
            title="Pay defaults"
            subtitle="Currency, hourly rate, and allowance"
            value={settings.currencyCode}
            onPress={() => router.push("/pay-defaults")}
          />
          <SettingsDivider theme={theme} />
          <SettingRow
            icon="trending-up-outline"
            title="Overtime rules"
            subtitle="Regular hours and overtime multipliers"
            value={`${settings.overtimeMultiplier}x`}
            onPress={() => router.push("/overtime-rules")}
          />
          <SettingsDivider theme={theme} />
          <SettingRow
            icon="color-palette-outline"
            title="Appearance"
            subtitle="Use system, light, or dark mode"
            value={appearanceLabel}
            onPress={() => router.push("/appearance")}
          />
        </SettingsCard>

        <SectionLabel theme={theme}>Insights</SectionLabel>
        <SettingsCard theme={theme}>
          <SettingRow
            icon="stats-chart-outline"
            title="Statistics"
            subtitle="Lifetime shifts, hours, and top OT"
            onPress={() => router.push("/statistics")}
          />
          <SettingsDivider theme={theme} />
          <SettingRow
            icon="share-outline"
            title="Export"
            subtitle="CSV, PDF, or share report"
            onPress={() => router.push("/export")}
          />
        </SettingsCard>

        <SectionLabel theme={theme}>ShiftPay Pro</SectionLabel>
        <SettingsCard
          theme={theme}
          style={{
            backgroundColor: isPro ? theme.successSoft : theme.primarySoft,
            borderColor: isPro ? "#CDEBD8" : "#D6E8FF",
          }}
        >
          <SettingRow
            icon={isPro ? "checkmark-circle" : "diamond-outline"}
            title={isPro ? "Pro is active" : "Remove ads and unlock full history"}
            subtitle={
              isPro
                ? "All Pro features are enabled on this device."
                : "One-time purchase structure is ready for Play Billing configuration."
            }
            onPress={() => router.push("/pro")}
            iconBackgroundColor={isPro ? theme.surface : "#FFFFFF"}
            iconColor={isPro ? theme.success : theme.primary}
          />
          <SettingsDivider theme={theme} />
          <SettingRow
            icon={isPro ? "settings-outline" : "arrow-forward-circle-outline"}
            title={isPro ? "Manage Pro" : "Explore Pro"}
            onPress={() => router.push("/pro")}
            iconBackgroundColor={isPro ? theme.surface : "#FFFFFF"}
          />
        </SettingsCard>

        <SectionLabel theme={theme}>Data</SectionLabel>
        <SettingsCard theme={theme}>
          <SettingRow
            icon="trash-outline"
            title="Clear all shifts"
            subtitle={`${shifts.length} saved ${
              shifts.length === 1 ? "shift" : "shifts"
            }`}
            danger
            onPress={confirmClear}
          />
        </SettingsCard>

        <SectionLabel theme={theme}>About and legal</SectionLabel>
        <SettingsCard theme={theme}>
          <SettingRow
            icon="warning-outline"
            title="Calculation disclaimer"
            onPress={() => router.push("/disclaimer")}
          />
          <SettingsDivider theme={theme} />
          <SettingRow
            icon="shield-checkmark-outline"
            title="Privacy policy"
            onPress={() => router.push("/privacy")}
          />
          <SettingsDivider theme={theme} />
          <SettingRow
            icon="information-circle-outline"
            title="About ShiftPay"
            subtitle="2.0.0"
            onPress={() => router.push("/about")}
          />
        </SettingsCard>
      </ScrollView>
    </Screen>
  );
}
