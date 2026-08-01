const {
  round,
  generateShiftId,
  migrateLegacyRecord,
} = require("../../models/shift");

const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

function parseTimeToMinutes(value) {
  const [hours, minutes] = String(value || "").split(":").map(Number);
  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    throw new Error("Invalid time value.");
  }
  return hours * MINUTES_PER_HOUR + minutes;
}

function getDurationFromTimes(input) {
  const startMinutes = parseTimeToMinutes(input.startTime);
  const endMinutes = parseTimeToMinutes(input.endTime);
  const crossesMidnight = endMinutes <= startMinutes;
  const grossMinutes = crossesMidnight
    ? endMinutes + MINUTES_PER_DAY - startMinutes
    : endMinutes - startMinutes;
  const breakMinutes = Number(input.breakMinutes || 0);

  if (breakMinutes < 0) {
    const error = new Error("Break duration cannot be negative.");
    error.fieldErrors = { breakMinutes: "Break duration cannot be negative." };
    throw error;
  }

  if (breakMinutes >= grossMinutes) {
    const error = new Error("Break duration must be shorter than the shift.");
    error.fieldErrors = {
      breakMinutes: "Break duration must be shorter than the shift.",
    };
    throw error;
  }

  const paidMinutes = grossMinutes - breakMinutes;
  return {
    crossesMidnight,
    grossMinutes,
    paidMinutes,
    breakMinutes,
    grossHours: round(grossMinutes / MINUTES_PER_HOUR, 4),
    paidHours: round(paidMinutes / MINUTES_PER_HOUR, 4),
  };
}

function durationFromHours(hours, base = null) {
  const paidHours = round(Number(hours), 4);
  const paidMinutes = Math.round(paidHours * MINUTES_PER_HOUR);
  return {
    crossesMidnight: Boolean(base?.crossesMidnight),
    grossMinutes: paidMinutes,
    paidMinutes,
    breakMinutes: 0,
    grossHours: paidHours,
    paidHours,
  };
}

/**
 * Resolve worked hours.
 * - Prefer clock times (start/end) for the scheduled shift.
 * - If totalHoursWorked is higher (user worked longer / OT), use that.
 * - If only totalHoursWorked is available, use that.
 */
function getShiftDuration(input) {
  const overrideHours = Number(input.totalHoursWorked);
  const hasOverride = Number.isFinite(overrideHours) && overrideHours > 0;

  let fromTimes = null;
  try {
    fromTimes = getDurationFromTimes(input);
  } catch (error) {
    if (!hasOverride) throw error;
  }

  if (fromTimes && hasOverride) {
    if (overrideHours > fromTimes.paidHours) {
      return durationFromHours(overrideHours, fromTimes);
    }
    return fromTimes;
  }

  if (fromTimes) return fromTimes;
  return durationFromHours(overrideHours);
}

function calculateNightAllowance(input) {
  const value = Number(input.nightAllowance || 0);
  if (!Number.isFinite(value) || value < 0) {
    const error = new Error("Allowance cannot be negative.");
    error.fieldErrors = { nightAllowance: "Allowance cannot be negative." };
    throw error;
  }
  return round(value);
}

function calculateGross(regularPay, overtimePay, allowancePay) {
  return round(
    Number(regularPay || 0) + Number(overtimePay || 0) + Number(allowancePay || 0),
  );
}

