/* AI Usage Disclosure:
 * OpenAI Codex generated the report date-range and totals logic.
 */
"use strict";

// Turn a timestamp into a local calendar date; report boundaries are not UTC.
function reportDateKey(date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function getReportRange(period, from, to, now = new Date()) {
  if (period === "all") return {};
  if (period === "custom") {
    if (!from || !to) throw new Error("Choose both a start date and an end date.");
    if (from > to) throw new Error("The end date must be on or after the start date.");
    return { from, to };
  }

  // Using calendar components rather than milliseconds keeps dates correct at DST changes.
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  const end = new Date(start);
  if (period === "week") {
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    end.setTime(start.getTime());
    end.setDate(end.getDate() + 6);
  } else if (period === "month") {
    start.setDate(1);
    end.setMonth(end.getMonth() + 1, 0);
  }
  return { from: reportDateKey(start), to: reportDateKey(end) };
}

function buildSalesReport(sales, range) {
  const transactions = [];
  let revenueCents = 0;
  let units = 0;
  for (const sale of sales) {
    const date = reportDateKey(new Date(sale.occurredAt));
    if ((range.from && date < range.from) || (range.to && date > range.to)) continue;
    const itemsSold = sale.items.reduce((sum, item) => sum + item.quantity, 0);
    revenueCents += sale.totalCents;
    units += itemsSold;
    transactions.push({ sale, itemsSold });
  }
  transactions.sort((a, b) => Date.parse(b.sale.occurredAt) - Date.parse(a.sale.occurredAt));
  return { revenueCents, units, transactions };
}
