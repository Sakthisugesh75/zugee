// lib/lr.js
// The free LR (lorry receipt) generator on /blog/lr-format (components/tools/LrGenerator.jsx): the
// example LR, the totals, the checks and the printed rows. Runs in the browser, so nothing typed is
// sent to the server. The fields follow lib/blog.js LR_FIELDS (CGST rule 54(3) plus trade practice).
// No JSX: `node --test` loads it.

import { formatDate, formatRupees, parseAmount } from "./trip-sheet.js";

/** The four copies a transporter prints (the LR guide's "LR copies" section). */
export const LR_COPIES = ["Consignor copy", "Consignee copy (signed as POD)", "Driver copy", "Office copy"];

export const FREIGHT_TERMS = ["To be billed", "To pay", "Paid"];

/** Who pays the GST on the freight: reverse charge (the default for business customers) or forward charge. */
export const GST_PAYERS = [
  "Consignee, under reverse charge",
  "Consignor, under reverse charge",
  "Transporter, under forward charge",
  "Exempt / not applicable"
];

/** The e-way bill limit of CGST rule 138, on the consignment value including GST. */
export const E_WAY_BILL_LIMIT = 50000;

/** The Salem → Chennai load of the post's sample LR (LR_SAMPLE_ROWS), labelled as an example. */
export const LR_EXAMPLE = {
  lrNo: "0158",
  date: "2026-12-05",
  transporter: "",
  from: "Salem",
  to: "Chennai",
  vehicleNo: "TN 00 AA 0000",
  driver: "",
  consignor: "",
  consignee: "",
  goods: "Sago (sabudana) in 50 kg bags",
  packages: "420 bags",
  actualWeight: "21 tonnes",
  chargedWeight: "21 tonnes",
  goodsValue: "945000",
  invoice: "",
  ewayBillNo: "",
  freight: "24000",
  otherCharges: "",
  freightTerms: "To be billed",
  gstPayableBy: GST_PAYERS[0],
  remarks: ""
};

export const EMPTY_LR = Object.fromEntries(
  Object.keys(LR_EXAMPLE).map((key) => [key, key === "freightTerms" ? FREIGHT_TERMS[0] : key === "gstPayableBy" ? GST_PAYERS[0] : ""])
);

export class LrInputError extends Error {}

/**
 * @returns {{ totalFreight: number|null, needsEWayBill: boolean, warnings: string[] }}
 *   needsEWayBill: the goods value is above ₹50,000 and no e-way bill number is filled in.
 */
export function calculateLr(lr) {
  const read = (key, label) => {
    const n = parseAmount(lr[key]);
    if (Number.isNaN(n)) throw new LrInputError(`${label} is not a number`);
    if (n !== null && n < 0) throw new LrInputError(`${label} can't be negative`);
    return n;
  };
  const value = read("goodsValue", "Value of goods");
  const freight = read("freight", "Freight");
  const other = read("otherCharges", "Other charges");

  const needsEWayBill = value !== null && value > E_WAY_BILL_LIMIT && !String(lr.ewayBillNo || "").trim();
  const warnings = [];
  if (needsEWayBill)
    warnings.push("The goods are worth more than ₹50,000, so an e-way bill is usually needed before they move. Add its number.");
  if (!String(lr.lrNo || "").trim()) warnings.push("Give the LR a number from your series, and never reuse one.");
  return {
    totalFreight: freight === null && other === null ? null : (Math.round((freight ?? 0) * 100) + Math.round((other ?? 0) * 100)) / 100,
    needsEWayBill,
    warnings
  };
}

/** The filled LR as [label, value, bold] rows, for the print page and the Excel file. */
export function lrRows(lr, result) {
  const amount = (key) => {
    const n = parseAmount(lr[key]);
    return n === null || Number.isNaN(n) ? "" : formatRupees(n);
  };
  return [
    ["LR / consignment note no.", lr.lrNo, true],
    ["Date", formatDate(lr.date)],
    ["Transporter name, address & GSTIN", lr.transporter],
    ["From (place of origin)", lr.from],
    ["To (destination)", lr.to],
    ["Vehicle registration no.", lr.vehicleNo],
    ["Driver name & mobile", lr.driver],
    ["Consignor name, address & GSTIN", lr.consignor],
    ["Consignee name, address & GSTIN", lr.consignee],
    ["Description of goods", lr.goods],
    ["No. of packages & packing", lr.packages],
    ["Actual (gross) weight", lr.actualWeight],
    ["Charged weight", lr.chargedWeight],
    ["Value of goods (₹)", amount("goodsValue")],
    ["Party's invoice no. & date", lr.invoice],
    ["E-way bill no.", lr.ewayBillNo],
    ["Freight (₹)", amount("freight")],
    ["Loading, unloading & other charges (₹)", amount("otherCharges")],
    ["Total freight (₹)", result.totalFreight === null ? "" : formatRupees(result.totalFreight), true],
    ["Freight: paid / to pay / to be billed", lr.freightTerms, true],
    ["GST payable by", lr.gstPayableBy, true],
    ["Remarks", lr.remarks],
    ["Consignor's signature", ""],
    ["Consignee's signature, date & stamp (at delivery)", ""],
    ["For transporter (signature & stamp)", ""]
  ].map(([label, value, bold]) => [label, value || "", Boolean(bold)]);
}