function calculateOvertime({
  paidHours,
  regularHoursLimit,
  overtimeMode = "automatic",
  otEnabled = true,
  overtimeHours = 0,
  overtimeRate = 0,
  hourlyRate = 0,
  overtimeMultiplier = 1.5,
  secondTierEnabled = false,
  secondTierAfterHours = 12,
  secondTierMultiplier = 2,
}) {
  if (!otEnabled) {
    return {
      regularHours: round(paidHours, 4),
      overtimeHours: 0,
      overtimeTierOneHours: 0,
      overtimeTierTwoHours: 0,
      overtimeTierOnePay: 0,
      overtimeTierTwoPay: 0,
      overtimePay: 0,
    };
  }

  if (overtimeMode === "manual") {
    const otH = Math.max(0, Number(overtimeHours || 0));
    const otR = Number(overtimeRate || 0);
    if (!Number.isFinite(otR) || otR < 0) {
      const error = new Error("Enter a valid overtime rate.");
      error.fieldErrors = { overtimeRate: "Enter a valid overtime rate." };
      throw error;
    }
    const regularHours = Math.max(0, paidHours - otH);
    return {
      regularHours: round(regularHours, 4),
      overtimeHours: round(otH, 4),
      overtimeTierOneHours: round(otH, 4),
      overtimeTierTwoHours: 0,
      overtimeTierOnePay: round(otH * otR),
      overtimeTierTwoPay: 0,
      overtimePay: round(otH * otR),
    };
  }

  const limit = Number(regularHoursLimit);
  const regularHours = Math.min(paidHours, limit);
  const overtimeHoursTotal = Math.max(0, paidHours - limit);
  let overtimeTierOneHours = overtimeHoursTotal;
  let overtimeTierTwoHours = 0;

  if (secondTierEnabled && paidHours > Number(secondTierAfterHours)) {
    overtimeTierOneHours = Math.max(0, Number(secondTierAfterHours) - limit);
    overtimeTierTwoHours = paidHours - Number(secondTierAfterHours);
  }

  const rate = Number(hourlyRate);
  const overtimeTierOnePay =
    overtimeTierOneHours * rate * Number(overtimeMultiplier);
  const overtimeTierTwoPay =
    overtimeTierTwoHours * rate * Number(secondTierMultiplier);

  return {
    regularHours: round(regularHours, 4),
    overtimeHours: round(overtimeHoursTotal, 4),
    overtimeTierOneHours: round(overtimeTierOneHours, 4),
    overtimeTierTwoHours: round(overtimeTierTwoHours, 4),
    overtimeTierOnePay: round(overtimeTierOnePay),
    overtimeTierTwoPay: round(overtimeTierTwoPay),
    overtimePay: round(overtimeTierOnePay + overtimeTierTwoPay),
  };
}

function validateCommonPay(input, errors) {
  const nightAllowance = Number(input.nightAllowance || 0);
  if (!Number.isFinite(nightAllowance) || nightAllowance < 0) {
    errors.nightAllowance = "Allowance cannot be negative.";
  }

  const breakMinutes = Number(input.breakMinutes || 0);
  if (!Number.isFinite(breakMinutes) || breakMinutes < 0) {
    errors.breakMinutes = "Break duration cannot be negative.";
  }

  if (input.otEnabled !== false && input.overtimeMode === "automatic") {
    const regularHoursLimit = Number(input.regularHoursLimit ?? input.normalHours);
    const overtimeMultiplier = Number(input.overtimeMultiplier);
    if (!Number.isFinite(regularHoursLimit) || regularHoursLimit <= 0) {
      errors.regularHoursLimit = "Regular hours must be greater than 0.";
    }
    if (!Number.isFinite(overtimeMultiplier) || overtimeMultiplier < 1) {
      errors.overtimeMultiplier = "Overtime multiplier must be at least 1.";
    }
    if (
      input.totalHoursWorked !== undefined &&
      input.totalHoursWorked !== null &&
      input.totalHoursWorked !== ""
    ) {
      const totalHoursWorked = Number(input.totalHoursWorked);
      if (!Number.isFinite(totalHoursWorked) || totalHoursWorked <= 0) {
        errors.totalHoursWorked = "Enter total hours worked greater than 0.";
      }
    }
  }

  if (input.otEnabled !== false && input.overtimeMode === "manual") {
    const otH = Number(input.overtimeHours || 0);
    const otR = Number(input.overtimeRate || 0);
    if (!Number.isFinite(otH) || otH < 0) {
      errors.overtimeHours = "OT hours cannot be negative.";
    }
    if (!Number.isFinite(otR) || otR < 0) {
      errors.overtimeRate = "Enter a valid overtime rate.";
    }
  }
}

function validateTimes(input, errors) {
  try {
    parseTimeToMinutes(input.startTime);
  } catch {
    errors.startTime = "Choose a valid start time.";
  }
  try {
    parseTimeToMinutes(input.endTime);
  } catch {
    errors.endTime = "Choose a valid end time.";
  }
}

function throwFieldErrors(errors) {
  if (Object.keys(errors).length === 0) return;
  const error = new Error("Please correct the highlighted fields.");
  error.fieldErrors = errors;
  throw error;
}

function buildResultBase(duration, ot, allowancePay, regularPay) {
  const grossPay = calculateGross(regularPay, ot.overtimePay, allowancePay);
  return {
    crossesMidnight: duration.crossesMidnight,
    grossMinutes: duration.grossMinutes,
    paidMinutes: duration.paidMinutes,
    breakMinutes: duration.breakMinutes,
    grossHours: duration.grossHours,
    paidHours: duration.paidHours,
    totalHours: duration.paidHours,
    regularHours: ot.regularHours,
    overtimeHours: ot.overtimeHours,
    calculatedOTHours: ot.overtimeHours,
    overtimeTierOneHours: ot.overtimeTierOneHours,
    overtimeTierTwoHours: ot.overtimeTierTwoHours,
    overtimeTierOnePay: ot.overtimeTierOnePay,
    overtimeTierTwoPay: ot.overtimeTierTwoPay,
    regularPay: round(regularPay),
    overtimePay: ot.overtimePay,
    allowancePay: round(allowancePay),
    nightAllowance: round(allowancePay),
    grossPay,
    totalPay: grossPay,
  };
}

