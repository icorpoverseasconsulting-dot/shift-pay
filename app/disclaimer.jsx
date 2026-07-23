import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View } from "react-native";

import Card from "../src/components/Card";
import PageHeader from "../src/components/PageHeader";
import Screen from "../src/components/Screen";
import { useApp } from "../src/context/AppContext";

const items = [
  ["Planning estimate only", "ShiftPay calculates an estimate from the values and rules you enter. It is not a payslip, payroll service, or guarantee of payment."],
  ["Rules differ", "Overtime, breaks, allowances, rounding, holidays, and minimum-pay rules vary by employer, contract, industry, and location."],
  ["Taxes and deductions", "Estimated totals do not include tax, retirement contributions, insurance, loans, benefits, or other payroll deductions."],
  ["Confirm the result", "Use your employment agreement, official timesheet, payslip, employer, union, accountant, or qualified local adviser when accuracy matters."],
];

export default function DisclaimerScreen() {
  const { theme } = useApp();
  return (
    <Screen>
      <PageHeader title="Calculation disclaimer" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <View style={{ alignItems: "center", paddingVertical: 12 }}>
          <View style={{ width: 64, height: 64, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: theme.warningSoft }}>
            <Ionicons name="warning-outline" size={32} color={theme.warning} />
          </View>
          <Text style={{ color: theme.text, fontSize: 24, fontWeight: "900", textAlign: "center", marginTop: 15 }}>Understand your estimate</Text>
          <Text style={{ color: theme.textSecondary, fontSize: 14, lineHeight: 21, textAlign: "center", marginTop: 7 }}>
            ShiftPay is designed to help with personal planning, not to replace official payroll information.
          </Text>
        </View>

        <View style={{ gap: 12, marginTop: 14 }}>
          {items.map(([title, description]) => (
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
