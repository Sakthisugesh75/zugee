// components/tools/LrGenerator.jsx
// The free LR (lorry receipt / bilty) generator inside /blog/lr-format: fill in a consignment, then
// print all four copies (or save them as a PDF from the print dialog) or download it as Excel. Totals,
// checks and rows: lib/lr.js (tested); the print page: lib/sheet-output.js; the Excel file: lib/xlsx.js.
// Everything runs in the browser, so nothing typed is sent to the server. No sign-up. It opens with the
// post's sample LR, labelled as such.

"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { Download, Printer, RotateCcw } from "lucide-react";
import { calculateLr, EMPTY_LR, FREIGHT_TERMS, GST_PAYERS, LR_COPIES, LR_EXAMPLE, LrInputError, lrRows } from "@/lib/lr";
import { printSheetHtml } from "@/lib/sheet-output";
import { formatRupees } from "@/lib/trip-sheet";
import { formSheetXlsx } from "@/lib/xlsx";

const INPUT =
  "w-full min-w-0 rounded-xl bg-canvas border border-line px-3 py-2.5 text-base text-fg placeholder:text-slate-500 focus:outline-none focus:border-cyan-400";
const LABEL = "block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5";
const TITLE = "LR (Lorry Receipt / Bilty)";

/** Clarity custom event, when Clarity is loaded (lib/clarity.js); a no-op otherwise. */
const track = (name) => {
  try {
    window.clarity?.("event", name);
  } catch {}
};