function calculateHourly(input) {
  const errors = {};
  const hourlyRate = Number(input.hourlyRate);
  if (!Number.isFinite(hourlyRate) || hourlyRate <= 0) {
    errors.hourlyRate = "Enter an hourly rate greater than 0.";
  }
  validateCommonPay(input, errors);
  const hasTotalHours =
    Number.isFinite(Number(input.totalHoursWorked)) &&
    Number(input.totalHoursWorked) > 0;
  if (!hasTotalHours) {
    validateTimes(input, errors);
  }
  throwFieldErrors(errors);

  const duration = getShiftDuration(input);
  const otEnabled = input.otEnabled !== false;
  const overtimeMode = input.overtimeMode || "automatic";
  const effectiveOtRate =
    overtimeMode === "manual"
      ? Number(input.overtimeRate || 0)
      : hourlyRate * Number(input.overtimeMultiplier || 1.5);

  const ot = calculateOvertime({
    paidHours: duration.paidHours,
    regularHoursLimit: Number(input.regularHoursLimit ?? input.normalHours ?? 8),
    overtimeMode,
    otEnabled,
    overtimeHours: Number(input.overtimeHours || 0),
    overtimeRate: effectiveOtRate,
    hourlyRate,
    overtimeMultiplier: Number(input.overtimeMultiplier || 1.5),
    secondTierEnabled: Boolean(input.secondTierEnabled),
    secondTierAfterHours: Number(input.secondTierAfterHours || 12),
    secondTierMultiplier: Number(input.secondTierMultiplier || 2),
  });

  const regularPay = ot.regularHours * hourlyRate;
  const allowancePay = calculateNightAllowance(input);
  const result = buildResultBase(duration, ot, allowancePay, regularPay);
  result.hourlyRate = round(hourlyRate);
  result.dailyRate = 0;
  result.weeklyRate = 0;
  return result;
}

function calculateDaily(input) {
  const errors = {};
  const dailyRate = Number(input.dailyRate);
  if (!Number.isFinite(dailyRate) || dailyRate <= 0) {
    errors.dailyRate = "Enter a daily pay greater than 0.";
  }
  validateCommonPay(input, errors);
  const hasTotalHours =
    Number.isFinite(Number(input.totalHoursWorked)) &&
    Number(input.totalHoursWorked) > 0;
  if (!hasTotalHours) {
    validateTimes(input, errors);
  }
  throwFieldErrors(errors);

  const duration = getShiftDuration(input);
  const otEnabled = input.otEnabled !== false;
  const overtimeMode = input.overtimeMode || "manual";
  const hourlyEquivalent =
    duration.paidHours > 0 ? dailyRate / duration.paidHours : 0;

  const ot = calculateOvertime({
    paidHours: duration.paidHours,
    regularHoursLimit: Number(input.regularHoursLimit ?? input.normalHours ?? 8),
    overtimeMode,
    otEnabled,
    overtimeHours: Number(input.overtimeHours || 0),
    overtimeRate: Number(input.overtimeRate || 0),
    hourlyRate: hourlyEquivalent,
    overtimeMultiplier: Number(input.overtimeMultiplier || 1.5),
    secondTierEnabled: Boolean(input.secondTierEnabled),
    secondTierAfterHours: Number(input.secondTierAfterHours || 12),
    secondTierMultiplier: Number(input.secondTierMultiplier || 2),
  });

  // Daily pay is a flat day rate; OT is additive on top.
  const regularPay = dailyRate;
  const allowancePay = calculateNightAllowance(input);
  const result = buildResultBase(duration, ot, allowancePay, regularPay);
  result.regularHours = ot.regularHours;
  result.hourlyRate = round(hourlyEquivalent);
  result.dailyRate = round(dailyRate);
  result.weeklyRate = 0;
  return result;
}

