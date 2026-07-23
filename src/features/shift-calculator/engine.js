const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

function round(value, digits = 2) {
  const factor = 10 ** digits;
  return Math.round((Number(value) + Number.EPSILON) * factor) / factor;
}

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

function validateShiftInput(input) {
  const errors = {};
  const hourlyRate = Number(input.hourlyRate);
  const breakMinutes = Number(input.breakMinutes || 0);
  const regularHoursLimit = Number(input.regularHoursLimit);
  const overtimeMultiplier = Number(input.overtimeMultiplier);
  const secondTierAfterHours = Number(input.secondTierAfterHours);
  const secondTierMultiplier = Number(input.secondTierMultiplier);
  const nightAllowance = Number(input.nightAllowance || 0);

  if (!Number.isFinite(hourlyRate) || hourlyRate <= 0) {
    errors.hourlyRate = "Enter an hourly rate greater than 0.";
  }
  if (!Number.isFinite(breakMinutes) || breakMinutes < 0) {
    errors.breakMinutes = "Break duration cannot be negative.";
  }
  if (!Number.isFinite(regularHoursLimit) || regularHoursLimit <= 0) {
    errors.regularHoursLimit = "Regular hours must be greater than 0.";
  }
  if (!Number.isFinite(overtimeMultiplier) || overtimeMultiplier < 1) {
    errors.overtimeMultiplier = "Overtime multiplier must be at least 1.";
  }
  if (input.secondTierEnabled) {
    if (
      !Number.isFinite(secondTierAfterHours) ||
      secondTierAfterHours <= regularHoursLimit ||
      secondTierAfterHours > 24
    ) {
      errors.secondTierAfterHours =
        "Second-tier hours must be greater than regular hours and no more than 24.";
    }
    if (!Number.isFinite(secondTierMultiplier) || secondTierMultiplier < 1) {
      errors.secondTierMultiplier =
        "Second-tier multiplier must be at least 1.";
    }
  }
  if (!Number.isFinite(nightAllowance) || nightAllowance < 0) {
    errors.nightAllowance = "Allowance cannot be negative.";
  }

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

  return errors;
}

function calculateShift(input) {
  const errors = validateShiftInput(input);
  if (Object.keys(errors).length > 0) {
    const error = new Error("Please correct the highlighted fields.");
    error.fieldErrors = errors;
    throw error;
  }

  const startMinutes = parseTimeToMinutes(input.startTime);
  const endMinutes = parseTimeToMinutes(input.endTime);
  const crossesMidnight = endMinutes <= startMinutes;
  const grossMinutes = crossesMidnight
    ? endMinutes + MINUTES_PER_DAY - startMinutes
    : endMinutes - startMinutes;
  const breakMinutes = Number(input.breakMinutes || 0);

  if (breakMinutes >= grossMinutes) {
    const error = new Error("Break duration must be shorter than the shift.");
    error.fieldErrors = {
      breakMinutes: "Break duration must be shorter than the shift.",
    };
    throw error;
  }

  const paidMinutes = grossMinutes - breakMinutes;
  const paidHours = paidMinutes / MINUTES_PER_HOUR;
  const grossHours = grossMinutes / MINUTES_PER_HOUR;
  const regularHoursLimit = Number(input.regularHoursLimit);
  const secondTierAfterHours = Number(input.secondTierAfterHours);
  const hourlyRate = Number(input.hourlyRate);

  const regularHours = Math.min(paidHours, regularHoursLimit);
  const overtimeHoursTotal = Math.max(0, paidHours - regularHoursLimit);

  let overtimeTierOneHours = overtimeHoursTotal;
  let overtimeTierTwoHours = 0;

  if (input.secondTierEnabled && paidHours > secondTierAfterHours) {
    overtimeTierOneHours = Math.max(
      0,
      secondTierAfterHours - regularHoursLimit,
    );
    overtimeTierTwoHours = paidHours - secondTierAfterHours;
  }

  const regularPay = regularHours * hourlyRate;
  const overtimeTierOnePay =
    overtimeTierOneHours * hourlyRate * Number(input.overtimeMultiplier);
  const overtimeTierTwoPay =
    overtimeTierTwoHours * hourlyRate * Number(input.secondTierMultiplier);
  const nightAllowance = Number(input.nightAllowance || 0);
  const overtimePay = overtimeTierOnePay + overtimeTierTwoPay;
  const totalPay = regularPay + overtimePay + nightAllowance;

  return {
    crossesMidnight,
    grossMinutes,
    paidMinutes,
    breakMinutes,
    grossHours: round(grossHours, 4),
    paidHours: round(paidHours, 4),
    regularHours: round(regularHours, 4),
    overtimeHours: round(overtimeHoursTotal, 4),
    overtimeTierOneHours: round(overtimeTierOneHours, 4),
    overtimeTierTwoHours: round(overtimeTierTwoHours, 4),
    hourlyRate: round(hourlyRate),
    regularPay: round(regularPay),
    overtimeTierOnePay: round(overtimeTierOnePay),
    overtimeTierTwoPay: round(overtimeTierTwoPay),
    overtimePay: round(overtimePay),
    nightAllowance: round(nightAllowance),
    totalPay: round(totalPay),
  };
}

function createCalculationRecord(input, result, existingId) {
  const now = new Date().toISOString();
  return {
    id:
      existingId ||
      `shift_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    label: String(input.label || "").trim() || "Work shift",
    date: input.date,
    createdAt: now,
    updatedAt: now,
    input: {
      ...input,
      hourlyRate: Number(input.hourlyRate),
      breakMinutes: Number(input.breakMinutes || 0),
      regularHoursLimit: Number(input.regularHoursLimit),
      overtimeMultiplier: Number(input.overtimeMultiplier),
      secondTierAfterHours: Number(input.secondTierAfterHours),
      secondTierMultiplier: Number(input.secondTierMultiplier),
      nightAllowance: Number(input.nightAllowance || 0),
    },
    result,
  };
}

module.exports = {
  calculateShift,
  createCalculationRecord,
  parseTimeToMinutes,
  validateShiftInput,
};
