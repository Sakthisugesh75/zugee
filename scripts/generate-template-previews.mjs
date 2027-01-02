// scripts/generate-template-previews.mjs
// Writes the blog templates as printable A4 PDFs (public/downloads/*.pdf) and as preview images
// (public/blog/*.webp) shown in the posts. Each template is laid out as an HTML page and printed or
// screenshotted by a headless Chromium browser (Edge or Chrome), then the screenshot is converted to
// WebP with sharp. The fields come from lib/blog.js, so the PDFs and images match the Excel files
// from scripts/generate-download-templates.mjs.
//
// Run: node scripts/generate-template-previews.mjs   (set BROWSER_PATH if Edge/Chrome isn't found)

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";
import {
  CAB_DUTY_SLIP_PDF,
  CAB_TRIP_SHEET_FIELDS,
  DAILY_TRIP_SHEET,
  DAILY_TRIP_SHEET_PDF,
  FREIGHT_BILL_FIELDS,
  FREIGHT_BILL_IMAGE,
  FREIGHT_BILL_PDF,
  HOSPITAL_BILL_FIELDS,
  HOSPITAL_BILL_IMAGE,
  HOSPITAL_BILL_ITEMS,
  HOSPITAL_BILL_ITEMS_PDF,
  DISCHARGE_MEDICINES,
  DISCHARGE_MEDICINES_PDF,
  DISCHARGE_SUMMARY_FIELDS,
  DISCHARGE_SUMMARY_IMAGE,
  DISCHARGE_SUMMARY_PDF,
  IP_REGISTER,
  IP_REGISTER_PDF,
  OPD_REGISTER,
  OPD_REGISTER_PDF,
  SCHOOL_FEE_RECEIPT_FIELDS,
  SCHOOL_FEE_RECEIPT_IMAGE,
  SCHOOL_FEE_RECEIPT_PDF,
  SCHOOL_FEE_REGISTER,
  SCHOOL_FEE_REGISTER_PDF,
  ENQUIRY_FORM_FIELDS,
  ENQUIRY_FORM_IMAGE,
  ENQUIRY_FORM_PDF,
  LEAD_TRACKER,
  LEAD_TRACKER_PDF,
  SITE_VISIT_FORM_FIELDS,
  TOUR_ITINERARY,
  WATER_CUSTOMER_CARD,
  WATER_CUSTOMER_CARD_IMAGE,
  WATER_CUSTOMER_CARD_PDF,
  WATER_ROUTE_SHEET,
  WATER_ROUTE_SHEET_PDF,
  TOUR_ITINERARY_PDF,
  TOUR_QUOTATION_FIELDS,
  TOUR_QUOTATION_IMAGE,
  TOUR_QUOTATION_PDF,
  SITE_VISIT_FORM_IMAGE,
  SITE_VISIT_FORM_PDF,
  SITE_VISIT_REGISTER,
  SITE_VISIT_REGISTER_PDF,
  HOSPITAL_BILL_PDF,
  LR_FIELDS,
  LR_IMAGE,
  LR_PDF,
  LR_REGISTER,
  LR_REGISTER_PDF,
  PATIENT_REGISTRATION_FIELDS,
  PATIENT_REGISTRATION_IMAGE,
  PATIENT_REGISTRATION_PDF,
  PG_RENT_RECEIPT_FIELDS,
  PG_RENT_RECEIPT_IMAGE,
  PG_RENT_RECEIPT_PDF,
  PG_RENT_REGISTER,
  PG_RENT_REGISTER_PDF,
  TEMPLATE_IMAGE_SIZE,
  TRIP_SHEET_FIELDS,
  TRIP_SHEET_IMAGE,
  TRIP_SHEET_PDF,
  TRIP_SHEET_SAMPLE_IMAGE,
  TRIP_SHEET_SAMPLE_ROWS
} from "../lib/blog.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "getzugee.com";

// A4 at 96 CSS px per inch. Screenshots are taken at twice that, then scaled to TEMPLATE_IMAGE_SIZE.
const A4 = { width: 794, height: 1123 };

