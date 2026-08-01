import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import BannerAdSlot from "../../src/ads/BannerAdSlot";
import {
  FILTER_OPTIONS,
  buildMonthlyChartData,
  buildPeriodTotals,
  buildWeeklyChartData,
  buildYearChartData,
  calculateAnalytics,
  filterShiftsByRange,
  filterShiftsBySearch,
  generateMonthlySummary,
  generateWeeklySummary,
  generateYearSummary,
  resolveDateRange,
} from "../../src/analytics/earnings";
import EarningsBarChart from "../../src/charts/EarningsBarChart";
import AppButton from "../../src/components/AppButton";
import Card from "../../src/components/Card";
import EmptyState from "../../src/components/EmptyState";
import MonthCalendar from "../../src/components/MonthCalendar";
import MonthFilterStrip from "../../src/components/MonthFilterStrip";
import Screen from "../../src/components/Screen";
import { useApp } from "../../src/context/AppContext";
import {
  formatDate,
  formatHours,
  formatMoney,
  fromDateKey,
  toDateKey,
} from "../../src/utils/formatters";

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function monthRangeFor(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  return {
    start: new Date(year, month, 1, 0, 0, 0, 0),
    end: new Date(year, month + 1, 0, 23, 59, 59, 999),
  };
}

function StatMiniCard({ label, value, theme }) {
  return (
    <View
      style={{
        flex: 1,
        minWidth: "45%",
        backgroundColor: theme.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: theme.border,
        padding: 14,
      }}
    >
      <Text style={{ color: theme.textMuted, fontSize: 11, fontWeight: "800" }}>
        {label}
      </Text>
      <Text
        style={{
          color: theme.text,
          fontSize: 18,
          fontWeight: "900",
          marginTop: 6,
        }}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}

function BreakdownRow({ label, value, theme }) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 10,
      }}
    >
      <Text style={{ color: theme.textSecondary, fontSize: 14 }}>{label}</Text>
      <Text style={{ color: theme.text, fontSize: 14, fontWeight: "800" }}>
        {value}
      </Text>
    </View>
  );
}

