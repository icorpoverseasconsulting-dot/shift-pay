import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View } from "react-native";

import Card from "../src/components/Card";
import PageHeader from "../src/components/PageHeader";
import Screen from "../src/components/Screen";
import { useApp } from "../src/context/AppContext";

const sections = [
  ["Data stored on your device", "Shift inputs, results, settings, onboarding status, and the development Pro entitlement are stored locally on your device. ShiftPay does not require an account for its core features."],
  ["Advertising", "The free version uses Google Mobile Ads. The included project uses Google test ad identifiers during development and requests non-personalized ads. Google’s consent flow may appear where legally required."],
  ["Sharing", "When you choose Share Estimate, Android opens the system share sheet. ShiftPay does not automatically send your calculation anywhere."],
  ["Deleting data", "You can delete individual calculations from History or clear all calculation history from Settings. Uninstalling the app also removes its local app data unless Android restores a backup."],
  ["Production release", "Before publishing, replace this in-app notice with your final hosted privacy policy URL, business contact, production AdMob identifiers, and any disclosures required by the services you enable."],
];

export default function PrivacyScreen() {
  const { theme } = useApp();
  return (
    <Screen>
      <PageHeader title="Privacy policy" subtitle="Development version" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <View style={{ flexDirection: "row", gap: 12, backgroundColor: theme.successSoft, borderRadius: 18, padding: 16 }}>
          <Ionicons name="shield-checkmark-outline" size={27} color={theme.success} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.text, fontSize: 16, fontWeight: "900" }}>Offline-first by design</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 4 }}>
              The calculator and saved history work without creating a ShiftPay account.
            </Text>
          </View>
        </View>

        <View style={{ gap: 12, marginTop: 16 }}>
          {sections.map(([title, description]) => (
            <Card key={title}>
              <Text style={{ color: theme.text, fontSize: 15, fontWeight: "800" }}>{title}</Text>
              <Text style={{ color: theme.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 6 }}>{description}</Text>
            </Card>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
