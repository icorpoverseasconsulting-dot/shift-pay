import { Text, View } from "react-native";

import { useApp } from "../context/AppContext";
import { formatHours, formatMoney } from "../utils/formatters";
import Card from "./Card";

export default function LiveSummaryCard({
  title = "Today's Summary",
  regularHours = 0,
  overtimeHours = 0,
  estimatedEarnings = 0,
  currency = "₹",
}) {
  const { theme } = useApp();

  return (
    <Card
      style={{
        marginTop: 14,
        borderRadius: 20,
        backgroundColor: theme.primarySoft,
        borderColor: theme.primarySoft,
      }}
    >
      <Text
        style={{
          color: theme.primary,
          fontSize: 12,
          fontWeight: "800",
          letterSpacing: 0.6,
          textTransform: "uppercase",
        }}
      >
        {title}
      </Text>
      <View
        style={{
          flexDirection: "row",
          marginTop: 14,
          gap: 10,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.textMuted, fontSize: 11, fontWeight: "700" }}>
            Regular Hours
          </Text>
          <Text
            style={{
              color: theme.text,
              fontSize: 18,
              fontWeight: "900",
              marginTop: 4,
            }}
          >
            {formatHours(regularHours)}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.textMuted, fontSize: 11, fontWeight: "700" }}>
            OT Hours
          </Text>
          <Text
            style={{
              color: theme.text,
              fontSize: 18,
              fontWeight: "900",
              marginTop: 4,
            }}
          >
            {formatHours(overtimeHours)}
          </Text>
        </View>
      </View>
      <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 14 }} />
      <Text style={{ color: theme.textMuted, fontSize: 11, fontWeight: "700" }}>
        Estimated Earnings
      </Text>
      <Text
        style={{
          color: theme.primary,
          fontSize: 28,
          fontWeight: "900",
          marginTop: 4,
        }}
      >
        {formatMoney(estimatedEarnings, currency)}
      </Text>
    </Card>
  );
}