const BROWSERS = [
  process.env.BROWSER_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium"
].filter(Boolean);
const browser = BROWSERS.find((p) => fs.existsSync(p));
if (!browser) {
  console.error("No Edge or Chrome found. Set BROWSER_PATH to a Chromium-based browser.");
  process.exit(1);
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; background: #fff; color: #0f172a; font-family: "Segoe UI", Arial, sans-serif; }
  .page { width: ${A4.width}px; min-height: ${A4.height}px; padding: 40px 48px 32px; display: flex; flex-direction: column; }
  .page.landscape { width: ${A4.height}px; min-height: ${A4.width}px; }
  h1 { font-size: 26px; margin: 0 0 4px; letter-spacing: -0.01em; }
  .sub { font-size: 13px; color: #475569; margin: 0 0 18px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th, td { border: 1px solid #94a3b8; padding: 0 10px; height: 31px; text-align: left; vertical-align: middle; }
  thead th { background: #e2e8f0; font-weight: 700; }
  tbody th { font-weight: 500; width: 42%; }
  tbody th.bold, td.bold { font-weight: 700; }
  td.filled { color: #0e7490; font-weight: 600; }
  .grid td, .grid th { height: 30px; }
  /* A landscape page is only 794px tall: tighter rows keep the whole log sheet on one page. */
  .landscape { padding: 28px 40px 22px; }
  .landscape th, .landscape td { height: 25px; font-size: 13px; }
  .landscape .sub { margin-bottom: 12px; }
  .pairs { margin-bottom: 14px; }
  .pairs th { width: 26%; }
  .foot { margin-top: auto; padding-top: 14px; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
`;

function page({ title, sub, body, landscape = false, footNote }) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>@page { size: A4 ${landscape ? "landscape" : "portrait"}; margin: 0; }${CSS}</style></head>
<body><div class="page${landscape ? " landscape" : ""}">
<h1>${esc(title)}</h1><p class="sub">${esc(sub)}</p>
${body}
<div class="foot"><span>${esc(footNote)}</span><span>Free template from ZUGEE · ${SITE}</span></div>
</div></body></html>`;
}

/** Field | Entry form; `rows` are { label, bold } (blank) or { cells: [label, value], bold } (filled). */
function formTable(rows, entryHeading = "Entry") {
  const body = rows
    .map((row) => {
      const [label, value] = row.cells || [row.label, ""];
      const bold = row.bold ? ' class="bold"' : "";
      return `<tr><th scope="row"${bold}>${esc(label)}</th><td class="${value ? "filled" : ""}${row.bold ? " bold" : ""}">${esc(value)}</td></tr>`;
    })
    .join("");
  return `<table><thead><tr><th scope="col">Field</th><th scope="col">${esc(entryHeading)}</th></tr></thead><tbody>${body}</tbody></table>`;
}

function gridTable(grid) {
  const pairs = (labels) =>
    `<table class="pairs"><tbody>${labels.map((l) => `<tr><th scope="row">${esc(l)}</th><td></td></tr>`).join("")}</tbody></table>`;
  const head = grid.columns.map((c) => `<th scope="col">${esc(c.label)}</th>`).join("");
  const line = `<tr>${grid.columns.map(() => "<td></td>").join("")}</tr>`;
  return `${pairs(grid.above)}<table class="grid"><thead><tr>${head}</tr></thead><tbody>${line.repeat(grid.lines)}</tbody></table><div style="height:14px"></div>${pairs(grid.below)}`;
}

const DOCUMENTS = [
  {
    name: "trip-sheet",
    pdf: TRIP_SHEET_PDF,
    image: TRIP_SHEET_IMAGE,
    html: page({
      title: "Trip Sheet",
      sub: "One trip by one vehicle. Fill in during the trip; the office checks it against the receipts.",
      body: formTable(TRIP_SHEET_FIELDS),
      footNote: "Number every sheet in sequence."
    })
  },
  {
    name: "trip-sheet-sample",
    image: TRIP_SHEET_SAMPLE_IMAGE,
    html: page({
      title: "Trip Sheet: filled-in sample",
      sub: "Salem → Chennai → Salem round trip. Example figures for illustration only.",
      body: formTable(TRIP_SHEET_SAMPLE_ROWS, "Entry (example)"),
      footNote: "The vehicle number is a placeholder."
    })
  },
  {
    name: "cab-duty-slip",
    pdf: CAB_DUTY_SLIP_PDF,
    html: page({
      title: "Cab Duty Slip",
      sub: "Trip sheet for a cab, taxi or tourist vehicle. Record km and time from garage out to garage in.",
      body: formTable(CAB_TRIP_SHEET_FIELDS),
      footNote: "Get the guest's signature at the end of the duty."
    })
  },
  {
    name: "daily-trip-sheet",
    pdf: DAILY_TRIP_SHEET_PDF,
    landscape: true,
    html: page({
      title: "Daily Trip Sheet",
      sub: "One sheet per vehicle per day, one line per run.",
      body: gridTable(DAILY_TRIP_SHEET),
      landscape: true,
      footNote: "Attach the day's diesel slip."
    })
  },
  {
    name: "patient-registration-form",
    pdf: PATIENT_REGISTRATION_PDF,
    image: PATIENT_REGISTRATION_IMAGE,
    html: page({
      title: "Patient Registration Form",
      sub: "Fill in at the first visit. Search by mobile number first, so a returning patient keeps one UHID.",
      body: formTable(PATIENT_REGISTRATION_FIELDS),
      footNote: "Keep filled forms in a locked cupboard."
    })
  },
  {
    name: "pg-rent-receipt",
    pdf: PG_RENT_RECEIPT_PDF,
    image: PG_RENT_RECEIPT_IMAGE,
    html: page({
      title: "PG Rent Receipt",
      sub: "Give one for every payment, including part payments. Number receipts in sequence.",
      body: formTable(PG_RENT_RECEIPT_FIELDS),
      footNote: "Keep a copy for your rent register."
    })
  },
  {
    name: "pg-rent-register",
    pdf: PG_RENT_REGISTER_PDF,
    landscape: true,
    html: page({
      title: "PG Rent Register",
      sub: "One sheet per month, one line per bed, filled or vacant.",
      body: gridTable(PG_RENT_REGISTER),
      landscape: true,
      footNote: "Write each payment in on the day it comes in."
    })
  },
  {
    name: "lr-format",
    pdf: LR_PDF,
    image: LR_IMAGE,
    html: page({
      title: "LR (Lorry Receipt / Bilty)",
      sub: "Consignment note for goods carried by road. Print four copies: consignor, consignee, driver and office.",
      body: formTable(LR_FIELDS),
      footNote: "Number LRs in sequence; keep cancelled ones in the book."
    })
  },
  {
    name: "freight-bill-format",
    pdf: FREIGHT_BILL_PDF,
    image: FREIGHT_BILL_IMAGE,
    html: page({
      title: "Freight Bill / Tax Invoice",
      sub: "Raise against the LRs covered, after the signed POD is back. Say who pays the GST.",
      body: formTable(FREIGHT_BILL_FIELDS),
      footNote: "Number bills in one series for each financial year."
    })
  },
  {
    name: "hospital-bill-format",
    pdf: HOSPITAL_BILL_PDF,
    image: HOSPITAL_BILL_IMAGE,
    html: page({
      title: "Hospital Bill",
      sub: "For OP bills and IP final bills. List each item on the itemised charges sheet and match its total here.",
      body: formTable(HOSPITAL_BILL_FIELDS),
      footNote: "Number bills in one series for each financial year."
    })
  },
  {
    name: "hospital-bill-itemised-charges",
    pdf: HOSPITAL_BILL_ITEMS_PDF,
    landscape: true,
    html: page({
      title: "Hospital Bill: Itemised Charges",
      sub: "One line per service, test or medicine, with quantity and unit price. Attach to the bill.",
      body: gridTable(HOSPITAL_BILL_ITEMS),
      landscape: true,
      footNote: "Use more sheets for a long stay; carry the total to the bill."
    })
  },
  {
    name: "discharge-summary-format",
    pdf: DISCHARGE_SUMMARY_PDF,
    image: DISCHARGE_SUMMARY_IMAGE,
    html: page({
      title: "Discharge Summary",
      sub: "Written by the treating consultant, given to every patient at discharge. Attach the medicines sheet.",
      body: formTable(DISCHARGE_SUMMARY_FIELDS),
      footNote: "Keep a signed copy in the patient's file."
    })
  },
  {
    name: "discharge-medicines-sheet",
    pdf: DISCHARGE_MEDICINES_PDF,
    landscape: true,
    html: page({
      title: "Discharge Medicines & Follow-up Sheet",
      sub: "One line per medicine, in plain words. Go through it with the patient or attendant before they leave.",
      body: gridTable(DISCHARGE_MEDICINES),
      landscape: true,
      footNote: "Write generic names; mark any medicine that must not be stopped suddenly."
    })
  },
  {
    name: "opd-register-format",
    pdf: OPD_REGISTER_PDF,
    landscape: true,
    html: page({
      title: "OPD Register",
      sub: "One line per outpatient visit. Write the UHID on every line; N = new patient, R = revisit.",
      body: gridTable(OPD_REGISTER),
      landscape: true,
      footNote: "Total the patients and fees at the end of the day."
    })
  },
  {
    name: "ip-admission-register",
    pdf: IP_REGISTER_PDF,
    landscape: true,
    html: page({
      title: "IP Admission Register",
      sub: "One line per admission. Fill in the left side on admission and the right side on discharge.",
      body: gridTable(IP_REGISTER),
      landscape: true,
      footNote: "An open line means the patient is still admitted."
    })
  },
  {
    name: "site-visit-form",
    pdf: SITE_VISIT_FORM_PDF,
    image: SITE_VISIT_FORM_IMAGE,
    html: page({
      title: "Site Visit Form",
      sub: "Fill in at the site, with the buyer. Agree the next step and its date before they leave.",
      body: formTable(SITE_VISIT_FORM_FIELDS),
      footNote: "Enter every visit in the site visit register the same day."
    })
  },
  {
    name: "site-visit-register",
    pdf: SITE_VISIT_REGISTER_PDF,
    landscape: true,
    html: page({
      title: "Site Visit Register",
      sub: "One line per visit. Update the status as the lead moves: follow-up done, second visit, booked or dropped.",
      body: gridTable(SITE_VISIT_REGISTER),
      landscape: true,
      footNote: "Call every visitor within a day."
    })
  },
  {
    name: "school-fee-receipt",
    pdf: SCHOOL_FEE_RECEIPT_PDF,
    image: SCHOOL_FEE_RECEIPT_IMAGE,
    html: page({
      title: "School Fee Receipt",
      sub: "One receipt per payment. List each fee head; show the tuition fee on its own line.",
      body: formTable(SCHOOL_FEE_RECEIPT_FIELDS),
      footNote: "Number receipts in one series for the year."
    })
  },
  {
    name: "school-fee-register",
    pdf: SCHOOL_FEE_REGISTER_PDF,
    landscape: true,
    html: page({
      title: "Class-wise Fee Register",
      sub: "One sheet per class and section. Write the amount and receipt number as each term is paid.",
      body: gridTable(SCHOOL_FEE_REGISTER),
      landscape: true,
      footNote: "Remind parents with a balance before the term ends."
    })
  },
  {
    name: "tour-quotation-format",
    pdf: TOUR_QUOTATION_PDF,
    image: TOUR_QUOTATION_IMAGE,
    html: page({
      title: "Tour Quotation",
      sub: "Page 1 of 2: the price offer. Attach the day-wise itinerary as page 2.",
      body: formTable(TOUR_QUOTATION_FIELDS),
      footNote: "Give each revision a new number or version."
    })
  },
  {
    name: "tour-itinerary-format",
    pdf: TOUR_ITINERARY_PDF,
    landscape: true,
    html: page({
      title: "Day-wise Itinerary",
      sub: "Page 2 of the quotation. One line per day: route, sightseeing, night stay and meals.",
      body: gridTable(TOUR_ITINERARY),
      landscape: true,
      footNote: "Keep sightseeing realistic for the driving time."
    })
  },
  {
    name: "enquiry-form",
    pdf: ENQUIRY_FORM_PDF,
    image: ENQUIRY_FORM_IMAGE,
    html: page({
      title: "Enquiry Form",
      sub: "Fill in while the customer is talking. Copy it onto the lead tracker the same day.",
      body: formTable(ENQUIRY_FORM_FIELDS),
      footNote: "Every open enquiry needs a next follow-up date."
    })
  },
  {
    name: "lead-tracker",
    pdf: LEAD_TRACKER_PDF,
    landscape: true,
    html: page({
      title: "Lead Tracker",
      sub: "One line per enquiry. Stages: new, quoted, negotiating, won, lost. Write the reason for every lost enquiry.",
      body: gridTable(LEAD_TRACKER),
      landscape: true,
      footNote: "Each morning, call every lead whose follow-up date is today or earlier."
    })
  },
  {
    name: "water-can-route-sheet",
    pdf: WATER_ROUTE_SHEET_PDF,
    landscape: true,
    html: page({
      title: "Water Can Route Sheet",
      sub: "One per van per day. Write empties at every stop; cans held = before + delivered − empties.",
      body: gridTable(WATER_ROUTE_SHEET),
      landscape: true,
      footNote: "Match cans loaded and returned, and cash and UPI collected, every evening."
    })
  },
  {
    name: "water-can-customer-card",
    pdf: WATER_CUSTOMER_CARD_PDF,
    image: WATER_CUSTOMER_CARD_IMAGE,
    html: page({
      title: "Water Can Customer Card",
      sub: "One per regular customer per month. One line per delivery; keep the running balance.",
      body: gridTable(WATER_CUSTOMER_CARD),
      footNote: "Bill offices and apartments from the monthly total."
    })
  },
  {
    name: "lr-register",
    pdf: LR_REGISTER_PDF,
    landscape: true,
    html: page({
      title: "LR Register",
      sub: "One line per LR issued. Tick POD received and write the bill number when billed.",
      body: gridTable(LR_REGISTER),
      landscape: true,
      footNote: "Chase missing PODs every week."
    })
  }
];

const work = fs.mkdtempSync(path.join(os.tmpdir(), "zugee-templates-"));
const run = (args) => execFileSync(browser, ["--headless=new", "--disable-gpu", "--hide-scrollbars", ...args], { stdio: "ignore" });

for (const doc of DOCUMENTS) {
  const htmlFile = path.join(work, `${doc.name}.html`);
  fs.writeFileSync(htmlFile, doc.html);
  const url = pathToFileURL(htmlFile).href;

  if (doc.pdf) {
    const out = path.join(ROOT, "public", doc.pdf);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    run(["--no-pdf-header-footer", `--print-to-pdf=${out}`, url]);
    console.log(`Wrote ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1024).toFixed(1)} KB)`);
  }

  if (doc.image) {
    const png = path.join(work, `${doc.name}.png`);
    run([`--window-size=${A4.width},${A4.height}`, "--force-device-scale-factor=2", `--screenshot=${png}`, url]);
    const out = path.join(ROOT, "public", doc.image);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await sharp(png)
      .resize(TEMPLATE_IMAGE_SIZE.width, TEMPLATE_IMAGE_SIZE.height, { fit: "cover", position: "top" })
      .webp({ quality: 80 })
      .toFile(out);
    console.log(`Wrote ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1024).toFixed(1)} KB)`);
  }
}

fs.rmSync(work, { recursive: true, force: true });
