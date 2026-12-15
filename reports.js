/* AI Usage Disclosure:
 * OpenAI Codex generated the report filtering and rendering implementation.
 */
"use strict";

const reportPeriod = document.querySelector("#report-period");
const reportFrom = document.querySelector("#report-from");
const reportTo = document.querySelector("#report-to");
const reportCustomDates = document.querySelector("#report-custom-dates");
const reportOutput = document.querySelector("#report-output");
const reportError = document.querySelector("#report-error");
const reportRows = document.querySelector("#report-rows");

function renderReports() {
  reportCustomDates.hidden = reportPeriod.value !== "custom";
  reportError.textContent = "";
  reportOutput.hidden = false;

  let report;
  try {
    report = buildSalesReport(data.sales, getReportRange(
      reportPeriod.value, reportFrom.value, reportTo.value
    ));
  } catch (error) {
    reportOutput.hidden = true;
    reportError.textContent = error.message;
    return;
  }

  document.querySelector("#report-revenue").textContent = currency.format(report.revenueCents / 100);
  document.querySelector("#report-units").textContent = report.units.toLocaleString();
  document.querySelector("#report-count").textContent = report.transactions.length.toLocaleString();

  reportRows.replaceChildren();
  for (const { sale, itemsSold } of report.transactions) {
    const row = reportRows.insertRow();
    for (const value of [
      dateTime.format(new Date(sale.occurredAt)), sale.items.map(item => item.productName).join(", "),
      itemsSold, currency.format(sale.totalCents / 100), sale.isSimulated ? "Simulated · Demo data" : "POS",
    ]) row.insertCell().textContent = value;
    const view = row.insertCell().appendChild(document.createElement("button"));
    view.type = "button";
    view.textContent = "View";
    view.setAttribute("aria-label", "View transaction " + sale.id);
    view.addEventListener("click", () => openSaleDetails(sale));
  }
  if (!report.transactions.length) {
    const cell = reportRows.insertRow().insertCell();
    cell.colSpan = 6;
    cell.textContent = "No recorded sales in this period.";
  }
}

for (const control of [reportPeriod, reportFrom, reportTo]) {
  control.addEventListener("change", renderReports);
}
