const {
  calculateHourly,
  calculateDaily,
  calculateWeekly,
  calculateShift,
} = require("../src/features/shift-calculator/engine");

const hourlyDefaults = {
  payType: "hourly",
  hourlyRate: 100,
  startTime: "09:00",
  endTime: "17:00",
  breakMinutes: 0,
  regularHoursLimit: 8,
  overtimeMultiplier: 1.5,
  secondTierEnabled: true,
  secondTierAfterHours: 12,
  secondTierMultiplier: 2,
  nightAllowance: 0,
  otEnabled: true,
  overtimeMode: "automatic",
};

const normal = calculateHourly(hourlyDefaults);
assertEqual(normal.paidHours, 8);
assertEqual(normal.totalPay, 800);
assertEqual(normal.overtimePay, 0);

const overtime = calculateHourly({ ...hourlyDefaults, endTime: "19:00" });
assertEqual(overtime.paidHours, 10);
assertEqual(overtime.overtimeTierOneHours, 2);
assertEqual(overtime.totalPay, 1100);

const overnight = calculateHourly({
  ...hourlyDefaults,
  startTime: "22:00",
  endTime: "06:00",
  breakMinutes: 30,
});
assertEqual(overnight.crossesMidnight, true);
assertEqual(overnight.paidHours, 7.5);
assertEqual(overnight.totalPay, 750);

const secondTier = calculateHourly({
  ...hourlyDefaults,
  startTime: "06:00",
  endTime: "21:00",
});
assertEqual(secondTier.paidHours, 15);
assertEqual(secondTier.overtimeTierOneHours, 4);
assertEqual(secondTier.overtimeTierTwoHours, 3);
assertEqual(secondTier.totalPay, 2000);

const allowance = calculateHourly({ ...hourlyDefaults, nightAllowance: 250 });
assertEqual(allowance.totalPay, 1050);

const legacy = calculateShift(hourlyDefaults);
assertEqual(legacy.totalPay, 800);

assertThrows(
  () => calculateHourly({ ...hourlyDefaults, breakMinutes: 480 }),
  /shorter than the shift/,
);

const daily = calculateDaily({
  payType: "daily",
  dailyRate: 1800,
  startTime: "09:00",
  endTime: "19:00",
  breakMinutes: 0,
  otEnabled: true,
  overtimeMode: "manual",
  overtimeHours: 2,
  overtimeRate: 350,
  nightAllowance: 100,
  regularHoursLimit: 8,
});
assertEqual(daily.regularPay, 1800);
assertEqual(daily.overtimePay, 700);
assertEqual(daily.allowancePay, 100);
assertEqual(daily.grossPay, 2600);

const weekly = calculateWeekly({
  payType: "weekly",
  weeklyRate: 18000,
  weeklyWorkingDays: 6,
  daysWorked: 5,
  otEnabled: true,
  overtimeMode: "manual",
  overtimeHours: 2,
  overtimeRate: 350,
  nightAllowance: 0,
  regularHoursLimit: 8,
});
assertEqual(weekly.dailyRate, 3000);
assertEqual(weekly.regularPay, 15000);
assertEqual(weekly.overtimePay, 700);
assertEqual(weekly.grossPay, 15700);

const noOt = calculateHourly({
  ...hourlyDefaults,
  endTime: "19:00",
  otEnabled: false,
});
assertEqual(noOt.overtimePay, 0);
assertEqual(noOt.totalPay, 1000);

// Automatic OT: schedule 9-5 but total hours worked is 10 → 2h OT
const autoOtFromTotal = calculateHourly({
  ...hourlyDefaults,
  startTime: "09:00",
  endTime: "17:00",
  totalHoursWorked: 10,
  overtimeMode: "automatic",
  otEnabled: true,
  overtimeMultiplier: 1.5,
  secondTierEnabled: false,
});
assertEqual(autoOtFromTotal.paidHours, 10);
assertEqual(autoOtFromTotal.regularHours, 8);
assertEqual(autoOtFromTotal.overtimeHours, 2);
assertEqual(autoOtFromTotal.overtimePay, 300);
assertEqual(autoOtFromTotal.totalPay, 1100);

// Automatic OT: longer end time must not be overridden by a lower totalHoursWorked
const autoOtFromSchedule = calculateHourly({
  ...hourlyDefaults,
  startTime: "09:00",
  endTime: "19:00",
  totalHoursWorked: 8,
  overtimeMode: "automatic",
  otEnabled: true,
  overtimeMultiplier: 1.5,
  secondTierEnabled: false,
});
assertEqual(autoOtFromSchedule.paidHours, 10);
assertEqual(autoOtFromSchedule.overtimeHours, 2);
assertEqual(autoOtFromSchedule.totalPay, 1100);

console.log("✓ Shift calculation tests passed (hourly, daily, weekly, OT modes).");

function assertEqual(actual, expected) {
  if (actual !== expected) {
    throw new Error(`Expected ${expected}, got ${actual}`);
  }
}

function assertThrows(fn, pattern) {
  let threw = false;
  try {
    fn();
  } catch (error) {
    threw = true;
    if (pattern && !pattern.test(String(error.message || error))) {
      throw new Error(`Thrown error did not match ${pattern}: ${error.message}`);
    }
  }
  if (!threw) throw new Error("Expected function to throw.");
}
