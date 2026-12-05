// components/tools/GstCalculator.jsx
// The interactive GST invoice calculator on /tools/gst-calculator. All maths is lib/gst.js (paise
// integers, tested), run in the visitor's browser: nothing typed here is sent to the server.
// Results update as the visitor types; an input error shows the engine's own message instead of a total.

"use client";

import { useId, useMemo, useState } from "react";
import { Plus, Printer, RotateCcw, Trash2 } from "lucide-react";
import { calculateGstInvoice, GstInputError } from "@/lib/gst";
import { GST_RATE_SUGGESTIONS } from "@/lib/tools";

const MAX_LINES = 50;
const MAX_CHARGES = 20;

const newLine = () => ({ description: "", quantity: "1", unitPrice: "", gstRatePercent: "18", discountPercent: "" });
const newCharge = () => ({ label: "Delivery", amount: "", taxable: true });

const INPUT =
  "w-full min-w-0 rounded-xl bg-canvas border border-line px-3 py-2.5 text-base text-fg placeholder:text-slate-500 focus:outline-none focus:border-cyan-400";
const LABEL = "block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5";

/** "1,250.50" or "" → number, or undefined when blank. Commas are allowed because people type them. */
function toNumber(value) {
  const cleaned = String(value).replace(/,/g, "").trim();
  if (cleaned === "") return undefined;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
}

