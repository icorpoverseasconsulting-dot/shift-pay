import { ScrollView, Text, View } from "react-native";

import Card from "../src/components/Card";
import PageHeader from "../src/components/PageHeader";
import Screen from "../src/components/Screen";
import { computeLifetimeStats } from "../src/analytics/earnings";
import { useApp } from "../src/context/AppContext";
import {
  formatDate,
  formatHours,
  formatMoney,
  fromDateKey,
} from "../src/utils/formatters";

function StatRow({ label, value, theme }) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
      }}
    >
      <Text style={{ color: theme.textSecondary, fontSize: 14, flex: 1, paddingRight: 12 }}>
        {label}
      </Text>
      <Text style={{ color: theme.text, fontSize: 14, fontWeight: "800" }}>{value}</Text>
    </View>
  );
}

export default function StatisticsScreen() {
  const { theme, shifts, settings } = useApp();
  const currency = settings.currencySymbol || "₹";
  const stats = computeLifetimeStats(shifts);

  return (
    <Screen>
      <PageHeader title="Statistics" subtitle="Lifetime overview on this device" />
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <Card style={{ borderRadius: 20 }}>
          <Text style={{ color: theme.text, fontSize: 16, fontWeight: "900", marginBottom: 4 }}>
            Lifetime stats
          </Text>
          <StatRow label="Lifetime Shifts" value={String(stats.lifetimeShifts)} theme={theme} />
          <StatRow label="Total Hours" value={formatHours(stats.totalHours)} theme={theme} />
          <StatRow
            label="Total Earnings"
            value={formatMoney(stats.totalEarnings, currency)}
            theme={theme}
          />
          <StatRow
            label="Average Hourly Earnings"
            value={formatMoney(stats.averageHourly, currency)}
            theme={theme}
          />
          <StatRow
            label="Highest OT"
            value={formatHours(stats.highestOtHours)}
            theme={theme}
          />
          <StatRow
            label="Most Worked Month"
            value={
              stats.mostWorkedMonth
                ? `${stats.mostWorkedMonth.key} · ${formatHours(stats.mostWorkedMonth.hours)}`
                : "—"
            }
            theme={theme}
          />
          <StatRow
            label="Most Worked Week"
            value={
              stats.mostWorkedWeek
                ? `${formatDate(fromDateKey(stats.mostWorkedWeek.key))} · ${formatHours(stats.mostWorkedWeek.hours)}`
                : "—"
            }
            theme={theme}
          />
        </Card>
      </ScrollView>
    </Screen>
  );
}
