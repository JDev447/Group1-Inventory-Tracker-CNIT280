/* AI Usage Disclosure:
 * OpenAI Codex assisted with automated prototype and sales report checks.
 */
"use strict";

// Node exposes project scripts in one VM global, as the static HTML page does.
if (typeof require === "function") {
  const fs = require("node:fs");
  const path = require("node:path");
  const vm = require("node:vm");
  for (const asset of ["data.js", "sales-processing.js", "pos-simulator.js", "reporting.js"]) {
    const filename = path.join(__dirname, "..", asset);
    vm.runInThisContext(fs.readFileSync(filename, "utf8"), { filename });
  }
}

if (typeof globalThis.structuredClone !== "function") {
  globalThis.structuredClone = value => JSON.parse(JSON.stringify(value));
}
const log = typeof print === "function" ? print : (...args) => console.log(...args);
let raw = null;
let failWrite = false;
globalThis.localStorage = {
  getItem() { return raw; },
  setItem(_key, value) {
    if (failWrite) throw new Error("Simulated storage failure");
    raw = value;
  },
};
globalThis.sampleData = () => ({
  products: [{ id: "tee", name: "T-Shirt", priceCents: 1299, variants: [
    { id: "m", sku: "TEE-M", size: "M", color: "Black", quantity: 4 },
    { id: "l", sku: "TEE-L", size: "L", color: "Black", quantity: 2 },
  ] }],
  sales: [],
});
function check(condition, message) {
  if (!condition) throw new Error("FAIL: " + message);
}
function rejects(run, pattern) {
  try { run(); } catch (error) { check(pattern.test(error.message), error.message); return; }
  throw new Error("FAIL: expected " + pattern);
}
function timestamp(year, month, day, hour) {
  return new Date(year, month - 1, day, hour).toISOString();
}
const sale = (id, quantities, occurredAt = timestamp(2026, 12, 13, 23)) => ({
  id, occurredAt, isSimulated: true,
  items: quantities.map(([variantId, quantity]) => ({
    productId: "tee", variantId, quantity, unitPriceCents: 1299,
  })),
});

const first = processSale(sale("first", [["m", 2], ["l", 1]]));
check(first.sale.totalCents === 3897, "sale total in cents");
check(first.data.products[0].variants[0].quantity === 2, "stock decremented");
check(first.data.products[0].variants[1].quantity === 1, "only each requested quantity is decremented");
check(readStoredData().sales.length === 1, "sale survives new read");
rejects(() => processSale(sale("first", [["m", 1]])), /already been recorded/);
const saved = raw;
rejects(() => processSale(sale("oversell", [["l", 1], ["m", 3]])), /Insufficient stock/);
check(raw === saved, "rejected multi-item sale leaves all persisted data unchanged");
failWrite = true;
rejects(() => processSale(sale("cannot-write", [["m", 1]])), /storage failure/);
failWrite = false;
check(raw === saved, "write failure leaves sale and inventory unchanged");

const staleSnapshot = readStoredData();
processSale(sale("next-day", [["m", 1]], timestamp(2026, 12, 14, 0)));
rejects(() => persistData(staleSnapshot, staleSnapshot), /changed in another tab/);
const sales = readStoredData().sales;
const day = getReportRange("day", "", "", new Date(2026, 11, 13, 12));
const report = buildSalesReport(sales, day);
check(report.revenueCents === 3897 && report.units === 3 && report.transactions.length === 1, "report totals and inclusive local date");
const all = buildSalesReport(sales, {});
check(all.revenueCents === 5196 && all.units === 4 && all.transactions[0].sale.id === "next-day", "all records sorted newest first");
const week = getReportRange("week", "", "", new Date(2026, 11, 13, 12));
check(week.from === "2026-12-07" && week.to === "2026-12-13", "week starts Monday");
const month = getReportRange("month", "", "", new Date(2028, 1, 5, 12));
check(month.from === "2028-02-01" && month.to === "2028-02-29", "month ends correctly in leap year");
rejects(() => getReportRange("custom", "2026-12-14", "2026-12-13"), /on or after/);
rejects(() => getReportRange("custom", "", "2026-12-13"), /both/);
check(buildSalesReport(sales, getReportRange("custom", "2026-12-12", "2026-12-12")).transactions.length === 0, "empty custom range");
rejects(() => generateSimulatedSale({ products: [] }), /No inventory/);
log("PASS: sales persistence, stock/duplicate/write rejection, stale save guard, date ranges, amounts and quantities.");
