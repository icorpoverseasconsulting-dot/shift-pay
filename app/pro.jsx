import { Ionicons } from "@expo/vector-icons";
import { Alert, ScrollView, Text, View } from "react-native";

import AppButton from "../src/components/AppButton";
import Card from "../src/components/Card";
import PageHeader from "../src/components/PageHeader";
import Screen from "../src/components/Screen";
import { FREE_HISTORY_LIMIT, useApp } from "../src/context/AppContext";

const features = [
  { icon: "ban-outline", title: "No advertisements", description: "Remove banner and interstitial ads throughout ShiftPay." },
  { icon: "infinite-outline", title: "Full calculation history", description: `View all saved calculations instead of the latest ${FREE_HISTORY_LIMIT}.` },
  { icon: "sparkles-outline", title: "Future Pro improvements", description: "The entitlement structure is ready for future exports and advanced reports." },
];

export default function ProScreen() {
  const { theme, isPro, setProStatus } = useApp();

  async function toggleDevelopmentPro() {
    await setProStatus(!isPro);
    Alert.alert(isPro ? "Pro preview disabled" : "Pro preview enabled", isPro ? "Ads and the free history limit are active again." : "Ads are hidden and full history is available on this device.");
  }

  function restorePurchase() {
    Alert.alert(
      "Play Billing configuration required",
      "Restore purchases will become active after you create the one-time product in Google Play Console and connect the production billing service.",
    );
  }

  return (
    <Screen>
      <PageHeader title="ShiftPay Pro" subtitle="One-time upgrade structure" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Card style={{ backgroundColor: isPro ? theme.successSoft : theme.primary }}>
          <View style={{ width: 58, height: 58, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: isPro ? theme.surface : "rgba(255,255,255,0.16)" }}>
            <Ionicons name={isPro ? "checkmark-circle" : "diamond-outline"} size={31} color={isPro ? theme.success : "#FFFFFF"} />
          </View>
          <Text style={{ color: isPro ? theme.text : "#FFFFFF", fontSize: 27, fontWeight: "900", marginTop: 18 }}>
            {isPro ? "Pro is active" : "A cleaner, unlimited ShiftPay"}
          </Text>
          <Text style={{ color: isPro ? theme.textSecondary : "rgba(255,255,255,0.82)", fontSize: 14, lineHeight: 21, marginTop: 8 }}>
            {isPro ? "This development device currently has the Pro entitlement." : "Remove ads and keep access to your complete shift calculation history."}
          </Text>
        </Card>

        <View style={{ marginTop: 18, gap: 12 }}>
          {features.map((feature) => (
            <Card key={feature.title}>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <View style={{ width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: theme.primarySoft }}>
                  <Ionicons name={feature.icon} size={21} color={theme.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.text, fontSize: 15, fontWeight: "800" }}>{feature.title}</Text>
                  <Text style={{ color: theme.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 3 }}>{feature.description}</Text>
                </View>
              </View>
            </Card>
          ))}
        </View>

        {__DEV__ ? (
          <View style={{ marginTop: 20 }}>
            <AppButton
              title={isPro ? "Disable Pro Preview" : "Enable Pro Preview"}
              onPress={toggleDevelopmentPro}
              variant={isPro ? "outline" : "primary"}
            />
            <Text style={{ color: theme.textMuted, fontSize: 11, lineHeight: 17, textAlign: "center", marginTop: 9 }}>
              Development-only entitlement simulator. It is automatically excluded from production behavior.
            </Text>
          </View>
        ) : (
          <Card style={{ marginTop: 20, backgroundColor: theme.warningSoft }}>
            <Text style={{ color: theme.text, fontSize: 14, fontWeight: "800" }}>Production purchase not configured</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 5 }}>
              Add the final Play Console product ID and billing provider before publishing the paid upgrade.
            </Text>
          </Card>
        )}

        <AppButton title="Restore Purchase" onPress={restorePurchase} variant="ghost" compact style={{ marginTop: 8 }} />

        <Text style={{ color: theme.textMuted, fontSize: 11, lineHeight: 17, textAlign: "center", marginTop: 12 }}>
          The app’s core calculator, overtime rules, sharing, and the latest {FREE_HISTORY_LIMIT} calculations remain available without Pro.
        </Text>
      </ScrollView>
    </Screen>
  );
}
