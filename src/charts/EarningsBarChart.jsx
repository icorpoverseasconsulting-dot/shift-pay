import { Dimensions, Text, View } from "react-native";
import { BarChart } from "react-native-gifted-charts";

import { useApp } from "../context/AppContext";
import Card from "../components/Card";

export default function EarningsBarChart({ title, data, color }) {
  const { theme } = useApp();
  const width = Dimensions.get("window").width - 64;
  const chartData = (data || []).map((item) => ({
    value: Number(item.value || 0),
    label: item.label,
    frontColor: color || theme.primary,
  }));
  const maxValue = Math.max(...chartData.map((d) => d.value), 1);

  return (
    <Card style={{ marginTop: 14, borderRadius: 20 }}>
      <Text style={{ color: theme.text, fontSize: 16, fontWeight: "900" }}>
        {title}
      </Text>
      <View style={{ marginTop: 12, overflow: "hidden" }}>
        {chartData.every((d) => d.value === 0) ? (
          <Text style={{ color: theme.textMuted, fontSize: 13, paddingVertical: 24 }}>
            No earnings in this period yet.
          </Text>
        ) : (
          <BarChart
            data={chartData}
            width={width}
            height={160}
            barWidth={Math.max(12, Math.min(28, width / (chartData.length * 2.2)))}
            spacing={Math.max(8, width / (chartData.length * 3.5))}
            roundedTop
            roundedBottom
            hideRules
            xAxisThickness={0}
            yAxisThickness={0}
            yAxisTextStyle={{ color: theme.textMuted, fontSize: 10 }}
            xAxisLabelTextStyle={{ color: theme.textMuted, fontSize: 10 }}
            noOfSections={3}
            maxValue={maxValue * 1.15}
            isAnimated
            animationDuration={500}
          />
        )}
      </View>
    </Card>
  );
}
