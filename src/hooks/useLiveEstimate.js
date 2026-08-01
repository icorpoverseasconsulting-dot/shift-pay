import { useMemo } from "react";

import { calculateShiftPay } from "../features/shift-calculator/engine";

export function useLiveEstimate(form) {
  return useMemo(() => {
    try {
      const result = calculateShiftPay({
        ...form,
        shiftName: form.shiftName || form.label || "",
        currency: form.currencySymbol || form.currency,
        hourlyRate: Number(form.hourlyRate || 0),
        dailyRate: Number(form.dailyRate || 0),
        weeklyRate: Number(form.weeklyRate || 0),
        weeklyWorkingDays: Number(form.weeklyWorkingDays || 6),
        daysWorked: Number(form.daysWorked || 1),
        breakMinutes: Number(form.breakMinutes || 0),
        regularHoursLimit: Number(form.regularHoursLimit || 8),
        overtimeMultiplier: Number(form.overtimeMultiplier || 1.5),
        secondTierAfterHours: Number(form.secondTierAfterHours || 12),
        secondTierMultiplier: Number(form.secondTierMultiplier || 2),
        nightAllowance: Number(form.nightAllowance || 0),
        overtimeHours: Number(form.overtimeHours || 0),
        overtimeRate: Number(form.overtimeRate || 0),
        otEnabled: form.otEnabled !== false,
        overtimeMode: form.overtimeMode || "automatic",
      });
      return {
        regularHours: result.regularHours,
        overtimeHours: result.overtimeHours,
        estimatedEarnings: result.grossPay,
        valid: true,
        result,
      };
    } catch {
      return {
        regularHours: 0,
        overtimeHours: 0,
        estimatedEarnings: 0,
        valid: false,
        result: null,
      };
    }
  }, [form]);
}