export default function EarningsScreen() {
  const { theme, visibleShifts, settings, isPro, hiddenShiftsCount } = useApp();
  const currency = settings.currencySymbol || "₹";
  const [filter, setFilter] = useState("month");
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [customStart, setCustomStart] = useState(toDateKey(new Date()));
  const [customEnd, setCustomEnd] = useState(toDateKey(new Date()));
  const [customStep, setCustomStep] = useState("start");
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1, 12, 0, 0, 0);
  });
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1, 12, 0, 0, 0);
  });

  const monthRange = useMemo(() => monthRangeFor(selectedMonth), [selectedMonth]);

  const range = useMemo(() => {
    if (filter === "month") return monthRange;
    return resolveDateRange(filter, customStart, customEnd);
  }, [filter, customStart, customEnd, monthRange]);

  const filtered = useMemo(() => {
    const byRange = filterShiftsByRange(visibleShifts, range);
    return filterShiftsBySearch(byRange, search);
  }, [visibleShifts, range, search]);

  const analytics = useMemo(() => calculateAnalytics(filtered), [filtered]);
  const periods = useMemo(
    () => buildPeriodTotals(visibleShifts),
    [visibleShifts],
  );
  const weeklyChart = useMemo(
    () => buildWeeklyChartData(visibleShifts),
    [visibleShifts],
  );
  const monthlyChart = useMemo(
    () => buildMonthlyChartData(visibleShifts),
    [visibleShifts],
  );
  const yearChart = useMemo(
    () => buildYearChartData(visibleShifts),
    [visibleShifts],
  );
  const weeklyReport = useMemo(
    () => generateWeeklySummary(visibleShifts),
    [visibleShifts],
  );
  const monthlyReport = useMemo(
    () => generateMonthlySummary(visibleShifts),
    [visibleShifts],
  );
  const yearlyReport = useMemo(
    () => generateYearSummary(visibleShifts),
    [visibleShifts],
  );

  const filterLabel =
    filter === "month"
      ? `${MONTH_SHORT[selectedMonth.getMonth()]} ${selectedMonth.getFullYear()}`
      : FILTER_OPTIONS.find((item) => item.key === filter)?.label || "All Time";

  if (visibleShifts.length === 0) {
    return (
      <Screen edges={["top", "left", "right"]}>
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        >
          <Text style={{ color: theme.text, fontSize: 28, fontWeight: "900" }}>
            My Earnings
          </Text>
          <Card style={{ marginTop: 20, borderRadius: 20 }}>
            <EmptyState
              icon="wallet-outline"
              title="No earnings yet"
              message="Calculate your first shift to start tracking pay, overtime, and trends."
              actionTitle="Calculate First Shift"
              onAction={() => router.push("/(tabs)/calculator")}
            />
          </Card>
          <BannerAdSlot />
        </ScrollView>
      </Screen>
    );
  }

  return (
    <Screen edges={["top", "left", "right"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 36 }}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            marginBottom: 16,
          }}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ color: theme.text, fontSize: 28, fontWeight: "900" }}>
              My Earnings
            </Text>
            <Text
              style={{
                color: theme.textSecondary,
                fontSize: 14,
                marginTop: 4,
              }}
            >
              Track every shift in one dashboard.
            </Text>
          </View>
          <Pressable
            onPress={() => setFilterOpen(true)}
            style={{
              minHeight: 44,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: theme.border,
              backgroundColor: theme.surface,
              paddingHorizontal: 12,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Ionicons name="options-outline" size={16} color={theme.primary} />
            <Text style={{ color: theme.primary, fontSize: 12, fontWeight: "800" }}>
              {filterLabel}
            </Text>
          </Pressable>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: theme.surface,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: theme.border,
            paddingHorizontal: 12,
            marginBottom: 14,
          }}
        >
          <Ionicons name="search-outline" size={18} color={theme.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search name, date, amount"
            placeholderTextColor={theme.textMuted}
            style={{
              flex: 1,
              minHeight: 46,
              color: theme.text,
              fontSize: 14,
              marginLeft: 8,
            }}
          />
        </View>

        <MonthFilterStrip
          theme={theme}
          selectedMonth={selectedMonth}
          onChangeMonth={(next) => {
            setSelectedMonth(next);
            setFilter("month");
          }}
        />

        <Card style={{ borderRadius: 20, marginBottom: 14, paddingVertical: 18 }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View style={{ flex: 1, alignItems: "center" }}>
              <Text
                style={{
                  color: theme.text,
                  fontSize: 28,
                  fontWeight: "900",
                }}
              >
                {analytics.count}
              </Text>
              <Text
                style={{
                  color: theme.textMuted,
                  fontSize: 12,
                  fontWeight: "600",
                  marginTop: 4,
                }}
              >
                Completed Shifts
              </Text>
            </View>
            <View
              style={{
                width: 1,
                alignSelf: "stretch",
                backgroundColor: theme.border,
              }}
            />
            <View style={{ flex: 1, alignItems: "center" }}>
              <Text
                style={{
                  color: theme.primary,
                  fontSize: 22,
                  fontWeight: "900",
                }}
                numberOfLines={1}
              >
                {formatMoney(analytics.totalEarnings, currency)}
              </Text>
              <Text
                style={{
                  color: theme.textMuted,
                  fontSize: 12,
                  fontWeight: "600",
                  marginTop: 4,
                }}
              >
                Shift Earnings
              </Text>
            </View>
          </View>
        </Card>

        <Animated.View entering={FadeInDown.duration(350)}>
          <Card
            style={{
              borderRadius: 20,
              backgroundColor: theme.primary,
              borderColor: theme.primary,
            }}
          >
            <Text
              style={{
                color: "rgba(255,255,255,0.8)",
                fontSize: 12,
                fontWeight: "800",
                textTransform: "uppercase",
                letterSpacing: 0.7,
              }}
            >
              {filter === "month"
                ? `${MONTH_SHORT[selectedMonth.getMonth()]} ${selectedMonth.getFullYear()} Earnings`
                : "Total Earnings"}
            </Text>
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 36,
                fontWeight: "900",
                marginTop: 8,
              }}
            >
              {formatMoney(analytics.totalEarnings, currency)}
            </Text>
            <Text
              style={{
                color: "rgba(255,255,255,0.75)",
                fontSize: 12,
                marginTop: 8,
              }}
            >
              {analytics.count} shifts · {formatHours(analytics.totalHours)} worked
            </Text>
          </Card>
        </Animated.View>

        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 10,
            marginTop: 14,
          }}
        >
          <StatMiniCard
            label="Today"
            value={formatMoney(periods.today, currency)}
            theme={theme}
          />
          <StatMiniCard
            label="This Week"
            value={formatMoney(periods.thisWeek, currency)}
            theme={theme}
          />
          <StatMiniCard
            label="This Month"
            value={formatMoney(periods.thisMonth, currency)}
            theme={theme}
          />
          <StatMiniCard
            label="This Year"
            value={formatMoney(periods.thisYear, currency)}
            theme={theme}
          />
          <StatMiniCard
            label="Lifetime"
            value={formatMoney(periods.lifetime, currency)}
            theme={theme}
          />
        </View>

        <EarningsBarChart title="Weekly Earnings" data={weeklyChart} />
        <EarningsBarChart title="Monthly Earnings" data={monthlyChart} />
        <EarningsBarChart title="Yearly Earnings" data={yearChart} />

        <Card style={{ marginTop: 14, borderRadius: 20 }}>
          <Text style={{ color: theme.text, fontSize: 16, fontWeight: "900" }}>
            Earnings Breakdown
          </Text>
          <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 10 }} />
          <BreakdownRow
            label="Regular Pay"
            value={formatMoney(analytics.regularPay, currency)}
            theme={theme}
          />
          <BreakdownRow
            label="OT Pay"
            value={formatMoney(analytics.overtimePay, currency)}
            theme={theme}
          />
          <BreakdownRow
            label="Night Allowance"
            value={formatMoney(analytics.allowancePay, currency)}
            theme={theme}
          />
          <BreakdownRow
            label="Gross Earnings"
            value={formatMoney(analytics.totalEarnings, currency)}
            theme={theme}
          />
          <BreakdownRow
            label="Total Hours Worked"
            value={formatHours(analytics.totalHours)}
            theme={theme}
          />
          <BreakdownRow
            label="Average Hours / Day"
            value={formatHours(analytics.averageHoursPerDay)}
            theme={theme}
          />
          <BreakdownRow
            label="Average Earnings / Day"
            value={formatMoney(analytics.averageEarningsPerDay, currency)}
            theme={theme}
          />
          <BreakdownRow
            label="Highest Paid Shift"
            value={
              analytics.highestPaidShift
                ? formatMoney(analytics.highestPaidShift.grossPay, currency)
                : "—"
            }
            theme={theme}
          />
          <BreakdownRow
            label="Lowest Paid Shift"
            value={
              analytics.lowestPaidShift
                ? formatMoney(analytics.lowestPaidShift.grossPay, currency)
                : "—"
            }
            theme={theme}
          />
          <BreakdownRow
            label="Number of Shifts"
            value={String(analytics.count)}
            theme={theme}
          />
        </Card>

        <Card style={{ marginTop: 14, borderRadius: 20 }}>
          <Text style={{ color: theme.text, fontSize: 16, fontWeight: "900" }}>
            Weekly Report
          </Text>
          <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 10 }} />
          <BreakdownRow label="Worked Days" value={String(weeklyReport.workedDays)} theme={theme} />
          <BreakdownRow label="Total Hours" value={formatHours(weeklyReport.totalHours)} theme={theme} />
          <BreakdownRow label="Regular Hours" value={formatHours(weeklyReport.regularHours)} theme={theme} />
          <BreakdownRow label="OT Hours" value={formatHours(weeklyReport.otHours)} theme={theme} />
          <BreakdownRow label="Gross Pay" value={formatMoney(weeklyReport.totalEarnings, currency)} theme={theme} />
          <BreakdownRow
            label="Average Daily Earnings"
            value={formatMoney(weeklyReport.averageEarningsPerDay, currency)}
            theme={theme}
          />
        </Card>

        <Card style={{ marginTop: 14, borderRadius: 20 }}>
          <Text style={{ color: theme.text, fontSize: 16, fontWeight: "900" }}>
            Monthly Report
          </Text>
          <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 10 }} />
          <BreakdownRow label="Worked Days" value={String(monthlyReport.workedDays)} theme={theme} />
          <BreakdownRow label="Total Earnings" value={formatMoney(monthlyReport.totalEarnings, currency)} theme={theme} />
          <BreakdownRow label="Total OT" value={formatHours(monthlyReport.otHours)} theme={theme} />
          <BreakdownRow
            label="Average Shift Length"
            value={formatHours(monthlyReport.averageShiftLength)}
            theme={theme}
          />
          <BreakdownRow
            label="Highest Day"
            value={
              monthlyReport.highestDay
                ? `${formatDate(fromDateKey(monthlyReport.highestDay.date))} · ${formatMoney(monthlyReport.highestDay.amount, currency)}`
                : "—"
            }
            theme={theme}
          />
          <BreakdownRow
            label="Lowest Day"
            value={
              monthlyReport.lowestDay
                ? `${formatDate(fromDateKey(monthlyReport.lowestDay.date))} · ${formatMoney(monthlyReport.lowestDay.amount, currency)}`
                : "—"
            }
            theme={theme}
          />
        </Card>

        <Card style={{ marginTop: 14, borderRadius: 20 }}>
          <Text style={{ color: theme.text, fontSize: 16, fontWeight: "900" }}>
            Yearly Report
          </Text>
          <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 10 }} />
          <BreakdownRow label="Total Working Days" value={String(yearlyReport.workedDays)} theme={theme} />
          <BreakdownRow label="Total Earnings" value={formatMoney(yearlyReport.totalEarnings, currency)} theme={theme} />
          <BreakdownRow label="Total OT" value={formatHours(yearlyReport.otHours)} theme={theme} />
          <BreakdownRow label="Total Allowance" value={formatMoney(yearlyReport.allowancePay, currency)} theme={theme} />
          <BreakdownRow
            label="Average Monthly Earnings"
            value={formatMoney(yearlyReport.averageMonthlyEarnings, currency)}
            theme={theme}
          />
        </Card>

        {hiddenShiftsCount > 0 && !isPro ? (
          <Card style={{ marginTop: 14, backgroundColor: theme.warningSoft, borderRadius: 20 }}>
            <Text style={{ color: theme.text, fontSize: 14, fontWeight: "800" }}>
              {hiddenShiftsCount} older shifts hidden
            </Text>
            <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 4 }}>
              Upgrade to Pro for full analytics history.
            </Text>
            <AppButton
              title="View Pro"
              onPress={() => router.push("/pro")}
              variant="secondary"
              compact
              style={{ marginTop: 12 }}
            />
          </Card>
        ) : null}

        <BannerAdSlot />
      </ScrollView>

      <Modal visible={filterOpen} animationType="slide" transparent>
        <View
          style={{
            flex: 1,
            backgroundColor: theme.overlay,
            justifyContent: "flex-end",
          }}
        >
          <View
            style={{
              backgroundColor: theme.surface,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 18,
              maxHeight: "85%",
            }}
          >
            <Text style={{ color: theme.text, fontSize: 20, fontWeight: "900" }}>
              Filter earnings
            </Text>
            <ScrollView style={{ marginTop: 12 }} showsVerticalScrollIndicator={false}>
              <Pressable
                onPress={() => {
                  setFilter("month");
                  setFilterOpen(false);
                }}
                style={{
                  paddingVertical: 14,
                  borderBottomWidth: 1,
                  borderBottomColor: theme.border,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: filter === "month" ? theme.primary : theme.text,
                    fontSize: 15,
                    fontWeight: "700",
                  }}
                >
                  By Month ({MONTH_SHORT[selectedMonth.getMonth()]}{" "}
                  {selectedMonth.getFullYear()})
                </Text>
                {filter === "month" ? (
                  <Ionicons name="checkmark" size={18} color={theme.primary} />
                ) : null}
              </Pressable>
              {FILTER_OPTIONS.map((option) => (
                <Pressable
                  key={option.key}
                  onPress={() => {
                    setFilter(option.key);
                    if (option.key === "this_month") {
                      const now = new Date();
                      setSelectedMonth(
                        new Date(now.getFullYear(), now.getMonth(), 1, 12, 0, 0, 0),
                      );
                    }
                    if (option.key !== "custom") setFilterOpen(false);
                  }}
                  style={{
                    paddingVertical: 14,
                    borderBottomWidth: 1,
                    borderBottomColor: theme.border,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      color: filter === option.key ? theme.primary : theme.text,
                      fontSize: 15,
                      fontWeight: "700",
                    }}
                  >
                    {option.label}
                  </Text>
                  {filter === option.key ? (
                    <Ionicons name="checkmark" size={18} color={theme.primary} />
                  ) : null}
                </Pressable>
              ))}

              {filter === "custom" ? (
                <View style={{ marginTop: 16 }}>
                  <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
                    <Pressable
                      onPress={() => setCustomStep("start")}
                      style={{
                        flex: 1,
                        padding: 12,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor:
                          customStep === "start" ? theme.primary : theme.border,
                      }}
                    >
                      <Text style={{ color: theme.textMuted, fontSize: 11 }}>Start</Text>
                      <Text style={{ color: theme.text, fontWeight: "800", marginTop: 2 }}>
                        {formatDate(fromDateKey(customStart))}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setCustomStep("end")}
                      style={{
                        flex: 1,
                        padding: 12,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor:
                          customStep === "end" ? theme.primary : theme.border,
                      }}
                    >
                      <Text style={{ color: theme.textMuted, fontSize: 11 }}>End</Text>
                      <Text style={{ color: theme.text, fontWeight: "800", marginTop: 2 }}>
                        {formatDate(fromDateKey(customEnd))}
                      </Text>
                    </Pressable>
                  </View>
                  <MonthCalendar
                    theme={theme}
                    visibleMonth={visibleMonth}
                    selectedDateKey={customStep === "start" ? customStart : customEnd}
                    onChangeMonth={setVisibleMonth}
                    onSelectDate={(dateKey) => {
                      if (customStep === "start") {
                        setCustomStart(dateKey);
                        setCustomStep("end");
                      } else {
                        setCustomEnd(dateKey);
                      }
                    }}
                  />
                  <AppButton
                    title="Apply custom range"
                    onPress={() => setFilterOpen(false)}
                    style={{ marginTop: 14 }}
                  />
                </View>
              ) : null}
            </ScrollView>
            <AppButton
              title="Close"
              variant="ghost"
              onPress={() => setFilterOpen(false)}
              style={{ marginTop: 8 }}
            />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