function calculateWeekly(input) {
  const errors = {};
  const weeklyRate = Number(input.weeklyRate);
  const weeklyWorkingDays = Number(input.weeklyWorkingDays);
  const daysWorked = Number(input.daysWorked);

  if (!Number.isFinite(weeklyRate) || weeklyRate <= 0) {
    errors.weeklyRate = "Enter a weekly salary greater than 0.";
  }
  if (!Number.isFinite(weeklyWorkingDays) || weeklyWorkingDays <= 0) {
    errors.weeklyWorkingDays = "Working days must be greater than 0.";
  }
  if (!Number.isFinite(daysWorked) || daysWorked <= 0) {
    errors.daysWorked = "Days worked must be greater than 0.";
  }
  if (
    Number.isFinite(daysWorked) &&
    Number.isFinite(weeklyWorkingDays) &&
    daysWorked > weeklyWorkingDays
  ) {
    errors.daysWorked = "Days worked cannot exceed working days.";
  }
  validateCommonPay(input, errors);

  const hasTimes = Boolean(input.startTime && input.endTime);
  if (hasTimes) {
    validateTimes(input, errors);
  }
  throwFieldErrors(errors);

  const derivedDailyRate = weeklyRate / weeklyWorkingDays;
  const regularPay = derivedDailyRate * daysWorked;

  let duration;
  if (hasTimes) {
    try {
      duration = getShiftDuration(input);
      // Scale hours by days worked for weekly period entries that include a sample day length
      duration = {
        ...duration,
        paidHours: round(duration.paidHours * daysWorked, 4),
        grossHours: round(duration.grossHours * daysWorked, 4),
        paidMinutes: duration.paidMinutes * daysWorked,
        grossMinutes: duration.grossMinutes * daysWorked,
      };
    } catch (error) {
      if (error.fieldErrors) throw error;
      duration = {
        crossesMidnight: false,
        grossMinutes: 0,
        paidMinutes: 0,
        breakMinutes: Number(input.breakMinutes || 0),
        grossHours: 0,
        paidHours: round(
          daysWorked * Number(input.regularHoursLimit ?? input.normalHours ?? 8),
          4,
        ),
      };
    }
  } else {
    const normal = Number(input.regularHoursLimit ?? input.normalHours ?? 8);
    duration = {
      crossesMidnight: false,
      grossMinutes: daysWorked * normal * MINUTES_PER_HOUR,
      paidMinutes: daysWorked * normal * MINUTES_PER_HOUR,
      breakMinutes: Number(input.breakMinutes || 0),
      grossHours: round(daysWorked * normal, 4),
      paidHours: round(daysWorked * normal, 4),
    };
  }

  const otEnabled = input.otEnabled !== false;
  const overtimeMode = input.overtimeMode || "manual";
  const hourlyEquivalent =
    duration.paidHours > 0 ? regularPay / duration.paidHours : derivedDailyRate / 8;

  const ot = calculateOvertime({
    paidHours: duration.paidHours,
    regularHoursLimit:
      Number(input.regularHoursLimit ?? input.normalHours ?? 8) * daysWorked,
    overtimeMode,
    otEnabled,
    overtimeHours: Number(input.overtimeHours || 0),
    overtimeRate: Number(input.overtimeRate || 0),
    hourlyRate: hourlyEquivalent,
    overtimeMultiplier: Number(input.overtimeMultiplier || 1.5),
    secondTierEnabled: Boolean(input.secondTierEnabled),
    secondTierAfterHours:
      Number(input.secondTierAfterHours || 12) * daysWorked,
    secondTierMultiplier: Number(input.secondTierMultiplier || 2),
  });

  const allowancePay = calculateNightAllowance(input);
  const result = buildResultBase(duration, ot, allowancePay, regularPay);
  result.hourlyRate = round(hourlyEquivalent);
  result.dailyRate = round(derivedDailyRate);
  result.weeklyRate = round(weeklyRate);
  result.weeklyWorkingDays = weeklyWorkingDays;
  result.daysWorked = daysWorked;
  return result;
}

function calculateShiftPay(input) {
  const payType = input.payType || "hourly";
  if (payType === "daily") return calculateDaily(input);
  if (payType === "weekly") return calculateWeekly(input);
  return calculateHourly(input);
}

/** @deprecated Prefer calculateShiftPay / calculateHourly */
function calculateShift(input) {
  return calculateHourly({ ...input, payType: "hourly", otEnabled: true, overtimeMode: input.overtimeMode || "automatic" });
}

