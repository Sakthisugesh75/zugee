// lib/truck-profit.js
// Real profit on one truck trip, exactly as /blog/truck-trip-profit-calculation teaches it:
//   profit = freight (+ detention billed) − running costs − wear costs − fixed cost per day × days busy
//   fixed cost per day = (EMI × 12 + insurance + permit & road tax + driver salary × 12) ÷ 365
// Used by the free calculator (components/tools/TruckProfitCalculator.jsx) on the tool page and in the
// post. Educational estimates for planning, not accounting advice.
// No JSX and relative imports only, so `node --test` can load this file.
//
// Money is worked in whole paise (integers), like lib/gst.js, so totals never carry floating-point error.

import { formatRupees } from "./gst.js";

export class TripInputError extends Error {
  constructor(message) {
    super(message);
    this.name = "TripInputError";
  }
}

/** Rupees (number, blank = 0) → paise, rejecting negative or impossible amounts. */
function paise(value, field) {
  if (value == null) return 0;
  if (typeof value !== "number" || !Number.isFinite(value)) throw new TripInputError(`${field} must be a number`);
  if (value < 0) throw new TripInputError(`${field} cannot be negative`);
  if (value > 1e10) throw new TripInputError(`${field} is too large`);
  return Math.round(value * 100);
}

function positive(value, field, max) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) throw new TripInputError(`${field} must be more than 0`);
  if (value > max) throw new TripInputError(`${field} looks too large`);
  return value;
}

/**
 * @param {{
 *   freight: number, detention?: number,
 *   distanceKm: number, mileageKmPerLitre: number, dieselPrice: number,
 *   tolls?: number, driverBata?: number, loadingUnloading?: number, otherExpenses?: number,
 *   wearPerKm?: number,
 *   emiMonthly?: number, insuranceYearly?: number, permitTaxYearly?: number, driverSalaryMonthly?: number,
 *   daysBusy: number
 * }} input  rupees, km, litres and days. distanceKm is the whole round trip, including any empty return.
 */
export function calculateTripProfit(input) {
  if (!input || typeof input !== "object") throw new TripInputError("trip details are missing");
  const distanceKm = positive(input.distanceKm, "Distance", 20000);
  const mileage = positive(input.mileageKmPerLitre, "Mileage", 50);
  const daysBusy = positive(input.daysBusy, "Days the lorry is busy", 60);

  const freightP = paise(input.freight, "Freight");
  const detentionP = paise(input.detention, "Detention billed");
  const dieselPriceP = paise(input.dieselPrice, "Diesel price");
  if (dieselPriceP === 0) throw new TripInputError("Diesel price must be more than 0");

  // Diesel: litres = km ÷ km per litre; cost rounded to the paisa.
  const litres = distanceKm / mileage;
  const dieselP = Math.round(litres * dieselPriceP);
  const tollsP = paise(input.tolls, "Tolls");
  const bataP = paise(input.driverBata, "Driver bata");
  const loadingP = paise(input.loadingUnloading, "Loading and unloading");
  const otherP = paise(input.otherExpenses, "Other expenses");
  const runningP = dieselP + tollsP + bataP + loadingP + otherP;

  const wearPerKmP = paise(input.wearPerKm, "Tyres and service per km");
  const wearP = Math.round(wearPerKmP * distanceKm);

  // Fixed cost per day over 365 days (idle days still pay the EMI), then for the days this trip took.
  const fixedYearP =
    paise(input.emiMonthly, "EMI") * 12 +
    paise(input.insuranceYearly, "Insurance") +
    paise(input.permitTaxYearly, "Permit and road tax") +
    paise(input.driverSalaryMonthly, "Driver salary") * 12;
  const fixedPerDayP = Math.round(fixedYearP / 365);
  const fixedTripP = Math.round((fixedYearP * daysBusy) / 365);

  const incomeP = freightP + detentionP;
  const totalCostP = runningP + wearP + fixedTripP;
  const profitP = incomeP - totalCostP;
  // "Freight minus diesel": the number owners usually quote, shown for comparison.
  const freightMinusDieselP = freightP - dieselP;

  const f = formatRupees;
  return {
    litres: Math.round(litres * 100) / 100,
    diesel: f(dieselP),
    running: f(runningP),
    // Tolls, bata, loading and other trip expenses: the running costs other than diesel.
    tripExpenses: f(runningP - dieselP),
    wear: f(wearP),
    fixedPerDay: f(fixedPerDayP),
    fixedTrip: f(fixedTripP),
    income: f(incomeP),
    totalCost: f(totalCostP),
    profit: f(profitP),
    profitPerDay: f(Math.round(profitP / daysBusy)),
    profitPerKm: f(Math.round(profitP / distanceKm)),
    // The freight at which this trip would only cover its costs.
    breakEvenFreight: f(Math.max(0, totalCostP - detentionP)),
    freightMinusDiesel: f(freightMinusDieselP),
    isLoss: profitP < 0,
    paise: { dieselP, runningP, wearP, fixedPerDayP, fixedTripP, incomeP, totalCostP, profitP, freightMinusDieselP }
  };
}
