// lib/trip-sheet.js
// The free trip sheet generator on /blog/trip-sheet-format (components/tools/TripSheetGenerator.jsx):
// the fields, the example trip and the sums. Runs in the browser, so nothing typed is sent to the
// server. Amounts are worked in paise integers so the totals never drift. No JSX: `node --test` loads it.

export const VEHICLE_TYPES = [
  { value: "truck", label: "Truck / lorry", goods: true },
  { value: "bus", label: "Bus", goods: false },
  { value: "taxi", label: "Taxi / car", goods: false }
];

/** Trip expenses, in the order of the printed trip sheet (lib/blog.js TRIP_SHEET_FIELDS). */
export const TRIP_EXPENSES = [
  { key: "diesel", label: "Diesel" },
  { key: "toll", label: "Toll / FASTag" },
  { key: "loading", label: "Loading / unloading", goodsOnly: true },
  { key: "bata", label: "Driver bata" },
  { key: "food", label: "Food" },
  { key: "repairs", label: "Repairs on the way" },
  { key: "other", label: "Other expenses" }
];

/** The Salem → Chennai → Salem trip from the post's sample (TRIP_SHEET_SAMPLE_ROWS), labelled as an example. */
export const TRIP_SHEET_EXAMPLE = {
  vehicleType: "truck",
  tripSheetNo: "0147",
  date: "",
  vehicleNo: "TN 30 XX 0000",
  driver: "",
  customer: "Textile mill, Salem",
  from: "Salem",
  to: "Chennai → Salem",
  departure: "Day 1, 6:00 am",
  arrival: "Day 2, 9:30 pm",
  openingKm: "45210",
  closingKm: "45890",
  goods: "Cotton yarn, 12 tonnes",
  lrNo: "",
  ewayBillNo: "",
  dieselLitres: "170",
  diesel: "15810",
  toll: "3200",
  loading: "600",
  bata: "1000",
  food: "",
  repairs: "",
  other: "300",
  advance: "21000",
  freight: "28000",
  pod: "Yes"
};

export const EMPTY_TRIP_SHEET = Object.fromEntries(
  Object.keys(TRIP_SHEET_EXAMPLE).map((key) => [key, key === "vehicleType" ? "truck" : ""])
);

export class TripSheetInputError extends Error {}

/** "28,000" → 28000; blank → null; anything else that isn't a number → NaN. */
export function parseAmount(value) {
  const cleaned = String(value ?? "").replace(/[,₹\s]/g, "");
  if (cleaned === "") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
}

const paise = (rupees) => Math.round(rupees * 100);

/**
 * @returns {{ totalKm: number|null, totalExpenses: number, balance: number|null, freightLessExpenses: number|null }}
 *   balance: advance − expenses (positive: the driver returns it; negative: the office owes the driver).
 *   Every amount in rupees; null when the inputs for it are blank.
 */
export function calculateTripSheet(sheet) {
  const read = (key, label) => {
    const n = parseAmount(sheet[key]);
    if (Number.isNaN(n)) throw new TripSheetInputError(`${label} is not a number`);
    if (n !== null && n < 0) throw new TripSheetInputError(`${label} can't be negative`);
    return n;
  };

  const opening = read("openingKm", "Opening km");
  const closing = read("closingKm", "Closing km");
  let totalKm = null;
  if (opening !== null && closing !== null) {
    if (closing < opening) throw new TripSheetInputError("Closing km is less than opening km");
    totalKm = Math.round((closing - opening) * 10) / 10;
  }

  read("dieselLitres", "Diesel litres");
  const goods = VEHICLE_TYPES.find((v) => v.value === sheet.vehicleType)?.goods ?? true;
  let expensesPaise = 0;
  for (const expense of TRIP_EXPENSES) {
    if (expense.goodsOnly && !goods) continue;
    expensesPaise += paise(read(expense.key, expense.label) ?? 0);
  }

  const advance = read("advance", "Advance");
  const freight = read("freight", goods ? "Freight" : "Trip amount");
  return {
    totalKm,
    totalExpenses: expensesPaise / 100,
    balance: advance === null ? null : (paise(advance) - expensesPaise) / 100,
    freightLessExpenses: freight === null ? null : (paise(freight) - expensesPaise) / 100
  };
}

/** "2026-12-26" (a date input) → "26 Dec 2026"; anything else is kept as typed. */
export function formatDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? ""));
  if (!m) return value ?? "";
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${Number(m[3])} ${months[Number(m[2]) - 1]} ${m[1]}`;
}

const RUPEES = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
export const formatRupees = (n) => `${n < 0 ? "−" : ""}₹${RUPEES.format(Math.abs(n))}`;
export const formatKm = (n) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 }).format(n);

/**
 * The filled trip sheet as [label, value, bold] rows, for the print page and the Excel file. Blank
 * fields stay as empty lines so they can be written in by hand.
 */
export function tripSheetRows(sheet, result) {
  const goods = VEHICLE_TYPES.find((v) => v.value === sheet.vehicleType)?.goods ?? true;
  const vehicle = VEHICLE_TYPES.find((v) => v.value === sheet.vehicleType)?.label ?? "";
  const amount = (key) => {
    const n = parseAmount(sheet[key]);
    return n === null || Number.isNaN(n) ? "" : formatRupees(n);
  };
  const km = (key) => {
    const n = parseAmount(sheet[key]);
    return n === null || Number.isNaN(n) ? "" : formatKm(n);
  };
  const route = [sheet.from, sheet.to].filter(Boolean).join(" → ");
  const litres = parseAmount(sheet.dieselLitres);
  const diesel = [litres ? `${formatKm(litres)} L` : "", amount("diesel")].filter(Boolean).join(" / ");
  const balance =
    result.balance === null
      ? ""
      : result.balance === 0
        ? "₹0 (settled)"
        : result.balance > 0
          ? `${formatRupees(result.balance)} to be returned by the driver`
          : `${formatRupees(-result.balance)} to be paid to the driver`;

  return [
    ["Trip sheet no.", sheet.tripSheetNo],
    ["Date", formatDate(sheet.date)],
    ["Vehicle type & no.", [vehicle, sheet.vehicleNo].filter(Boolean).join(", ")],
    ["Driver name & mobile", sheet.driver],
    ["Customer", sheet.customer],
    ["From → To", route],
    ["Departure (date/time)", sheet.departure],
    ["Arrival (date/time)", sheet.arrival],
    ["Opening km", km("openingKm")],
    ["Closing km", km("closingKm")],
    ["Total km", result.totalKm === null ? "" : formatKm(result.totalKm), true],
    [goods ? "Goods / weight" : "Passengers", sheet.goods],
    ...(goods ? [["LR no.", sheet.lrNo], ["E-way bill no.", sheet.ewayBillNo]] : []),
    ["Diesel (litres / ₹)", diesel],
    ...TRIP_EXPENSES.filter((e) => e.key !== "diesel" && (goods || !e.goodsOnly)).map((e) => [`${e.label} (₹)`, amount(e.key)]),
    ["Total expenses (₹)", formatRupees(result.totalExpenses), true],
    ["Advance given (₹)", amount("advance")],
    ["Balance (₹)", balance],
    [goods ? "Freight amount (₹)" : "Trip amount (₹)", amount("freight"), true],
    ...(goods ? [["POD received? (Yes / No)", sheet.pod]] : []),
    ["Driver signature", ""],
    ["Office signature", ""]
  ].map(([label, value, bold]) => [label, value || "", Boolean(bold)]);
}
