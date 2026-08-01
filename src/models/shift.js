function round(value, digits = 2) {
  const factor = 10 ** digits;
  return Math.round((Number(value) + Number.EPSILON) * factor) / factor;
}

function generateShiftId() {
  return `shift_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function emptyShiftDefaults() {
  return {
    payType: "hourly",
    shiftName: "",
    startTime: "09:00",
    endTime: "17:00",
    isMultiDay: false,
    rangeEndDate: "",
    breakMinutes: 0,
    currency: "₹",
    currencyCode: "INR",
    hourlyRate: 0,
    dailyRate: 0,
    weeklyRate: 0,
    weeklyWorkingDays: 6,
    daysWorked: 1,
    overtimeRate: 0,
    overtimeHours: 0,
    nightAllowance: 0,
    overtimeMode: "automatic",
    otEnabled: true,
    normalHours: 8,
    regularHoursLimit: 8,
    overtimeMultiplier: 1.5,
    secondTierEnabled: false,
    secondTierAfterHours: 12,
    secondTierMultiplier: 2,
  };
}

function migrateLegacyRecord(old) {
  if (!old) return null;
  if (old.payType && old.grossPay != null && !old.input) {
    return old;
  }

  const input = old.input || {};
  const result = old.result || {};
  const now = new Date().toISOString();

  return {
    id: old.id || generateShiftId(),
    date: old.date || input.date || toFallbackDate(),
    shiftName: old.label || old.shiftName || input.label || "Work shift",
    payType: "hourly",
    startTime: input.startTime || "09:00",
    endTime: input.endTime || "17:00",
    isMultiDay: Boolean(input.useDateRange),
    rangeEndDate: input.rangeEndDate || "",
    breakMinutes: Number(input.breakMinutes || result.breakMinutes || 0),
    currency: input.currencySymbol || old.currency || "₹",
    currencyCode: input.currencyCode || "INR",
    hourlyRate: Number(input.hourlyRate || result.hourlyRate || 0),
    dailyRate: 0,
    weeklyRate: 0,
    weeklyWorkingDays: 6,
    daysWorked: 1,
    overtimeRate: round(
      Number(input.hourlyRate || 0) * Number(input.overtimeMultiplier || 1.5),
    ),
    overtimeHours: Number(result.overtimeHours || 0),
    nightAllowance: Number(
      input.nightAllowance ?? result.nightAllowance ?? 0,
    ),
    overtimeMode: "automatic",
    otEnabled: true,
    overtimeRule: {
      regularHoursLimit: Number(input.regularHoursLimit || 8),
      overtimeMultiplier: Number(input.overtimeMultiplier || 1.5),
      secondTierEnabled: Boolean(input.secondTierEnabled),
      secondTierAfterHours: Number(input.secondTierAfterHours || 12),
      secondTierMultiplier: Number(input.secondTierMultiplier || 2),
    },
    normalHours: Number(input.regularHoursLimit || 8),
    totalHours: Number(result.paidHours || 0),
    regularHours: Number(result.regularHours || 0),
    calculatedOTHours: Number(result.overtimeHours || 0),
    regularPay: Number(result.regularPay || 0),
    overtimePay: Number(result.overtimePay || 0),
    allowancePay: Number(result.nightAllowance || 0),
    grossPay: Number(result.totalPay || 0),
    crossesMidnight: Boolean(result.crossesMidnight),
    overtimeTierOneHours: Number(result.overtimeTierOneHours || 0),
    overtimeTierTwoHours: Number(result.overtimeTierTwoHours || 0),
    overtimeTierOnePay: Number(result.overtimeTierOnePay || 0),
    overtimeTierTwoPay: Number(result.overtimeTierTwoPay || 0),
    createdAt: old.createdAt || now,
    updatedAt: old.updatedAt || old.createdAt || now,
  };
}

function toFallbackDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getShiftDisplayName(shift) {
  return shift?.shiftName || shift?.label || "Work shift";
}

function getShiftCurrency(shift) {
  return shift?.currency || shift?.input?.currencySymbol || "₹";
}

function getShiftGross(shift) {
  if (shift?.grossPay != null) return Number(shift.grossPay);
  return Number(shift?.result?.totalPay || 0);
}

function getShiftHours(shift) {
  if (shift?.totalHours != null) return Number(shift.totalHours);
  return Number(shift?.result?.paidHours || 0);
}

module.exports = {
  round,
  generateShiftId,
  emptyShiftDefaults,
  migrateLegacyRecord,
  getShiftDisplayName,
  getShiftCurrency,
  getShiftGross,
  getShiftHours,
};