function validateShiftInput(input) {
  const errors = {};
  const payType = input.payType || "hourly";
  if (payType === "hourly") {
    const hourlyRate = Number(input.hourlyRate);
    if (!Number.isFinite(hourlyRate) || hourlyRate <= 0) {
      errors.hourlyRate = "Enter an hourly rate greater than 0.";
    }
    validateTimes(input, errors);
  } else if (payType === "daily") {
    const dailyRate = Number(input.dailyRate);
    if (!Number.isFinite(dailyRate) || dailyRate <= 0) {
      errors.dailyRate = "Enter a daily pay greater than 0.";
    }
    validateTimes(input, errors);
  } else if (payType === "weekly") {
    const weeklyRate = Number(input.weeklyRate);
    if (!Number.isFinite(weeklyRate) || weeklyRate <= 0) {
      errors.weeklyRate = "Enter a weekly salary greater than 0.";
    }
  }
  validateCommonPay(input, errors);
  return errors;
}

function createShiftRecord(input, result, existingId) {
  const now = new Date().toISOString();
  const payType = input.payType || "hourly";
  return {
    id: existingId || generateShiftId(),
    date: input.date,
    shiftName: String(input.shiftName || input.label || "").trim() || "Work shift",
    payType,
    startTime: input.startTime || "09:00",
    endTime: input.endTime || "17:00",
    isMultiDay: Boolean(input.isMultiDay || input.useDateRange),
    rangeEndDate: input.rangeEndDate || "",
    breakMinutes: Number(input.breakMinutes || result.breakMinutes || 0),
    currency: input.currency || input.currencySymbol || "₹",
    currencyCode: input.currencyCode || "INR",
    hourlyRate: Number(input.hourlyRate || result.hourlyRate || 0),
    dailyRate: Number(input.dailyRate || result.dailyRate || 0),
    weeklyRate: Number(input.weeklyRate || result.weeklyRate || 0),
    weeklyWorkingDays: Number(input.weeklyWorkingDays || result.weeklyWorkingDays || 6),
    daysWorked: Number(input.daysWorked || result.daysWorked || 1),
    overtimeRate: Number(
      input.overtimeRate ||
        (Number(input.hourlyRate || 0) * Number(input.overtimeMultiplier || 1.5)),
    ),
    overtimeHours: Number(input.overtimeHours || result.overtimeHours || 0),
    totalHoursWorked: Number(
      input.totalHoursWorked || result.paidHours || result.totalHours || 0,
    ),
    nightAllowance: Number(input.nightAllowance || result.nightAllowance || 0),
    overtimeMode: input.overtimeMode || "automatic",
    otEnabled: input.otEnabled !== false,
    overtimeRule: {
      regularHoursLimit: Number(input.regularHoursLimit ?? input.normalHours ?? 8),
      overtimeMultiplier: Number(input.overtimeMultiplier || 1.5),
      secondTierEnabled: false,
      secondTierAfterHours: Number(input.secondTierAfterHours || 12),
      secondTierMultiplier: Number(input.secondTierMultiplier || 2),
    },
    normalHours: Number(input.regularHoursLimit ?? input.normalHours ?? 8),
    totalHours: Number(result.totalHours ?? result.paidHours ?? 0),
    regularHours: Number(result.regularHours || 0),
    calculatedOTHours: Number(result.calculatedOTHours ?? result.overtimeHours ?? 0),
    regularPay: Number(result.regularPay || 0),
    overtimePay: Number(result.overtimePay || 0),
    allowancePay: Number(result.allowancePay ?? result.nightAllowance ?? 0),
    grossPay: Number(result.grossPay ?? result.totalPay ?? 0),
    crossesMidnight: Boolean(result.crossesMidnight),
    overtimeTierOneHours: Number(result.overtimeTierOneHours || 0),
    overtimeTierTwoHours: Number(result.overtimeTierTwoHours || 0),
    overtimeTierOnePay: Number(result.overtimeTierOnePay || 0),
    overtimeTierTwoPay: Number(result.overtimeTierTwoPay || 0),
    createdAt: now,
    updatedAt: now,
  };
}

/** @deprecated Prefer createShiftRecord */
function createCalculationRecord(input, result, existingId) {
  return createShiftRecord(
    {
      ...input,
      shiftName: input.label || input.shiftName,
      currency: input.currencySymbol || input.currency,
      payType: input.payType || "hourly",
    },
    result,
    existingId,
  );
}

module.exports = {
  parseTimeToMinutes,
  getShiftDuration,
  calculateNightAllowance,
  calculateGross,
  calculateOvertime,
  calculateHourly,
  calculateDaily,
  calculateWeekly,
  calculateShiftPay,
  calculateShift,
  validateShiftInput,
  createShiftRecord,
  createCalculationRecord,
  migrateLegacyRecord,
  round,
};
