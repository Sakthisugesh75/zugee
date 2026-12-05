// components/tools/TruckProfitCalculator.jsx
// The interactive truck trip profit calculator, on /tools/truck-trip-profit-calculator and inside the
// truck trip profit post. Maths: lib/truck-profit.js (paise integers, tested), run in the browser, so
// nothing typed is sent to the server. It opens with the post's worked example, labelled as such.

"use client";

import { useId, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { calculateTripProfit, TripInputError } from "@/lib/truck-profit";
import { TRUCK_TRIP_EXAMPLE } from "@/lib/tools";

const INPUT =
  "w-full min-w-0 rounded-xl bg-canvas border border-line px-3 py-2.5 text-base text-fg placeholder:text-slate-500 focus:outline-none focus:border-cyan-400";
const LABEL = "block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5";

// Field groups as the post explains the costs. `unit` is shown in the label.
const GROUPS = [
  {
    title: "The trip",
    fields: [
      { key: "freight", label: "Freight", unit: "₹" },
      { key: "detention", label: "Detention billed", unit: "₹", optional: true },
      { key: "distanceKm", label: "Round-trip distance", unit: "km" },
      { key: "daysBusy", label: "Days the lorry is busy", unit: "days" }
    ]
  },
  {
    title: "Diesel",
    fields: [
      { key: "mileageKmPerLitre", label: "Mileage", unit: "km per litre" },
      { key: "dieselPrice", label: "Diesel price", unit: "₹ per litre" }
    ]
  },
  {
    title: "Trip expenses (both ways)",
    fields: [
      { key: "tolls", label: "Tolls / FASTag", unit: "₹" },
      { key: "driverBata", label: "Driver bata", unit: "₹" },
      { key: "loadingUnloading", label: "Loading and unloading", unit: "₹" },
      { key: "otherExpenses", label: "Other expenses", unit: "₹" }
    ]
  },
  {
    title: "Tyres and service",
    fields: [{ key: "wearPerKm", label: "Provision per km", unit: "₹ per km" }]
  },
  {
    title: "Fixed costs of the lorry",
    fields: [
      { key: "emiMonthly", label: "EMI", unit: "₹ per month" },
      { key: "insuranceYearly", label: "Insurance", unit: "₹ per year" },
      { key: "permitTaxYearly", label: "Permit and road tax", unit: "₹ per year" },
      { key: "driverSalaryMonthly", label: "Driver salary", unit: "₹ per month", optional: true }
    ]
  }
];

const asText = (values) => Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v ? String(v) : ""]));

/** "28,000" → 28000; blank → undefined (counted as 0 for costs). */
function toNumber(value) {
  const cleaned = String(value).replace(/,/g, "").trim();
  if (cleaned === "") return undefined;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
}

/** @param {{ compact?: boolean }} props  compact: one column, for the narrow reading width of a blog post. */
export default function TruckProfitCalculator({ compact = false }) {
  const id = useId();
  const [values, setValues] = useState(() => asText(TRUCK_TRIP_EXAMPLE));
  const [isExample, setIsExample] = useState(true);

  const outcome = useMemo(() => {
    try {
      const input = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, toNumber(v)]));
      return { result: calculateTripProfit(input) };
    } catch (error) {
      if (error instanceof TripInputError) return { error: error.message };
      throw error;
    }
  }, [values]);

  const set = (key, value) => {
    setValues((all) => ({ ...all, [key]: value }));
    setIsExample(false);
  };
  const clearAll = () => {
    setValues(asText(Object.fromEntries(Object.keys(TRUCK_TRIP_EXAMPLE).map((k) => [k, ""]))));
    setIsExample(false);
  };
  const loadExample = () => {
    setValues(asText(TRUCK_TRIP_EXAMPLE));
    setIsExample(true);
  };

  return (
    <div className={`grid grid-cols-1 gap-6 items-start ${compact ? "" : "lg:grid-cols-[minmax(0,1fr)_360px]"}`}>
      <div className="p-5 sm:p-6 rounded-3xl bg-card border border-line shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <p className="text-sm text-slate-400 m-0">
            {isExample ? "Showing the example trip (Salem → Chennai → Salem). Replace with your own figures." : "Your trip"}
          </p>
          <div className="flex gap-4">
            <button type="button" onClick={clearAll} className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-fg cursor-pointer">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Clear all
            </button>
            {!isExample && (
              <button type="button" onClick={loadExample} className="text-sm text-cyan-400 hover:text-cyan-300 cursor-pointer">
                Load example
              </button>
            )}
          </div>
        </div>

        {GROUPS.map((group) => (
          <fieldset key={group.title} className="mb-6 last:mb-0 border-0 p-0 m-0">
            <legend className="text-base font-bold text-fg mb-3">{group.title}</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {group.fields.map((field) => (
                <div key={field.key}>
                  <label htmlFor={`${id}-${field.key}`} className={LABEL}>
                    {field.label} <span className="normal-case tracking-normal font-normal">({field.unit}{field.optional ? ", optional" : ""})</span>
                  </label>
                  <input
                    id={`${id}-${field.key}`}
                    className={INPUT}
                    inputMode="decimal"
                    value={values[field.key]}
                    placeholder="0"
                    onChange={(e) => set(field.key, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <section aria-labelledby={`${id}-result`} aria-live="polite" className={`p-5 sm:p-6 rounded-3xl bg-card border border-cyan-400/30 shadow-card ${compact ? "" : "lg:sticky lg:top-28"}`}>
        <h2 id={`${id}-result`} className="text-xl font-bold text-fg mb-4">Real profit on this trip</h2>
        {outcome.error && (
          <p role="alert" className="text-amber-400 m-0">
            Please check: {outcome.error}.
          </p>
        )}
        {outcome.result && <TripResult result={outcome.result} />}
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

function TripResult({ result }) {
  return (
    <div>
      <p className={`text-4xl font-black tabular-nums m-0 ${result.isLoss ? "text-red-400" : "text-emerald-400"}`}>{result.profit}</p>
      <p className="text-sm text-slate-400 mt-1 mb-4">{result.isLoss ? "This trip loses money once every cost is counted." : "Left after every cost is counted."}</p>

      <dl className="m-0 pb-3 mb-3 border-b border-line text-sm sm:text-base">
        <Row label="Profit per day" value={result.profitPerDay} />
        <Row label="Profit per km" value={result.profitPerKm} />
        <Row label="Break-even freight" value={result.breakEvenFreight} />
      </dl>

      <dl className="m-0 text-sm sm:text-base">
        <Row label="Freight (and detention)" value={result.income} strong />
        <Row label={`Diesel (${result.litres.toLocaleString("en-IN")} litres)`} value={`− ${result.diesel}`} />
        <Row label="Tolls, bata and other trip costs" value={`− ${result.tripExpenses}`} />
        <Row label="Tyres and service" value={`− ${result.wear}`} />
        <Row label={`Fixed cost (${result.fixedPerDay} a day)`} value={`− ${result.fixedTrip}`} />
        <Row label="Total cost" value={result.totalCost} strong />
      </dl>

      <p className="mt-4 p-3 rounded-xl bg-ink/[0.03] border border-line text-sm text-slate-300 m-0">
        Freight minus round-trip diesel alone would show <strong className="text-fg">{result.freightMinusDiesel}</strong>. The difference is the costs that hide the real result.
      </p>
      <p className="mt-4 text-xs text-slate-400 leading-relaxed">
        A planning estimate from the figures you enter, not accounting advice.
      </p>
    </div>
  );
}