/** @param {{ compact?: boolean }} props  compact: one column, for the reading width of a blog post. */
export default function LrGenerator({ compact = false }) {
  const id = useId();
  const [lr, setLr] = useState(LR_EXAMPLE);
  const [isExample, setIsExample] = useState(true);
  const [allCopies, setAllCopies] = useState(true);
  const [notice, setNotice] = useState("");

  const outcome = useMemo(() => {
    try {
      return { result: calculateLr(lr) };
    } catch (error) {
      if (error instanceof LrInputError) return { error: error.message };
      throw error;
    }
  }, [lr]);

  const set = (key, value) => {
    setLr((all) => ({ ...all, [key]: value }));
    setIsExample(false);
    setNotice("");
  };
  const reset = (values, example) => {
    setLr(values);
    setIsExample(example);
    setNotice("");
  };

  const print = () => {
    if (!outcome.result) return;
    const win = window.open("", "_blank");
    if (!win) {
      setNotice("Your browser blocked the print window. Allow pop-ups for this site, or use Download Excel.");
      return;
    }
    win.document.write(
      printSheetHtml({
        title: TITLE,
        rows: lrRows(lr, outcome.result),
        copies: allCopies ? LR_COPIES : [""],
        footer: "Made with the free LR generator at getzugee.com"
      })
    );
    win.document.close();
    win.focus();
    win.print();
    track("lr_print");
  };

  const downloadExcel = () => {
    if (!outcome.result) return;
    const bytes = formSheetXlsx({ title: "LR (Lorry Receipt)", rows: lrRows(lr, outcome.result) });
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `lr${lr.lrNo ? `-${lr.lrNo.replace(/[^\w-]+/g, "")}` : ""}.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    track("lr_excel");
  };

  const field = (key, label, { placeholder = "", type = "text", numeric = false, hint, multiline = false, wide = false } = {}) => (
    <div key={key} className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={`${id}-${key}`} className={LABEL}>
        {label}
        {hint && <span className="normal-case tracking-normal font-normal"> ({hint})</span>}
      </label>
      {multiline ? (
        <textarea id={`${id}-${key}`} className={`${INPUT} resize-y`} rows={2} value={lr[key]} placeholder={placeholder} onChange={(e) => set(key, e.target.value)} />
      ) : (
        <input
          id={`${id}-${key}`}
          className={INPUT}
          type={type}
          inputMode={numeric ? "decimal" : undefined}
          value={lr[key]}
          placeholder={placeholder}
          onChange={(e) => set(key, e.target.value)}
        />
      )}
    </div>
  );
  const select = (key, label, options) => (
    <div key={key}>
      <label htmlFor={`${id}-${key}`} className={LABEL}>
        {label}
      </label>
      <select id={`${id}-${key}`} className={INPUT} value={lr[key]} onChange={(e) => set(key, e.target.value)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );

  const r = outcome.result;
  return (
    <div id="lr-generator" className={`scroll-mt-28 grid grid-cols-1 gap-6 items-start ${compact ? "" : "lg:grid-cols-[minmax(0,1fr)_360px]"}`}>
      <div className="p-5 sm:p-6 rounded-3xl bg-card border border-line shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <p className="text-sm text-slate-400 m-0">
            {isExample ? "Showing the sample LR (Salem → Chennai). Replace it with your own load." : "Your LR. Nothing you type leaves this page."}
          </p>
          <div className="flex gap-4">
            <button type="button" onClick={() => reset(EMPTY_LR, false)} className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-fg cursor-pointer">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Clear all
            </button>
            {!isExample && (
              <button type="button" onClick={() => reset(LR_EXAMPLE, true)} className="text-sm text-cyan-400 hover:text-cyan-300 cursor-pointer">
                Load sample
              </button>
            )}
          </div>
        </div>

        <fieldset className="mb-6 border-0 p-0 m-0">
          <legend className="text-base font-bold text-fg mb-3">LR and route</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {field("lrNo", "LR no.", { placeholder: "0159" })}
            {field("date", "Date", { type: "date" })}
            {field("transporter", "Transporter name, address & GSTIN", { multiline: true, wide: true })}
            {field("from", "From", { placeholder: "Salem" })}
            {field("to", "To", { placeholder: "Chennai" })}
            {field("vehicleNo", "Vehicle no.", { placeholder: "TN 00 AA 0000" })}
            {field("driver", "Driver name & mobile")}
          </div>
        </fieldset>

        <fieldset className="mb-6 border-0 p-0 m-0">
          <legend className="text-base font-bold text-fg mb-3">Parties</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {field("consignor", "Consignor (sender): name, address & GSTIN", { multiline: true, wide: true })}
            {field("consignee", "Consignee (receiver): name, address & GSTIN", { multiline: true, wide: true })}
          </div>
        </fieldset>

        <fieldset className="mb-6 border-0 p-0 m-0">
          <legend className="text-base font-bold text-fg mb-3">Goods</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {field("goods", "Description of goods", { wide: true })}
            {field("packages", "Packages & packing", { placeholder: "420 bags" })}
            {field("actualWeight", "Actual (gross) weight", { placeholder: "21 tonnes" })}
            {field("chargedWeight", "Charged weight", { placeholder: "21 tonnes" })}
            {field("goodsValue", "Value of goods", { numeric: true, hint: "₹, invoice value with GST", placeholder: "0" })}
            {field("invoice", "Party's invoice no. & date")}
            {field("ewayBillNo", "E-way bill no.")}
          </div>
        </fieldset>

        <fieldset className="border-0 p-0 m-0">
          <legend className="text-base font-bold text-fg mb-3">Freight and GST</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {field("freight", "Freight", { numeric: true, hint: "₹", placeholder: "0" })}
            {field("otherCharges", "Loading, unloading & other", { numeric: true, hint: "₹", placeholder: "0" })}
            {select("freightTerms", "Freight terms", FREIGHT_TERMS)}
            {select("gstPayableBy", "GST payable by", GST_PAYERS)}
            {field("remarks", "Remarks", { wide: true, placeholder: "Said to contain; not responsible for leakage" })}
          </div>
        </fieldset>
      </div>

      <section
        aria-labelledby={`${id}-result`}
        aria-live="polite"
        className={`p-5 sm:p-6 rounded-3xl bg-card border border-cyan-400/30 shadow-card ${compact ? "" : "lg:sticky lg:top-28"}`}
      >
        <h3 id={`${id}-result`} className="text-xl font-bold text-fg mt-0 mb-4">
          Your LR
        </h3>
        {outcome.error && (
          <p role="alert" className="text-amber-400 m-0">
            Please check: {outcome.error}.
          </p>
        )}
        {r && (
          <>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-base m-0 [&>dt]:whitespace-nowrap">
              <dt className="text-slate-400">Total freight</dt>
              <dd className="m-0 text-right font-bold text-cyan-300">{r.totalFreight === null ? "–" : formatRupees(r.totalFreight)}</dd>
              <dt className="text-slate-400">Terms</dt>
              <dd className="m-0 text-right font-semibold text-fg">{lr.freightTerms}</dd>
              <dt className="text-slate-400">GST payable by</dt>
              <dd className="m-0 text-right font-semibold text-fg">{lr.gstPayableBy}</dd>
            </dl>
            {r.warnings.length > 0 && (
              <ul className="list-disc pl-5 mt-4 mb-0 space-y-1 text-sm text-amber-400">
                {r.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            )}
            {r.needsEWayBill && (
              <p className="text-sm text-slate-400 mt-2 mb-0">
                <Link href="/blog/e-way-bill-for-transporters" className="text-cyan-400 hover:text-cyan-300 underline">
                  E-way bill rules for transporters
                </Link>
              </p>
            )}
            <label className="flex items-center gap-2 mt-5 text-sm text-slate-300 cursor-pointer">
              <input type="checkbox" checked={allCopies} onChange={(e) => setAllCopies(e.target.checked)} className="w-4 h-4 accent-cyan-400" />
              Print all 4 copies (consignor, consignee, driver, office)
            </label>
            <div className="flex flex-col sm:flex-row gap-3 mt-4">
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
