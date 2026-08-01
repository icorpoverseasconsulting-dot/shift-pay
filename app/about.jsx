import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View } from "react-native";

import Card from "../src/components/Card";
import PageHeader from "../src/components/PageHeader";
import Screen from "../src/components/Screen";
import { useApp } from "../src/context/AppContext";

export default function AboutScreen() {
  const { theme } = useApp();
  return (
    <Screen>
      <PageHeader title="About ShiftPay" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <View style={{ alignItems: "center", paddingVertical: 20 }}>
          <View
            style={{
              width: 78,
              height: 78,
              borderRadius: 26,
              backgroundColor: theme.primarySoft,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="wallet-outline" size={40} color={theme.primary} />
          </View>
          <Text style={{ color: theme.text, fontSize: 28, fontWeight: "900", marginTop: 15 }}>
            ShiftPay
          </Text>
          <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: 4 }}>
            Version 2.0.0
          </Text>
        </View>

        <Card style={{ borderRadius: 20 }}>
          <Text style={{ color: theme.text, fontSize: 16, fontWeight: "900" }}>
            Built for shift workers
          </Text>
          <Text style={{ color: theme.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 7 }}>
            ShiftPay is an offline shift earnings tracker. Calculate hourly, daily, or weekly
            pay, then follow your totals with charts, reports, and local exports.
          </Text>
        </Card>

        <Card style={{ marginTop: 12, borderRadius: 20 }}>
          <Text style={{ color: theme.text, fontSize: 15, fontWeight: "800" }}>
            Included in this release
          </Text>
          {[
            "Hourly, daily, and weekly pay types",
            "Automatic and manual overtime",
            "Earnings dashboard with charts",
            "Swipeable shift history",
            "CSV and PDF export",
            "Lifetime statistics",
            "Light, dark, and system appearance",
            "Test AdMob banner and interstitial placements",
            "One-time Pro entitlement structure",
          ].map((item) => (
            <View key={item} style={{ flexDirection: "row", gap: 9, marginTop: 11 }}>
              <Ionicons name="checkmark-circle" size={18} color={theme.success} />
              <Text style={{ flex: 1, color: theme.textSecondary, fontSize: 13, lineHeight: 19 }}>
                {item}
              </Text>
            </View>
          ))}
        </Card>

        <Text
          style={{
            color: theme.textMuted,
            fontSize: 11,
            lineHeight: 17,
            textAlign: "center",
            marginTop: 18,
          }}
        >
          Made with React Native, Expo, JavaScript, and Expo Router.
        </Text>
      </ScrollView>
    </Screen>
  );
}
