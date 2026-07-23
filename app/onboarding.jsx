import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";

import AppButton from "../src/components/AppButton";
import Card from "../src/components/Card";
import Screen from "../src/components/Screen";
import { useApp } from "../src/context/AppContext";

const benefits = [
  {
    icon: "time-outline",
    title: "Any shift pattern",
    description: "Day, evening, and overnight shifts with unpaid breaks.",
  },
  {
    icon: "trending-up-outline",
    title: "Flexible overtime",
    description: "Set regular hours, overtime rates, and a second overtime tier.",
  },
  {
    icon: "phone-portrait-outline",
    title: "Private and offline",
    description: "Your calculations and history stay on your device.",
  },
];

export default function OnboardingScreen() {
  const { theme, completeOnboarding } = useApp();

  async function finish() {
    await completeOnboarding();
    router.replace("/(tabs)/calculator");
  }

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 18, paddingTop: 22, paddingBottom: 30 }}
      >
        <View style={{ flex: 1, justifyContent: "space-between" }}>
          <View>
            <View
              style={{
                width: 70,
                height: 70,
                borderRadius: 24,
                backgroundColor: theme.primarySoft,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="stopwatch-outline" size={36} color={theme.primary} />
            </View>
            <Text
              style={{
                color: theme.text,
                fontSize: 36,
                lineHeight: 43,
                fontWeight: "900",
                marginTop: 26,
              }}
            >
              Know what every shift is worth.
            </Text>
            <Text
              style={{
                color: theme.textSecondary,
                fontSize: 17,
                lineHeight: 26,
                marginTop: 12,
              }}
            >
              ShiftPay estimates regular pay, overtime, breaks, and allowances in seconds.
            </Text>

            <Card style={{ marginTop: 28 }}>
              {benefits.map((item, index) => (
                <View
                  key={item.title}
                  style={{
                    flexDirection: "row",
                    gap: 12,
                    paddingVertical: 12,
                    borderBottomWidth: index === benefits.length - 1 ? 0 : 1,
                    borderBottomColor: theme.border,
                  }}
                >
                  <View
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 13,
                      backgroundColor: theme.primarySoft,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons name={item.icon} size={20} color={theme.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.text, fontSize: 15, fontWeight: "800" }}>
                      {item.title}
                    </Text>
                    <Text style={{ color: theme.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 3 }}>
                      {item.description}
                    </Text>
                  </View>
                </View>
              ))}
            </Card>
          </View>

          <View style={{ marginTop: 34, paddingBottom: 6 }}>
            <AppButton title="Get Started" onPress={finish} />
            <Text
              style={{
                color: theme.textMuted,
                fontSize: 11,
                lineHeight: 17,
                textAlign: "center",
                marginTop: 13,
              }}
            >
              Estimates are for planning only. Always confirm final earnings with your employer or payslip.
            </Text>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}
