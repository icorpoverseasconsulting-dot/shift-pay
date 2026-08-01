import { fromDateKey, toDateKey } from "../utils/formatters";

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function startOfWeek(date) {
  const d = startOfDay(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Monday start
  d.setDate(d.getDate() + diff);
  return d;
}

function endOfWeek(date) {
  const start = startOfWeek(date);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return endOfDay(end);
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
}

function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

function startOfYear(date) {
  return new Date(date.getFullYear(), 0, 1, 0, 0, 0, 0);
}

function endOfYear(date) {
  return new Date(date.getFullYear(), 11, 31, 23, 59, 59, 999);
}

export function resolveDateRange(filter, customStart, customEnd, now = new Date()) {
  const today = startOfDay(now);

  switch (filter) {
    case "today":
      return { start: today, end: endOfDay(today) };
    case "yesterday": {
      const y = new Date(today);
      y.setDate(y.getDate() - 1);
      return { start: y, end: endOfDay(y) };
    }
    case "this_week":
      return { start: startOfWeek(today), end: endOfWeek(today) };
    case "last_week": {
      const ref = new Date(today);
      ref.setDate(ref.getDate() - 7);
      return { start: startOfWeek(ref), end: endOfWeek(ref) };
    }
    case "this_month":
      return { start: startOfMonth(today), end: endOfMonth(today) };
    case "last_month": {
      const ref = new Date(today.getFullYear(), today.getMonth() - 1, 15);
      return { start: startOfMonth(ref), end: endOfMonth(ref) };
    }
    case "this_year":
      return { start: startOfYear(today), end: endOfYear(today) };
    case "custom": {
      if (!customStart || !customEnd) return { start: null, end: null };
      return {
        start: startOfDay(fromDateKey(customStart)),
        end: endOfDay(fromDateKey(customEnd)),
      };
    }
    case "all":
    default:
      return { start: null, end: null };
  }
}

export function filterShiftsByRange(shifts, range) {
  if (!range?.start || !range?.end) return shifts || [];
  const startMs = range.start.getTime();
  const endMs = range.end.getTime();
  return (shifts || []).filter((shift) => {
    const d = fromDateKey(shift.date).getTime();
    return d >= startMs && d <= endMs;
  });
}

export function filterShiftsBySearch(shifts, query) {
  const q = String(query || "")
    .trim()
    .toLowerCase();
  if (!q) return shifts || [];
  return (shifts || []).filter((shift) => {
    const name = String(shift.shiftName || "").toLowerCase();
    const date = String(shift.date || "");
    const amount = String(shift.grossPay ?? "");
    return name.includes(q) || date.includes(q) || amount.includes(q);
  });
}

export function calculateAnalytics(shifts) {
  const list = shifts || [];
  const count = list.length;
  const totalEarnings = list.reduce((sum, s) => sum + Number(s.grossPay || 0), 0);
  const regularPay = list.reduce((sum, s) => sum + Number(s.regularPay || 0), 0);
  const overtimePay = list.reduce((sum, s) => sum + Number(s.overtimePay || 0), 0);
  const allowancePay = list.reduce(
    (sum, s) => sum + Number(s.allowancePay || s.nightAllowance || 0),
    0,
  );
  const totalHours = list.reduce((sum, s) => sum + Number(s.totalHours || 0), 0);
  const regularHours = list.reduce(
    (sum, s) => sum + Number(s.regularHours || 0),
    0,
  );
  const otHours = list.reduce(
    (sum, s) => sum + Number(s.calculatedOTHours || 0),
    0,
  );

  const uniqueDays = new Set(list.map((s) => s.date)).size;
  const sortedByPay = [...list].sort(
    (a, b) => Number(b.grossPay || 0) - Number(a.grossPay || 0),
  );

  return {
    count,
    totalEarnings,
    regularPay,
    overtimePay,
    allowancePay,
    totalHours,
    regularHours,
    otHours,
    workedDays: uniqueDays,
    averageHoursPerDay: uniqueDays ? totalHours / uniqueDays : 0,
    averageEarningsPerDay: uniqueDays ? totalEarnings / uniqueDays : 0,
    averageHourly:
      totalHours > 0 ? totalEarnings / totalHours : 0,
    highestPaidShift: sortedByPay[0] || null,
    lowestPaidShift: sortedByPay[sortedByPay.length - 1] || null,
  };
}

export function generateWeeklySummary(shifts, now = new Date()) {
  const range = resolveDateRange("this_week", null, null, now);
  const weekShifts = filterShiftsByRange(shifts, range);
  const analytics = calculateAnalytics(weekShifts);
  return {
    ...analytics,
    label: "This week",
    range,
  };
}

export function generateMonthlySummary(shifts, now = new Date()) {
  const range = resolveDateRange("this_month", null, null, now);
  const monthShifts = filterShiftsByRange(shifts, range);
  const analytics = calculateAnalytics(monthShifts);
  const byDay = {};
  monthShifts.forEach((s) => {
    byDay[s.date] = (byDay[s.date] || 0) + Number(s.grossPay || 0);
  });
  const dayEntries = Object.entries(byDay).sort((a, b) => b[1] - a[1]);
  return {
    ...analytics,
    label: "This month",
    range,
    highestDay: dayEntries[0] ? { date: dayEntries[0][0], amount: dayEntries[0][1] } : null,
    lowestDay: dayEntries.length
      ? {
          date: dayEntries[dayEntries.length - 1][0],
          amount: dayEntries[dayEntries.length - 1][1],
        }
      : null,
    averageShiftLength: analytics.count
      ? analytics.totalHours / analytics.count
      : 0,
  };
}

export function generateYearSummary(shifts, now = new Date()) {
  const range = resolveDateRange("this_year", null, null, now);
  const yearShifts = filterShiftsByRange(shifts, range);
  const analytics = calculateAnalytics(yearShifts);
  return {
    ...analytics,
    label: "This year",
    range,
    averageMonthlyEarnings: analytics.totalEarnings / 12,
  };
}

export function buildPeriodTotals(shifts, now = new Date()) {
  const filters = {
    today: resolveDateRange("today", null, null, now),
    thisWeek: resolveDateRange("this_week", null, null, now),
    thisMonth: resolveDateRange("this_month", null, null, now),
    thisYear: resolveDateRange("this_year", null, null, now),
  };
  return {
    today: calculateAnalytics(filterShiftsByRange(shifts, filters.today))
      .totalEarnings,
    thisWeek: calculateAnalytics(filterShiftsByRange(shifts, filters.thisWeek))
      .totalEarnings,
    thisMonth: calculateAnalytics(
      filterShiftsByRange(shifts, filters.thisMonth),
    ).totalEarnings,
    thisYear: calculateAnalytics(filterShiftsByRange(shifts, filters.thisYear))
      .totalEarnings,
    lifetime: calculateAnalytics(shifts).totalEarnings,
  };
}

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTH_LABELS = [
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

export function buildWeeklyChartData(shifts, now = new Date()) {
  const range = resolveDateRange("this_week", null, null, now);
  const weekShifts = filterShiftsByRange(shifts, range);
  const totals = WEEKDAY_LABELS.map(() => 0);
  weekShifts.forEach((s) => {
    const d = fromDateKey(s.date);
    const day = d.getDay();
    const index = day === 0 ? 6 : day - 1;
    totals[index] += Number(s.grossPay || 0);
  });
  return WEEKDAY_LABELS.map((label, index) => ({
    label,
    value: Math.round(totals[index] * 100) / 100,
  }));
}

export function buildMonthlyChartData(shifts, now = new Date()) {
  const year = now.getFullYear();
  const totals = MONTH_LABELS.map(() => 0);
  (shifts || []).forEach((s) => {
    const d = fromDateKey(s.date);
    if (d.getFullYear() !== year) return;
    totals[d.getMonth()] += Number(s.grossPay || 0);
  });
  return MONTH_LABELS.map((label, index) => ({
    label,
    value: Math.round(totals[index] * 100) / 100,
  }));
}

export function buildYearChartData(shifts) {
  const byYear = {};
  (shifts || []).forEach((s) => {
    const year = fromDateKey(s.date).getFullYear();
    byYear[year] = (byYear[year] || 0) + Number(s.grossPay || 0);
  });
  const years = Object.keys(byYear)
    .map(Number)
    .sort((a, b) => a - b);
  if (years.length === 0) {
    const y = new Date().getFullYear();
    return [
      { label: String(y - 1), value: 0 },
      { label: String(y), value: 0 },
      { label: String(y + 1), value: 0 },
    ];
  }
  return years.map((year) => ({
    label: String(year),
    value: Math.round(byYear[year] * 100) / 100,
  }));
}

export function computeLifetimeStats(shifts) {
  const analytics = calculateAnalytics(shifts);
  const byMonth = {};
  const byWeek = {};

  (shifts || []).forEach((s) => {
    const d = fromDateKey(s.date);
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    byMonth[monthKey] = (byMonth[monthKey] || 0) + Number(s.totalHours || 0);
    const weekStart = startOfWeek(d);
    const weekKey = toDateKey(weekStart);
    byWeek[weekKey] = (byWeek[weekKey] || 0) + Number(s.totalHours || 0);
  });

  const mostWorkedMonth = Object.entries(byMonth).sort((a, b) => b[1] - a[1])[0];
  const mostWorkedWeek = Object.entries(byWeek).sort((a, b) => b[1] - a[1])[0];
  const highestOt = [...(shifts || [])].sort(
    (a, b) =>
      Number(b.calculatedOTHours || 0) - Number(a.calculatedOTHours || 0),
  )[0];

  return {
    ...analytics,
    lifetimeShifts: analytics.count,
    highestOtHours: Number(highestOt?.calculatedOTHours || 0),
    highestOtShift: highestOt || null,
    mostWorkedMonth: mostWorkedMonth
      ? { key: mostWorkedMonth[0], hours: mostWorkedMonth[1] }
      : null,
    mostWorkedWeek: mostWorkedWeek
      ? { key: mostWorkedWeek[0], hours: mostWorkedWeek[1] }
      : null,
  };
}

export const FILTER_OPTIONS = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "this_week", label: "This Week" },
  { key: "last_week", label: "Last Week" },
  { key: "this_month", label: "This Month" },
  { key: "last_month", label: "Last Month" },
  { key: "this_year", label: "This Year" },
  { key: "custom", label: "Custom Range" },
  { key: "all", label: "All Time" },
];