export default function GstCalculator() {
  const id = useId();
  const [lines, setLines] = useState([newLine()]);
  const [charges, setCharges] = useState([]);
  const [pricesIncludeGst, setPricesIncludeGst] = useState(false);

  const updateLine = (i, patch) => setLines((all) => all.map((line, j) => (j === i ? { ...line, ...patch } : line)));
  const updateCharge = (i, patch) => setCharges((all) => all.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  const outcome = useMemo(() => {
    const filled = lines.filter((line) => String(line.unitPrice).trim() !== "");
    if (filled.length === 0) return { empty: true };
    try {
      const result = calculateGstInvoice({
        lines: filled.map((line, i) => ({
          description: line.description.trim() || `Item ${i + 1}`,
          quantity: toNumber(line.quantity) ?? 1,
          unitPrice: toNumber(line.unitPrice),
          gstRatePercent: toNumber(line.gstRatePercent) ?? 0,
          ...(toNumber(line.discountPercent) !== undefined ? { discountPercent: toNumber(line.discountPercent) } : {})
        })),
        charges: charges
          .filter((c) => String(c.amount).trim() !== "")
          .map((c) => ({ label: c.label.trim() || "Charge", amount: toNumber(c.amount), taxable: c.taxable })),
        pricesIncludeGst,
        roundOffTotal: true
      });
      return { result };
    } catch (error) {
      if (error instanceof GstInputError) return { error: error.message };
      throw error;
    }
  }, [lines, charges, pricesIncludeGst]);

  const reset = () => {
    setLines([newLine()]);
    setCharges([]);
    setPricesIncludeGst(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-6 lg:gap-8 items-start">
      {/* ---------- Inputs ---------- */}
      <div className="p-5 sm:p-6 rounded-3xl bg-card border border-line shadow-card print:hidden">
        <datalist id={`${id}-rates`}>
          {GST_RATE_SUGGESTIONS.map((rate) => (
            <option key={rate} value={rate} />
          ))}
        </datalist>

        <h2 className="text-xl font-bold text-fg mb-4">Items</h2>
        <ol className="list-none p-0 m-0 space-y-4">
          {lines.map((line, i) => (
            <li key={i} className="p-4 rounded-2xl border border-line bg-ink/[0.02]">
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="text-sm font-semibold text-slate-300">Item {i + 1}</span>
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setLines((all) => all.filter((_, j) => j !== i))}
                    className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    Remove<span className="sr-only"> item {i + 1}</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                <div className="col-span-2 sm:col-span-6">
                  <label htmlFor={`${id}-desc-${i}`} className={LABEL}>Description (optional)</label>
                  <input id={`${id}-desc-${i}`} className={INPUT} value={line.description} maxLength={80} placeholder="e.g. Office chairs" onChange={(e) => updateLine(i, { description: e.target.value })} />
                </div>
                <div className="sm:col-span-1">
                  <label htmlFor={`${id}-qty-${i}`} className={LABEL}>Qty</label>
                  <input id={`${id}-qty-${i}`} className={INPUT} inputMode="decimal" value={line.quantity} onChange={(e) => updateLine(i, { quantity: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`${id}-price-${i}`} className={LABEL}>Price per unit (₹)</label>
                  <input id={`${id}-price-${i}`} className={INPUT} inputMode="decimal" value={line.unitPrice} placeholder="0" onChange={(e) => updateLine(i, { unitPrice: e.target.value })} />
                </div>
                <div className="sm:col-span-1">
                  <label htmlFor={`${id}-rate-${i}`} className={LABEL}>GST %</label>
                  <input id={`${id}-rate-${i}`} className={INPUT} inputMode="decimal" list={`${id}-rates`} value={line.gstRatePercent} onChange={(e) => updateLine(i, { gstRatePercent: e.target.value })} />
                </div>
                <div className="col-span-2 sm:col-span-2">
                  <label htmlFor={`${id}-disc-${i}`} className={LABEL}>Discount % (optional)</label>
                  <input id={`${id}-disc-${i}`} className={INPUT} inputMode="decimal" value={line.discountPercent} placeholder="0" onChange={(e) => updateLine(i, { discountPercent: e.target.value })} />
                </div>
              </div>
            </li>
          ))}
        </ol>
        {lines.length < MAX_LINES && (
          <button type="button" onClick={() => setLines((all) => [...all, newLine()])} className="btn-secondary text-sm !py-2.5 !px-5 mt-4">
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add item</span>
          </button>
        )}

        <h2 className="text-xl font-bold text-fg mt-8 mb-2">Extra charges</h2>
        <p className="text-sm text-slate-400 mb-4">Delivery, packing or other charges on the bill. Untick &quot;Taxable&quot; if GST does not apply to a charge.</p>
        {charges.length > 0 && (
          <ul className="list-none p-0 m-0 space-y-3 mb-4">
            {charges.map((charge, i) => (
              <li key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto_auto] gap-3 items-end p-4 rounded-2xl border border-line bg-ink/[0.02]">
                <div>
                  <label htmlFor={`${id}-clabel-${i}`} className={LABEL}>Charge</label>
                  <input id={`${id}-clabel-${i}`} className={INPUT} value={charge.label} maxLength={60} onChange={(e) => updateCharge(i, { label: e.target.value })} />
                </div>
                <div>
                  <label htmlFor={`${id}-camount-${i}`} className={LABEL}>Amount (₹)</label>
                  <input id={`${id}-camount-${i}`} className={INPUT} inputMode="decimal" value={charge.amount} placeholder="0" onChange={(e) => updateCharge(i, { amount: e.target.value })} />
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-300 py-2.5 cursor-pointer">
                  <input type="checkbox" className="w-5 h-5 accent-cyan-500" checked={charge.taxable} onChange={(e) => updateCharge(i, { taxable: e.target.checked })} />
                  Taxable
                </label>
                <button
                  type="button"
                  onClick={() => setCharges((all) => all.filter((_, j) => j !== i))}
                  className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-red-400 py-2.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  Remove<span className="sr-only"> charge {i + 1}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {charges.length < MAX_CHARGES && (
          <button type="button" onClick={() => setCharges((all) => [...all, newCharge()])} className="btn-secondary text-sm !py-2.5 !px-5">
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add charge</span>
          </button>
        )}

        <label className="flex items-start gap-3 mt-8 p-4 rounded-2xl border border-line cursor-pointer">
          <input type="checkbox" className="w-5 h-5 mt-0.5 accent-cyan-500" checked={pricesIncludeGst} onChange={(e) => setPricesIncludeGst(e.target.checked)} />
          <span>
            <span className="block font-semibold text-fg">Prices include GST</span>
            <span className="block text-sm text-slate-400">Tick this for MRP-style prices. The taxable value is worked back from each price.</span>
          </span>
        </label>

        <button type="button" onClick={reset} className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-fg mt-5 cursor-pointer">
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Start again
        </button>
      </div>

      {/* ---------- Result ---------- */}
      <section aria-labelledby={`${id}-result`} aria-live="polite" className="p-5 sm:p-6 rounded-3xl bg-card border border-cyan-400/30 shadow-card lg:sticky lg:top-28">
        <h2 id={`${id}-result`} className="text-xl font-bold text-fg mb-4">Result</h2>
        {outcome.empty && <p className="text-slate-400 m-0">Enter a price for at least one item to see the GST and the total.</p>}
        {outcome.error && (
          <p role="alert" className="text-amber-400 m-0">
            Please check: {outcome.error}.
          </p>
        )}
        {outcome.result && <ResultView result={outcome.result} />}
      </section>
    </div>
  );
}

function Row({ label, value, strong = false }) {
  return (
    <div className={`flex justify-between gap-4 py-1.5 ${strong ? "font-bold text-fg" : "text-slate-300"}`}>
      <dt>{label}</dt>
      <dd className="m-0 tabular-nums text-right">{value}</dd>
    </div>
  );
}

function ResultView({ result }) {
  const hasDiscount = result.discount !== "₹0.00";
  const hasCharges = result.taxableCharges !== "₹0.00" || result.nonTaxableCharges !== "₹0.00";
  return (
    <div>
      <dl className="m-0 pb-3 mb-3 border-b border-line text-sm sm:text-base">
        <Row label="Items" value={result.grossGoodsValue} />
        {hasDiscount && <Row label="Discount" value={`− ${result.discount}`} />}
        {result.taxableCharges !== "₹0.00" && <Row label="Taxable charges" value={result.taxableCharges} />}
        <Row label="Taxable value" value={result.taxableValue} strong />
        {result.nonTaxableCharges !== "₹0.00" && <Row label="Charges without GST" value={result.nonTaxableCharges} />}
      </dl>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
        <div className="p-4 rounded-2xl bg-ink/[0.03] border border-line">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-cyan-400 mb-2">Sale within your state</p>
          <dl className="m-0 text-sm sm:text-base">
            <Row label="CGST" value={result.intraState.cgst} />
            <Row label="SGST" value={result.intraState.sgst} />
            {result.intraState.roundOff !== "₹0.00" && <Row label="Round off" value={result.intraState.roundOff} />}
            <Row label="Invoice total" value={result.intraState.roundedTotal} strong />
          </dl>
        </div>
        <div className="p-4 rounded-2xl bg-ink/[0.03] border border-line">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-cyan-400 mb-2">Sale to another state</p>
          <dl className="m-0 text-sm sm:text-base">
            <Row label="IGST" value={result.interState.igst} />
            {result.interState.roundOff !== "₹0.00" && <Row label="Round off" value={result.interState.roundOff} />}
            <Row label="Invoice total" value={result.interState.roundedTotal} strong />
          </dl>
        </div>
      </div>

      {result.taxByRate.length > 1 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <caption className="text-left text-xs font-bold uppercase tracking-[0.14em] text-slate-400 mb-2">GST by rate</caption>
            <thead>
              <tr className="text-slate-400">
                <th scope="col" className="text-left font-semibold py-1">Rate</th>
                <th scope="col" className="text-right font-semibold py-1">Taxable</th>
                <th scope="col" className="text-right font-semibold py-1">GST</th>
              </tr>
            </thead>
            <tbody>
              {result.taxByRate.map((t) => (
                <tr key={t.gstRatePercent} className="border-t border-line text-slate-300">
                  <th scope="row" className="text-left font-medium py-1.5">{t.gstRatePercent}%</th>
                  <td className="text-right tabular-nums py-1.5">{t.taxableValue}</td>
                  <td className="text-right tabular-nums py-1.5">{t.igst}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(result.warnings.length > 0 || hasCharges) && (
        <ul className="mt-4 list-disc pl-5 space-y-1 text-sm text-amber-400/90">
          {result.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
          {hasCharges && <li>Whether a charge is taxable, and at what rate, depends on the transaction. Check with your CA.</li>}
        </ul>
      )}

      <p className="mt-4 text-xs text-slate-400 leading-relaxed">
        An educational estimate, not tax advice and not a tax invoice. Which GST applies depends on the place of supply and the current rate for your item.
      </p>

      <button type="button" onClick={() => window.print()} className="btn-secondary text-sm !py-2.5 !px-5 mt-4 print:hidden">
        <Printer className="w-4 h-4" aria-hidden="true" />
        <span>Print result</span>
      </button>
    </div>
  );
}
