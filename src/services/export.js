import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Share } from "react-native";

import { computeLifetimeStats } from "../analytics/earnings";
import { formatDate, formatHours, formatMoney, fromDateKey } from "../utils/formatters";

function csvEscape(value) {
  const text = String(value ?? "");
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function buildShiftsCsv(shifts) {
  const headers = [
    "id",
    "date",
    "shiftName",
    "payType",
    "totalHours",
    "regularHours",
    "otHours",
    "regularPay",
    "overtimePay",
    "allowancePay",
    "grossPay",
    "currency",
  ];
  const rows = (shifts || []).map((s) =>
    [
      s.id,
      s.date,
      s.shiftName,
      s.payType,
      s.totalHours,
      s.regularHours,
      s.calculatedOTHours,
      s.regularPay,
      s.overtimePay,
      s.allowancePay,
      s.grossPay,
      s.currency,
    ]
      .map(csvEscape)
      .join(","),
  );
  return [headers.join(","), ...rows].join("\n");
}

export async function exportShiftsCsv(shifts) {
  const csv = buildShiftsCsv(shifts);
  const fileUri = `${FileSystem.cacheDirectory}shiftpay-earnings.csv`;
  await FileSystem.writeAsStringAsync(fileUri, csv, {
    encoding: FileSystem.EncodingType.UTF8,
  });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(fileUri, {
      mimeType: "text/csv",
      dialogTitle: "Export ShiftPay CSV",
      UTI: "public.comma-separated-values-text",
    });
  } else {
    await Share.share({ message: csv, title: "ShiftPay CSV" });
  }
  return fileUri;
}

function buildReportHtml(shifts, currency) {
  const stats = computeLifetimeStats(shifts);
  const rows = (shifts || [])
    .map(
      (s) => `
      <tr>
        <td>${formatDate(fromDateKey(s.date))}</td>
        <td>${s.shiftName || ""}</td>
        <td>${s.payType || "hourly"}</td>
        <td>${formatHours(s.totalHours)}</td>
        <td>${formatMoney(s.grossPay, s.currency || currency)}</td>
      </tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif; padding: 24px; color: #101828; }
    h1 { font-size: 24px; margin: 0 0 8px; }
    p { color: #667085; margin: 0 0 18px; }
    .cards { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
    .card { border: 1px solid #DDE4EE; border-radius: 12px; padding: 12px 14px; min-width: 140px; }
    .label { font-size: 11px; color: #98A2B3; text-transform: uppercase; letter-spacing: 0.6px; }
    .value { font-size: 18px; font-weight: 700; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #EEF2F6; font-size: 12px; }
    th { color: #667085; font-size: 11px; text-transform: uppercase; }
  </style>
</head>
<body>
  <h1>ShiftPay Earnings Report</h1>
  <p>Offline estimate report generated on this device.</p>
  <div class="cards">
    <div class="card"><div class="label">Total Earnings</div><div class="value">${formatMoney(stats.totalEarnings, currency)}</div></div>
    <div class="card"><div class="label">Shifts</div><div class="value">${stats.lifetimeShifts}</div></div>
    <div class="card"><div class="label">Hours</div><div class="value">${formatHours(stats.totalHours)}</div></div>
  </div>
  <table>
    <thead>
      <tr><th>Date</th><th>Shift</th><th>Type</th><th>Hours</th><th>Gross</th></tr>
    </thead>
    <tbody>${rows || "<tr><td colspan='5'>No shifts</td></tr>"}</tbody>
  </table>
</body>
</html>`;
}

export async function exportShiftsPdf(shifts, currency = "₹") {
  const html = buildReportHtml(shifts, currency);
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: "application/pdf",
      dialogTitle: "Export ShiftPay PDF",
      UTI: "com.adobe.pdf",
    });
  }
  return uri;
}

export async function shareTextReport(shifts, currency = "₹") {
  const stats = computeLifetimeStats(shifts);
  const message = [
    "ShiftPay Earnings Report",
    `Total earnings: ${formatMoney(stats.totalEarnings, currency)}`,
    `Shifts: ${stats.lifetimeShifts}`,
    `Hours: ${formatHours(stats.totalHours)}`,
    `OT pay: ${formatMoney(stats.overtimePay, currency)}`,
    `Allowance: ${formatMoney(stats.allowancePay, currency)}`,
    "Estimate only. Confirm with your payslip.",
  ].join("\n");
  await Share.share({ message, title: "ShiftPay Report" });
}
