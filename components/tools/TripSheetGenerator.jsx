// components/tools/TripSheetGenerator.jsx
// The free trip sheet generator inside /blog/trip-sheet-format: fill in a trip, see the totals, then
// print it (or save as PDF from the print dialog) or download it as Excel. Sums and rows:
// lib/trip-sheet.js (tested); the Excel file: lib/xlsx.js. Everything runs in the browser, so nothing
// typed is sent to the server. No sign-up. It opens with the post's sample trip, labelled as such.

"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { Download, Printer, RotateCcw } from "lucide-react";
import {
  calculateTripSheet,
  EMPTY_TRIP_SHEET,
  formatKm,
  formatRupees,
  TRIP_EXPENSES,
  TRIP_SHEET_EXAMPLE,
  TripSheetInputError,
  tripSheetRows,
  VEHICLE_TYPES
} from "@/lib/trip-sheet";
import { formSheetXlsx } from "@/lib/xlsx";

const INPUT =
  "w-full min-w-0 rounded-xl bg-canvas border border-line px-3 py-2.5 text-base text-fg placeholder:text-slate-500 focus:outline-none focus:border-cyan-400";
const LABEL = "block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5";
const TITLE = "Trip Sheet";

/** Clarity custom event, when Clarity is loaded (lib/clarity.js); a no-op otherwise. */
const track = (name) => {
  try {
    window.clarity?.("event", name);
  } catch {}
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The filled sheet as a printable A4 page, in the look of the downloadable template. */
function printPage(rows) {
  const body = rows
    .map(([label, value, bold]) => `<tr${bold ? ' class="b"' : ""}><th>${esc(label)}</th><td>${esc(value)}</td></tr>`)
    .join("");
  return `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><title>${TITLE}</title>
<style>
@page { size: A4 portrait; margin: 14mm; }
* { box-sizing: border-box; }
body { margin: 0; color: #0f172a; font-family: "Segoe UI", Arial, sans-serif; }
h1 { font-size: 24px; margin: 0 0 14px; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
th, td { border: 1px solid #94a3b8; padding: 5px 10px; text-align: left; vertical-align: middle; height: 28px; }
th { width: 40%; font-weight: 500; }
tr.b th, tr.b td { font-weight: 700; }
p { font-size: 11px; color: #64748b; margin: 12px 0 0; }
</style></head><body>
<h1>${TITLE}</h1><table><tbody>${body}</tbody></table>
<p>Made with the free trip sheet generator at getzugee.com</p>
</body></html>`;
}

/** @param {{ compact?: boolean }} props  compact: one column, for the reading width of a blog post. */
export default function TripSheetGenerator({ compact = false }) {
  const id = useId();
  const [sheet, setSheet] = useState(TRIP_SHEET_EXAMPLE);
  const [isExample, setIsExample] = useState(true);
  const [notice, setNotice] = useState("");

  const goods = VEHICLE_TYPES.find((v) => v.value === sheet.vehicleType)?.goods ?? true;
  const outcome = useMemo(() => {
    try {
      return { result: calculateTripSheet(sheet) };
    } catch (error) {
      if (error instanceof TripSheetInputError) return { error: error.message };
      throw error;
    }
  }, [sheet]);

  const set = (key, value) => {
    setSheet((all) => ({ ...all, [key]: value }));
    setIsExample(false);
    setNotice("");
  };

  const fileName = () => `trip-sheet${sheet.tripSheetNo ? `-${sheet.tripSheetNo.replace(/[^\w-]+/g, "")}` : ""}`;

  const print = () => {
    if (!outcome.result) return;
    const win = window.open("", "_blank");
    if (!win) {
      setNotice("Your browser blocked the print window. Allow pop-ups for this site, or use Download Excel.");
      return;
    }
    win.document.write(printPage(tripSheetRows(sheet, outcome.result)));
    win.document.close();
    win.focus();
    win.print();
    track("trip_sheet_print");
  };

  const downloadExcel = () => {
    if (!outcome.result) return;
    const bytes = formSheetXlsx({ title: TITLE, rows: tripSheetRows(sheet, outcome.result) });
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName()}.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    track("trip_sheet_excel");
  };

  const field = (key, label, { placeholder = "", type = "text", numeric = false, hint } = {}) => (
    <div key={key}>
      <label htmlFor={`${id}-${key}`} className={LABEL}>
        {label}
        {hint && <span className="normal-case tracking-normal font-normal"> ({hint})</span>}
      </label>
      <input
        id={`${id}-${key}`}
        className={INPUT}
        type={type}
        inputMode={numeric ? "decimal" : undefined}
        value={sheet[key]}
        placeholder={placeholder}
        onChange={(e) => set(key, e.target.value)}
      />
    </div>
  );

  const r = outcome.result;
  return (
    <div id="trip-sheet-generator" className={`scroll-mt-28 grid grid-cols-1 gap-6 items-start ${compact ? "" : "lg:grid-cols-[minmax(0,1fr)_360px]"}`}>
      <div className="p-5 sm:p-6 rounded-3xl bg-card border border-line shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <p className="text-sm text-slate-400 m-0">
            {isExample ? "Showing the sample trip (Salem → Chennai → Salem). Replace it with your own trip." : "Your trip. Nothing you type leaves this page."}
          </p>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => {
                setSheet(EMPTY_TRIP_SHEET);
                setIsExample(false);
                setNotice("");
              }}
              className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-fg cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Clear all
            </button>
            {!isExample && (
              <button
                type="button"
                onClick={() => {
                  setSheet(TRIP_SHEET_EXAMPLE);
                  setIsExample(true);
                  setNotice("");
                }}
                className="text-sm text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                Load sample
              </button>
            )}
          </div>
        </div>

        <fieldset className="mb-6 border-0 p-0 m-0">
          <legend className="text-base font-bold text-fg mb-3">Vehicle and trip</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor={`${id}-vehicleType`} className={LABEL}>
                Vehicle type
              </label>
              <select id={`${id}-vehicleType`} className={INPUT} value={sheet.vehicleType} onChange={(e) => set("vehicleType", e.target.value)}>
                {VEHICLE_TYPES.map((v) => (
                  <option key={v.value} value={v.value}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            {field("vehicleNo", "Vehicle no.", { placeholder: "TN 00 AA 0000" })}
            {field("tripSheetNo", "Trip sheet no.", { placeholder: "0148" })}
            {field("date", "Date", { type: "date" })}
            {field("driver", "Driver name & mobile")}
            {field("customer", "Customer")}
            {field("from", "From", { placeholder: "Salem" })}
            {field("to", "To", { placeholder: "Chennai" })}
            {field("departure", "Departure", { hint: "date / time" })}
            {field("arrival", "Arrival", { hint: "date / time" })}
            {field("openingKm", "Opening km", { numeric: true, placeholder: "0" })}
            {field("closingKm", "Closing km", { numeric: true, placeholder: "0" })}
            {field("goods", goods ? "Goods / weight" : "Passengers", { placeholder: goods ? "Cotton yarn, 12 tonnes" : "Number of passengers" })}
            {goods && field("lrNo", "LR no.", { hint: "optional" })}
            {goods && field("ewayBillNo", "E-way bill no.", { hint: "optional" })}
            {goods && field("pod", "POD received?", { placeholder: "Yes / No" })}
          </div>
        </fieldset>

        <fieldset className="mb-6 border-0 p-0 m-0">
          <legend className="text-base font-bold text-fg mb-3">Trip expenses (₹)</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {field("dieselLitres", "Diesel", { numeric: true, hint: "litres", placeholder: "0" })}
            {TRIP_EXPENSES.filter((e) => goods || !e.goodsOnly).map((e) =>
              field(e.key, e.label, { numeric: true, hint: "₹", placeholder: "0" })
            )}
          </div>
        </fieldset>

        <fieldset className="border-0 p-0 m-0">
          <legend className="text-base font-bold text-fg mb-3">Money</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {field("advance", "Advance given to the driver", { numeric: true, hint: "₹", placeholder: "0" })}
            {field("freight", goods ? "Freight amount" : "Trip amount", { numeric: true, hint: "₹", placeholder: "0" })}
          </div>
        </fieldset>
      </div>

      <section
        aria-labelledby={`${id}-result`}
        aria-live="polite"
        className={`p-5 sm:p-6 rounded-3xl bg-card border border-cyan-400/30 shadow-card ${compact ? "" : "lg:sticky lg:top-28"}`}
      >
        <h3 id={`${id}-result`} className="text-xl font-bold text-fg mt-0 mb-4">
          Your trip sheet
        </h3>
        {outcome.error && (
          <p role="alert" className="text-amber-400 m-0">
            Please check: {outcome.error}.
          </p>
        )}
        {r && (
          <>
            <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-base m-0">
              <dt className="text-slate-400">Total km</dt>
              <dd className="m-0 text-right font-semibold text-fg">{r.totalKm === null ? "–" : `${formatKm(r.totalKm)} km`}</dd>
              <dt className="text-slate-400">Total expenses</dt>
              <dd className="m-0 text-right font-semibold text-fg">{formatRupees(r.totalExpenses)}</dd>
              {r.balance !== null && (
                <>
                  <dt className="text-slate-400">{r.balance >= 0 ? "Driver returns" : "Pay the driver"}</dt>
                  <dd className="m-0 text-right font-semibold text-fg">{formatRupees(Math.abs(r.balance))}</dd>
                </>
              )}
              {r.freightLessExpenses !== null && (
                <>
                  <dt className="text-slate-400">{goods ? "Freight" : "Trip amount"} less trip expenses</dt>
                  <dd className={`m-0 text-right font-bold ${r.freightLessExpenses < 0 ? "text-amber-400" : "text-cyan-300"}`}>
                    {formatRupees(r.freightLessExpenses)}
                  </dd>
                </>
              )}
            </dl>
            {r.freightLessExpenses !== null && (
              <p className="text-sm text-slate-400 mt-3 mb-0">
                This is before EMI, insurance, tyres and the empty return.{" "}
                {goods && (
                  <Link href="/tools/truck-trip-profit-calculator" className="text-cyan-400 hover:text-cyan-300 underline">
                    Work out the real profit
                  </Link>
                )}
              </p>
            )}
            <div className="flex flex-col sm:flex-row gap-3 mt-5">
              <button type="button" onClick={print} className="btn-primary text-base !py-3 !px-6 justify-center cursor-pointer">
                <Printer className="w-4 h-4" aria-hidden="true" />
                Print or save as PDF
              </button>
              <button type="button" onClick={downloadExcel} className="btn-secondary text-base !py-3 !px-6 justify-center cursor-pointer">
                <Download className="w-4 h-4" aria-hidden="true" />
                Download Excel
              </button>
            </div>
            {notice && (
              <p role="status" className="text-sm text-amber-400 mt-3 mb-0">
                {notice}
              </p>
            )}
          </>
        )}
      </section>
    </div>
  );
}
