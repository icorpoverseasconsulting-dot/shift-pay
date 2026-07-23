const assert = require("node:assert/strict");
const {
  calculateShift,
} = require("../src/features/shift-calculator/engine");

const defaults = {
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
};

const normal = calculateShift(defaults);
assert.equal(normal.paidHours, 8);
assert.equal(normal.totalPay, 800);
assert.equal(normal.overtimePay, 0);

const overtime = calculateShift({ ...defaults, endTime: "19:00" });
assert.equal(overtime.paidHours, 10);
assert.equal(overtime.overtimeTierOneHours, 2);
assert.equal(overtime.totalPay, 1100);

const overnight = calculateShift({
  ...defaults,
  startTime: "22:00",
  endTime: "06:00",
  breakMinutes: 30,
});
assert.equal(overnight.crossesMidnight, true);
assert.equal(overnight.paidHours, 7.5);
assert.equal(overnight.totalPay, 750);

const secondTier = calculateShift({
  ...defaults,
  startTime: "06:00",
  endTime: "21:00",
});
assert.equal(secondTier.paidHours, 15);
assert.equal(secondTier.overtimeTierOneHours, 4);
assert.equal(secondTier.overtimeTierTwoHours, 3);
assert.equal(secondTier.totalPay, 2000);

const allowance = calculateShift({ ...defaults, nightAllowance: 250 });
assert.equal(allowance.totalPay, 1050);

assert.throws(
  () => calculateShift({ ...defaults, breakMinutes: 480 }),
  /shorter than the shift/,
);

console.log("✓ Shift calculation tests passed (6 scenarios).");
