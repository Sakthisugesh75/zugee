// lib/blog.js
// Blog posts and their JSON-LD. Post bodies are structured blocks (no HTML strings), rendered by
// components/blog/PostBody.jsx. No JSX and relative imports only, so `node --test` can load this file.
//
// Block types:
//   { type: "p", text }                       paragraph
//   { type: "h2", id, text }                  section heading; listed in the table of contents
//   { type: "h3", text }                      sub-heading
//   { type: "ul", items: [text] }             bullet list
//   { type: "template", columns, rows }       the fillable two-column template table; rows: [{ label, bold? }]
//   { type: "table", caption, columns, rows: [{ cells, bold? }], note?, align? }  a filled-in table (worked
//                                             example); cells[0] is the row label
//   { type: "download", href, label, pdf? }   a file download button, plus a "Download PDF" one when pdf is set
//   { type: "image", src, alt, width, height, caption? }  a figure (a template's preview image)
//   { type: "mistakes", items: [{ title, text }] }  numbered list with a bold lead-in per item
//   { type: "summary", items: [text] }        "Quick answer" box under the intro: the post's answer in
//                                             a few lines that AI answer engines and snippets can quote
//   { type: "faq", id, text, items: [{ q, a }] }  FAQ section; listed in the table of contents and
//                                             emitted as FAQPage, word for word as rendered
//   { type: "link", href, text }              "Read next" link to another page on the site
//   { type: "nextStep", heading, text, links: [{ href, text }] }  a short box after a download that
//                                             offers the next step (a product or Zugetics page)
//   { type: "sources", text, items: [{ label, href }] }  external sources for a post's facts (nofollow)
//   { type: "tool", tool }                    an interactive free tool (components/blog/PostBody.jsx TOOLS)
//
// Structured data, like lib/structured-data.js, never carries ratings, reviews or prices.

import { getSiteUrl } from "./site.js";

const CONTEXT = "https://schema.org";

/** Page of each interactive tool a post can embed ({ type: "tool" }), for llms-full.txt. */
export const POST_TOOL_PATHS = {
  "truck-trip-profit": "/tools/truck-trip-profit-calculator",
  "trip-sheet-generator": "/blog/trip-sheet-format#trip-sheet-generator",
  "lr-generator": "/blog/lr-format#lr-generator"
};

/** Fields of the trip sheet template, in order. Shared by the post's table and the Excel generator. */
export const TRIP_SHEET_FIELDS = [
  { label: "Trip sheet no." },
  { label: "Date" },
  { label: "Customer" },
  { label: "Vehicle no." },
  { label: "Driver name & mobile" },
  { label: "From → To" },
  { label: "Departure (date/time)" },
  { label: "Arrival (date/time)" },
  { label: "Opening km" },
  { label: "Closing km" },
  { label: "Total km" },
  { label: "Goods / passengers" },
  { label: "Weight / quantity" },
  { label: "LR no." },
  { label: "E-way bill no." },
  { label: "Diesel (litres / ₹)" },
  { label: "Toll (₹)" },
  { label: "Loading / unloading (₹)" },
  { label: "Driver bata (₹)" },
  { label: "Other expenses (₹)" },
  { label: "Total expenses (₹)", bold: true },
  { label: "Advance given (₹)" },
  { label: "Balance (₹)" },
  { label: "Freight amount (₹)" },
  { label: "POD received? (Yes / No)" },
  { label: "Driver signature" },
  { label: "Office signature" }
];

export const TRIP_SHEET_DOWNLOAD = "/downloads/trip-sheet-template.xlsx";

// Printable PDFs and preview images of the templates, made by scripts/generate-template-previews.mjs.
export const TRIP_SHEET_PDF = "/downloads/trip-sheet-template.pdf";
export const CAB_DUTY_SLIP_PDF = "/downloads/cab-duty-slip.pdf";
export const DAILY_TRIP_SHEET_PDF = "/downloads/daily-trip-sheet.pdf";
export const PATIENT_REGISTRATION_PDF = "/downloads/patient-registration-form.pdf";
/** Preview images: an A4 page at 1200 × 1697. */
export const TEMPLATE_IMAGE_SIZE = { width: 1200, height: 1697 };
export const TRIP_SHEET_IMAGE = "/blog/trip-sheet-format.webp";
export const TRIP_SHEET_SAMPLE_IMAGE = "/blog/trip-sheet-sample.webp";
export const PATIENT_REGISTRATION_IMAGE = "/blog/patient-registration-form.webp";

/**
 * One filled-in trip (Salem → Chennai → Salem): example figures, matching the worked example in the
 * truck trip profit post. Shown as the post's sample table and drawn into the sample image.
 */
export const TRIP_SHEET_SAMPLE_ROWS = [
  { cells: ["Trip sheet no.", "0147"] },
  { cells: ["Customer", "Textile mill, Salem"] },
  { cells: ["Vehicle no.", "TN 30 XX 0000 (10-wheeler)"] },
  { cells: ["From → To", "Salem → Chennai → Salem"] },
  { cells: ["Departure", "Day 1, 6:00 am"] },
  { cells: ["Arrival", "Day 2, 9:30 pm"] },
  { cells: ["Opening km", "45,210"] },
  { cells: ["Closing km", "45,890"] },
  { cells: ["Total km", "680"] },
  { cells: ["Goods / weight", "Cotton yarn, 12 tonnes"] },
  { cells: ["Diesel", "170 L / ₹15,810"] },
  { cells: ["Toll", "₹3,200"] },
  { cells: ["Loading / unloading", "₹600"] },
  { cells: ["Driver bata", "₹1,000"] },
  { cells: ["Other expenses", "₹300"] },
  { cells: ["Total expenses", "₹20,910"], bold: true },
  { cells: ["Advance given", "₹21,000"] },
  { cells: ["Balance", "₹90 returned by the driver"] },
  { cells: ["Freight amount", "₹28,000"], bold: true },
  { cells: ["POD received?", "Yes"] }
];

/** Fields of the PG rent receipt. Shared by the post's table and the Excel/PDF generators. */
export const PG_RENT_RECEIPT_FIELDS = [
  { label: "Receipt no." },
  { label: "Date" },
  { label: "PG / hostel name & address" },
  { label: "Tenant name" },
  { label: "Room & bed no." },
  { label: "Rent for the month of" },
  { label: "Monthly rent (₹)" },
  { label: "Electricity / other charges (₹)" },
  { label: "Late fee (₹), if any" },
  { label: "Total due (₹)", bold: true },
  { label: "Amount paid (₹)", bold: true },
  { label: "Payment mode (cash / UPI / bank)" },
  { label: "UPI or bank reference" },
  { label: "Balance due (₹)" },
  { label: "Received by (name & signature)" }
];

/** One filled-in receipt: example figures, shown as the post's sample table. */
export const PG_RENT_RECEIPT_SAMPLE_ROWS = [
  { cells: ["Receipt no.", "0231"] },
  { cells: ["Date", "5 December 2026"] },
  { cells: ["Tenant name", "Tenant's full name"] },
  { cells: ["Room & bed no.", "Room 204, Bed B (twin sharing)"] },
  { cells: ["Rent for the month of", "December 2026"] },
  { cells: ["Monthly rent", "₹7,500"] },
  { cells: ["Electricity / other charges", "₹450"] },
  { cells: ["Total due", "₹7,950"], bold: true },
  { cells: ["Amount paid", "₹7,950"], bold: true },
  { cells: ["Payment mode", "UPI"] },
  { cells: ["Balance due", "₹0"] }
];

/** The monthly tenant rent register: one sheet per month, a line per bed. Generators build it as a grid. */
export const PG_RENT_REGISTER = {
  above: ["PG / hostel name", "Month"],
  columns: [
    { label: "Room / bed", width: 12 },
    { label: "Tenant name", width: 24 },
    { label: "Mobile", width: 14 },
    { label: "Monthly rent (₹)", width: 13 },
    { label: "Deposit held (₹)", width: 13 },
    { label: "Paid on", width: 11 },
    { label: "Amount paid (₹)", width: 13 },
    { label: "Mode", width: 9 },
    { label: "Balance (₹)", width: 11 },
    { label: "Receipt no.", width: 11 }
  ],
  lines: 15,
  below: ["Total rent due (₹)", "Total collected (₹)", "Pending (₹)", "Checked by"]
};

export const PG_RENT_RECEIPT_DOWNLOAD = "/downloads/pg-rent-receipt.xlsx";
export const PG_RENT_RECEIPT_PDF = "/downloads/pg-rent-receipt.pdf";
export const PG_RENT_RECEIPT_IMAGE = "/blog/pg-rent-receipt-format.webp";
export const PG_RENT_REGISTER_DOWNLOAD = "/downloads/pg-rent-register.xlsx";
export const PG_RENT_REGISTER_PDF = "/downloads/pg-rent-register.pdf";

/** Fields of the patient registration form. Shared by the post's table and the Excel generator. */
export const PATIENT_REGISTRATION_FIELDS = [
  { label: "Registration no. / UHID" },
  { label: "Date & time" },
  { label: "Patient name (as on ID)" },
  { label: "Date of birth / age" },
  { label: "Sex" },
  { label: "Mobile number" },
  { label: "Address with PIN code" },
  { label: "Guardian / attendant name & relation" },
  { label: "ID proof type & no. (if required)" },
  { label: "ABHA number (if the patient has one)" },
  { label: "Visit type (OP / IP / emergency)" },
  { label: "Department & doctor" },
  { label: "Referred by" },
  { label: "Reason for visit" },
  { label: "Known allergies", bold: true },
  { label: "Long-term conditions (diabetes, BP, asthma…)" },
  { label: "Current medicines" },
  { label: "Blood group (if known)" },
  { label: "Emergency contact name, relation & mobile" },
  { label: "Payment (cash / UPI / card / insurance)" },
  { label: "Insurance or TPA name & policy no." },
  { label: "Consent to register and keep records" },
  { label: "Patient / guardian signature" },
  { label: "Registered by (staff)" }
];

export const PATIENT_REGISTRATION_DOWNLOAD = "/downloads/patient-registration-form.xlsx";

/** Fields of a cab / taxi trip sheet (travels duty slip). Shown as a second template in the trip sheet post. */
export const CAB_TRIP_SHEET_FIELDS = [
  { label: "Duty slip no." },
  { label: "Date" },
  { label: "Guest / company name" },
  { label: "Guest mobile" },
  { label: "Vehicle no. & type" },
  { label: "Driver name & mobile" },
  { label: "Pickup point" },
  { label: "Drop point" },
  { label: "Starting km (garage out)" },
  { label: "Closing km (garage in)" },
  { label: "Total km" },
  { label: "Starting time" },
  { label: "Closing time" },
  { label: "Total hours" },
  { label: "Package (e.g. 8 hr / 80 km)" },
  { label: "Extra km" },
  { label: "Extra hours" },
  { label: "Toll & parking (₹)" },
  { label: "State permit / entry tax (₹)" },
  { label: "Driver bata / night allowance (₹)" },
  { label: "Advance paid by guest (₹)" },
  { label: "Guest signature" }
];

export const CAB_DUTY_SLIP_DOWNLOAD = "/downloads/cab-duty-slip.xlsx";

/**
 * The daily trip sheet: one sheet per vehicle per day, a line per run. Only the Excel generator
 * builds it as a grid; the post lists the same parts in words.
 */
export const DAILY_TRIP_SHEET = {
  above: ["Vehicle no.", "Date", "Driver name & mobile", "Opening km (start of day)"],
  columns: [
    { label: "Run no.", width: 9 },
    { label: "Time out", width: 11 },
    { label: "Time in", width: 11 },
    { label: "From → To", width: 30 },
    { label: "Customer / route", width: 26 },
    { label: "Km", width: 9 },
    { label: "Remarks", width: 26 }
  ],
  lines: 12,
  below: [
    "Closing km (end of day)",
    "Total runs / total km",
    "Diesel filled (litres / ₹)",
    "Driver signature",
    "Supervisor signature"
  ]
};

export const DAILY_TRIP_SHEET_DOWNLOAD = "/downloads/daily-trip-sheet.xlsx";

/**
 * Fields of the LR (lorry receipt / bilty / consignment note). Shared by the post's table and the
 * Excel/PDF generators. The items CGST rule 54(3) lists for a GTA's invoice or document in lieu are
 * all here (gross weight, consignor and consignee, vehicle number, goods, origin and destination,
 * GSTIN of the person liable to pay tax); the rest is common trade practice.
 */
export const LR_FIELDS = [
  { label: "LR / consignment note no.", bold: true },
  { label: "Date" },
  { label: "Transporter name, address & GSTIN" },
  { label: "From (place of origin)" },
  { label: "To (destination)" },
  { label: "Vehicle registration no." },
  { label: "Driver name & mobile" },
  { label: "Consignor name, address & GSTIN" },
  { label: "Consignee name, address & GSTIN" },
  { label: "Description of goods" },
  { label: "No. of packages & packing" },
  { label: "Actual (gross) weight" },
  { label: "Charged weight" },
  { label: "Value of goods (₹)" },
  { label: "Party's invoice no. & date" },
  { label: "E-way bill no." },
  { label: "Freight (₹)" },
  { label: "Loading, unloading & other charges (₹)" },
  { label: "Freight: paid / to pay / to be billed", bold: true },
  { label: "GST payable by (consignor / consignee / transporter) & that party's GSTIN", bold: true },
  { label: "Remarks" },
  { label: "Consignor's signature" },
  { label: "For transporter (signature & stamp)" }
];

/** One filled-in LR with placeholder parties and example figures, shown as the post's sample table. */
export const LR_SAMPLE_ROWS = [
  { cells: ["LR no.", "0158"], bold: true },
  { cells: ["Date", "5 December 2026"] },
  { cells: ["From → To", "Salem → Chennai"] },
  { cells: ["Vehicle no.", "TN 00 AA 0000"] },
  { cells: ["Consignor", "Sender's name, address and GSTIN"] },
  { cells: ["Consignee", "Receiver's name, address and GSTIN"] },
  { cells: ["Goods", "Sago (sabudana) in 50 kg bags"] },
  { cells: ["Packages", "420 bags"] },
  { cells: ["Actual / charged weight", "21 tonnes / 21 tonnes"] },
  { cells: ["Value of goods", "₹9,45,000"] },
  { cells: ["Party's invoice", "Invoice no. and date of the consignor"] },
  { cells: ["E-way bill no.", "12-digit e-way bill number"] },
  { cells: ["Freight", "₹24,000"], bold: true },
  { cells: ["Freight terms", "To be billed"] },
  { cells: ["GST payable by", "Consignee (reverse charge)"] }
];

/** The LR register: one line per LR issued, so the office can see what is unbilled or without POD. */
export const LR_REGISTER = {
  above: ["Transporter / branch", "Month"],
  columns: [
    { label: "LR no.", width: 9 },
    { label: "Date", width: 10 },
    { label: "Consignor", width: 18 },
    { label: "Consignee", width: 18 },
    { label: "From → To", width: 16 },
    { label: "Vehicle no.", width: 13 },
    { label: "Pkgs / weight", width: 12 },
    { label: "Freight (₹)", width: 11 },
    { label: "Paid / to pay / TBB", width: 12 },
    { label: "POD received", width: 10 },
    { label: "Bill no.", width: 10 }
  ],
  lines: 15,
  below: ["LRs issued", "Freight booked (₹)", "PODs pending", "Checked by"]
};

export const LR_DOWNLOAD = "/downloads/lr-format.xlsx";
export const LR_PDF = "/downloads/lr-format.pdf";
export const LR_IMAGE = "/blog/lr-format.webp";
export const LR_REGISTER_DOWNLOAD = "/downloads/lr-register.xlsx";
export const LR_REGISTER_PDF = "/downloads/lr-register.pdf";

/** Fields of the freight bill (a goods transport agency's tax invoice): the invoice details of CGST
 *  rule 46 plus the consignment details of rule 54(3). Shared by the post, the Excel and the PDF. */
export const FREIGHT_BILL_FIELDS = [
  { label: "Freight bill / tax invoice no.", bold: true },
  { label: "Date" },
  { label: "Transporter name, address & GSTIN" },
  { label: "Bill to: party name, address & GSTIN" },
  { label: "Place of supply (state)" },
  { label: "LR no(s). & date(s) covered" },
  { label: "From (origin) → To (destination)" },
  { label: "Vehicle registration no." },
  { label: "Consignor & consignee names" },
  { label: "Description of goods" },
  { label: "Gross weight" },
  { label: "Freight (₹)" },
  { label: "Detention charges (₹)" },
  { label: "Loading, unloading & other charges (₹)" },
  { label: "Taxable value (₹)", bold: true },
  { label: "GST payable by (consignor / consignee / transporter) & that party's GSTIN", bold: true },
  { label: "Reverse charge? (Yes / No)", bold: true },
  { label: "CGST + SGST, or IGST: rate & amount (₹), if you charge GST" },
  { label: "Total bill amount (₹)", bold: true },
  { label: "Less: advance received (₹)" },
  { label: "Balance due (₹)", bold: true },
  { label: "Payment due date & bank details" },
  { label: "For transporter (signature & stamp)" }
];

/** A filled-in freight bill for the LR sample's Salem → Chennai load, under reverse charge. */
export const FREIGHT_BILL_SAMPLE_ROWS = [
  { cells: ["Bill no.", "FB/26-27/0042"], bold: true },
  { cells: ["Date", "9 December 2026"] },
  { cells: ["Bill to", "The consignee: name, address and GSTIN"] },
  { cells: ["Place of supply", "Tamil Nadu"] },
  { cells: ["LR covered", "LR 0158 dated 5 December 2026"] },
  { cells: ["From → To", "Salem → Chennai"] },
  { cells: ["Vehicle no.", "TN 00 AA 0000"] },
  { cells: ["Goods / weight", "Sago (sabudana), 420 bags / 21 tonnes"] },
  { cells: ["Freight", "₹24,000"] },
  { cells: ["Detention", "₹1,500 (one day beyond the free time)"] },
  { cells: ["Taxable value", "₹25,500"], bold: true },
  { cells: ["GST payable by", "Consignee, under reverse charge"], bold: true },
  { cells: ["GST charged on this bill", "Nil (the consignee pays 5% GST, ₹1,275, under reverse charge)"] },
  { cells: ["Total bill amount", "₹25,500"], bold: true },
  { cells: ["Advance received", "₹0"] },
  { cells: ["Balance due", "₹25,500 within 15 days"], bold: true }
];
export const FREIGHT_BILL_DOWNLOAD = "/downloads/freight-bill-format.xlsx";
export const FREIGHT_BILL_PDF = "/downloads/freight-bill-format.pdf";
export const FREIGHT_BILL_IMAGE = "/blog/freight-bill-format.webp";

/** Fields of a hospital bill (OP or IP final bill). The sections follow the press reports of BIS
 *  IS 19493:2025 (organisation and patient details, summary of charges, net payable, payment and
 *  insurance details, signatures); the line items go on HOSPITAL_BILL_ITEMS. Shared by the post,
 *  the Excel and the PDF. */
export const HOSPITAL_BILL_FIELDS = [
  { label: "Hospital name, address, phone & GSTIN (if registered)" },
  { label: "Registration / licence no." },
  { label: "Bill no.", bold: true },
  { label: "Bill date & type (OP / IP / day care)" },
  { label: "Patient name, age & sex" },
  { label: "UHID / registration no." },
  { label: "Mobile & address" },
  { label: "Admission → discharge date & time (IP)" },
  { label: "Ward / room type & bed no. (IP)" },
  { label: "Treating doctor(s) & department" },
  { label: "Insurance / TPA name & policy no. (if any)" },
  { label: "Room / bed charges (₹)" },
  { label: "Doctor consultation & visit fees (₹)" },
  { label: "Procedure, surgery & OT charges (₹)" },
  { label: "Lab & diagnostic tests (₹)" },
  { label: "Medicines & consumables (₹)" },
  { label: "Package / other charges (₹)" },
  { label: "Gross total (₹)", bold: true },
  { label: "Less: discount / concession (₹)" },
  { label: "GST, if any (₹)" },
  { label: "Net amount (₹)", bold: true },
  { label: "Less: advance / deposit paid (₹)" },
  { label: "Less: amount payable by insurer / TPA (₹)" },
  { label: "Balance payable or refundable (₹)", bold: true },
  { label: "Payment mode & receipt no." },
  { label: "Patient / attendant signature" },
  { label: "Authorised signatory (billing)" }
];

/** The itemised charges sheet: one line per service, test or medicine, with quantity and unit price. */
export const HOSPITAL_BILL_ITEMS = {
  above: ["Bill no. & date", "Patient name & UHID"],
  columns: [
    { label: "Date", width: 11 },
    { label: "Category", width: 18 },
    { label: "Item / service / medicine", width: 40 },
    { label: "Qty", width: 8 },
    { label: "Unit price (₹)", width: 13 },
    { label: "Amount (₹)", width: 13 }
  ],
  lines: 15,
  below: ["Total of this sheet (₹)", "Checked by (billing)"]
};

/** A filled-in IP final bill: a three-day general ward stay paid in cash, with an advance. */
export const HOSPITAL_BILL_SAMPLE_ROWS = [
  { cells: ["Bill no.", "IP/26-27/0187"], bold: true },
  { cells: ["Bill date & type", "18 December 2026, IP final bill"] },
  { cells: ["Patient", "Patient's name, 54 years, female; UHID 004512"] },
  { cells: ["Admission → discharge", "15 Dec, 10:20 am → 18 Dec, 11:00 am"] },
  { cells: ["Ward & bed", "General ward, bed 12"] },
  { cells: ["Room charges", "₹4,500 (3 days × ₹1,500)"] },
  { cells: ["Doctor visits", "₹1,500 (3 visits × ₹500)"] },
  { cells: ["Nursing charges", "₹1,200 (3 days × ₹400)"] },
  { cells: ["Lab & diagnostic tests", "₹2,350 (each test on the charges sheet)"] },
  { cells: ["Medicines & consumables", "₹3,860 (each item on the charges sheet)"] },
  { cells: ["Gross total", "₹13,410"], bold: true },
  { cells: ["Discount", "₹410"] },
  { cells: ["GST", "Nil (room under ₹5,000 a day; treatment exempt)"] },
  { cells: ["Net amount", "₹13,000"], bold: true },
  { cells: ["Advance paid", "₹10,000 (receipt R-2291, 15 Dec)"] },
  { cells: ["Insurer / TPA", "Nil (cash patient)"] },
  { cells: ["Balance payable", "₹3,000, paid by UPI, receipt R-2318"], bold: true }
];
export const HOSPITAL_BILL_DOWNLOAD = "/downloads/hospital-bill-format.xlsx";
export const HOSPITAL_BILL_PDF = "/downloads/hospital-bill-format.pdf";
export const HOSPITAL_BILL_IMAGE = "/blog/hospital-bill-format.webp";
export const HOSPITAL_BILL_ITEMS_DOWNLOAD = "/downloads/hospital-bill-itemised-charges.xlsx";
export const HOSPITAL_BILL_ITEMS_PDF = "/downloads/hospital-bill-itemised-charges.pdf";

/** Fields of a discharge summary. The clinical fields follow the "Standard Discharge Summary" of IRDAI
 *  circular IRDA/TPA/REG/CIR/059/03/2016, Schedule C (items a-v, guide note h for allergies and
 *  advice); follow-up, medication, urgent care and cause of death follow NABH 6th edition AAC.13, and
 *  implant batch and serial numbers MOM.10.d. Shared by the post, the Excel and the PDF. */
export const DISCHARGE_SUMMARY_FIELDS = [
  { label: "Hospital name, address & phone" },
  { label: "Patient name, age & sex", bold: true },
  { label: "Mobile no. (say if it is the attendant's)" },
  { label: "UHID, IP no. & ward / bed", bold: true },
  { label: "Treating consultant(s), department & contact no." },
  { label: "Admission → discharge date & time" },
  { label: "Type: discharge / LAMA / transfer / death" },
  { label: "MLC / FIR no. (if any)" },
  { label: "Provisional diagnosis at admission" },
  { label: "Final diagnosis at discharge (ICD-10 code, if used)", bold: true },
  { label: "Presenting complaints with duration & reason for admission" },
  { label: "Summary of presenting illness" },
  { label: "Key findings on examination at admission" },
  { label: "Past medical, surgical & family history; alcohol, tobacco or substance use" },
  { label: "Known allergies" },
  { label: "Key investigations during the stay" },
  { label: "Course in hospital: treatment, procedures, complications" },
  { label: "Implants used: batch & serial no. (if any)" },
  { label: "Condition at discharge" },
  { label: "Medicines at discharge (see medicines sheet)" },
  { label: "Diet, activity & other advice" },
  { label: "Follow-up: date, doctor & department" },
  { label: "When to come back urgently, & phone (24 hours)" },
  { label: "Cause of death (death summary only)" },
  { label: "Treating consultant / authorised doctor: name & signature", bold: true },
  { label: "Patient / attendant: name, signature & date" }
];

/** The discharge medicines and follow-up sheet, given with the summary: one line per medicine. */
export const DISCHARGE_MEDICINES = {
  above: ["Patient name, UHID & IP no.", "Date of discharge"],
  columns: [
    { label: "Medicine (generic name)", width: 30 },
    { label: "Strength", width: 11 },
    { label: "Dose", width: 10 },
    { label: "How & when to take", width: 24 },
    { label: "For how many days", width: 13 },
    { label: "Notes", width: 16 }
  ],
  lines: 12,
  below: [
    "Follow-up: date, doctor & department",
    "Come back at once if",
    "Hospital phone (24 hours)",
    "Explained to (patient / attendant): name & signature"
  ]
};

/** A filled-in discharge summary: a two-day general medicine stay. Example layout only; the clinical
 *  wording is illustrative and the treating doctor writes the real content. */
export const DISCHARGE_SUMMARY_SAMPLE_ROWS = [
  { cells: ["Patient", "Patient's name, 34 years, male; mobile 98xxx xxxxx (patient's)"] },
  { cells: ["UHID, IP no. & bed", "004731, IP-0192, general ward bed 8"], bold: true },
  { cells: ["Treating consultant", "Doctor's name, MD (General Medicine)"] },
  { cells: ["Admission → discharge", "16 Dec 2026, 9:40 pm → 18 Dec 2026, 11:30 am"] },
  { cells: ["Type", "Discharge (routine)"] },
  { cells: ["Final diagnosis", "Acute gastroenteritis with moderate dehydration"], bold: true },
  { cells: ["Presenting complaints", "Loose stools and vomiting for 1 day; unable to keep fluids down"] },
  { cells: ["Known allergies", "None known"] },
  { cells: ["Key investigations", "Blood and electrolyte tests at admission and before discharge (reports attached)"] },
  { cells: ["Course in hospital", "IV fluids for 1 day, then oral fluids; no complications"] },
  { cells: ["Condition at discharge", "Stable; eating and drinking normally"] },
  { cells: ["Medicines", "As on the medicines sheet, with dose and number of days"] },
  { cells: ["Advice", "Plenty of fluids and a light diet for 3 days"] },
  { cells: ["Follow-up", "General medicine OPD, 23 Dec 2026, 10 am"] },
  { cells: ["Come back at once if", "Vomiting returns, blood in stools, drowsiness or passing very little urine"] },
  { cells: ["Signed", "Treating consultant, and the patient, with date and time"], bold: true }
];
export const DISCHARGE_SUMMARY_DOWNLOAD = "/downloads/discharge-summary-format.xlsx";
export const DISCHARGE_SUMMARY_PDF = "/downloads/discharge-summary-format.pdf";
export const DISCHARGE_SUMMARY_IMAGE = "/blog/discharge-summary-format.webp";
export const DISCHARGE_MEDICINES_DOWNLOAD = "/downloads/discharge-medicines-sheet.xlsx";
export const DISCHARGE_MEDICINES_PDF = "/downloads/discharge-medicines-sheet.pdf";

/** The OPD (OP) register: one line per outpatient visit, one sheet per day (or per doctor per day).
 *  Shared by the post, the Excel and the PDF. */
export const OPD_REGISTER = {
  above: ["Hospital / clinic", "Date & department / doctor"],
  columns: [
    { label: "S. no.", width: 6 },
    { label: "OP no.", width: 9 },
    { label: "UHID / reg. no.", width: 12 },
    { label: "Patient name", width: 22 },
    { label: "Age / sex", width: 9 },
    { label: "Mobile", width: 13 },
    { label: "New / revisit", width: 9 },
    { label: "Doctor", width: 15 },
    { label: "Complaint / diagnosis", width: 22 },
    { label: "Fee (₹) & receipt no.", width: 14 }
  ],
  lines: 18,
  below: ["Patients seen: new / revisit", "Fees collected (₹)", "Entered by"]
};
/** The IP admission register: one line per admission, closed when the patient is discharged. */
export const IP_REGISTER = {
  above: ["Hospital", "Month"],
  columns: [
    { label: "IP no.", width: 9 },
    { label: "UHID / reg. no.", width: 12 },
    { label: "Patient name", width: 20 },
    { label: "Age / sex", width: 9 },
    { label: "Admitted: date & time", width: 14 },
    { label: "Ward & bed", width: 11 },
    { label: "Doctor / department", width: 16 },
    { label: "Provisional diagnosis", width: 18 },
    { label: "Discharged: date & time", width: 14 },
    { label: "Outcome", width: 11 },
    { label: "Bill no.", width: 10 }
  ],
  lines: 15,
  below: ["Admissions this month", "Discharges this month", "Checked by"]
};
/** Columns of the OPD register and what goes in each, for the post's table. */
export const OPD_REGISTER_COLUMNS = [
  { cells: ["S. no.", "A running count for the day, so the day's total is the last number."] },
  { cells: ["OP no.", "The number for this visit, from the OP slip or token. A new one for every visit."] },
  { cells: ["UHID / registration no.", "The patient's own number, given once at the first registration and reused at every visit."] },
  { cells: ["Patient name, age / sex", "As on the registration form, so the record can be found again."] },
  { cells: ["Mobile", "To find a returning patient and to call about reports."] },
  { cells: ["New / revisit", "N for a first visit, R for a follow-up. The day's split shows how many patients come back."] },
  { cells: ["Doctor", "Who saw the patient, when more than one doctor sits."] },
  { cells: ["Complaint / diagnosis", "In a few words, as the doctor records it."] },
  { cells: ["Fee and receipt no.", "The consultation fee collected and its receipt number, so the day's cash matches the register."] }
];
/** A filled-in OPD register: four example visits on one morning. Names are placeholders. */
export const OPD_REGISTER_SAMPLE_ROWS = [
  { cells: ["1", "OP-0412", "004512", "Sample patient 1, 54 / F", "N", "Fever for 3 days", "₹300, R-1180"] },
  { cells: ["2", "OP-0413", "003877", "Sample patient 2, 61 / M", "R", "Diabetes review", "₹200, R-1181"] },
  { cells: ["3", "OP-0414", "004513", "Sample patient 3, 8 / M", "N", "Cough and cold", "₹300, R-1182"] },
  { cells: ["4", "OP-0415", "002964", "Sample patient 4, 35 / F", "R", "Report review", "Nil (free review)"] }
];
export const OPD_REGISTER_DOWNLOAD = "/downloads/opd-register-format.xlsx";
export const OPD_REGISTER_PDF = "/downloads/opd-register-format.pdf";
export const IP_REGISTER_DOWNLOAD = "/downloads/ip-admission-register.xlsx";
export const IP_REGISTER_PDF = "/downloads/ip-admission-register.pdf";

/** Fields of a real estate site visit form: filled in at the site for each buyer visit, by the sales
 *  executive with the buyer. Shared by the post, the Excel and the PDF. */
export const SITE_VISIT_FORM_FIELDS = [
  { label: "Project name & location" },
  { label: "RERA registration no. (if registered)" },
  { label: "Visit date & time", bold: true },
  { label: "Visit (1st / repeat / with family)" },
  { label: "Buyer name", bold: true },
  { label: "Mobile / WhatsApp", bold: true },
  { label: "Email (optional)" },
  { label: "Lives / works in (area)" },
  { label: "Lead source (hoarding, portal, broker, walk-in, referral, expo)" },
  { label: "Channel partner / broker name (if any)" },
  { label: "Looking for (plot / villa / flat) & size or BHK" },
  { label: "Budget (₹)" },
  { label: "Own use or investment" },
  { label: "Home loan (needed / pre-approved / not needed)" },
  { label: "Units shown" },
  { label: "Unit(s) liked" },
  { label: "Buyer's questions & objections" },
  { label: "Interest (hot / warm / cold)", bold: true },
  { label: "Next step & follow-up date", bold: true },
  { label: "Sales executive" },
  { label: "Buyer's signature (agrees to be contacted about this project)" }
];
/** A filled-in site visit form: a couple's first visit to an apartment project. Names are placeholders. */
export const SITE_VISIT_SAMPLE_ROWS = [
  { cells: ["Project", "Sample Heights, Tower B (example project)"] },
  { cells: ["Visit date & time", "Saturday 13 December 2026, 11:00 am"], bold: true },
  { cells: ["Visit", "1st visit, with spouse"] },
  { cells: ["Buyer", "Sample buyer, mobile 9XXXX XXXXX"], bold: true },
  { cells: ["Lead source", "Hoarding on the main road; called the sales number"] },
  { cells: ["Looking for", "2 BHK flat, own use"] },
  { cells: ["Budget", "Up to ₹65 lakh, home loan pre-approved"] },
  { cells: ["Units shown", "Tower B: 504, 704 and 902"] },
  { cells: ["Unit liked", "704, east facing"] },
  { cells: ["Questions & objections", "Car parking for two cars; handover date; maintenance charges"] },
  { cells: ["Interest", "Hot"], bold: true },
  { cells: ["Next step", "Send the 704 cost sheet today; second visit with parents on Sunday 21 December"], bold: true },
  { cells: ["Sales executive", "Sample executive"] }
];
/** The site visit register: one line per visit, kept at the site office or by the sales head. */
export const SITE_VISIT_REGISTER = {
  above: ["Project", "Month"],
  columns: [
    { label: "Date & time", width: 12 },
    { label: "Buyer name", width: 18 },
    { label: "Mobile", width: 13 },
    { label: "Source / partner", width: 15 },
    { label: "Looking for & budget", width: 17 },
    { label: "Units shown", width: 13 },
    { label: "Executive", width: 12 },
    { label: "Hot / warm / cold", width: 9 },
    { label: "Next follow-up", width: 11 },
    { label: "Status", width: 12 }
  ],
  lines: 15,
  below: ["Visits this month", "Bookings from these visits", "Checked by"]
};
export const SITE_VISIT_FORM_DOWNLOAD = "/downloads/site-visit-form.xlsx";
export const SITE_VISIT_FORM_PDF = "/downloads/site-visit-form.pdf";
export const SITE_VISIT_FORM_IMAGE = "/blog/site-visit-form.webp";
export const SITE_VISIT_REGISTER_DOWNLOAD = "/downloads/site-visit-register.xlsx";
export const SITE_VISIT_REGISTER_PDF = "/downloads/site-visit-register.pdf";

/** Fields of a school fee receipt: one receipt per payment, with each fee head on its own line.
 *  Shared by the post, the Excel and the PDF. */
export const SCHOOL_FEE_RECEIPT_FIELDS = [
  { label: "School name, address & phone" },
  { label: "Affiliation / recognition no. (if any)" },
  { label: "Receipt no.", bold: true },
  { label: "Date", bold: true },
  { label: "Academic year & term / instalment" },
  { label: "Student name", bold: true },
  { label: "Admission no." },
  { label: "Class & section" },
  { label: "Parent / guardian name" },
  { label: "Tuition fee (₹)" },
  { label: "Admission / annual fee (₹)" },
  { label: "Transport fee (₹)" },
  { label: "Exam, lab & activity fees (₹)" },
  { label: "Books & uniform (₹), if collected" },
  { label: "Late fee (₹)" },
  { label: "Less: concession / scholarship (₹)" },
  { label: "Total paid (₹)", bold: true },
  { label: "Amount in words" },
  { label: "Payment mode (cash / UPI / cheque / bank) & reference no." },
  { label: "Balance due for the year (₹)", bold: true },
  { label: "Received by (signature & school seal)" }
];
/** A filled-in fee receipt: a Term 2 payment by UPI, with Term 3 still due. */
export const SCHOOL_FEE_SAMPLE_ROWS = [
  { cells: ["Receipt no.", "FR/26-27/1142"], bold: true },
  { cells: ["Date", "5 October 2026"] },
  { cells: ["Academic year & term", "2026-27, Term 2"] },
  { cells: ["Student", "Sample student, admission no. 2019/0457, Class 6 B"], bold: true },
  { cells: ["Tuition fee", "₹15,000"] },
  { cells: ["Transport fee", "₹3,000"] },
  { cells: ["Activity fee", "₹500"] },
  { cells: ["Late fee", "Nil (paid by the due date)"] },
  { cells: ["Concession", "Nil"] },
  { cells: ["Total paid", "₹18,500 (Rupees eighteen thousand five hundred only)"], bold: true },
  { cells: ["Payment mode", "UPI, reference 6271 9934 0518"] },
  { cells: ["Balance due for 2026-27", "₹18,500 (Term 3, due 5 January 2027)"], bold: true }
];
/** The class-wise fee register: one line per student, so pending fees show at a glance. */
export const SCHOOL_FEE_REGISTER = {
  above: ["Class & section", "Academic year"],
  columns: [
    { label: "Adm. no.", width: 9 },
    { label: "Student name", width: 20 },
    { label: "Annual fee (₹)", width: 11 },
    { label: "Concession (₹)", width: 11 },
    { label: "Term 1: ₹ & receipt", width: 14 },
    { label: "Term 2: ₹ & receipt", width: 14 },
    { label: "Term 3: ₹ & receipt", width: 14 },
    { label: "Total paid (₹)", width: 11 },
    { label: "Balance (₹)", width: 10 }
  ],
  lines: 18,
  below: ["Fees due this term (₹)", "Collected (₹)", "Students with a balance", "Checked by"]
};
export const SCHOOL_FEE_RECEIPT_DOWNLOAD = "/downloads/school-fee-receipt.xlsx";
export const SCHOOL_FEE_RECEIPT_PDF = "/downloads/school-fee-receipt.pdf";
export const SCHOOL_FEE_RECEIPT_IMAGE = "/blog/school-fee-receipt.webp";
export const SCHOOL_FEE_REGISTER_DOWNLOAD = "/downloads/school-fee-register.xlsx";
export const SCHOOL_FEE_REGISTER_PDF = "/downloads/school-fee-register.pdf";

/** Fields of a tour package quotation (page 1); the day plan goes on TOUR_ITINERARY (page 2).
 *  Shared by the post, the Excel and the PDF. */
export const TOUR_QUOTATION_FIELDS = [
  { label: "Agency name, address, phone & GSTIN" },
  { label: "Quotation no. & date", bold: true },
  { label: "Valid until", bold: true },
  { label: "Customer name & mobile", bold: true },
  { label: "Destination / package name" },
  { label: "Travel dates & duration (nights / days)" },
  { label: "Travellers (adults; children with ages)" },
  { label: "Pick-up & drop point" },
  { label: "Hotels & room type (city, nights)" },
  { label: "Meal plan" },
  { label: "Transport (vehicle type, AC / non-AC)" },
  { label: "Inclusions" },
  { label: "Exclusions" },
  { label: "Package cost (₹), per person or for the group" },
  { label: "GST (₹)" },
  { label: "Total cost (₹)", bold: true },
  { label: "Advance to confirm (₹) & due date" },
  { label: "Balance (₹) & due date", bold: true },
  { label: "Payment details (UPI / bank)" },
  { label: "Cancellation & refund terms" },
  { label: "Prepared by" }
];
/** The day-wise itinerary sheet attached to a quotation. */
export const TOUR_ITINERARY = {
  above: ["Quotation no. & customer", "Package"],
  columns: [
    { label: "Day", width: 6 },
    { label: "Date", width: 10 },
    { label: "From → to / places", width: 22 },
    { label: "Sightseeing & activities", width: 30 },
    { label: "Night stay (hotel)", width: 18 },
    { label: "Meals", width: 9 },
    { label: "Notes", width: 18 }
  ],
  lines: 10,
  below: ["Total nights", "Prepared by"]
};
/** A filled-in quotation: a family's five-day Kerala trip. Names, hotels and amounts are examples. */
export const TOUR_QUOTATION_SAMPLE_ROWS = [
  { cells: ["Quotation no. & date", "QT/26-27/318, 10 December 2026"], bold: true },
  { cells: ["Valid until", "17 December 2026 (hotel rates held until then)"], bold: true },
  { cells: ["Customer", "Sample customer, mobile 9XXXX XXXXX"] },
  { cells: ["Package", "Munnar–Thekkady–Alleppey, 4 nights / 5 days"] },
  { cells: ["Travel dates", "24 to 28 January 2027"] },
  { cells: ["Travellers", "2 adults, 2 children (8 and 11 years)"] },
  { cells: ["Pick-up & drop", "Kochi airport"] },
  { cells: ["Hotels", "Munnar 2 nights, Thekkady 1 night: family rooms; Alleppey 1 night: houseboat"] },
  { cells: ["Meal plan", "Breakfast at hotels; all meals on the houseboat"] },
  { cells: ["Transport", "AC car with driver for all five days"] },
  { cells: ["Inclusions", "Stay, meals as above, car with driver's allowance, tolls and parking"] },
  { cells: ["Exclusions", "Flights, entry and activity tickets, lunch and dinner on land, personal expenses"] },
  { cells: ["Package cost", "₹52,000 for the family"] },
  { cells: ["GST", "Shown separately, at the rate that applies"] },
  { cells: ["Advance to confirm", "₹20,000 by 17 December 2026"] },
  { cells: ["Balance", "Due by 14 January 2027, before travel"], bold: true }
];
/** The day plan for the sample quotation. */
export const TOUR_ITINERARY_SAMPLE_ROWS = [
  { cells: ["1", "Kochi airport → Munnar", "Drive through the hills; tea gardens on the way", "Munnar"] },
  { cells: ["2", "Munnar", "Eravikulam National Park, Mattupetty Dam, tea museum", "Munnar"] },
  { cells: ["3", "Munnar → Thekkady", "Spice plantation visit; evening at leisure", "Thekkady"] },
  { cells: ["4", "Thekkady → Alleppey", "Board the houseboat at noon; cruise the backwaters", "Houseboat"] },
  { cells: ["5", "Alleppey → Kochi airport", "Check out after breakfast; drop at the airport", "—"] }
];
export const TOUR_QUOTATION_DOWNLOAD = "/downloads/tour-quotation-format.xlsx";
export const TOUR_QUOTATION_PDF = "/downloads/tour-quotation-format.pdf";
export const TOUR_QUOTATION_IMAGE = "/blog/tour-quotation-format.webp";
export const TOUR_ITINERARY_DOWNLOAD = "/downloads/tour-itinerary-format.xlsx";
export const TOUR_ITINERARY_PDF = "/downloads/tour-itinerary-format.pdf";

/** Fields of an enquiry form: one enquiry, taken at the counter or on the phone. Shared by the post,
 *  the Excel and the PDF. */
export const ENQUIRY_FORM_FIELDS = [
  { label: "Enquiry no. & date", bold: true },
  { label: "Customer / company name", bold: true },
  { label: "Contact person & mobile", bold: true },
  { label: "Email (optional)" },
  { label: "Area / city" },
  { label: "Source (walk-in, phone, reference, WhatsApp, website, portal)" },
  { label: "Referred by (if any)" },
  { label: "Product or service needed" },
  { label: "Quantity" },
  { label: "Expected value (₹)" },
  { label: "Needed by (date)" },
  { label: "Rate quoted & quotation no." },
  { label: "Salesperson" },
  { label: "Next follow-up date", bold: true },
  { label: "Follow-up notes (date: what was said)" },
  { label: "Stage (new / quoted / negotiating / won / lost)", bold: true },
  { label: "Result (won: bill no. / lost: reason)" }
];
/** The lead tracker: one line per enquiry, sorted or filtered by the next follow-up date. */
export const LEAD_TRACKER = {
  above: ["Business", "Month"],
  columns: [
    { label: "Date", width: 9 },
    { label: "Customer / company", width: 18 },
    { label: "Mobile", width: 12 },
    { label: "Source", width: 10 },
    { label: "Needs", width: 17 },
    { label: "Value (₹)", width: 10 },
    { label: "Salesperson", width: 11 },
    { label: "Last contact", width: 10 },
    { label: "Next follow-up", width: 10 },
    { label: "Stage", width: 10 },
    { label: "Remarks / lost reason", width: 16 }
  ],
  lines: 15,
  below: ["Enquiries this month", "Won", "Lost", "Checked by"]
};
/** A filled-in lead tracker: four enquiries at a building-materials dealer. Names are placeholders. */
export const LEAD_TRACKER_SAMPLE_ROWS = [
  { cells: ["2 Dec", "Sample Constructions", "Phone", "200 bags of cement", "₹65,000", "4 Dec", "Quoted"] },
  { cells: ["3 Dec", "Sample Interiors", "Reference", "Tiles for 3 flats", "₹1,20,000", "6 Dec", "Negotiating"] },
  { cells: ["3 Dec", "Sample customer (walk-in)", "Walk-in", "Steel rods, 1 tonne", "₹58,000", "—", "Won (bill 2214)"] },
  { cells: ["4 Dec", "Sample Builders", "WhatsApp", "Paint, 40 litres", "₹22,000", "—", "Lost (price)"] }
];
export const ENQUIRY_FORM_DOWNLOAD = "/downloads/enquiry-form.xlsx";
export const ENQUIRY_FORM_PDF = "/downloads/enquiry-form.pdf";
export const ENQUIRY_FORM_IMAGE = "/blog/enquiry-form.webp";
export const LEAD_TRACKER_DOWNLOAD = "/downloads/lead-tracker.xlsx";
export const LEAD_TRACKER_PDF = "/downloads/lead-tracker.pdf";

/** The daily route sheet: one per van per day, one line per stop. */
export const WATER_ROUTE_SHEET = {
  above: ["Route, van & driver", "Date"],
  columns: [
    { label: "S. no.", width: 6 },
    { label: "Customer / flat / shop", width: 22 },
    { label: "Cans ordered", width: 9 },
    { label: "Cans delivered", width: 9 },
    { label: "Empties collected", width: 9 },
    { label: "Cans with customer", width: 10 },
    { label: "Rate (₹)", width: 8 },
    { label: "Amount (₹)", width: 10 },
    { label: "Paid: cash / UPI (₹)", width: 12 },
    { label: "Balance due (₹)", width: 11 },
    { label: "Sign", width: 9 }
  ],
  lines: 20,
  below: ["Cans loaded / delivered / returned to plant", "Cash collected (₹)", "UPI collected (₹)", "Checked by"]
};
/** The monthly customer card: one sheet per regular customer, one line per delivery. */
export const WATER_CUSTOMER_CARD = {
  above: ["Customer, address & mobile", "Route & month"],
  columns: [
    { label: "Date", width: 10 },
    { label: "Cans delivered", width: 10 },
    { label: "Empties returned", width: 10 },
    { label: "Cans held", width: 9 },
    { label: "Amount (₹)", width: 11 },
    { label: "Paid (₹)", width: 10 },
    { label: "Balance (₹)", width: 11 }
  ],
  lines: 25,
  below: ["Deposit held for cans (₹)", "Total for the month (₹)", "Bill no. (monthly accounts)"]
};
/** A filled-in route sheet: five stops on one morning round. Names and amounts are examples. */
export const WATER_ROUTE_SAMPLE_ROWS = [
  { cells: ["1", "Sample apartments, block A", "12", "12", "11", "13", "₹420", "Monthly bill", "—"] },
  { cells: ["2", "Sample household, flat 4B", "2", "2", "2", "2", "₹70", "₹70 UPI", "Nil"] },
  { cells: ["3", "Sample tea shop", "3", "3", "2", "4", "₹105", "₹50 cash", "₹55"] },
  { cells: ["4", "Sample clinic", "4", "4", "4", "4", "₹140", "Monthly bill", "—"] },
  { cells: ["5", "Sample household, flat 7C", "1", "0", "0", "1", "—", "—", "Door locked; next round"] }
];
export const WATER_ROUTE_SHEET_DOWNLOAD = "/downloads/water-can-route-sheet.xlsx";
export const WATER_ROUTE_SHEET_PDF = "/downloads/water-can-route-sheet.pdf";
export const WATER_CUSTOMER_CARD_DOWNLOAD = "/downloads/water-can-customer-card.xlsx";
export const WATER_CUSTOMER_CARD_PDF = "/downloads/water-can-customer-card.pdf";
export const WATER_CUSTOMER_CARD_IMAGE = "/blog/water-can-customer-card.webp";

/** Layout shared by scripts/generate-diagrams.mjs and the image blocks below, so the declared image
 *  size always matches the file: two columns of numbered boxes. */
export const DIAGRAM_GEOMETRY = { width: 900, pad: 40, gapX: 40, gapY: 44, boxH: 132, titleH: 96, footH: 56 };
const diagramHeight = (steps) => {
  const g = DIAGRAM_GEOMETRY;
  const rows = Math.ceil(steps / 2);
  return g.titleH + rows * g.boxH + (rows - 1) * g.gapY + g.footH + g.pad;
};

/** Step diagrams (AIO, 2026-12-20): Google's guidance favours images, and a diagram gives AI answers
 *  and image search something to show. Generated by `npm run diagrams:generate`. */
export const DIAGRAMS = {
  loadFlow: {
    src: "/blog/diagram-how-a-load-moves.webp",
    title: "How a load moves through a transport business",
    alt: "Diagram of how a load moves through a transport business in 8 steps: enquiry, booking, LR, lorry, trip sheet, POD, freight bill and payment",
    steps: [
      { label: "Enquiry", text: "Call or WhatsApp with route, goods and date" },
      { label: "Booking", text: "Rate agreed and load confirmed" },
      { label: "LR issued", text: "Lorry receipt for the goods" },
      { label: "Lorry assigned", text: "Own lorry, or a hired market lorry" },
      { label: "Trip sheet", text: "Km, diesel, tolls and bata recorded" },
      { label: "POD", text: "Consignee signs the LR at delivery" },
      { label: "Freight bill", text: "Raised against the LR and POD" },
      { label: "Payment", text: "Collected, and the lorry owner paid" }
    ]
  },
  lrCopies: {
    src: "/blog/diagram-lr-copies.webp",
    title: "LR copies: who gets which",
    alt: "Diagram of the four LR copies: the consignor's copy, the consignee's copy that becomes the POD, the driver's copy that travels with the lorry, and the office copy",
    steps: [
      { label: "Consignor copy", text: "Given to the sender as the receipt" },
      { label: "Consignee copy", text: "Signed at delivery and returned as the POD" },
      { label: "Driver copy", text: "Travels with the lorry and the goods" },
      { label: "Office copy", text: "Kept in the LR book for billing" }
    ]
  },
  eWayBill: {
    src: "/blog/diagram-e-way-bill-steps.webp",
    title: "How an e-way bill is made valid for the road",
    alt: "Diagram of the e-way bill steps: Part A filled with invoice details, Part B added with the vehicle or LR number, the e-way bill becomes valid for 1 day per 200 km, and Part B is updated if the lorry changes",
    steps: [
      { label: "Part A", text: "Invoice details from the consignor" },
      { label: "Part B", text: "Vehicle number or LR number added" },
      { label: "Valid", text: "1 day per 200 km, ending at midnight" },
      { label: "Vehicle change", text: "Update Part B before the goods move" }
    ]
  },
  ipBill: {
    src: "/blog/diagram-ip-bill-steps.webp",
    title: "How an IP bill builds up, step by step",
    alt: "Diagram of how an in-patient hospital bill builds up in 6 steps: admission with UHID and bed, advance deposit with a receipt, daily charges added, discharge advised, final itemised bill less discount and advance, and the balance collected or refunded",
    steps: [
      { label: "Admission", text: "UHID, ward and bed recorded" },
      { label: "Advance", text: "Deposit taken, with a receipt" },
      { label: "Daily charges", text: "Room, visits, tests and medicines added" },
      { label: "Discharge advised", text: "Doctor clears the patient to go home" },
      { label: "Final bill", text: "Itemised, less discount and advance" },
      { label: "Settle", text: "Balance collected or refund given" }
    ]
  },
  patientVisit: {
    src: "/blog/diagram-patient-visit.webp",
    title: "How a patient moves through a hospital or clinic",
    alt: "Diagram of how a patient moves through a hospital or clinic in 8 steps: registration with UHID, appointment or token, consultation, lab tests, pharmacy, OP bill, admission if advised, and discharge with the final bill",
    steps: [
      { label: "Registration", text: "Found by phone, or given a UHID" },
      { label: "Appointment", text: "Booked with a doctor, or a walk-in token" },
      { label: "Consultation", text: "Doctor sees the history first" },
      { label: "Lab tests", text: "Sample, result and report on the UHID" },
      { label: "Pharmacy", text: "Medicines dispensed from the prescription" },
      { label: "OP bill", text: "Consultation, lab and pharmacy on one bill" },
      { label: "Admission", text: "If advised: IP number, bed and advance" },
      { label: "Discharge", text: "Final bill settled, records filed" }
    ]
  }
};
/** An image block for a diagram, with its exact size. */
export const diagramBlock = (d) => ({ type: "image", src: d.src, alt: d.alt, width: DIAGRAM_GEOMETRY.width, height: diagramHeight(d.steps.length), caption: d.title });

export const BLOG_POSTS = [
  {
    // ZUGEE Care cluster (2027-01-02), spoke: "medical records retention period india", "how long to
    // keep medical records india", "hospital record retention tamil nadu". Facts read in primary or
    // gazette-copy texts (subagent extracts in scratchpad/ret, spot-checked): IMC 2002 cl. 1.3.1-1.3.2
    // (NMC page, amended to 8 Oct 2016); NMC RMP Regulations 2023 reg. 13 (3 years from last contact)
    // held in abeyance by NMC notification of 23 Aug 2023 (gazette copy on verdictum.in); TN Clinical
    // Establishments (Regulation) Rules 2018, Annexure-I A.IV(h)(ii)(b) and (iv), (h)(iii); PC&PNDT
    // Rules 1996 r.9(6); MTP Regulations 2003 reg. 5(1); NABH 6th ed IMS.6; DPDP Act 2023 s.8(7);
    // Consumer Protection Act 2019 s.69. No MLC period outside TN's wording; no OP-record period (none
    // found centrally). ZUGEE Care claims from care.js only: one record per patient with every visit,
    // admission, bill and lab report. No storage, retention or data-copy claims about ZUGEE.
    slug: "medical-records-retention-india",
    published: true,
    title: "How Long Must Hospitals Keep Medical Records in India?",
    h1: "How Long Must Hospitals Keep Medical Records in India? Retention Periods Explained",
    description:
      "How long hospitals and doctors in India must keep medical records: the 3-year national rule, 10 years in Tamil Nadu, PC&PNDT and MTP registers, and DPDP.",
    category: "Healthcare",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2027-01-02",
    dateModified: "2027-01-02",
    ogImage: "/og/blog-medical-records-retention-india.jpg",
    relatedProductSlug: "hospital-management-software",
    cta: {
      heading: "Find any patient's record in seconds",
      textAfterProductName:
        "keeps every visit, admission, bill and lab report on one record per patient, found by name or phone number, instead of in registers on a shelf. Our team sets it up for your hospital or clinic in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "There is no single national retention period for all medical records in India. The Indian Medical Council's 2002 regulations ask every doctor to keep in-patient records for at least 3 years from the start of treatment. States can ask for longer: Tamil Nadu's 2018 rules ask hospitals to keep each patient's case record for at least 10 years. Some registers have their own periods, such as 2 years for PC&PNDT records and 5 years for the MTP admission register."
      },
      {
        type: "p",
        text: "This guide lists each period with its source, explains why many hospitals keep records longer than the minimum, what the new data protection law changes, and how to store and destroy records safely."
      },
      {
        type: "summary",
        items: [
          "National minimum: in-patient records for 3 years from the start of treatment, with copies issued within 72 hours of a request (Indian Medical Council regulations, 2002).",
          "NMC's 2023 regulations, which would have counted 3 years from the last contact, were held in abeyance in August 2023, so the 2002 regulations apply.",
          "Tamil Nadu: hospitals must keep each patient's medical case record, and maternity records, for at least 10 years.",
          "PC&PNDT records: 2 years, or until any legal case ends if later. MTP admission register: 5 years from the end of its calendar year.",
          "Consumer complaints can be filed up to 2 years after the cause arises, and later with sufficient cause, which is one reason many hospitals keep records longer than the minimum."
        ]
      },
      { type: "h2", id: "retention-periods", text: "Medical records retention periods in India" },
      {
        type: "table",
        caption: "Minimum retention periods for medical records, with their source",
        align: "left",
        columns: ["Record", "Keep for at least", "Source"],
        rows: [
          { cells: ["In-patient (indoor) records, every doctor", "3 years from the start of treatment", "Indian Medical Council regulations 2002, clause 1.3.1"] },
          { cells: ["Medical case record of each patient, hospitals in Tamil Nadu", "10 years", "Tamil Nadu Clinical Establishments (Regulation) Rules 2018, Annexure-I"] },
          { cells: ["Maternity and pregnancy records, Tamil Nadu", "10 years", "Tamil Nadu Clinical Establishments (Regulation) Rules 2018, Annexure-I"] },
          { cells: ["Medico-legal case records, Tamil Nadu", "As set by Government orders from time to time", "Tamil Nadu Clinical Establishments (Regulation) Rules 2018, Annexure-I"] },
          { cells: ["PC&PNDT records (Form F, consent, reports, scan images)", "2 years from the test or procedure, or until any legal case ends if later", "PC&PNDT Rules 1996, rule 9(6)"] },
          { cells: ["MTP admission register (Form III)", "5 years from the end of the calendar year it relates to", "MTP Regulations 2003, regulation 5(1)"] }
        ],
        note: "Periods are minimums. Check your own state's clinical establishment rules and any court, insurer or accreditation requirement before destroying records."
      },
      { type: "h2", id: "national-rule", text: "The national rule: 3 years for in-patient records" },
      {
        type: "p",
        text: "Clause 1.3.1 of the Indian Medical Council (Professional Conduct, Etiquette and Ethics) Regulations, 2002 says every physician shall keep the medical records of their indoor patients for 3 years from the date treatment began. Clause 1.3.2 says copies must be issued within 72 hours when the patient, an authorised attendant or a legal authority asks for them. Clause 1.3.4 asks that efforts be made to computerise records for quick retrieval."
      },
      {
        type: "p",
        text: "In August 2023 the National Medical Commission notified new regulations that would have changed this to 3 years from the last contact with the patient, with copies within 5 working days and fully digital records within 3 years. Later the same month, NMC held those regulations in abeyance and adopted the 2002 regulations again. At the time of writing we found no notification bringing the 2023 regulations back, so the 2002 rule applies."
      },
      { type: "h2", id: "tamil-nadu", text: "Tamil Nadu: 10 years for hospital case records" },
      {
        type: "p",
        text: "The Tamil Nadu Clinical Establishments (Regulation) Rules, 2018 set out what hospitals in the state must keep. A medical case record must be kept for at least 10 years for each patient, in the form of a register, and it must include:"
      },
      {
        type: "ul",
        items: [
          "A detailed daily statement of the patient's health and condition.",
          "Details of investigations made, surgical operations carried out and treatment given.",
          "All prescriptions, X-ray reports, lab reports and other reports, with the full name and qualifications of the doctor.",
          "For a maternity case, a case record of each child born, and a full record of the pregnancy, kept for at least 10 years."
        ]
      },
      {
        type: "p",
        text: "The same rules ask for a separate register of all surgical operations, naming the surgeon and the anaesthetist, and a discharge advice card or slip for every patient discharged or referred. Medico-legal case records are kept as Government orders set from time to time. Other states have their own clinical establishment rules, so check yours."
      },
      { type: "link", href: "/blog/discharge-summary-format", text: "Discharge summary format: free template in Excel and PDF" },
      { type: "h2", id: "special-registers", text: "Registers with their own periods: PC&PNDT and MTP" },
      {
        type: "ul",
        items: [
          "PC&PNDT: ultrasound clinics, imaging centres and genetic clinics must keep case records, consent forms, lab results, scan images and letters for 2 years from the counselling, test or procedure. If there is a legal case, they are kept until it ends, if that is later. Records kept on a computer must also be printed, authenticated and kept.",
          "MTP: the admission register in Form III is kept for 5 years from the end of the calendar year it relates to, and is a secret document."
        ]
      },
      { type: "h2", id: "why-keep-longer", text: "Why many hospitals keep records longer than the minimum" },
      {
        type: "p",
        text: "The minimum is not the end of the risk. Under the Consumer Protection Act, 2019, a complaint is normally filed within 2 years of the cause of action, but a commission can admit a later one if there was sufficient cause. Insurers, accreditation bodies and courts can also ask for old records. NABH's hospital standards ask hospitals to keep records according to their own requirements, keep them confidential and secure while they are kept, and destroy them only under written guidance."
      },
      {
        type: "nextStep",
        heading: "Still searching shelves for old registers?",
        text: "ZUGEE Care keeps every visit, admission, bill and lab report on one record per patient. Reception finds a patient by name or phone number, and the doctor sees their past reports at the next visit, instead of someone searching registers for last year's file.",
        links: [{ href: "/hospital-management-software", text: "See ZUGEE Care" }],
        whatsappDemo: { product: "ZUGEE Care", page: "Medical records retention" }
      },
      { type: "h2", id: "data-protection", text: "Does the DPDP Act change how long you keep records?" },
      {
        type: "p",
        text: "The Digital Personal Data Protection Act, 2023 asks organisations to erase personal data once the purpose it was collected for is no longer served, unless keeping it is necessary to comply with a law. Medical record periods set by law, such as the ones above, are that kind of law, so they still apply. The DPDP Rules, 2025, notified in November 2025, bring most of these duties in over 18 months. Once the purpose and the legal period have both ended, plan to destroy records safely rather than keep them forever; ask your lawyer how the rules apply to your hospital."
      },
      { type: "h2", id: "how-to-keep", text: "How to store and destroy medical records safely" },
      {
        type: "ul",
        items: [
          "File every record by the patient's UHID, and IP number for admissions, so one patient's papers can be put together quickly.",
          "Keep an index register of what is stored where, by year.",
          "Store files in a dry, locked room that only records staff can open.",
          "Write down your retention periods, including your state's, and review them once a year.",
          "Destroy expired records by shredding or burning, never as scrap paper, and keep a log of what was destroyed, when and by whom.",
          "Do not destroy any record connected to a legal case, complaint or insurance dispute until it is closed."
        ]
      },
      {
        type: "mistakes",
        items: [
          { title: "Assuming 3 years is enough everywhere.", text: "It is the national minimum for in-patient records. Tamil Nadu asks for 10 years for hospital case records; check your state." },
          { title: "Destroying records with a case pending.", text: "PC&PNDT rules say records are kept until legal proceedings end. Check for complaints and claims before destroying anything." },
          { title: "No written policy.", text: "Without written periods and a destruction log, it is hard to show what was kept and why. NABH expects written guidance." },
          { title: "Records filed by date only.", text: "A file that cannot be found is as good as lost. File by UHID and keep an index." },
          { title: "Selling old files as scrap.", text: "Patient records are confidential. Shred or burn them, and record the destruction." }
        ]
      },
      { type: "link", href: "/blog/how-to-manage-hospital-or-clinic", text: "How to manage a hospital or clinic in India: the complete guide" },
      { type: "link", href: "/blog/opd-register-format", text: "OPD register format: free OP and IP register in Excel and PDF" },
      {
        type: "faq",
        id: "faq",
        text: "Medical records retention: common questions",
        items: [
          {
            q: "How long should hospitals keep medical records in India?",
            a: "At least 3 years from the start of treatment for in-patient records, under the Indian Medical Council's 2002 regulations. Some states ask for longer: Tamil Nadu's 2018 rules require hospitals to keep each patient's case record for at least 10 years."
          },
          {
            q: "How long should medical records be kept in Tamil Nadu?",
            a: "The Tamil Nadu Clinical Establishments (Regulation) Rules, 2018 ask hospitals to keep each patient's medical case record, and maternity and pregnancy records, for at least 10 years. Medico-legal case records are kept as Government orders direct."
          },
          {
            q: "Are NMC's 2023 regulations on medical records in force?",
            a: "No. NMC's 2023 regulations, which counted 3 years from the last contact with the patient, were held in abeyance in August 2023, and the Indian Medical Council's 2002 regulations were adopted again."
          },
          {
            q: "How long must PC&PNDT records be kept?",
            a: "For 2 years from the counselling, test or procedure. If there is a legal case, they are kept until it ends, if that is later."
          },
          {
            q: "How long must the MTP register be kept?",
            a: "The admission register in Form III is kept for 5 years from the end of the calendar year it relates to, as a secret document."
          },
          {
            q: "How quickly must a hospital give a patient copies of their records?",
            a: "Within 72 hours of a request from the patient, an authorised attendant or a legal authority, under the Indian Medical Council's 2002 regulations."
          }
        ]
      },
      {
        type: "sources",
        text: "Sources",
        items: [
          { label: "NMC: Indian Medical Council (Professional Conduct, Etiquette and Ethics) Regulations, 2002, clauses 1.3.1-1.3.4", href: "https://nmc.org.in/page/rules-regulations-rules-regulations-of-erstwhile-mci-code-of-medical-ethics-regulations-2002" },
          { label: "NMC Registered Medical Practitioner (Professional Conduct) Regulations, 2023, regulation 13 (Gazette copy)", href: "https://medicaldialogues.in/pdf_upload/nmc-216200.pdf" },
          { label: "NMC notification of 23 August 2023 holding the 2023 regulations in abeyance (Gazette copy)", href: "https://www.verdictum.in/pdf_upload/2482972-1535826.pdf" },
          { label: "Tamil Nadu Clinical Establishments (Regulation) Rules, 2018, Annexure-I (TN Directorate of Medical and Rural Health Services)", href: "https://tncea.dmrhs.tn.gov.in/pdf/cea/TAMIL%20NADU%20CLINICAL%20ESTABLISHMENTS%20(REGULATIONS)%20RULES_2018.pdf" },
          { label: "PC&PNDT Rules, 1996, rule 9 (TN Directorate of Medical and Rural Health Services)", href: "https://tncea.dmrhs.tn.gov.in/pdf/PC_PNDT_Rules_1996_Notification.pdf" },
          { label: "Medical Termination of Pregnancy Regulations, 2003, regulation 5 (TN Directorate of Medical and Rural Health Services)", href: "https://www.tncea.dmrhs.tn.gov.in/pdf/mtp/MTP-Regulations.pdf" },
          { label: "Consumer Protection Act, 2019, section 69 (Gazette of India)", href: "https://egazette.gov.in/WriteReadData/2019/210422.pdf" },
          { label: "Digital Personal Data Protection Act, 2023, section 8(7) (MeitY)", href: "https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf" },
          { label: "Digital Personal Data Protection Rules, 2025 (MeitY)", href: "https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf" },
          { label: "NABH Accreditation Standards for Hospitals, 6th edition (January 2025), IMS.6", href: "https://portal.nabh.co/images/Standards/NABH%20Hospital%20Accreditation%20Standard%206th%20Edition%20January%202025.pdf" }
        ]
      }
    ]
  },
  {
    // ZUGEE Care cluster (2027-01-02), spoke: "clinic management software india", "how to choose
    // hospital management software", "hospital software checklist". Commercial intent; the results are
    // vendor listicles, so this is a neutral checklist with no competitor names, no prices and no
    // statistics. No legal facts. ZUGEE Care claims come from lib/product-pages/care.js only (modules,
    // browser and Android phone access, role logins, data export on request, 14-day setup with
    // migration and training, price by users and branches plus a one-time setup fee).
    slug: "clinic-management-software-buyers-guide",
    published: true,
    title: "How to Choose Clinic Management Software: A Buyer's Guide",
    h1: "How to Choose Clinic and Hospital Management Software in India: A Buyer's Guide",
    description:
      "How to choose clinic or hospital management software in India: must-have features, cloud vs installed, data questions, pricing, and a demo checklist.",
    category: "Healthcare",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2027-01-02",
    dateModified: "2027-01-02",
    ogImage: "/og/blog-clinic-management-software-buyers-guide.jpg",
    relatedProductSlug: "hospital-management-software",
    cta: {
      heading: "See ZUGEE Care with your own departments",
      textAfterProductName:
        "is shown with your own departments and doctors, so reception and billing staff see their real day. Our team moves your doctor, service and medicine lists across and trains every desk during a 14-day setup.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "To choose clinic or hospital management software, start from how your hospital actually runs, not from a feature list. Write down your desks and patient flow, check that the software handles each step with your own departments in a demo, ask where patient data is kept and how you get it back, and get a full quote that includes setup, data migration and training."
      },
      {
        type: "p",
        text: "This guide gives you the checklist: what to decide before you look, the features that matter, cloud or installed, the data questions, how pricing works and a step-by-step demo test."
      },
      {
        type: "summary",
        items: [
          "Before you look, write down your desks, OP and IP flow, number of users and branches, and whether the pharmacy and lab are in-house.",
          "Must-haves: one record per patient, appointments by doctor, itemised OP and IP bills with pharmacy and lab charges, a login per staff member and a full data export.",
          "Browser-based (cloud) software needs no server at the hospital; installed software keeps data on your own server, which you must maintain and keep copies of yourself.",
          "Ask where patient data is hosted, how often copies are taken, who can see records and how you get your data if you leave.",
          "Test the software with a real patient flow in the demo, from registration to the discharge bill, and get a written quote with every one-time and yearly cost."
        ]
      },
      { type: "h2", id: "before-you-look", text: "What to decide before you look at software" },
      {
        type: "p",
        text: "Vendors will show you their best screens. Go in knowing what your hospital needs, so you can judge the software against your day, not theirs:"
      },
      {
        type: "ul",
        items: [
          "Your desks: reception, doctors, nursing stations, pharmacy, lab, billing and accounts.",
          "OP only, or OP and IP: do you admit patients, and how many beds?",
          "Number of users at the same time, and number of branches.",
          "Pharmacy and lab: in-house, outsourced, or both?",
          "Insured patients: what share, and which insurers or TPAs you deal with.",
          "What you want to stop: second files for the same patient, missed charges, slow discharges, or cash that does not match."
        ]
      },
      { type: "h2", id: "must-have-features", text: "Which features does clinic software really need?" },
      {
        type: "table",
        caption: "Must-have features and what to ask in the demo",
        align: "left",
        columns: ["Feature", "Why it matters", "Ask in the demo"],
        rows: [
          { cells: ["One record per patient", "Keeps every visit, bill and report together", "\"Show me a returning patient found by phone number.\""] },
          { cells: ["Appointments by doctor and department", "Each doctor's list is clear before the day starts", "\"Add a walk-in to a doctor's list that already has bookings.\""] },
          { cells: ["OP and IP on the same record", "An admitted patient is not registered twice", "\"Admit this OP patient without typing their details again.\""] },
          { cells: ["Itemised bills with pharmacy and lab", "Charges are not missed or doubled", "\"Add a test and a medicine, and show them on the bill.\""] },
          { cells: ["Running IP bill and discharge bill", "The bill is ready when the doctor discharges", "\"Show me a three-day stay's bill at discharge.\""] },
          { cells: ["A login per staff member", "Each desk sees only its work; entries have a name", "\"Log in as the lab. What can they not see?\""] },
          { cells: ["Full data export", "Your records stay yours if you change software", "\"How do I get all my data out, and in what format?\""] }
        ]
      },
      { type: "link", href: "/blog/what-is-hospital-management-software", text: "What is hospital management software? Meaning, modules and how it works" },
      { type: "h2", id: "cloud-vs-installed", text: "Cloud (browser-based) or installed software?" },
      {
        type: "table",
        caption: "Browser-based and installed clinic software compared",
        align: "left",
        columns: ["", "Browser-based (cloud)", "Installed on your server"],
        rows: [
          { cells: ["Where data is kept", "On the vendor's hosting", "On a computer or server at your hospital"] },
          { cells: ["Access", "Any computer or phone with a browser and a login", "Usually only inside the hospital's network"] },
          { cells: ["Data copies and updates", "Done by the vendor; ask how often", "Your responsibility, or your IT person's"] },
          { cells: ["Internet", "Needed to work; keep a second connection ready", "Not needed inside the hospital"] },
          { cells: ["Upfront cost", "Usually no server to buy", "A server, and someone to maintain it"] }
        ],
        note: "Neither is right for every hospital. If your internet is unreliable, ask the vendor what happens when it goes down."
      },
      { type: "h2", id: "data-questions", text: "What to ask about patient data" },
      {
        type: "p",
        text: "Patient records are among the most sensitive data a business holds. Get clear answers, in writing, before you sign:"
      },
      {
        type: "ul",
        items: [
          "Where is the data hosted, by which provider and in which country or region?",
          "How often are copies of the data taken, how long are they kept, and has restoring from a copy been tested?",
          "Who at the vendor can see patient records, and when?",
          "Can you limit each staff member to their own desk, and see who entered or changed what?",
          "How do you get a full export of your data, and what happens to the data if you stop using the software?"
        ]
      },
      {
        type: "nextStep",
        heading: "Want to see these answers for ZUGEE Care?",
        text: "ZUGEE Care runs in a web browser, so doctors can open a patient's history on an Android phone while reception, pharmacy and billing work on computers. Each staff member has their own login and sees only their part, and we export your hospital's data whenever you ask. We share hosting details on request.",
        links: [{ href: "/hospital-management-software", text: "See ZUGEE Care" }],
        whatsappDemo: { product: "ZUGEE Care", page: "Clinic software buyer's guide" }
      },
      { type: "h2", id: "pricing", text: "How is clinic and hospital software priced?" },
      {
        type: "p",
        text: "Prices are set in different ways, so compare the total over two or three years, not the first month. Ask for a written quote that lists each of these:"
      },
      {
        type: "ul",
        items: [
          "The basis of the price: per user, per branch, per bed or per module.",
          "One-time costs: setup, moving your existing patient, doctor and price lists, and training.",
          "Yearly costs: renewal, support and hosting, and how much they can rise.",
          "Extras: additional modules, SMS or WhatsApp messages, extra users or branches later.",
          "Hardware you may need: printers, a barcode scanner, or a server for installed software."
        ]
      },
      {
        type: "p",
        text: "ZUGEE Care's price depends on the number of users and branches, plus a one-time setup fee that covers configuring your departments, services and price lists, moving your records and training your staff. We share a clear quote on a short call."
      },
      { type: "h2", id: "demo-checklist", text: "How to test clinic software in a demo" },
      {
        type: "p",
        text: "Ask the vendor to run one real patient through the software, on your departments, while reception and billing staff watch:"
      },
      {
        type: "table",
        caption: "A demo test from registration to discharge",
        align: "left",
        columns: ["Step", "What you should see"],
        rows: [
          { cells: ["1. Returning patient", "Found by phone number, with past visits and reports"] },
          { cells: ["2. Appointment", "Booked with a doctor; a walk-in added to the same list"] },
          { cells: ["3. Consultation", "The doctor sees the history and orders a test"] },
          { cells: ["4. Lab and pharmacy", "The result and the medicines recorded against the patient"] },
          { cells: ["5. OP bill", "Consultation, test and medicines on one itemised bill"] },
          { cells: ["6. Admission", "The same patient admitted as IP, with ward and bed"] },
          { cells: ["7. Discharge bill", "The running bill ready, with the advance shown"] },
          { cells: ["8. Day's close", "Patients and collections by desk and doctor"] }
        ]
      },
      { type: "h2", id: "setup-and-training", text: "Setup, training and going live" },
      {
        type: "ul",
        items: [
          "Ask who sets up your departments, doctors, services and price lists, and how long it takes.",
          "Send your existing lists (patients, doctors, services, medicines) in Excel, and check them after they are moved across.",
          "Train each desk on its own screens, with real examples, before the first live day.",
          "Go live with registration and billing first; check the first week's bills, then add the other desks.",
          "Agree who to call when something goes wrong, and how quickly they answer."
        ]
      },
      {
        type: "mistakes",
        items: [
          { title: "Choosing on price alone.", text: "The cheapest first year can cost more over three years once setup, renewals and extras are added. Compare the full written quote." },
          { title: "A demo on the vendor's sample data.", text: "Sample screens always look tidy. Ask to see your own departments and a real patient flow." },
          { title: "Leaving the staff out.", text: "Reception and billing use the software all day. Bring them to the demo and listen to what they ask." },
          { title: "No exit plan.", text: "Find out how to get all your data out before you put any in." },
          { title: "Skipping the data questions.", text: "Hosting, data copies and who can see patient records should be answered in writing, not on a call." }
        ]
      },
      { type: "link", href: "/blog/how-to-manage-hospital-or-clinic", text: "How to manage a hospital or clinic in India: the complete guide" },
      { type: "link", href: "/hospital-management-software", text: "ZUGEE Care: hospital management software for clinics and hospitals" },
      {
        type: "faq",
        id: "faq",
        text: "Choosing clinic management software: common questions",
        items: [
          {
            q: "How do I choose clinic management software?",
            a: "Write down your desks, OP and IP flow, users and branches first. Then check the must-have features in a demo with your own departments, ask where patient data is kept and how to export it, and compare full written quotes including setup and yearly costs."
          },
          {
            q: "What features should clinic management software have?",
            a: "One record per patient, appointments by doctor and department, itemised bills with pharmacy and lab charges, admissions with a running IP bill if you admit patients, a login per staff member, and a full data export."
          },
          {
            q: "Is cloud clinic software safe for patient data?",
            a: "It depends on the vendor. Ask where the data is hosted, how often copies of the data are taken, who can see patient records, and how you get your data out. Get the answers in writing."
          },
          {
            q: "How much does clinic management software cost?",
            a: "It varies by vendor and is usually based on users, branches, beds or modules, plus one-time setup and training and yearly renewal. Compare the total over two or three years from a written quote."
          },
          {
            q: "How long does it take to set up hospital software?",
            a: "It depends on the size of the hospital and how much data is moved across. Ask each vendor for a written plan. ZUGEE Care is set up in 14 days, including moving your lists and training each desk."
          }
        ]
      }
    ]
  },
  {
    // ZUGEE Care cluster (2027-01-02), spoke: "what is hospital management software", "hospital
    // management system meaning", "hms vs emr", "clinic management software". A definition page; the
    // results are vendor listicles, so this explains modules and the HMS / clinic / EMR / LIS
    // difference in plain terms. No legal facts (the Clinical Establishments Rules' EMR clause was only
    // seen in a secondary copy), no statistics, no competitor names. ZUGEE Care claims come from
    // lib/product-pages/care.js only; it is never described as an EMR or EHR.
    slug: "what-is-hospital-management-software",
    published: true,
    title: "What Is Hospital Management Software? Meaning & Modules",
    h1: "What Is Hospital Management Software? Meaning, Modules and How It Works",
    description:
      "What hospital management software is, the modules it covers from registration to billing, how it differs from clinic software and EMR, and who needs one.",
    category: "Healthcare",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2027-01-02",
    dateModified: "2027-01-02",
    ogImage: "/og/blog-what-is-hospital-management-software.jpg",
    relatedProductSlug: "hospital-management-software",
    cta: {
      heading: "See hospital management software built for Indian hospitals and clinics",
      textAfterProductName:
        "brings patient registration and history, appointments, OP and IP, billing, pharmacy and lab reports into one system that runs in a web browser, with a login for each desk. Our team sets it up for your hospital or clinic in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "Hospital management software (HMS), also called a hospital management system or hospital information system, is software that runs a hospital's or clinic's daily work in one place: patient registration, appointments, outpatient (OP) visits, admissions (IP), billing, the pharmacy and the lab. Every desk works on the same patient record, so a patient is registered once and every visit, test, medicine and bill is added to their history."
      },
      {
        type: "p",
        text: "This guide explains what hospital management software does, module by module, how it works as a patient moves through the hospital, how it differs from clinic software and EMR, and which hospitals and clinics need one."
      },
      {
        type: "summary",
        items: [
          "Hospital management software keeps registration, appointments, OP, IP, billing, pharmacy and lab on one patient record, replacing registers, slips and bill books.",
          "Its core modules are registration, appointments and OPD, admissions and beds, billing, pharmacy, lab, reports, and user logins by role.",
          "Clinic management software is a smaller version for OP-only clinics: registration, appointments, consultation and billing, usually without admissions.",
          "An EMR (electronic medical record) holds the clinical notes: history, findings, diagnoses and prescriptions. Hospital software runs the operations around them; some products do both.",
          "It helps most when paper stops keeping up: patients get second files, reports are hard to find, and lab and pharmacy charges are missed on bills."
        ]
      },
      { type: "h2", id: "modules", text: "What does hospital management software do?" },
      {
        type: "p",
        text: "Most hospital management software is built from modules, one for each desk. A small clinic may use three of them; a multi-speciality hospital uses all of them."
      },
      {
        type: "table",
        caption: "The modules of hospital management software and what each does",
        align: "left",
        columns: ["Module", "What it does"],
        rows: [
          { cells: ["Patient registration", "Registers a patient once with a UHID, finds returning patients by name or phone, and keeps their history"] },
          { cells: ["Appointments and OPD", "Books appointments by doctor and department, adds walk-ins with a token, and keeps each doctor's list for the day"] },
          { cells: ["Admissions (IP) and beds", "Admits a patient with an IP number, ward and bed, and tracks who is admitted until discharge"] },
          { cells: ["Billing", "Makes OP bills and running IP bills with consultation, procedures, tests and medicines, and the discharge bill"] },
          { cells: ["Pharmacy", "Issues medicines against the patient and the prescription, so they reach the bill and the history"] },
          { cells: ["Lab", "Records tests and results against the patient, so reports are found at the next visit"] },
          { cells: ["Reports", "Day's patients, collections and dues by desk, doctor or department"] },
          { cells: ["Users and roles", "A login for each staff member, showing only the parts their work needs"] }
        ],
        note: "Product names for these modules vary. Ask any vendor to show each one working, not just listed."
      },
      { type: "h2", id: "how-it-works", text: "How does hospital management software work?" },
      {
        type: "p",
        text: "It follows the patient. Each desk adds its part to the same record, so nothing has to be written again or carried across the hospital on a slip:"
      },
      diagramBlock(DIAGRAMS.patientVisit),
      {
        type: "table",
        caption: "One patient visit in hospital management software",
        align: "left",
        columns: ["Step", "Who", "What the software does"],
        rows: [
          { cells: ["1. Registration", "Reception", "Finds the patient by phone, or registers them with a new UHID"] },
          { cells: ["2. Appointment", "Reception", "Puts the patient in the doctor's list for the day, booked or walk-in"] },
          { cells: ["3. Consultation", "Doctor", "Shows the patient's past visits, bills and reports before the consultation"] },
          { cells: ["4. Tests and medicines", "Lab and pharmacy", "Records each test and medicine against the patient, and adds the charge to the bill"] },
          { cells: ["5. Bill or admission", "Billing desk", "Makes one OP bill, or admits the patient as IP without registering them again"] },
          { cells: ["6. Discharge", "Billing desk", "Has the IP bill ready from the record when the doctor discharges the patient"] }
        ]
      },
      { type: "h2", id: "hms-vs-clinic-vs-emr", text: "Hospital management software vs clinic software vs EMR" },
      {
        type: "table",
        caption: "Four kinds of healthcare software compared",
        align: "left",
        columns: ["Software", "What it covers", "Who uses it"],
        rows: [
          { cells: ["Hospital management software (HMS)", "The whole hospital's operations: registration, appointments, OP, IP and beds, billing, pharmacy, lab, reports", "Hospitals and nursing homes with admissions"] },
          { cells: ["Clinic management software", "Registration, appointments, consultation and billing, sometimes a pharmacy; usually no admissions", "OP-only clinics, dental and specialist clinics"] },
          { cells: ["EMR / EHR", "The clinical record: history, examination notes, diagnoses, prescriptions and results. An EMR is one provider's record; an EHR is meant to be shared across providers", "Doctors and nurses"] },
          { cells: ["Lab or pharmacy software", "One department in depth: samples and reports, or stock and sales", "Standalone labs, diagnostic centres and pharmacies"] }
        ],
        note: "The lines blur: many products combine some of these. Ask what is included, not what the product is called."
      },
      {
        type: "nextStep",
        heading: "Looking for hospital software that covers every desk?",
        text: "ZUGEE Care brings patient registration and history, appointments by doctor and department, OP and IP, billing with pharmacy and lab charges, the running IP bill and the discharge bill, and lab reports into one system, with a login for each desk. It runs in a web browser, so a doctor can open a patient's history on an Android phone.",
        links: [{ href: "/hospital-management-software", text: "See ZUGEE Care" }],
        whatsappDemo: { product: "ZUGEE Care", page: "What is hospital management software" }
      },
      { type: "h2", id: "who-needs-it", text: "Who needs hospital management software?" },
      {
        type: "table",
        caption: "What each kind of healthcare provider usually needs",
        align: "left",
        columns: ["Provider", "Usually needs"],
        rows: [
          { cells: ["Single-doctor clinic", "Registration with history, appointments and OP billing"] },
          { cells: ["Multi-doctor or specialist clinic", "The above, with appointments by doctor and department, a pharmacy and a lab"] },
          { cells: ["Nursing home", "Admissions and beds, running IP bills and the discharge bill, as well as OP"] },
          { cells: ["Multi-speciality hospital", "Every module, with logins for each desk and reports by department"] },
          { cells: ["Diagnostic centre or dental clinic", "Registration, appointments, billing, and lab reports or treatment records"] }
        ]
      },
      { type: "h2", id: "benefits", text: "What changes when a hospital moves off paper?" },
      {
        type: "ul",
        items: [
          "One file per patient: reception finds a returning patient by phone, so their history stays together.",
          "No missed charges: tests and medicines recorded against the patient reach the bill without a slip.",
          "Reports that can be found: the doctor sees last month's report at the next visit.",
          "Faster discharge: the IP bill runs from admission, so it is ready when the doctor discharges the patient.",
          "A clear day's close: patients and collections by desk and doctor, matched to the cash and UPI received.",
          "Access by role: each person sees only what their work needs, and every entry has a name against it."
        ]
      },
      { type: "h2", id: "what-to-check", text: "What to check before choosing hospital software" },
      {
        type: "ul",
        items: [
          "Does it follow your OP and IP flow, or will your staff have to work around it?",
          "Are bills itemised, with pharmacy and lab charges added from the patient record?",
          "Does each staff member get their own login, limited to their work?",
          "Can you get a full export of your data whenever you ask?",
          "Who sets it up, moves your doctor lists and price lists across, and trains each desk?",
          "Where is the data hosted, how often are copies taken, and who can see patient records?"
        ]
      },
      { type: "link", href: "/blog/clinic-management-software-buyers-guide", text: "How to choose clinic and hospital management software: a buyer's guide" },
      {
        type: "mistakes",
        items: [
          { title: "Buying on the module list.", text: "A list of module names says little. Ask for a demo with your own departments and a real patient flow." },
          { title: "Mixing up HMS and EMR.", text: "Software that runs billing and admissions may not hold clinical notes, and an EMR may not run billing. Ask which one you are getting." },
          { title: "Skipping the data questions.", text: "Patient records are sensitive. Ask where the data is kept, who can see it and how you get it back if you leave." },
          { title: "No plan for training.", text: "Reception, pharmacy, lab and billing each need training on their own screens before the first live day." },
          { title: "Moving everything at once on a busy day.", text: "Start with registration and billing, check the first week's bills, then add the other desks." }
        ]
      },
      { type: "link", href: "/blog/how-to-manage-hospital-or-clinic", text: "How to manage a hospital or clinic in India: the complete guide" },
      { type: "link", href: "/blog/patient-registration-form-format", text: "Patient registration form format: free template for clinics and hospitals" },
      { type: "link", href: "/blog/discharge-summary-format", text: "Discharge summary format: free template in Excel and PDF" },
      {
        type: "faq",
        id: "faq",
        text: "Hospital management software: common questions",
        items: [
          {
            q: "What is hospital management software?",
            a: "Software that runs a hospital's or clinic's daily work on one patient record: registration, appointments, OP visits, admissions, billing, pharmacy and lab. Each desk adds its part, so nothing is written twice."
          },
          {
            q: "What are the modules of a hospital management system?",
            a: "Patient registration, appointments and OPD, admissions and beds, billing, pharmacy, lab, reports, and user logins by role. Larger systems add more; a small clinic may use only a few."
          },
          {
            q: "What is the difference between HMS and EMR?",
            a: "Hospital management software runs the hospital's operations, such as registration, admissions, billing, pharmacy and lab. An EMR holds the clinical record: history, examination notes, diagnoses and prescriptions. Some products combine both."
          },
          {
            q: "What is the difference between hospital and clinic management software?",
            a: "Clinic management software covers an OP-only clinic: registration, appointments, consultation and billing. Hospital management software adds admissions and beds, running IP bills, the discharge bill, and more desks and departments."
          },
          {
            q: "Does a small clinic need hospital management software?",
            a: "A small clinic needs the same patient history and correct bills as a hospital, just fewer modules. Software that lets you use only registration, appointments and billing is usually enough to start."
          },
          {
            q: "Can doctors use hospital management software on a phone?",
            a: "Software that runs in a web browser can be opened on a phone as well as a computer. Check with the vendor which screens work well on a phone."
          }
        ]
      }
    ]
  },
  {
    // ZUGEE Care cluster (2027-01-02), spoke 2: "discharge summary format", "discharge summary format
    // pdf", "death summary format". Facts checked in the source texts (subagent extracts, spot-checked):
    // IRDAI circular IRDA/TPA/REG/CIR/059/03/2016 Schedule C (fields a-v, guide notes d, h, i; read in
    // a copy hosted by Paramount TPA), referred to by the 2016 Guidelines on Standardization ch. IV(f);
    // whether insurers still enforce it after the 2024 Master Circular is NOT confirmed, so the post says
    // "check with your TPA". NABH 6th edition (Jan 2025) AAC.12.c-d, AAC.13.a-e, IMS.4.f, MOM.10.d.
    // NHRC Charter of Patients' Rights, Right 2 (24 h / 72 h; discharge or death summary). IRDAI Master
    // Circular 29.05.2024 cl. 16(a) (3 hours) and 17(c). IMC 2002 regs 1.3.1/1.3.2. No claim that a
    // discharge summary is required by statute for every hospital (not found). ZUGEE Care has NO
    // discharge summary feature: the box claims only the discharge bill and the patient history.
    slug: "discharge-summary-format",
    published: true,
    title: "Discharge Summary Format: Free Template in Excel & PDF",
    h1: "Discharge Summary Format for Hospitals in India (Free Template)",
    description:
      "Free discharge summary format in Excel and PDF for Indian hospitals: the IRDAI standard fields, NABH rules, a filled sample, and death and LAMA summaries.",
    category: "Healthcare",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2027-01-02",
    dateModified: "2027-01-02",
    ogImage: "/og/blog-discharge-summary-format.jpg",
    relatedProductSlug: "hospital-management-software",
    cta: {
      heading: "Have the discharge bill ready when the doctor discharges",
      textAfterProductName:
        "keeps a running bill for each IP patient and has the discharge bill ready from the record, while every visit, admission and lab report stays on the patient's history for the next visit. Our team sets it up for your hospital or clinic in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "A discharge summary is the treating doctor's written account of a patient's hospital stay, given to the patient when they leave. It records why they were admitted, the final diagnosis, the tests and treatment, their condition at discharge, the medicines to take, the follow-up date and when to come back urgently. It is what the family's doctor reads next, and what the insurer or TPA asks for with the claim."
      },
      {
        type: "p",
        text: "This guide gives you a free discharge summary format in Excel and PDF, built on the standard fields IRDAI set for hospitals in 2016, with a medicines and follow-up sheet, a filled-in sample, and what changes for a death summary, a transfer or a patient leaving against medical advice."
      },
      {
        type: "summary",
        items: [
          "A discharge summary has the patient's and hospital's details, admission and discharge date and time, provisional and final diagnosis, presenting complaints, key findings and investigations, the course in hospital, condition at discharge, medicines, advice, follow-up and when to come back urgently.",
          "IRDAI's 2016 standard discharge summary for network hospitals lists 22 items, from the patient's name to the signatures of the treating consultant and the patient.",
          "NABH's 2025 hospital standards ask that every patient leaving the hospital gets a discharge summary, including those leaving against medical advice, and that a death summary includes the cause of death.",
          "The NHRC's Charter of Patients' Rights says relatives have the right to the discharge summary, or the death summary, and that records should be available, preferably within 72 hours after discharge.",
          "The treating consultant, or an authorised team doctor, signs it. The patient signs too; for a death summary or a transfer note, the attendant can sign."
        ]
      },
      { type: "download", href: DISCHARGE_SUMMARY_DOWNLOAD, label: "Download the free discharge summary (Excel)", pdf: DISCHARGE_SUMMARY_PDF },
      { type: "h2", id: "what-to-include", text: "What should a discharge summary contain?" },
      {
        type: "p",
        text: "In 2016 IRDAI, the insurance regulator, prescribed a standard discharge summary for hospitals in insurers' networks, so that every insurer and TPA reads the same fields in the same order. Its 22 items are a sound checklist for any hospital, insured patient or not:"
      },
      {
        type: "table",
        caption: "The standard discharge summary items (IRDAI, 2016) and what to write",
        align: "left",
        columns: ["Section", "Items"],
        rows: [
          { cells: ["Patient", "Name (as in the insurance policy, for insured patients), mobile number, IPD (IP) number and admission number"] },
          { cells: ["Doctors and dates", "Treating consultant(s) with department and contact number; date and time of admission and of discharge; MLC or FIR number if any"] },
          { cells: ["Diagnosis", "Provisional diagnosis at admission, final diagnosis at discharge, and the ICD-10 code(s)"] },
          { cells: ["History", "Presenting complaints with duration and reason for admission; summary of the presenting illness; key findings on examination; alcohol, tobacco or substance use; significant past medical and surgical history; relevant family history"] },
          { cells: ["Stay", "Summary of key investigations during the stay; course in hospital, including any complications"] },
          { cells: ["Discharge", "Advice on discharge: medicines, precautions, diet and follow-up, and any allergy"] },
          { cells: ["Signatures", "Name and signature of the treating consultant or authorised team doctor, and of the patient or attendant"] }
        ],
        note: "IRDAI's guide notes treat the mobile number, the ICD-10 code and the past history as desirable rather than mandatory."
      },
      {
        type: "p",
        text: "NABH's hospital accreditation standards (6th edition, January 2025) add that the summary must give follow-up advice, medicines and other instructions in a way the patient understands, and say when and how to get urgent care. If implants were used, their batch and serial numbers go in the summary too."
      },
      { type: "h2", id: "discharge-summary-template", text: "Free discharge summary format (template)" },
      {
        type: "p",
        text: "Here is the discharge summary as it prints on A4. It follows the IRDAI items in order and adds the NABH points: allergies, condition at discharge, when to come back urgently, implants and the cause of death for a death summary."
      },
      {
        type: "image",
        src: DISCHARGE_SUMMARY_IMAGE,
        ...TEMPLATE_IMAGE_SIZE,
        alt: "Printable discharge summary format on an A4 page, with fields for patient details, UHID and IP number, admission and discharge date and time, diagnosis, investigations, course in hospital, condition at discharge, medicines, follow-up, urgent care advice and signatures",
        caption: "Discharge summary format for hospitals, printable on A4"
      },
      { type: "download", href: DISCHARGE_SUMMARY_DOWNLOAD, label: "Download Excel template", pdf: DISCHARGE_SUMMARY_PDF },
      { type: "p", text: "Or copy the fields straight into Excel, Google Sheets or your word processor:" },
      { type: "template", caption: "Discharge summary format", columns: ["Field", "Entry"], rows: DISCHARGE_SUMMARY_FIELDS },
      { type: "h2", id: "medicines-sheet", text: "Discharge medicines and follow-up sheet" },
      {
        type: "p",
        text: "Most questions after discharge are about medicines: which one, how much, when and for how long. Give the patient this sheet with the summary, one line per medicine, and go through it with them or their attendant before they leave."
      },
      {
        type: "ul",
        items: [
          "Write each medicine by its generic name, with the strength and the dose.",
          "Write \"how and when\" in plain words, such as \"1 tablet after breakfast and dinner\", not only abbreviations.",
          "Write the number of days, and mark any medicine that must not be stopped suddenly.",
          "Add the follow-up date, the warning signs to come back for, and a phone number that is answered at night."
        ]
      },
      { type: "download", href: DISCHARGE_MEDICINES_DOWNLOAD, label: "Download the medicines and follow-up sheet (Excel)", pdf: DISCHARGE_MEDICINES_PDF },
      {
        type: "nextStep",
        heading: "Rebuilding the discharge bill while the family waits?",
        text: "While the doctor writes the discharge summary, the billing desk should not be adding up ward notes. ZUGEE Care keeps a running bill for each IP patient as tests, medicines and visits happen, so the discharge bill is ready from the record, and lab reports stay on the patient's history for the next visit.",
        links: [{ href: "/hospital-management-software", text: "See ZUGEE Care" }],
        whatsappDemo: { product: "ZUGEE Care", page: "Discharge summary format" }
      },
      { type: "h2", id: "discharge-summary-sample", text: "Discharge summary sample (filled in)" },
      {
        type: "p",
        text: "A two-day general medicine stay, to show how much to write in each field:"
      },
      {
        type: "table",
        caption: "Sample discharge summary: a two-day general medicine stay",
        columns: ["Field", "Entry (example)"],
        rows: DISCHARGE_SUMMARY_SAMPLE_ROWS,
        note: "An example of the layout only, not medical advice. Names and numbers are placeholders; the treating doctor writes the real clinical content."
      },
      { type: "h2", id: "death-lama-transfer", text: "Death summary, LAMA and transfer: what changes?" },
      {
        type: "table",
        caption: "Discharge summary types and what each needs",
        align: "left",
        columns: ["Type", "What is different"],
        rows: [
          { cells: ["Routine discharge", "The full summary, signed by the treating consultant and by the patient"] },
          { cells: ["LAMA (left against medical advice)", "Still give a summary. NABH asks for one for every patient leaving, including LAMA, and written guidance for these discharges. Record that the patient was advised to stay."] },
          { cells: ["Transfer (referral)", "The summary goes with the patient to the next hospital. If the patient cannot sign, the attendant signs and the doctor records why."] },
          { cells: ["Death summary", "The summary of the case includes the cause of death. The attendant can sign, and the medical certificate of cause of death is kept in the record."] }
        ]
      },
      { type: "h2", id: "summary-vs-bill", text: "Discharge summary vs discharge bill" },
      {
        type: "table",
        caption: "Discharge summary and discharge bill compared",
        align: "left",
        columns: ["", "Discharge summary", "Discharge bill"],
        rows: [
          { cells: ["What it is", "The medical account of the stay", "The money account of the stay"] },
          { cells: ["Written by", "The treating consultant or team doctor", "The billing desk"] },
          { cells: ["Contains", "Diagnosis, investigations, treatment, condition, medicines and follow-up", "Room, doctor fees, procedures, tests and medicines, with the advance and balance"] },
          { cells: ["Who needs it", "The patient, their next doctor, and the insurer or TPA", "The patient, and the insurer or TPA for the claim"] }
        ],
        note: "An insured patient's claim needs both. Start both before the patient is told they can go, so neither holds up the discharge."
      },
      { type: "link", href: "/blog/hospital-bill-format", text: "Hospital bill format for OP and IP patients: free Excel and PDF" },
      { type: "h2", id: "who-signs-and-when", text: "Who signs it, and when does the patient get it?" },
      {
        type: "ul",
        items: [
          "The treating consultant or an authorised team doctor signs, with the name written clearly. NABH asks that every entry in the record is signed, dated and timed, and that the medical record keeps a signed copy of the summary.",
          "The patient signs, or gives a thumb impression, after checking their details. For a death summary or a transfer, the attendant can sign, and the doctor records why the patient could not.",
          "The patient gets it at discharge. The NHRC's Charter of Patients' Rights says records should be available, preferably within 24 hours during the stay and within 72 hours after discharge.",
          "For insured patients, IRDAI's 2024 master circular gives the insurer three hours to grant final authorisation after the hospital's discharge request, and says the patient must not be made to wait to be discharged. A summary that is late holds up that request."
        ]
      },
      { type: "h2", id: "how-long-to-keep", text: "How long should you keep discharge summaries?" },
      {
        type: "p",
        text: "The Indian Medical Council (Professional Conduct, Etiquette and Ethics) Regulations, 2002 say doctors must keep in-patient records for 3 years from the start of treatment and issue copies within 72 hours of a request. The discharge summary is part of that record, so keep the signed copy in the patient's file by UHID and IP number. State rules, accreditation, insurers and legal cases can require longer."
      },
      { type: "link", href: "/blog/medical-records-retention-india", text: "How long must hospitals keep medical records in India? Retention periods explained" },
      {
        type: "mistakes",
        items: [
          { title: "Only the diagnosis, no advice.", text: "A summary without medicines, follow-up and warning signs leaves the patient guessing. NABH expects all three, in words the patient understands." },
          { title: "A different name from the policy.", text: "For insured patients, use the name as it appears in the insurance policy and check it with the family; a nickname can hold up the claim." },
          { title: "Unreadable handwriting.", text: "The next doctor and the insurer both need to read it. Type it, or write in clear capitals, and print the doctor's name under the signature." },
          { title: "No summary for LAMA patients.", text: "A patient who leaves against advice still needs a summary, with the advice that was given recorded." },
          { title: "Written after the patient has gone.", text: "Start the summary when discharge is planned, so it is signed and handed over when the patient leaves." }
        ]
      },
      { type: "link", href: "/blog/how-to-manage-hospital-or-clinic", text: "How to manage a hospital or clinic in India: the complete guide" },
      { type: "link", href: "/blog/opd-register-format", text: "OPD register format: free OP and IP register in Excel and PDF" },
      {
        type: "faq",
        id: "faq",
        text: "Discharge summary format: common questions",
        items: [
          {
            q: "What is a discharge summary?",
            a: "The treating doctor's written account of a hospital stay, given to the patient at discharge: why they were admitted, the diagnosis, tests and treatment, condition at discharge, medicines, follow-up and when to come back urgently."
          },
          {
            q: "What should a discharge summary contain?",
            a: "Patient and hospital details, admission and discharge date and time, the treating consultant, provisional and final diagnosis, presenting complaints, key findings and investigations, the course in hospital, condition at discharge, medicines, advice, follow-up, warning signs, and the signatures of the doctor and the patient."
          },
          {
            q: "Is there a standard discharge summary format in India?",
            a: "IRDAI prescribed a standard discharge summary for network hospitals in 2016, with 22 items. NABH's hospital standards ask for standardised content with follow-up advice, medicines and urgent-care instructions. Check with your insurers and TPAs which format they ask for today."
          },
          {
            q: "Who signs the discharge summary?",
            a: "The treating consultant or an authorised team doctor, and the patient. For a death summary or a transfer, the attendant can sign, and the doctor records why the patient could not."
          },
          {
            q: "What is a LAMA discharge summary?",
            a: "The summary given to a patient who leaves against medical advice. NABH asks that every patient leaving the hospital gets a discharge summary, including LAMA patients."
          },
          {
            q: "When should the hospital give the discharge summary?",
            a: "At the time of discharge. The NHRC's Charter of Patients' Rights says patients' records should be available, preferably within 72 hours after discharge, and the Indian Medical Council's 2002 regulations require copies within 72 hours of a request."
          }
        ]
      },
      {
        type: "sources",
        text: "Sources",
        items: [
          { label: "IRDAI circular IRDA/TPA/REG/CIR/059/03/2016, Schedule C: Standard Discharge Summary (copy hosted by Paramount TPA)", href: "https://www.paramounttpa.com/Home/Download/IRDA_Protocols_for_Hospitals%20dated%2028.3.2016.pdf" },
          { label: "IRDAI Guidelines on Standardization in Health Insurance, 29 July 2016, chapter IV(f)", href: "https://policyholder.gov.in/documents/38105/48616/Guidelines+on+Standardization+in+Health+Insurance+2016.pdf/2ed4f16d-2eb3-6a85-0dba-41d71d9e9064?version=1.0&t=1631522672416&download=true" },
          { label: "NABH Accreditation Standards for Hospitals, 6th edition (January 2025): AAC.12, AAC.13, IMS.4, MOM.10", href: "https://portal.nabh.co/images/Standards/NABH%20Hospital%20Accreditation%20Standard%206th%20Edition%20January%202025.pdf" },
          { label: "Charter of Patients' Rights for adoption by NHRC, Right 2 (MoHFW Clinical Establishments portal)", href: "https://clinicalestablishments.mohfw.gov.in/sites/default/files/2023-07/8431.pdf" },
          { label: "IRDAI Master Circular on Health Insurance Business, 29 May 2024, clauses 16 and 17", href: "https://irdai.gov.in/document-detail?documentId=4942918" },
          { label: "Indian Medical Council (Professional Conduct, Etiquette and Ethics) Regulations, 2002, clauses 1.3.1 and 1.3.2", href: "https://www.rfhha.org/images/law/2.2%20Indian%20medical%20council%20(professional%20conduct,%20etiquette%20and%20ethics)%20regulations%202002.pdf" }
        ]
      }
    ]
  },
  {
    // PILLAR of the ZUGEE Care cluster (2027-01-01, seo-reports/hospital-cluster): "how to manage a
    // hospital", "how to manage a clinic in india", "hospital management process". The results are
    // lender and legal-filing pages, not operations guides, so this walks the desks in the order a
    // patient moves. Facts stay inside what the cluster's guides already source: MCI 2002 regulations
    // 1.3.1/1.3.2 (3 years, 72 hours), BIS IS 19493:2025 (press reports, voluntary), 5% GST on non-ICU
    // rooms above ₹5,000 a day (PIB, GST Council). No registration-law, biomedical-waste or NABH claims
    // (not verified). Claims about ZUGEE Care come from lib/product-pages/care.js only. No statistics.
    slug: "how-to-manage-hospital-or-clinic",
    published: true,
    title: "How to Manage a Hospital or Clinic in India: Complete Guide",
    h1: "How to Manage a Hospital or Clinic in India: The Complete Guide",
    description:
      "How to manage a hospital or clinic in India: registration, OPD and appointments, admissions, pharmacy and lab, billing, records and staff roles, step by step.",
    category: "Healthcare",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2027-01-01",
    dateModified: "2027-01-01",
    ogImage: "/og/blog-how-to-manage-hospital-or-clinic.jpg",
    relatedProductSlug: "hospital-management-software",
    cta: {
      heading: "Run every desk from one patient record",
      textAfterProductName:
        "brings patient registration and history, appointments, OP and IP, billing, pharmacy and lab reports into one system, with a login for each desk, so you stop running the hospital from registers, slips and bill books. Our team sets it up for your hospital or clinic in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "Managing a hospital or clinic day to day means keeping seven desks in step: registration, appointments and the OPD, admissions, the lab, the pharmacy, billing and records. Each desk can work well on its own and the patient still waits, fills in the same form twice or gets a bill that misses a test. Most of the trouble sits in the hand-offs between desks, and the fix is the same everywhere: one number for each patient, and every visit, test, medicine and charge written against it."
      },
      {
        type: "p",
        text: "This guide walks through each desk in the order a patient moves, with the free templates and detailed guides for each step."
      },
      {
        type: "summary",
        items: [
          "Give every patient one registration number (UHID) for life, and search by mobile number before registering, so a returning patient never gets a second file.",
          "Book appointments by doctor and department, and put walk-ins in the same day's list, so each doctor knows who is waiting.",
          "Record every lab test and every medicine against the patient's UHID, so they reach the bill and the history without being written again.",
          "Keep a running bill for each admitted patient, take the advance with a receipt, and itemise every test and medicine on the final bill.",
          "Keep in-patient records for at least 3 years, as the Indian Medical Council's 2002 regulations ask, and close each desk's register and cash every day."
        ]
      },
      diagramBlock(DIAGRAMS.patientVisit),
      { type: "h2", id: "registration", text: "How should patients be registered?" },
      {
        type: "p",
        text: "Registration decides everything after it. Ask for the mobile number first and search for it: if the patient has been before, use their existing UHID. Only a new patient gets a new number. Record the details the doctor and the bill will need later, such as date of birth, allergies, long-term conditions, an emergency contact and how they will pay, not just the name and address."
      },
      {
        type: "ul",
        items: [
          "One UHID per patient, written on every OP slip, register line, bill and report.",
          "Check the spelling of the name and the mobile number with the patient before saving; a wrong digit creates a second file at the next visit.",
          "For a child or a patient who cannot answer, record the guardian or attendant and their relationship."
        ]
      },
      { type: "link", href: "/blog/patient-registration-form-format", text: "Patient registration form format: free template for clinics and hospitals" },
      { type: "h2", id: "appointments-and-opd", text: "How do you run appointments and the OPD?" },
      {
        type: "p",
        text: "Keep one list per doctor per day. Booked appointments go in ahead of time and walk-ins are added with a token as they arrive, so reception can tell a patient how long the wait is, and the doctor can see the day's list before the first consultation. Each visit gets an OP number and one line in the OPD register."
      },
      {
        type: "ul",
        items: [
          "Book by doctor and department, not in one diary for the whole hospital.",
          "Mark each patient new or revisit; a revisit uses the UHID from the first visit.",
          "At the end of the day, count new and revisit patients per doctor and match the consultation fees to the cash and UPI received."
        ]
      },
      { type: "link", href: "/blog/opd-register-format", text: "OPD register format: free OP and IP register in Excel and PDF" },
      { type: "h2", id: "admissions", text: "How do you handle admissions (IP)?" },
      {
        type: "p",
        text: "When a doctor advises admission, the patient keeps their UHID and gets an IP number for this stay. Record the ward and bed, the admitting doctor and the date and time, take the advance with a receipt, and open a running bill the same hour. Fill in the IP admission register on admission and again on discharge, so an open line always means a patient who is still admitted."
      },
      {
        type: "ul",
        items: [
          "Move an OP patient to IP without registering them again; the admission belongs to the same UHID.",
          "Add room, doctor visits, tests, procedures and medicines to the running bill on the day they happen.",
          "At discharge, record the date and time, the outcome and the final bill number in the IP register.",
          "Start the discharge summary when discharge is planned, so the treating doctor has signed it by the time the patient leaves."
        ]
      },
      { type: "link", href: "/blog/discharge-summary-format", text: "Discharge summary format: free template in Excel and PDF" },
      { type: "h2", id: "lab-and-pharmacy", text: "How do you connect the lab and pharmacy to the patient?" },
      {
        type: "p",
        text: "The lab and the pharmacy are where charges most often go missing. A test done but never billed, or medicines issued to a ward and never added to the patient's bill, is lost income. Record every test and every medicine against the patient's UHID when it happens, not on a slip that has to reach the billing counter later."
      },
      {
        type: "ul",
        items: [
          "Lab: one line per test, by name, with the sample time, the result and the date the report was handed over.",
          "Pharmacy: issue medicines against the prescription and the UHID, with the quantity and batch, so OP sales and ward issues both reach the right bill.",
          "File lab reports against the patient, so the doctor can find the last report at the next visit instead of asking the patient to bring it.",
          "Check the pharmacy's expiry dates every month, and return or write off expired stock before it reaches a patient."
        ]
      },
      {
        type: "nextStep",
        heading: "Slips from the lab and pharmacy getting lost before billing?",
        text: "ZUGEE Care records lab tests and dispensed medicines against the patient, so they flow into the bill and the history. Consultation, pharmacy and lab charges come onto one OP bill, and each admitted patient has a running bill, with the discharge bill ready from the record.",
        links: [{ href: "/hospital-management-software", text: "See ZUGEE Care" }],
        whatsappDemo: { product: "ZUGEE Care", page: "How to manage a hospital or clinic" }
      },
      { type: "h2", id: "billing", text: "How do you make sure every bill is right?" },
      {
        type: "p",
        text: "A bill the patient can check is a bill that gets paid without an argument. Itemise every test and medicine with its quantity and unit price, show the summary by head (room, doctor fees, procedures, tests, medicines), and show the advance with its receipt number before the balance. India's Bureau of Indian Standards set out these sections in a voluntary standard for hospital bills, IS 19493:2025, in December 2025."
      },
      {
        type: "ul",
        items: [
          "Use one bill number series per financial year, and keep cancelled bills on file with the reason.",
          "Treatment by a clinical establishment is exempt from GST, but a non-ICU room charged above ₹5,000 a day attracts 5% GST. Confirm your hospital's position with your CA once, then apply it the same way on every bill.",
          "Give a refund receipt whenever the advance is more than the final bill."
        ]
      },
      { type: "link", href: "/blog/hospital-bill-format", text: "Hospital bill format for OP and IP patients: free Excel and PDF" },
      { type: "h2", id: "records", text: "How long must you keep patient records?" },
      {
        type: "p",
        text: "The Indian Medical Council (Professional Conduct, Etiquette and Ethics) Regulations, 2002 ask every doctor to keep the records of their in-patients for 3 years from the date treatment began, and to issue copies within 72 hours when the patient, an authorised attendant or a legal authority asks. That is a minimum. State rules, accreditation, insurers and medico-legal cases can all require longer, so check what applies to you before destroying any register or file."
      },
      {
        type: "ul",
        items: [
          "File records by UHID, so every visit, admission, bill and report for one patient can be put together.",
          "Bind or file each month's registers in order; a register with missing days is hard to rely on later.",
          "Keep a log of copies issued: who asked, when, and what was given."
        ]
      },
      { type: "link", href: "/blog/medical-records-retention-india", text: "How long must hospitals keep medical records in India? Retention periods explained" },
      { type: "h2", id: "staff-and-roles", text: "Who should see what in a hospital?" },
      {
        type: "p",
        text: "Each desk needs its own part of the record, not all of it. Reception registers and books, the doctor sees the history and orders tests, the lab enters results, the pharmacy issues medicines and the billing desk makes bills. Give each person their own login or register, so every entry can be traced to who made it, and patient details are seen only by the staff whose work needs them."
      },
      {
        type: "ul",
        items: [
          "Close every cash counter separately each day, and match it to that counter's bills and receipts.",
          "Hand over the IP list at every shift change: who is admitted, in which bed, and what is pending.",
          "When a staff member leaves, close their login or hand their register to someone named, the same day."
        ]
      },
      { type: "h2", id: "when-to-move-off-paper", text: "When should a hospital or clinic move off paper?" },
      {
        type: "p",
        text: "Registers and bill books work for a small clinic. They start to fail when the same patient has two files, last year's report takes half an hour to find, lab and pharmacy slips go missing before billing, and the day's cash never quite matches the bills. That is usually the point to move registration, appointments, OP and IP, billing, pharmacy and lab into one system built around the patient record."
      },
      { type: "link", href: "/blog/what-is-hospital-management-software", text: "What is hospital management software? Meaning, modules and how it works" },
      { type: "link", href: "/blog/clinic-management-software-buyers-guide", text: "How to choose clinic and hospital management software: a buyer's guide" },
      { type: "link", href: "/hospital-management-software", text: "ZUGEE Care: hospital management software for clinics and hospitals" },
      {
        type: "mistakes",
        items: [
          { title: "A new file at every visit.", text: "Search by mobile number before registering. Two numbers for one patient splits their history and their bills." },
          { title: "Lab and pharmacy charges on loose slips.", text: "Slips get lost between the desk and the billing counter. Record each test and medicine against the UHID when it happens." },
          { title: "IP bills built at discharge.", text: "Charges added from memory when the family is waiting to leave get missed or doubled. Keep a running bill from admission." },
          { title: "One diary for every doctor.", text: "Patients wait without knowing how long, and doctors learn their list only as patients arrive. Keep one list per doctor per day." },
          { title: "Not closing the day.", text: "Count patients and total fees per desk every evening, and match them to the cash and UPI received." }
        ]
      },
      {
        type: "faq",
        id: "faq",
        text: "Managing a hospital or clinic: common questions",
        items: [
          {
            q: "What are the main departments to manage in a hospital?",
            a: "Registration, appointments and the OPD, admissions (IP), the lab, the pharmacy, billing and records. Each one writes against the same patient, so they work best when every desk uses the patient's UHID."
          },
          {
            q: "How do I reduce waiting time in a clinic?",
            a: "Keep one list per doctor per day, book appointments into it ahead of time, and add walk-ins with a token as they arrive. Reception can then tell each patient how long the wait is, and the doctor sees the day's list in advance."
          },
          {
            q: "What registers should a clinic or hospital keep?",
            a: "At least a patient registration record, a daily OPD register, an IP admission register for admitted patients, lab and pharmacy records, and a bill and receipt book. Write the patient's UHID on every one of them."
          },
          {
            q: "How long should a hospital keep patient records in India?",
            a: "The Indian Medical Council's 2002 ethics regulations say in-patient records must be kept for at least 3 years from the start of treatment, with copies issued within 72 hours of a request. State rules, accreditation, insurers and legal cases can require longer."
          },
          {
            q: "When should a clinic start using hospital management software?",
            a: "When paper stops keeping up: patients get a second file, old reports are hard to find, lab and pharmacy charges are missed on bills, and the day's cash does not match the bills."
          }
        ]
      },
      {
        type: "sources",
        text: "Sources",
        items: [
          { label: "Indian Medical Council (Professional Conduct, Etiquette and Ethics) Regulations, 2002, clauses 1.3.1 and 1.3.2", href: "https://www.rfhha.org/images/law/2.2%20Indian%20medical%20council%20(professional%20conduct,%20etiquette%20and%20ethics)%20regulations%202002.pdf" },
          { label: "Medical Dialogues: Centre introduces uniform hospital bill (BIS IS 19493:2025), 28 December 2025", href: "https://medicaldialogues.in/news/health/centre-introduces-uniform-hospital-bill-for-improving-transparency-in-healthcare-expenses-161502" },
          { label: "PIB: Recommendations of the 47th GST Council meeting (room rent above ₹5,000 a day, excluding ICU)", href: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=1838020" }
        ]
      }
    ]
  },
  {
    // ZUGEE Water, first guide (2027-01-01): "water can delivery register", "20 litre can delivery
    // register", "water can delivery record in excel", "water can customer card". The audit's keyword
    // review ranked it first of the remaining guides: the results are Excel kits and niche vendors. No
    // legal or tax facts. Claims about ZUGEE Water come from lib/product-pages/water.js only: orders
    // entered against customers, customers grouped into routes, deliveries marked against orders, cash
    // and UPI payments per customer, monthly bills for offices and apartments, dues by customer and
    // route. Empty cans and can deposits are in the templates only; the product page does not claim them.
    slug: "water-can-delivery-register",
    published: true,
    title: "Water Can Delivery Register: Free Excel & PDF Format",
    h1: "Water Can Delivery Register: Free Route Sheet and Customer Card (Excel and PDF)",
    description:
      "Free water can delivery register in Excel and PDF for 20 litre can suppliers: a daily route sheet, a monthly customer card, empty cans, deposits and dues.",
    category: "Water Supply",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2027-01-01",
    dateModified: "2027-01-01",
    ogImage: "/og/blog-water-can-delivery-register.jpg",
    relatedProductSlug: "water-supply-erp",
    cta: {
      heading: "Stop running routes from a pocket diary",
      textAfterProductName:
        "records every 20 litre can order, route, delivery and payment in one system, with dues per customer and per route, and monthly bills for offices and apartments. Our team sets it up for you in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "A water can delivery register is the record a packaged drinking water supplier keeps of every can delivered: which customer got how many 20 litre cans, how many empty cans came back, how many cans the customer is holding, what they owe and what they paid. Most suppliers keep it in two parts: a daily route sheet that each driver carries, and a monthly card for each regular customer."
      },
      {
        type: "p",
        text: "This guide gives you both as free templates in Excel and PDF, what each column is for, a filled-in route sheet, and the mistakes that let cans and money go missing."
      },
      {
        type: "summary",
        items: [
          "Keep a daily route sheet for each van: one line per stop with cans ordered, delivered and empties collected, cans held by the customer, amount, payment and balance due.",
          "Keep a monthly card for each regular customer: every delivery, empties returned, cans held and payments, with the deposit held for their cans.",
          "Count empty cans as carefully as money. Cans held by customers are your stock, and missing cans are a loss.",
          "Close each route every evening: cans loaded, delivered and returned to the plant, and cash and UPI collected, matched to the sheet.",
          "Bill offices and apartments monthly from their cards, and follow up shop and household dues on the next round."
        ]
      },
      { type: "download", href: WATER_ROUTE_SHEET_DOWNLOAD, label: "Download the free route sheet (Excel)", pdf: WATER_ROUTE_SHEET_PDF },
      { type: "h2", id: "route-sheet-columns", text: "Daily route sheet: the columns" },
      {
        type: "table",
        caption: "Route sheet columns and what to write in each",
        align: "left",
        columns: ["Column", "What to write"],
        rows: [
          { cells: ["Customer / flat / shop", "The stop, in the order the van reaches it."] },
          { cells: ["Cans ordered and delivered", "What was asked for and what was actually dropped. A difference needs a reason (door locked, customer cancelled)."] },
          { cells: ["Empties collected", "Empty cans taken back at this stop."] },
          { cells: ["Cans with customer", "Cans the customer now holds: what they held before, plus delivered, minus empties."] },
          { cells: ["Rate and amount", "The rate per can for this customer, and cans delivered × rate."] },
          { cells: ["Paid", "Cash or UPI collected at the door. Write \"monthly bill\" for customers billed at month end."] },
          { cells: ["Balance due", "What the customer still owes after today's payment."] },
          { cells: ["Sign", "The customer's or watchman's signature for the cans received, where you need proof."] }
        ]
      },
      {
        type: "nextStep",
        heading: "Routes and dues living in one driver's diary?",
        text: "ZUGEE Water groups customers into routes, takes the day's orders against each customer, and lets the delivery staff mark deliveries from a phone. Cash and UPI payments are recorded per customer, so the outstanding list shows who owes what, by customer and by route.",
        links: [{ href: "/water-supply-erp", text: "See ZUGEE Water" }],
        whatsappDemo: { product: "ZUGEE Water", page: "water can delivery register" }
      },
      { type: "h2", id: "route-sheet-sample", text: "Route sheet sample (filled in)" },
      {
        type: "table",
        caption: "Sample route sheet: five stops on a morning round, at ₹35 a can",
        align: "left",
        columns: ["S. no.", "Customer", "Ordered", "Delivered", "Empties", "Cans held", "Amount", "Paid", "Balance"],
        rows: WATER_ROUTE_SAMPLE_ROWS,
        note: "Names, rate and amounts are examples. The apartments and the clinic are billed monthly from their customer cards."
      },
      { type: "h2", id: "customer-card", text: "Monthly customer card" },
      {
        type: "p",
        text: "Give every regular customer a card for the month: one line per delivery with cans delivered, empties returned, cans held, the amount, what was paid and the running balance. Write the deposit you hold for their cans at the bottom. For offices and apartments billed monthly, the card's total is the bill; for households and shops, it shows the dues to collect on the next round."
      },
      {
        type: "image",
        src: WATER_CUSTOMER_CARD_IMAGE,
        ...TEMPLATE_IMAGE_SIZE,
        alt: "Printable water can customer card on an A4 page, with columns for date, cans delivered, empties returned, cans held, amount, paid and balance, and lines for the can deposit, monthly total and bill number",
        caption: "Water can customer card for one month, printable on A4"
      },
      { type: "download", href: WATER_CUSTOMER_CARD_DOWNLOAD, label: "Download the customer card (Excel)", pdf: WATER_CUSTOMER_CARD_PDF },
      { type: "h2", id: "empty-cans-and-deposits", text: "Keeping track of empty cans and deposits" },
      {
        type: "ul",
        items: [
          "Record empties at every stop, not just the cans delivered. The cans-held column is how you find a customer who has kept ten cans.",
          "Take a deposit for the cans a new customer holds, write it on their card, and give a receipt. Return it, less any missing cans, when they stop.",
          "Count cans loaded on the van in the morning and cans returned to the plant in the evening, and match both to the route sheet.",
          "Once a month, add up cans held across all customers and compare it with the cans you own. The difference is your can loss."
        ]
      },
      {
        type: "mistakes",
        items: [
          { title: "Not writing empties.", text: "Without empties, you cannot tell how many cans each customer holds, and cans disappear." },
          { title: "One diary per driver.", text: "When the driver is on leave, nobody else knows the route or the dues. Keep one route sheet per route, kept at the office." },
          { title: "Collecting without writing.", text: "Write every cash and UPI payment on the sheet at the door, so the day's collection matches." },
          { title: "Chasing small dues too late.", text: "Shop and household dues grow a few cans at a time. Follow up on the next round, not at month end." },
          { title: "No deposit record.", text: "Write the deposit on the customer card, or you cannot settle it when the customer leaves." }
        ]
      },
      { type: "h2", id: "when-registers-stop-working", text: "When paper registers stop working" },
      {
        type: "p",
        text: "Route sheets and cards work for one van. With several routes, hundreds of homes and shops, and drivers who change, the office spends the evening adding up sheets, and nobody can say who owes what without the diaries. Water can delivery software keeps customers, routes, orders, deliveries and payments in one place, so the dues list is always current."
      },
      {
        type: "faq",
        id: "faq",
        text: "Water can delivery register: common questions",
        items: [
          {
            q: "What is a water can delivery register?",
            a: "A record of every can delivered: the customer, cans delivered, empty cans returned, cans held, the amount, what was paid and the balance due. It is usually kept as a daily route sheet per van and a monthly card per regular customer."
          },
          {
            q: "What columns should a water can delivery register have?",
            a: "Customer, cans ordered and delivered, empties collected, cans held by the customer, rate and amount, payment by cash or UPI, balance due, and the customer's signature where you need proof."
          },
          {
            q: "How do I track empty water cans?",
            a: "Write the empties collected at every stop, and keep a running count of cans held by each customer. Match cans loaded and returned to the plant every day, and compare the total held by customers with the cans you own each month."
          },
          {
            q: "Should I take a deposit for water cans?",
            a: "Many suppliers do, for the cans a customer holds. Write the deposit on the customer's card with a receipt, and return it, less any missing cans, when the customer stops."
          },
          {
            q: "How do I bill offices and apartments for water cans?",
            a: "Keep a monthly customer card for each, write every delivery on it, and raise one bill at month end from the card's total."
          },
          {
            q: "Can I keep the water can register in Excel?",
            a: "Yes. Download the Excel route sheet and customer card above. The route sheet prints on A4 landscape, one per van per day; the card prints on A4 portrait, one per customer per month."
          }
        ]
      }
    ]
  },
  {
    // ZUGEE Omni, first guide (2026-12-31): "lead tracker excel template", "customer follow up sheet",
    // "enquiry register format", "sales lead tracker". No legal or tax facts. Claims about ZUGEE Omni
    // come from lib/product-pages/zugee-omni.js only: every enquiry saved as a lead with what they asked
    // for and the next follow-up, the day's calls as a list, a lead turned into a customer when they
    // buy, customer history staying with the company, payments against bills. No automatic reminders,
    // WhatsApp sending or lead scoring are claimed.
    slug: "lead-tracker-excel-template",
    published: true,
    title: "Lead Tracker Excel Template: Free Enquiry & Follow-up Sheet",
    h1: "Lead Tracker in Excel: Free Enquiry Form and Follow-up Sheet",
    description:
      "Free lead tracker in Excel and PDF, with an enquiry form, for small businesses in India: the columns, sales stages, a daily follow-up routine and a sample.",
    category: "Business Software",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-31",
    dateModified: "2026-12-31",
    ogImage: "/og/blog-lead-tracker-excel-template.jpg",
    relatedProductSlug: "erp-crm-software",
    cta: {
      heading: "Make every follow-up a list, not a memory",
      textAfterProductName:
        "saves every enquiry as a lead with what they asked for and the next follow-up, turns the lead into a customer when they buy, and keeps their bills and payments on the same record. Our team sets it up for your business in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "A lead tracker is a list of every enquiry your business receives, one line each, with who asked, what they need, how they came to you, who is handling it, when they were last contacted, the next follow-up date and the stage the enquiry has reached. Sorted by the next follow-up date, it becomes the day's call list, so no enquiry is forgotten because the follow-up lived in someone's head."
      },
      {
        type: "p",
        text: "This guide gives you a free lead tracker and an enquiry form in Excel and PDF, what each column is for, the sales stages, a simple daily follow-up routine and a filled-in sample from a building-materials dealer."
      },
      {
        type: "summary",
        items: [
          "A lead tracker has one line per enquiry: date, customer, mobile, source, what they need, expected value, salesperson, last contact, next follow-up, stage, and remarks or the reason it was lost.",
          "Every open enquiry must have a next follow-up date. An enquiry without one is an enquiry nobody will call back.",
          "Use a few fixed stages, such as new, quoted, negotiating, won and lost, so everyone reads the list the same way.",
          "Each morning, filter the tracker on the next follow-up date to get the day's calls, and update the line after every call.",
          "Record the source and the reason for every lost enquiry. Together they show which enquiries are worth chasing and why sales are lost."
        ]
      },
      {
        type: "image",
        src: ENQUIRY_FORM_IMAGE,
        ...TEMPLATE_IMAGE_SIZE,
        alt: "Printable enquiry form on an A4 page, with fields for enquiry number, customer, contact and mobile, source, product needed, quantity, expected value, rate quoted, salesperson, next follow-up date, notes, stage and result",
        caption: "Enquiry form, printable on A4"
      },
      { type: "download", href: LEAD_TRACKER_DOWNLOAD, label: "Download the free lead tracker (Excel)", pdf: LEAD_TRACKER_PDF },
      { type: "h2", id: "lead-tracker-columns", text: "Lead tracker columns" },
      {
        type: "table",
        caption: "Lead tracker columns and what to write in each",
        align: "left",
        columns: ["Column", "What to write"],
        rows: [
          { cells: ["Date", "The day the enquiry came in."] },
          { cells: ["Customer / company and mobile", "Who asked, and how to reach them. One line per enquiry, even for a repeat customer."] },
          { cells: ["Source", "Walk-in, phone, reference, WhatsApp, website or a listing portal. Shows where your best enquiries come from."] },
          { cells: ["Needs and value", "What they asked for, the quantity, and the expected order value in rupees."] },
          { cells: ["Salesperson", "Who owns the follow-up. One name per enquiry."] },
          { cells: ["Last contact and next follow-up", "When they were last spoken to, and when to call next. Never leave the next date blank on an open enquiry."] },
          { cells: ["Stage", "New, quoted, negotiating, won or lost."] },
          { cells: ["Remarks / lost reason", "The rate quoted, the objection, or why the sale was lost (price, delivery date, bought elsewhere)."] }
        ]
      },
      {
        type: "nextStep",
        heading: "Enquiries spread across three salespeople's phones?",
        text: "ZUGEE Omni saves every enquiry from a walk-in, a call or a reference as a lead with what they asked for and the next follow-up, so the day's calls are a list. When they buy, the lead becomes a customer, and their bills and payments stay on the same record, even after a salesperson leaves.",
        links: [{ href: "/erp-crm-software", text: "See ZUGEE Omni" }],
        whatsappDemo: { product: "ZUGEE Omni", page: "lead tracker" }
      },
      { type: "h2", id: "sales-stages", text: "Sales stages to use" },
      {
        type: "table",
        caption: "Five stages that cover most small-business enquiries",
        align: "left",
        columns: ["Stage", "Means", "Next step"],
        rows: [
          { cells: ["New", "The enquiry is noted; no rate given yet.", "Call back the same day with a rate or a question."] },
          { cells: ["Quoted", "A rate or quotation has been sent.", "Follow up within two or three days to ask for a decision."] },
          { cells: ["Negotiating", "The customer is discussing price, quantity or delivery.", "Answer the objection and agree a decision date."] },
          { cells: ["Won", "The customer has ordered.", "Write the bill number and close the line."] },
          { cells: ["Lost", "The customer has bought elsewhere or dropped the plan.", "Write the reason and close the line."] }
        ]
      },
      { type: "h2", id: "daily-follow-up", text: "A daily follow-up routine" },
      {
        type: "ul",
        items: [
          "Every morning, turn on the filter (Data → Filter in Excel) and filter the Next follow-up column for today and earlier dates. That is the day's call list.",
          "After each call, update the line straight away: last contact, the new next follow-up date, the stage and a short remark.",
          "Enter new enquiries the same day, with a next follow-up date, before they go cold.",
          "Once a week, look at enquiries with no follow-up date and at the lost reasons, and decide what to change."
        ]
      },
      { type: "h2", id: "lead-tracker-sample", text: "Lead tracker sample (filled in)" },
      {
        type: "table",
        caption: "Sample lead tracker: four enquiries at a building-materials dealer",
        align: "left",
        columns: ["Date", "Customer", "Source", "Needs", "Value", "Next follow-up", "Stage"],
        rows: LEAD_TRACKER_SAMPLE_ROWS,
        note: "Names and amounts are examples."
      },
      { type: "h2", id: "enquiry-form", text: "Enquiry form for the counter or phone" },
      {
        type: "p",
        text: "Keep a pad of enquiry forms at the counter and next to the phone. Fill one in while the customer is talking, then copy it onto a line of the tracker the same day. The form holds the detail (quantity, rate quoted, notes from each call); the tracker gives you the whole list at a glance."
      },
      { type: "download", href: ENQUIRY_FORM_DOWNLOAD, label: "Download the enquiry form (Excel)", pdf: ENQUIRY_FORM_PDF },
      { type: "p", text: "Or copy the enquiry form's fields straight into Excel or Google Sheets:" },
      { type: "template", caption: "Enquiry form", columns: ["Field", "Entry"], rows: ENQUIRY_FORM_FIELDS },
      {
        type: "mistakes",
        items: [
          { title: "No next follow-up date.", text: "An open enquiry without a date drops off everyone's list. Make the date compulsory." },
          { title: "One tracker per salesperson.", text: "Keep one shared tracker. When a salesperson leaves, their enquiries must stay with the business." },
          { title: "Deleting lost enquiries.", text: "Mark them lost with a reason instead. The reasons tell you whether price, delivery or stock is costing you sales." },
          { title: "No source.", text: "Without it you cannot tell whether walk-ins, references or a portal bring the enquiries that turn into orders." },
          { title: "Updating at the end of the week.", text: "Update the line after each call, while you remember what the customer said." }
        ]
      },
      { type: "h2", id: "when-excel-stops-working", text: "When the Excel tracker stops working" },
      {
        type: "p",
        text: "One Excel sheet works for one person and a few enquiries a day. With several salespeople, copies of the file drift apart, two people call the same customer, and nobody can see a customer's past orders and payments next to their new enquiry. A CRM keeps each enquiry, the customer it becomes and their bills and payments on one record that the whole team works from."
      },
      { type: "link", href: "/tools/gst-calculator", text: "Free GST calculator for invoices: CGST, SGST and IGST" },
      {
        type: "faq",
        id: "faq",
        text: "Lead tracker: common questions",
        items: [
          {
            q: "What is a lead tracker?",
            a: "A list of every sales enquiry, one line each, with the customer, what they need, the source, the salesperson, the last contact, the next follow-up date and the stage. Sorted by the next follow-up date, it is the day's call list."
          },
          {
            q: "What columns should a lead tracker have in Excel?",
            a: "Date, customer or company, mobile, source, what they need, expected value, salesperson, last contact, next follow-up, stage, and remarks or the reason the sale was lost."
          },
          {
            q: "How do I track follow-ups in Excel?",
            a: "Give every open enquiry a next follow-up date. Each morning, filter that column for today and earlier dates to get the day's calls, and update the date and stage after each call."
          },
          {
            q: "What is the difference between a lead and a customer?",
            a: "A lead has enquired but not yet bought. When they order, they become a customer, and the enquiry is marked won with the bill number."
          },
          {
            q: "What is an enquiry register?",
            a: "Another name for a lead tracker: a register of every enquiry received, with its follow-ups and result. The free Excel tracker above works as an enquiry register."
          },
          {
            q: "When should a business move from Excel to a CRM?",
            a: "When more than one person handles enquiries, when follow-ups are being missed, or when you need to see a customer's past orders and payments next to a new enquiry."
          }
        ]
      }
    ]
  },
  {
    // ZUGEE Tours, first guide (2026-12-31): "tour quotation format", "travel quotation format", "tour
    // package quotation", "itinerary format". The results are agencies' own samples and vendor pages,
    // no plain template. No tax rates: tour operators' 5% GST depends on conditions with conflicting
    // advance rulings, and TCS on overseas packages moved to the Income-tax Act 2025, so the post says
    // to show GST separately and confirm the rate (and TCS on overseas trips) with a CA. Claims about
    // ZUGEE Tours come from lib/product-pages/tours.js: saved packages, quotations built from a package
    // and kept with the lead, revised quotations on the same lead, accepted quotation becomes the
    // booking, advances and balances by booking. Quotation PDFs or WhatsApp sending are not claimed.
    slug: "tour-quotation-format",
    published: true,
    title: "Tour Quotation Format: Free Template with Itinerary (Excel)",
    h1: "Tour Quotation Format for Travel Agents (Free Template with Day-wise Itinerary)",
    description:
      "Free tour quotation format in Excel and PDF, with a day-wise itinerary sheet, for travel agents in India: what to include, inclusions and exclusions, a sample.",
    category: "Travel",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-31",
    dateModified: "2026-12-31",
    ogImage: "/og/blog-tour-quotation-format.jpg",
    relatedProductSlug: "tours-and-travels-crm",
    cta: {
      heading: "Quote from your saved packages",
      textAfterProductName:
        "builds each quotation from your saved packages, keeps every version with the lead, and turns the quotation the customer accepts into the booking, with the advance and balance recorded against it. Our team sets it up for your agency in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "A tour quotation is the price offer a travel agent sends a customer for a trip. A clear one has the agency's details, a quotation number, date and validity, the customer, the package and travel dates, the travellers, hotels and room type, meal plan and transport, what is included and excluded, the package cost with GST shown separately, the advance needed to confirm and when the balance is due, and the cancellation terms. A day-wise itinerary goes with it, so the customer sees exactly what each day holds."
      },
      {
        type: "p",
        text: "This guide gives you a free tour quotation format and a day-wise itinerary sheet in Excel and PDF, what each part is for, a filled-in sample for a five-day Kerala trip, and the mistakes that cost agents bookings."
      },
      {
        type: "summary",
        items: [
          "A tour quotation has: agency details, quotation number, date and validity, customer, package and travel dates, travellers, hotels and room type, meal plan, transport, inclusions, exclusions, cost, GST, total, advance, balance, payment details and cancellation terms.",
          "Always give a validity date. Hotel and transport rates change by season, and an open-ended quotation is a price you may have to honour later.",
          "List exclusions as clearly as inclusions: flights, entry tickets, meals not covered and personal expenses are the usual disputes.",
          "Show GST on its own line, and confirm the rate that applies to your package with your chartered accountant. For overseas packages, ask about TCS too.",
          "Attach a day-wise itinerary, and give each revised quotation a new number or version, so everyone knows which one the customer accepted."
        ]
      },
      {
        type: "image",
        src: TOUR_QUOTATION_IMAGE,
        ...TEMPLATE_IMAGE_SIZE,
        alt: "Printable tour quotation format on an A4 page, with fields for quotation number and validity, customer, package and travel dates, travellers, hotels, meal plan, transport, inclusions, exclusions, cost, GST, advance and balance",
        caption: "Tour quotation format, printable on A4"
      },
      { type: "download", href: TOUR_QUOTATION_DOWNLOAD, label: "Download the free tour quotation (Excel)", pdf: TOUR_QUOTATION_PDF },
      { type: "h2", id: "tour-quotation-parts", text: "What should a tour quotation include?" },
      {
        type: "table",
        caption: "The parts of a tour quotation and why each matters",
        align: "left",
        columns: ["Part", "Fields", "Why it matters"],
        rows: [
          { cells: ["Quotation", "Number, date and valid-until date", "The validity protects you from honouring old hotel rates. The number tells versions apart."] },
          { cells: ["Customer and trip", "Customer, package, dates, nights and days, travellers with children's ages", "Children's ages decide extra beds and fares, so get them before pricing."] },
          { cells: ["Stay and travel", "Hotels and room type per city, meal plan, vehicle type, pick-up and drop", "The customer compares quotations on these, so name them rather than writing \"standard hotel\"."] },
          { cells: ["Inclusions and exclusions", "Everything covered, and everything not", "Most complaints after a trip are about something the customer assumed was included."] },
          { cells: ["Price", "Package cost, GST, total", "GST on its own line, so the customer sees the full amount before agreeing."] },
          { cells: ["Payment", "Advance to confirm and its date, balance and its due date, UPI or bank details", "Collect the balance before travel, not after the customer returns."] },
          { cells: ["Terms", "Cancellation and refund terms, prepared by", "Agreed in writing before the advance is paid."] }
        ]
      },
      {
        type: "nextStep",
        heading: "Copying every quotation from the last Word file?",
        text: "ZUGEE Tours saves your regular packages with their day plan and inclusions, builds each quotation from a package, and keeps every version with the lead. The quotation the customer accepts becomes the booking, with the advance and balance recorded against it.",
        links: [{ href: "/tours-and-travels-crm", text: "See ZUGEE Tours" }],
        whatsappDemo: { product: "ZUGEE Tours", page: "tour quotation format" }
      },
      { type: "p", text: "Or copy the fields straight into Excel or Google Sheets:" },
      { type: "template", caption: "Tour quotation", columns: ["Field", "Entry"], rows: TOUR_QUOTATION_FIELDS },
      { type: "h2", id: "tour-quotation-sample", text: "Tour quotation sample (filled in)" },
      {
        type: "table",
        caption: "Sample quotation: a family's Munnar, Thekkady and Alleppey trip",
        align: "left",
        columns: ["Field", "Entry (example)"],
        rows: TOUR_QUOTATION_SAMPLE_ROWS,
        note: "The customer, dates and amounts are examples. Hotel names are left out; name them on a real quotation."
      },
      { type: "h2", id: "day-wise-itinerary", text: "Day-wise itinerary format" },
      {
        type: "p",
        text: "Attach the itinerary as page 2. One line per day: the date, where the group travels from and to, the sightseeing and activities, where they stay that night and which meals are included. Keep sightseeing realistic for the driving time, so the plan works on the road."
      },
      {
        type: "table",
        caption: "Sample day-wise itinerary for the quotation above",
        align: "left",
        columns: ["Day", "From → to", "Sightseeing", "Night stay"],
        rows: TOUR_ITINERARY_SAMPLE_ROWS
      },
      { type: "download", href: TOUR_ITINERARY_DOWNLOAD, label: "Download the day-wise itinerary (Excel)", pdf: TOUR_ITINERARY_PDF },
      { type: "h2", id: "gst-on-tour-packages", text: "GST and TCS on a tour quotation" },
      {
        type: "p",
        text: "Show GST as its own line, not hidden in the package cost. The GST rate for a tour operator depends on how the package is supplied, for example whether accommodation and transport are both in the bill, and on whether input tax credit is claimed. Confirm the rate for your packages with your chartered accountant and use it consistently."
      },
      {
        type: "p",
        text: "For overseas packages, tax may also have to be collected at source (TCS) under income tax rules. Ask your accountant for the current rate and limits, and show TCS separately on the quotation so the customer is not surprised."
      },
      {
        type: "mistakes",
        items: [
          { title: "No validity date.", text: "A customer who books a month later expects last month's hotel rates. Hold rates for a fixed number of days and say so." },
          { title: "Vague hotels.", text: "\"Standard hotel\" invites complaints. Name the hotel or category and the room type, or say \"or similar\" if it may change." },
          { title: "Exclusions left out.", text: "Flights, entry tickets, meals on land and personal expenses are the usual disputes. List them." },
          { title: "Overwriting the old quotation.", text: "Give each revision a new number or version. Otherwise nobody can say which price the customer accepted." },
          { title: "Balance collected after the trip.", text: "Set a balance due date before travel, and record every payment against the booking." }
        ]
      },
      { type: "h2", id: "when-word-files-stop-working", text: "When Word files and Excel stop working" },
      {
        type: "p",
        text: "A Word file per quotation works for a few enquiries a week. With more executives and seasonal rates, an old price slips into a new quotation, nobody can find the version the customer accepted, and balances are chased after the trip. Travel agency CRM software keeps each enquiry, its quotations, the booking and the payments on one record."
      },
      {
        type: "faq",
        id: "faq",
        text: "Tour quotation format: common questions",
        items: [
          {
            q: "What should be included in a tour quotation?",
            a: "Agency details, quotation number, date and validity, the customer, package and travel dates, travellers, hotels and room type, meal plan, transport, inclusions, exclusions, package cost, GST, total, advance and balance with due dates, payment details and cancellation terms, plus a day-wise itinerary."
          },
          {
            q: "How long should a tour quotation be valid?",
            a: "Long enough for the customer to decide, and no longer than the hotel and transport rates you quoted are held. Many agents give a few days to a week, shorter in peak season. Write the valid-until date on the quotation."
          },
          {
            q: "Should GST be shown separately on a tour quotation?",
            a: "Yes. Show the package cost, the GST and the total on separate lines. The rate depends on how the package is supplied, so confirm it with your chartered accountant."
          },
          {
            q: "What is the difference between a tour quotation and an itinerary?",
            a: "The quotation is the price offer with what is included, the payment terms and validity. The itinerary is the day-by-day plan: where the travellers go, what they see, where they stay and which meals are included. Send both together."
          },
          {
            q: "What advance should a travel agent take?",
            a: "Enough to cover what you must pay or block in advance, such as hotel deposits, train or flight tickets and the vehicle. Write the advance and its due date on the quotation, and the balance due date before travel."
          },
          {
            q: "Can I make a tour quotation in Excel?",
            a: "Yes. Download the Excel quotation and itinerary sheet above. Both print on A4; save one file per customer and number each revision."
          }
        ]
      }
    ]
  },
  {
    // ZUGEE Schools, first guide (2026-12-31): "school fee receipt format", "fee receipt format",
    // "school fees receipt", "fee register". GST: services by an educational institution (pre-school
    // to higher secondary) to its students are exempt, Serial No. 66 of Notification 12/2017-Central
    // Tax (Rate), read in the West Bengal Commercial Taxes Directorate's GST FAQ on education services.
    // Income tax: the tuition deduction moved to the Income-tax Act 2025 and sources disagree on its
    // section, limit and regime, so the post only says parents often need tuition shown separately and
    // names no section or limit. Claims about ZUGEE Schools come from lib/product-pages/schools.js:
    // fees set per class, payments in cash, UPI or cheque with a receipt, instalments, pending fees by
    // class and student, fee data export for the auditor. WhatsApp is not claimed.
    slug: "school-fee-receipt-format",
    published: true,
    title: "School Fee Receipt Format: Free Template in Excel & PDF",
    h1: "School Fee Receipt Format (Free Template in Excel and PDF)",
    description:
      "Free school fee receipt format in Excel and PDF, plus a class-wise fee register, for schools in India: the fee heads, a filled sample, and whether GST applies.",
    category: "Education",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-31",
    dateModified: "2026-12-31",
    ogImage: "/og/blog-school-fee-receipt-format.jpg",
    relatedProductSlug: "school-management-software",
    cta: {
      heading: "Issue every fee receipt from the student's record",
      textAfterProductName:
        "sets the fees for each class, records payments in cash, UPI or cheque with a receipt, and keeps pending fees by class and student up to date, including instalments. Our team sets it up for your school in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "A school fee receipt is the school's written proof that a parent paid a fee. It carries the school's details, a receipt number and date, the student's name, admission number and class, each fee head paid (tuition, transport, activities and so on), any late fee or concession, the total in figures and words, the payment mode and reference, the balance still due for the year, and the signature of the person who received it."
      },
      {
        type: "p",
        text: "This guide gives you a free school fee receipt format and a class-wise fee register in Excel and PDF, what each field is for, a filled-in sample, and whether a school fee receipt needs GST."
      },
      {
        type: "summary",
        items: [
          "A school fee receipt shows: school details, receipt number and date, academic year and term, student name, admission number and class, each fee head, late fee, concession, total in figures and words, payment mode and reference, balance due, and the receiver's signature.",
          "Number receipts in one series for each academic or financial year, and never reuse a number, even for a cancelled receipt.",
          "Show the tuition fee on its own line. Parents often need it separately from transport and other fees when they claim income tax deductions.",
          "Services by a school (pre-school to higher secondary) to its students are exempt from GST, so a school fee receipt carries no GST.",
          "Keep a class-wise fee register next to the receipts, so pending fees for each student are visible before the term ends."
        ]
      },
      {
        type: "image",
        src: SCHOOL_FEE_RECEIPT_IMAGE,
        ...TEMPLATE_IMAGE_SIZE,
        alt: "Printable school fee receipt format on an A4 page, with fields for receipt number, date, student name, admission number, class, tuition, transport and other fees, concession, total, payment mode and balance due",
        caption: "School fee receipt format, printable on A4"
      },
      { type: "download", href: SCHOOL_FEE_RECEIPT_DOWNLOAD, label: "Download the free fee receipt (Excel)", pdf: SCHOOL_FEE_RECEIPT_PDF },
      { type: "h2", id: "fee-receipt-fields", text: "What should a school fee receipt include?" },
      {
        type: "table",
        caption: "The parts of a school fee receipt",
        align: "left",
        columns: ["Part", "Fields", "Why it matters"],
        rows: [
          { cells: ["School", "Name, address, phone, affiliation or recognition number", "Shows which school issued it. Parents and banks may need it for records or loans."] },
          { cells: ["Receipt", "Receipt number, date, academic year and term or instalment", "One running series makes missing or duplicate receipts easy to spot."] },
          { cells: ["Student", "Name, admission number, class and section, parent's name", "The admission number separates two students with the same name."] },
          { cells: ["Fee heads", "Tuition, admission or annual, transport, exam, lab and activity fees, books and uniform", "Each head on its own line, so the parent sees what they paid for and can show tuition separately."] },
          { cells: ["Adjustments", "Late fee, concession or scholarship", "Shown openly, so the total can be checked."] },
          { cells: ["Payment", "Total in figures and words, mode (cash, UPI, cheque, bank) and reference number", "The reference ties the receipt to the bank or UPI entry."] },
          { cells: ["Balance", "Balance due for the year", "Tells the parent what is still to pay, and avoids disputes at the end of the year."] },
          { cells: ["Sign-off", "Received by, with signature and school seal", "Records who collected the money."] }
        ]
      },
      {
        type: "nextStep",
        heading: "Writing receipts by hand and rebuilding the pending list every term?",
        text: "ZUGEE Schools sets the fees for each class, records each payment in cash, UPI or cheque and issues a receipt. Instalments are recorded one by one, so every student's balance and the pending fees for each class are always up to date.",
        links: [{ href: "/school-management-software", text: "See ZUGEE Schools" }],
        whatsappDemo: { product: "ZUGEE Schools", page: "school fee receipt format" }
      },
      { type: "p", text: "Or copy the fields straight into Excel or Google Sheets:" },
      { type: "template", caption: "School fee receipt", columns: ["Field", "Entry"], rows: SCHOOL_FEE_RECEIPT_FIELDS },
      { type: "h2", id: "fee-receipt-sample", text: "School fee receipt sample (filled in)" },
      {
        type: "table",
        caption: "Sample fee receipt: a Term 2 payment by UPI",
        align: "left",
        columns: ["Field", "Entry (example)"],
        rows: SCHOOL_FEE_SAMPLE_ROWS,
        note: "The student, numbers and amounts are examples."
      },
      { type: "h2", id: "is-gst-charged-on-school-fees", text: "Is GST charged on school fees?" },
      {
        type: "p",
        text: "No. Services provided by an educational institution to its students, faculty and staff are exempt from GST under Serial No. 66 of Notification 12/2017-Central Tax (Rate). An educational institution includes one providing pre-school education and education up to higher secondary school or equivalent. So a school's fee receipt shows no GST."
      },
      {
        type: "p",
        text: "Services the school buys, and anything it supplies to people other than its students and staff, follow their own GST rules. Check those with your chartered accountant."
      },
      { type: "h2", id: "school-fee-register", text: "Class-wise fee register format" },
      {
        type: "p",
        text: "The fee register is one sheet per class and section, one line per student. Write each student's annual fee and any concession, then the amount and receipt number for each term as it is paid. The balance column shows who still owes what, so the office can remind parents before the term ends instead of after."
      },
      { type: "download", href: SCHOOL_FEE_REGISTER_DOWNLOAD, label: "Download the class-wise fee register (Excel)", pdf: SCHOOL_FEE_REGISTER_PDF },
      {
        type: "mistakes",
        items: [
          { title: "One lump sum for all fees.", text: "List each fee head. A single total cannot show the tuition fee parents ask for." },
          { title: "Gaps or repeats in receipt numbers.", text: "Use one series per year. If a receipt is spoilt, mark it cancelled and keep it, rather than reusing the number." },
          { title: "No payment reference.", text: "Write the UPI, cheque or bank reference, so the receipt can be matched to the bank statement." },
          { title: "No balance on the receipt.", text: "Show what is still due for the year, so parents are not surprised at the next term." },
          { title: "Receipts not entered in the register.", text: "Enter every receipt in the class register the same day, or the pending-fees list will be wrong." }
        ]
      },
      { type: "h2", id: "when-receipt-books-stop-working", text: "When receipt books stop working" },
      {
        type: "p",
        text: "Receipt books and a register work for a small school. With hundreds of students, instalments and concessions, the office spends the end of every term rebuilding the list of pending fees and matching receipts to the bank. School management software records each payment against the student once, and the receipt, the register and the pending list all come from that one entry."
      },
      {
        type: "faq",
        id: "faq",
        text: "School fee receipt: common questions",
        items: [
          {
            q: "What should a school fee receipt contain?",
            a: "The school's name and address, a receipt number and date, the academic year and term, the student's name, admission number and class, each fee head paid, any late fee or concession, the total in figures and words, the payment mode and reference, the balance due, and the receiver's signature and seal."
          },
          {
            q: "Is GST applicable on school fees?",
            a: "No. Services by an educational institution, including pre-school and schools up to higher secondary, to its students are exempt from GST under Serial No. 66 of Notification 12/2017-Central Tax (Rate). The fee receipt therefore shows no GST."
          },
          {
            q: "Why should the tuition fee be shown separately?",
            a: "Parents often need the tuition fee on its own when claiming income tax deductions for their children's education; their chartered accountant can tell them what counts. Showing each head separately saves them asking the school for a fresh receipt."
          },
          {
            q: "Can a school give one receipt for the whole year?",
            a: "Give a receipt for each payment. If a parent pays the whole year at once, one receipt can cover it, with each fee head listed and the balance shown as nil."
          },
          {
            q: "What is a fee register?",
            a: "A sheet for each class and section, one line per student, with the annual fee, concession, each term's payment and receipt number, and the balance. It shows the pending fees for the class at a glance."
          },
          {
            q: "Can I make school fee receipts in Excel?",
            a: "Yes. Download the Excel receipt and fee register above. Both print on A4; keep one numbered receipt series for the year."
          }
        ]
      },
      {
        type: "sources",
        text: "Sources",
        items: [
          { label: "West Bengal Commercial Taxes Directorate: Education services under GST (FAQ; Notification 12/2017-Central Tax (Rate), Serial No. 66)", href: "https://comtax.wb.gov.in/GST/GST_FAQ/EDUCATION_SERVICES_UNDER_GST.pdf" }
        ]
      }
    ]
  },
  {
    // ZUGEE Estates, first guide (2026-12-31): "site visit form", "site visit form real estate",
    // "property site visit form", "site visit register". The search results show government
    // inspection forms and buyer checklists, no ready template for a builder's or agent's sales
    // team. No legal claims (the RERA number is suggested so the buyer can look the project up, not
    // stated as a rule). Claims about ZUGEE Estates come from lib/product-pages/estates.js only:
    // visits scheduled and recorded against the lead from an Android phone's browser, visited-but-not-
    // followed-up leads, weekend visits by date. WhatsApp reminders are coming soon and not claimed.
    slug: "site-visit-form-real-estate",
    published: true,
    title: "Site Visit Form for Real Estate: Free Format in Excel & PDF",
    h1: "Site Visit Form Format for Real Estate (Free Template in Excel and PDF)",
    description:
      "Free real estate site visit form in Excel and PDF, plus a site visit register, for builders, plot promoters and agents in India: the fields, a sample, mistakes.",
    category: "Real Estate",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-31",
    dateModified: "2026-12-31",
    ogImage: "/og/blog-site-visit-form-real-estate.jpg",
    relatedProductSlug: "real-estate-crm",
    cta: {
      heading: "Never lose a buyer after the site visit",
      textAfterProductName:
        "schedules each site visit against the lead and records who came and what they said, from an Android phone at the site. You can see which buyers visited and have not been followed up since. Our team sets it up for your projects in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "A site visit form is the one-page record a builder's or agent's sales executive fills in when a buyer visits a project. It captures who came, how they heard about the project, what they want and can spend, which units they saw and liked, their questions, how interested they are, and the next follow-up date. A site visit register lists every visit on one sheet, so the sales head can see who visited and who is still waiting for a call back."
      },
      {
        type: "p",
        text: "This guide gives you a free site visit form and a site visit register in Excel and PDF, what each field is for, a filled-in sample, and the mistakes that let interested buyers slip away after the visit."
      },
      {
        type: "summary",
        items: [
          "A site visit form records one buyer's visit: project, date and visit number, buyer and mobile, lead source and channel partner, requirement and budget, home loan, units shown and liked, questions, interest level and next step.",
          "Write the lead source and the channel partner's name on every form, so you know which hoardings, portals and brokers bring buyers who actually book.",
          "Fill in the form at the site, with the buyer, and agree the next step and its date before they leave.",
          "Keep a site visit register for each project: one line per visit, with interest (hot, warm or cold) and the next follow-up date.",
          "Call every visitor within a day, and record the outcome on the same form or register line."
        ]
      },
      {
        type: "image",
        src: SITE_VISIT_FORM_IMAGE,
        ...TEMPLATE_IMAGE_SIZE,
        alt: "Printable real estate site visit form on an A4 page, with fields for project, visit date, buyer name and mobile, lead source, channel partner, budget, home loan, units shown and liked, interest level and next follow-up date",
        caption: "Site visit form for real estate, printable on A4"
      },
      { type: "download", href: SITE_VISIT_FORM_DOWNLOAD, label: "Download the free site visit form (Excel)", pdf: SITE_VISIT_FORM_PDF },
      { type: "h2", id: "site-visit-form-fields", text: "What should a site visit form include?" },
      {
        type: "table",
        caption: "The parts of a site visit form and why each matters",
        align: "left",
        columns: ["Part", "Fields", "Why it matters"],
        rows: [
          { cells: ["Project and visit", "Project, location, RERA registration number, date and time, 1st or repeat visit", "A repeat visit, especially with family, is a strong buying signal. The RERA number lets the buyer look the project up on your state's RERA website."] },
          { cells: ["Buyer", "Name, mobile or WhatsApp, email, where they live or work", "So anyone in the team can follow up, not only the executive who met them."] },
          { cells: ["Source", "Hoarding, portal, broker, walk-in, referral or expo, and the channel partner's name", "Shows which marketing brings buyers, and settles which partner brought them."] },
          { cells: ["Requirement", "Plot, villa or flat, size or BHK, budget, own use or investment, home loan", "Lets the team suggest the right units and phases, and spot a budget gap early."] },
          { cells: ["Units", "Units shown and units liked", "The liked unit is what the follow-up is about. Check it is still available before quoting."] },
          { cells: ["Outcome", "Questions and objections, interest level, next step and date", "The objection (parking, handover date, price) is what the next call has to answer."] },
          { cells: ["Sign-off", "Sales executive, and the buyer's signature agreeing to be contacted", "Records who owns the lead and that the buyer agreed to hear from you."] }
        ]
      },
      {
        type: "nextStep",
        heading: "Site visit forms piling up in the site office?",
        text: "ZUGEE Estates schedules each site visit against the lead and lets the executive record who came and what they said from an Android phone at the site, in the phone's browser. Weekend visits are listed by date, and you can see which buyers visited and have not been followed up since.",
        links: [{ href: "/real-estate-crm", text: "See ZUGEE Estates" }],
        whatsappDemo: { product: "ZUGEE Estates", page: "site visit form" }
      },
      { type: "p", text: "Or copy the fields straight into Excel or Google Sheets:" },
      { type: "template", caption: "Site visit form (real estate)", columns: ["Field", "Entry"], rows: SITE_VISIT_FORM_FIELDS },
      { type: "h2", id: "site-visit-form-sample", text: "Site visit form sample (filled in)" },
      {
        type: "table",
        caption: "Sample site visit form: a couple's first visit to an apartment project",
        align: "left",
        columns: ["Field", "Entry (example)"],
        rows: SITE_VISIT_SAMPLE_ROWS,
        note: "The project, names and figures are examples."
      },
      { type: "h2", id: "site-visit-register", text: "Site visit register format" },
      {
        type: "p",
        text: "The register is the sales head's view of every visit to a project. Add one line for each visit the same day: date and time, buyer, mobile, source or partner, requirement and budget, units shown, executive, interest and the next follow-up date. Update the status column as the lead moves: follow-up done, second visit, booked, or dropped (with the reason)."
      },
      { type: "download", href: SITE_VISIT_REGISTER_DOWNLOAD, label: "Download the site visit register (Excel)", pdf: SITE_VISIT_REGISTER_PDF },
      { type: "h2", id: "after-the-visit", text: "After the site visit: following up" },
      {
        type: "ul",
        items: [
          "Hot: ready to decide, has a budget and a unit in mind. Send the cost sheet the same day and fix the next visit or meeting.",
          "Warm: interested but comparing projects or waiting on a loan or family. Follow up within the week with an answer to their objection.",
          "Cold: just looking, or the budget does not fit. Keep the lead, and contact them when a suitable unit or a new phase opens.",
          "Before every follow-up call, check the liked unit is still available, so you do not promise a flat that has been booked."
        ]
      },
      {
        type: "mistakes",
        items: [
          { title: "Filling in the form later from memory.", text: "Fill it in at the site with the buyer. Their exact objection and the unit they liked are the first things forgotten." },
          { title: "No lead source or partner name.", text: "Without it you cannot tell which marketing works, and two brokers can claim the same buyer." },
          { title: "No next step or date.", text: "A visit that ends with \"we will call you\" usually ends there. Agree the next step before the buyer leaves." },
          { title: "Forms kept by each executive.", text: "When an executive leaves, their visitors leave with them. File every form, or enter it in the register the same day." },
          { title: "Quoting a unit without checking.", text: "Check availability before the follow-up, so the same unit is never promised to two buyers." }
        ]
      },
      { type: "h2", id: "when-paper-stops-working", text: "When paper forms stop working" },
      {
        type: "p",
        text: "Paper forms and one register work for a single project with a few visits a week. With weekend crowds, several executives and channel partners, forms go missing, follow-ups slip, and nobody can say which visitors have not been called. Real estate CRM software keeps each buyer's visits, follow-ups and booking on one record."
      },
      {
        type: "faq",
        id: "faq",
        text: "Site visit form: common questions",
        items: [
          {
            q: "What is a site visit form in real estate?",
            a: "A one-page record of a buyer's visit to a project: who came, how they heard about it, their requirement and budget, the units shown and liked, their questions, interest level and the next follow-up date."
          },
          {
            q: "What details should a site visit form have?",
            a: "Project, visit date and number, buyer name and mobile, lead source and channel partner, plot, villa or flat with size and budget, home loan, units shown and liked, questions and objections, interest level, next step and date, the sales executive, and the buyer's signature agreeing to be contacted."
          },
          {
            q: "Who fills in the site visit form?",
            a: "The sales executive who meets the buyer, at the site and with the buyer, so the details and the agreed next step are correct."
          },
          {
            q: "What is a site visit register?",
            a: "One sheet per project listing every visit, one line each, with the buyer, source, requirement, executive, interest level, next follow-up date and status. It shows the sales head which visitors still need a call."
          },
          {
            q: "Why record the channel partner on the site visit form?",
            a: "So the company knows which partner brought the buyer. It avoids disputes when two partners claim the same booking, and shows which partners bring buyers who book."
          },
          {
            q: "Can I use this site visit form in Excel?",
            a: "Yes. Download the Excel form and register above. Both print on A4, and you can fill them in on a computer or print a pad of forms for the site office."
          }
        ]
      }
    ]
  },
  {
    // ZUGEE Care cluster (2026-12-31), priority 3: "opd register format", "op register", "ip register",
    // "patient register format". Search Console already showed "patient record register format"
    // (position 1), "ip registration number in hospital" (4.5) and "patient ip number" with no matching
    // post. Retention facts: Indian Medical Council (Professional Conduct, Etiquette and Ethics)
    // Regulations 2002, clauses 1.3.1 and 1.3.2, read in the regulations' text. The OP number / IP
    // number / UHID section describes common practice ("usually"), not a rule. Claims about ZUGEE Care
    // come from lib/product-pages/care.js only: registration once with history, found by name or phone,
    // OP and IP, OP to IP without registering again. No EMR, ABDM or clinical-records claims.
    slug: "opd-register-format",
    published: true,
    title: "OPD Register Format: Free OP & IP Register in Excel & PDF",
    h1: "OPD Register Format: Free OP and IP Register for Clinics and Hospitals",
    description:
      "Free OPD register format in Excel and PDF, plus an IP admission register, for clinics and hospitals in India: the columns, a sample, and OP and IP numbers.",
    category: "Healthcare",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-31",
    dateModified: "2026-12-31",
    ogImage: "/og/blog-opd-register-format.jpg",
    relatedProductSlug: "hospital-management-software",
    cta: {
      heading: "Register each patient once",
      textAfterProductName:
        "registers a patient once and adds every visit, admission, bill and lab report to the same history, so reception finds a returning patient by name or phone instead of searching a register. Our team sets it up for your hospital or clinic in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "An OPD register (OP register) is the daily list of every outpatient a clinic or hospital sees. Each visit gets one line: the OP number, the patient's UHID or registration number, name, age and sex, mobile, new or revisit, the doctor, the complaint and the fee with its receipt number. An IP admission register does the same for in-patients: one line per admission, from the admission date to the discharge."
      },
      {
        type: "p",
        text: "This guide gives you a free OPD register format and an IP admission register in Excel and PDF, what to write in each column, a filled-in sample, and how the OP number, IP number and UHID differ."
      },
      {
        type: "summary",
        items: [
          "An OPD register has one line per outpatient visit: S. no., OP no., UHID, name, age / sex, mobile, new or revisit, doctor, complaint and fee with receipt number.",
          "An IP admission register has one line per admission: IP no., UHID, name, admission date and time, ward and bed, doctor, discharge date and time, outcome and bill number.",
          "The UHID (registration number) belongs to the patient and stays the same at every visit. The OP number is for one visit and the IP number for one admission.",
          "The Indian Medical Council's 2002 ethics regulations ask doctors to keep in-patient records for 3 years from the start of treatment, and to issue copies within 72 hours of a request.",
          "Close each day's OPD sheet with the count of new and revisit patients and the fees collected, and match it to the cash."
        ]
      },
      { type: "download", href: OPD_REGISTER_DOWNLOAD, label: "Download the free OPD register (Excel)", pdf: OPD_REGISTER_PDF },
      { type: "h2", id: "opd-register-columns", text: "OPD register format: the columns" },
      {
        type: "p",
        text: "Use one sheet per day, or one per doctor per day in a busy OPD. Write the hospital or clinic name, the date and the department at the top, then one line per patient as they are registered."
      },
      {
        type: "table",
        caption: "OPD register columns and what to write in each",
        align: "left",
        columns: ["Column", "What to write"],
        rows: OPD_REGISTER_COLUMNS
      },
      {
        type: "nextStep",
        heading: "Writing the same patient's details at every visit?",
        text: "ZUGEE Care registers a patient once. At the next visit, reception finds them by name or phone number, and the visit, bill and lab reports are added to the same history. An OP patient who needs admission moves to IP without being registered again.",
        links: [{ href: "/hospital-management-software", text: "See ZUGEE Care" }],
        whatsappDemo: { product: "ZUGEE Care", page: "OPD register format" }
      },
      { type: "h2", id: "opd-register-sample", text: "OPD register sample (filled in)" },
      {
        type: "table",
        caption: "Sample OPD register: four visits to a general physician on one morning",
        align: "left",
        columns: ["S. no.", "OP no.", "UHID", "Patient, age / sex", "N / R", "Complaint", "Fee & receipt"],
        rows: OPD_REGISTER_SAMPLE_ROWS,
        note: "Names are placeholders and figures are examples. Patient 2 is a revisit, so the UHID is the one given at the first visit."
      },
      { type: "h2", id: "ip-admission-register", text: "IP admission register format" },
      {
        type: "p",
        text: "The IP register lists every admission in the order it happens. Fill in the left half on admission: the IP number, the UHID, the patient, the date and time, the ward and bed, the doctor and the provisional diagnosis. Fill in the right half on discharge: the date and time, the outcome (discharged, referred, left against medical advice or died) and the final bill number. An open line on the right means a patient is still admitted."
      },
      { type: "download", href: IP_REGISTER_DOWNLOAD, label: "Download the IP admission register (Excel)", pdf: IP_REGISTER_PDF },
      { type: "h2", id: "op-ip-number-uhid", text: "What are the OP number, IP number and UHID?" },
      {
        type: "table",
        caption: "The three numbers on a patient's papers",
        align: "left",
        columns: ["Number", "Given", "Belongs to", "Example"],
        rows: [
          { cells: ["UHID (registration number)", "Once, at the patient's first registration", "The patient, for life at that hospital", "004512"] },
          { cells: ["OP number", "At every outpatient visit", "That one visit", "OP-0412"] },
          { cells: ["IP number", "At every admission", "That one admission", "IP-0187"] }
        ],
        note: "Hospitals name and format these numbers in their own way. Some restart the OP series each day or each year; the UHID never changes."
      },
      {
        type: "p",
        text: "A patient admitted twice in a year keeps one UHID but gets two IP numbers, one for each stay. Write the UHID on every OP slip, register line, bill and report, so all of a patient's papers can be put together later."
      },
      { type: "h2", id: "how-long-to-keep", text: "How long should you keep OPD and IP registers?" },
      {
        type: "p",
        text: "The Indian Medical Council (Professional Conduct, Etiquette and Ethics) Regulations, 2002 say every doctor shall keep the medical records of their indoor (IP) patients for 3 years from the date treatment began, and shall issue copies within 72 hours when the patient, an authorised attendant or a legal authority asks for them."
      },
      {
        type: "p",
        text: "That is a minimum for in-patient records, not a rule about registers. Your state's clinical establishment rules, accreditation such as NABH, insurers and medico-legal cases can all require longer, so many hospitals keep registers for much longer. Check what applies to you before destroying any register."
      },
      { type: "link", href: "/blog/medical-records-retention-india", text: "How long must hospitals keep medical records in India? Retention periods explained" },
      {
        type: "mistakes",
        items: [
          { title: "A new registration number at every visit.", text: "Look the patient up by phone number first. Two numbers for one patient splits their history." },
          { title: "Skipping the UHID on the OP line.", text: "Without it, a visit cannot be matched to the patient's earlier visits, bills or reports." },
          { title: "Not closing the day.", text: "Count new and revisit patients and total the fees at the end of each day, and match the total to the cash and UPI received." },
          { title: "Leaving discharges blank in the IP register.", text: "Fill in the discharge date, outcome and bill number the same day, or the register cannot show who is still admitted." },
          { title: "Loose sheets.", text: "Bind or file each month's sheets in order. A register with missing days is hard to rely on later." }
        ]
      },
      { type: "h2", id: "when-registers-stop-working", text: "When the register book stops working" },
      {
        type: "p",
        text: "A register works for a small clinic. As the OPD grows, finding last year's visit means searching through books, the same patient gets a second number, and the day's fees never quite match. Hospital management software keeps one record per patient and adds every visit and admission to it."
      },
      { type: "link", href: "/blog/what-is-hospital-management-software", text: "What is hospital management software? Meaning, modules and how it works" },
      { type: "link", href: "/blog/patient-registration-form-format", text: "Patient registration form format: free template for clinics and hospitals" },
      { type: "link", href: "/blog/hospital-bill-format", text: "Hospital bill format for OP and IP patients: free Excel and PDF" },
      { type: "link", href: "/blog/how-to-manage-hospital-or-clinic", text: "How to manage a hospital or clinic in India: the complete guide" },
      {
        type: "faq",
        id: "faq",
        text: "OPD register format: common questions",
        items: [
          {
            q: "What is an OPD register?",
            a: "The daily list of every outpatient seen by a clinic or hospital, one line per visit, with the OP number, UHID, name, age and sex, mobile, new or revisit, doctor, complaint and fee."
          },
          {
            q: "What columns should an OPD register have?",
            a: "S. no., OP no., UHID or registration number, patient name, age / sex, mobile, new or revisit, doctor, complaint or diagnosis, and the fee with its receipt number. Total the patients and fees at the end of the day."
          },
          {
            q: "What is the IP number in a hospital?",
            a: "The number given to a patient for one admission (in-patient stay). It is different from the UHID, which stays the same for the patient at every visit and admission."
          },
          {
            q: "What is the difference between an OP number and a UHID?",
            a: "The UHID is the patient's permanent registration number at that hospital. The OP number is given for one outpatient visit, so one patient has one UHID and many OP numbers."
          },
          {
            q: "How long should hospitals keep in-patient records?",
            a: "The Indian Medical Council's 2002 ethics regulations say at least 3 years from the start of treatment, with copies issued within 72 hours of a request. State rules, accreditation, insurers and legal cases can require longer, so check what applies to you."
          },
          {
            q: "Can I keep the OPD register in Excel?",
            a: "Yes. Download the Excel OPD register above. It prints on A4 in landscape; save one file per month, or print and bind the daily sheets."
          }
        ]
      },
      {
        type: "sources",
        text: "Sources",
        items: [
          { label: "Indian Medical Council (Professional Conduct, Etiquette and Ethics) Regulations, 2002, clauses 1.3.1 and 1.3.2", href: "https://www.rfhha.org/images/law/2.2%20Indian%20medical%20council%20(professional%20conduct,%20etiquette%20and%20ethics)%20regulations%202002.pdf" }
        ]
      }
    ]
  },
  {
    // ZUGEE Care cluster (2026-12-26), priority 1: "hospital bill format", "opd bill format", "ip bill
    // format", "medical bill format" (one post: the results are the same template pages). BIS IS
    // 19493:2025 is described from press reports (Medical Dialogues, The South First, Dec 2025) as
    // voluntary; the paid standard text was not read, so the post says so. Room rent GST from the 47th
    // GST Council (PIB) and the Council's services rate schedule; medicines from the PIB GST 2.0 note.
    // In-patient medicines are put generally (AAR rulings, not law) with "check with your CA". Claims
    // about ZUGEE Care come from lib/product-pages/care.js only: OP bills, running IP bill, discharge
    // bill, pharmacy and lab charges. No insurance/TPA claims, deposits module or GST filing claims.
    slug: "hospital-bill-format",
    published: true,
    title: "Hospital Bill Format (OP & IP): Free Excel & PDF Template",
    h1: "Hospital Bill Format for OP and IP Patients (Free Template in Excel and PDF)",
    description:
      "Free hospital bill format in Excel and PDF for OP and IP patients in India: the BIS IS 19493 sections, an itemised charges sheet, GST on room rent and a sample.",
    category: "Healthcare",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-26",
    dateModified: "2026-12-26",
    ogImage: "/og/blog-hospital-bill-format.jpg",
    relatedProductSlug: "hospital-management-software",
    cta: {
      heading: "Make every bill from the patient record",
      textAfterProductName:
        "brings consultation, procedure, pharmacy and lab charges onto one OP bill, keeps a running bill for each IP patient, and has the discharge bill ready from the record. Our team sets it up for your hospital or clinic in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "A hospital bill shows the patient what they are paying for. A good one has the hospital's and the patient's details, a summary of charges by head (room, doctor fees, procedures, tests, medicines), an itemised list with the quantity and unit price of each item, then the discount, any GST, the advance paid, the insurer's share and the balance. India's Bureau of Indian Standards (BIS) set out these sections in a voluntary standard, IS 19493:2025, in December 2025."
      },
      {
        type: "p",
        text: "This guide gives you a free hospital bill format in Excel and PDF for OP and IP patients, a separate itemised charges sheet, a filled-in IP bill, and the GST points that confuse most billing desks."
      },
      {
        type: "summary",
        items: [
          "A hospital bill has four parts: hospital and patient details, a summary of charges by head, an itemised list (quantity × unit price for every service, test and medicine), and the totals: discount, GST, advance, insurer's share and balance.",
          "An OP bill covers one visit: consultation, tests and medicines. An IP bill runs from admission to discharge and becomes the final bill when the patient leaves.",
          "BIS published IS 19493:2025 for hospital bills in December 2025. Reports describe it as voluntary for now; it asks for itemised charges and clear totals.",
          "Treatment by a clinical establishment is exempt from GST. A non-ICU room above ₹5,000 a day attracts 5% GST without input tax credit; ICU rooms do not.",
          "Show the advance and its receipt number on the final bill, and give a refund receipt if the advance was more than the bill."
        ]
      },
      { type: "download", href: HOSPITAL_BILL_DOWNLOAD, label: "Download the free hospital bill (Excel)", pdf: HOSPITAL_BILL_PDF },
      { type: "h2", id: "what-is-a-hospital-bill", text: "What should a hospital bill contain?" },
      {
        type: "p",
        text: "Whether you run a two-doctor clinic or a 100-bed hospital, the bill needs the same building blocks:"
      },
      {
        type: "ul",
        items: [
          "Hospital details: name, address, phone, registration or licence number, and GSTIN if the hospital is registered",
          "A bill number in one series, the date and time, and the bill type: OP, IP or day care",
          "Patient details: name, age, sex, UHID, mobile and address; for IP, the admission and discharge date and time, ward and bed",
          "Treating doctor(s) and department, and the insurer or TPA if the stay is insured",
          "A summary of charges by head: room, doctor fees, procedures and OT, tests, medicines and consumables, package and other charges",
          "An itemised list behind the summary: each item's date, quantity, unit price and amount",
          "Gross total, discount, GST if any, net amount, advance paid, insurer's share and the balance payable or refundable",
          "Payment mode and receipt number, and the signatures of the patient or attendant and the billing staff"
        ]
      },
      { type: "h2", id: "hospital-bill-template", text: "Free hospital bill format (template)" },
      {
        type: "p",
        text: "Here is the bill's first page, with the patient details, the summary of charges and the totals, as it prints on A4. Use it for OP bills and for IP final bills:"
      },
      {
        type: "image",
        src: HOSPITAL_BILL_IMAGE,
        ...TEMPLATE_IMAGE_SIZE,
        alt: "Printable hospital bill format on an A4 page, with fields for bill number, patient name and UHID, admission and discharge dates, room, doctor, test and medicine charges, discount, GST, advance and balance",
        caption: "Hospital bill format for OP and IP patients, printable on A4"
      },
      { type: "download", href: HOSPITAL_BILL_DOWNLOAD, label: "Download Excel template", pdf: HOSPITAL_BILL_PDF },
      {
        type: "nextStep",
        heading: "Adding up IP bills from ward notes at discharge?",
        text: "ZUGEE Care keeps a running bill for each IP patient as tests, medicines and visits happen, so the discharge bill is ready when the doctor discharges the patient. OP bills bring consultation, pharmacy and lab charges together at the counter.",
        links: [
          { href: "/hospital-management-software", text: "See ZUGEE Care" },
          { href: "/contact", text: "Book a free demo" }
        ]
      },
      { type: "p", text: "Or copy the fields straight into Excel or Google Sheets:" },
      { type: "template", caption: "Hospital bill format", columns: ["Field", "Entry"], rows: HOSPITAL_BILL_FIELDS },
      { type: "h2", id: "itemised-charges", text: "Itemised charges sheet" },
      {
        type: "p",
        text: "The summary alone is not enough. Patients, insurers and TPAs want to see each item behind it: which test, which medicine, how many and at what price. Attach this sheet to the bill, one line per item, and make its total match the summary:"
      },
      {
        type: "ul",
        items: [
          "Room: the room type and the number of days, at the daily rate",
          "Doctor fees: each doctor by name and date, as consultations or visits",
          "Procedures and surgery: the surgeon's, anaesthetist's and OT charges as separate lines",
          "Tests: each lab test and scan by name, not \"lab charges\"",
          "Medicines and consumables: each item with its quantity and unit price",
          "Package: the package name and what it includes, plus anything charged outside it"
        ]
      },
      { type: "download", href: HOSPITAL_BILL_ITEMS_DOWNLOAD, label: "Download the itemised charges sheet (Excel)", pdf: HOSPITAL_BILL_ITEMS_PDF },
      { type: "h2", id: "hospital-bill-sample", text: "Hospital bill sample (IP final bill, filled in)" },
      {
        type: "p",
        text: "A three-day stay in a general ward, paid in cash, with an advance taken at admission:"
      },
      {
        type: "table",
        caption: "Sample IP final bill for a three-day general ward stay",
        columns: ["Field", "Entry (example)"],
        rows: HOSPITAL_BILL_SAMPLE_ROWS,
        note: "Example figures for illustration, not real hospital rates. The patient's name and numbers are placeholders."
      },
      { type: "h2", id: "op-bill-vs-ip-bill", text: "OP bill vs IP bill: what is the difference?" },
      {
        type: "table",
        caption: "OP bill and IP bill compared",
        align: "left",
        columns: ["", "OP bill", "IP bill"],
        rows: [
          { cells: ["Who", "A patient who sees the doctor and goes home the same day", "A patient admitted to a ward or room"] },
          { cells: ["When it is made", "At the counter, during the visit", "Runs from admission; the final bill is made at discharge"] },
          { cells: ["Usual charges", "Consultation, tests, procedures, pharmacy", "Room, doctor visits, nursing, procedures and OT, tests, medicines and consumables"] },
          { cells: ["Advance", "Rare", "Usual: taken at admission and adjusted in the final bill"] },
          { cells: ["Insurance", "Rarely billed to an insurer", "Cashless through a TPA, or the patient claims later with the final bill"] }
        ]
      },
      { type: "h2", id: "ip-bill-steps", text: "How an IP bill builds up" },
      diagramBlock(DIAGRAMS.ipBill),
      {
        type: "p",
        text: "Add each charge to the patient's running bill on the day it happens, not at discharge. Rebuilding a bill from ward notes, lab slips and pharmacy indents when the family is waiting to go home is when items are missed or charged twice."
      },
      { type: "h2", id: "bis-standard", text: "Is there an official hospital bill format in India?" },
      {
        type: "p",
        text: "Yes. In December 2025 BIS published IS 19493:2025, a standard format for hospital bills that covers hospitals, nursing homes, diagnostic centres and outpatient clinics. As reported, it asks for:"
      },
      {
        type: "ul",
        items: [
          "The hospital's details (including its GSTIN, registration and licence numbers), a unique bill number and the date and time",
          "The patient's details, including the hospital patient ID, admission and discharge times and the type of admission",
          "A summary of charges, itemised charges, the net amount payable, payment details and insurance coverage",
          "For each item, the unit, quantity, price per unit and total; each test listed separately; surgery split into surgeon, anaesthesia and OT charges",
          "Discounts, advances, payment modes and receipt numbers shown clearly",
          "A readable layout: a table, a font of at least 11 points, amounts in rupees, in English or the local language"
        ]
      },
      {
        type: "p",
        text: "Reports describe the standard as voluntary for now, though consumer groups have asked for it to be made mandatory. The template above follows these sections. We have based this on published reports; the full standard can be bought from BIS if you want its exact wording."
      },
      { type: "h2", id: "gst-on-hospital-bills", text: "Is GST charged on a hospital bill?" },
      {
        type: "p",
        text: "Mostly no. Health care services by a clinical establishment are exempt from GST. The exceptions a billing desk meets most are these:"
      },
      {
        type: "ul",
        items: [
          "Room rent: since 18 July 2022, a non-ICU room charged at more than ₹5,000 a day per patient attracts 5% GST without input tax credit, on the whole room charge. ICU, CCU, ICCU and NICU rooms stay exempt whatever the rate.",
          "Medicines and consumables used during an admission are usually treated as part of the exempt treatment. Advance rulings have held this, but they bind only the hospitals that asked, so confirm your case with your CA.",
          "Medicines sold over the pharmacy counter to outpatients or walk-in buyers are a sale of goods, taxed at the medicine's own GST rate: 5% for most medicines since 22 September 2025, and nil for some."
        ]
      },
      {
        type: "table",
        caption: "GST on room charges for a two-day stay (example)",
        columns: ["Room", "Room charges", "GST"],
        rows: [
          { cells: ["General ward at ₹1,500 a day", "₹3,000", "Nil"] },
          { cells: ["Private room at ₹6,000 a day", "₹12,000", "5% = ₹600 (CGST ₹300 + SGST ₹300)"] },
          { cells: ["ICU at ₹9,000 a day", "₹18,000", "Nil (ICU is exempt)"] }
        ],
        note: "Only a GST-registered hospital charges GST. Check your registration and rates with your CA."
      },
      {
        type: "mistakes",
        items: [
          { title: "One line for \"medicines\" or \"lab charges\".", text: "Without the item, quantity and unit price, the patient cannot check the bill and an insurer may query it. Itemise every test and medicine." },
          { title: "The advance missing from the final bill.", text: "Show the advance with its receipt number and date, and subtract it. If the advance was more than the bill, give a refund with a receipt." },
          { title: "Bills built at discharge.", text: "Charges added from memory at discharge get missed or duplicated. Add them to the running bill the day they happen." },
          { title: "Bill numbers that restart or repeat.", text: "Use one series per financial year (for example IP/26-27/0001) and keep cancelled bills on file with the reason." },
          { title: "GST charged on the wrong room.", text: "GST applies only to a non-ICU room above ₹5,000 a day. Charging it on an ICU or a cheaper room is wrong." }
        ]
      },
      { type: "link", href: "/blog/patient-registration-form-format", text: "Patient registration form format: free template for clinics and hospitals" },
      { type: "link", href: "/blog/opd-register-format", text: "OPD register format: free OP and IP register in Excel and PDF" },
      { type: "link", href: "/blog/discharge-summary-format", text: "Discharge summary format: free template in Excel and PDF" },
      { type: "link", href: "/blog/how-to-manage-hospital-or-clinic", text: "How to manage a hospital or clinic in India: the complete guide" },
      { type: "link", href: "/tools/gst-calculator", text: "Free GST calculator for invoices: CGST, SGST and IGST" },
      { type: "link", href: "/hospital-management-software", text: "ZUGEE Care: hospital management software for clinics and hospitals" },
      {
        type: "faq",
        id: "faq",
        text: "Hospital bill format: common questions",
        items: [
          {
            q: "What is the format of a hospital bill?",
            a: "The hospital's details and a bill number; the patient's details with UHID and, for IP, the admission and discharge dates; a summary of charges by head (room, doctor fees, procedures, tests, medicines); an itemised list with quantity and unit price; then the gross total, discount, GST if any, advance paid, insurer's share and the balance, with signatures."
          },
          {
            q: "What is the difference between an OP bill and an IP bill?",
            a: "An OP bill is made at the counter for a patient who goes home the same day: consultation, tests and medicines. An IP bill runs from admission to discharge for an admitted patient, adds room, nursing and procedure charges, and is settled against the advance and any insurance in the final bill."
          },
          {
            q: "Is there a standard hospital bill format in India?",
            a: "Yes. BIS published IS 19493:2025 in December 2025. It asks for itemised charges (unit, quantity, unit price and total), a summary of charges, the net amount payable, payment and insurance details, and a readable layout. Reports describe it as voluntary for now."
          },
          {
            q: "Is GST charged on hospital bills?",
            a: "Health care services by a clinical establishment are exempt. A non-ICU room charged above ₹5,000 a day attracts 5% GST without input tax credit. Medicines sold over the counter to outpatients are taxed at their own rate, mostly 5% since 22 September 2025."
          },
          {
            q: "Is GST charged on ICU charges?",
            a: "No. The 5% GST on room rent above ₹5,000 a day does not apply to ICU, CCU, ICCU or NICU rooms."
          },
          {
            q: "Should the advance paid be shown on the final hospital bill?",
            a: "Yes. Show each advance with its receipt number and date, subtract it from the net amount, and show the balance payable. If the advance was more than the bill, show the amount refundable and give a refund receipt."
          },
          {
            q: "Can I use this hospital bill format in Excel?",
            a: "Yes. Download the Excel bill and the itemised charges sheet above. Both are set up to print on A4, and you can fill them in on a computer and save one file per patient."
          }
        ]
      },
      {
        type: "sources",
        text: "Sources",
        items: [
          { label: "Medical Dialogues: Centre introduces uniform hospital bill (BIS IS 19493:2025), 28 December 2025", href: "https://medicaldialogues.in/news/health/centre-introduces-uniform-hospital-bill-for-improving-transparency-in-healthcare-expenses-161502" },
          { label: "The South First: new BIS guidelines for hospital bill formats, 20 December 2025", href: "https://thesouthfirst.com/health/confusing-hospital-bills-new-bis-guidelines-mandate-clear-patient-friendly-formats/" },
          { label: "PIB: Recommendations of the 47th GST Council meeting (room rent above ₹5,000 a day, excluding ICU)", href: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=1838020" },
          { label: "GST Council: GST rates for services (clinical establishment rooms, other than ICU, above ₹5,000 a day)", href: "https://gstcouncil.gov.in/sites/default/files/2024-02/gstservicerates.pdf" },
          { label: "PIB: GST rate changes of September 2025 (drugs and medicines from 12% to 5% or nil)", href: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/sep/doc2025912633801.pdf" }
        ]
      }
    ]
  },
  {
    // Zugetics cluster (2026-12-24): "freight bill format", "transport bill format". The bill's details
    // come from CGST rules 46 and 54(3); the GST options from Notification 15/2025-CT(Rate) and the PIB
    // FAQ (5% or 18% forward charge, reverse charge by default), as already sourced in the LR guide.
    // No SAC code is named (not verified). Freight bills in Zugetics are PLANNED and said so.
    slug: "freight-bill-format",
    published: true,
    title: "Freight Bill Format for Transporters: Free Excel & PDF",
    h1: "Freight Bill Format for Transporters: Free Template with GST (Excel and PDF)",
    description:
      "Free freight bill format in Excel and PDF for Indian transporters: the GST invoice details, reverse charge or 5% / 18% GST, a filled sample and common mistakes.",
    category: "Fleet & Transport",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-24",
    dateModified: "2026-12-24",
    ogImage: "/og/blog-freight-bill-format.jpg",
    relatedProductSlug: "fleet-management-software",
    cta: {
      heading: "Bill every trip from one place",
      textAfterProductName: "raises bills for completed trips from the trip record, with your business and customer details on the invoice.",
      button: "See ZUGEE Fleet"
    },
    // No zugeticsCta (SEO audit, 2026-12-29): the closing box offers ZUGEE Fleet, which bills trips
    // today, rather than Zugetics, which is not on sale. Still listed on the Zugetics page (zugeticsGuides).
    blocks: [
      {
        type: "p",
        text: "A freight bill is the transporter's tax invoice to its customer for carrying goods. Under GST it must carry the usual invoice details (bill number, date, your GSTIN and the customer's, the taxable value) plus the consignment details goods transport agencies must show: the LR numbers, gross weight, consignor and consignee, vehicle number, origin and destination, and who pays the GST. Most freight is billed under reverse charge, where the customer pays 5% GST; a transporter that has opted to charge GST itself adds 5% or 18%."
      },
      {
        type: "p",
        text: "This guide gives you a free freight bill format in Excel and PDF, a filled-in sample, the GST rules in plain words, and the mistakes that delay payment."
      },
      {
        type: "summary",
        items: [
          "A freight bill is the transporter's tax invoice for carrying goods, raised against one or more LRs, usually after the signed POD comes back.",
          "It needs the invoice details of CGST rule 46 and the consignment details of rule 54(3): LR numbers, gross weight, consignor and consignee, vehicle number, origin, destination and who pays the GST.",
          "Under reverse charge, the default for business customers, the bill shows no GST and says the customer pays it: 5% of the taxable value.",
          "A transporter that opted for forward charge adds GST itself: 5% without input tax credit, or 18% with full input tax credit since 22 September 2025.",
          "Show freight, detention and other charges as separate lines, list the LRs covered, and state the balance due and the due date."
        ]
      },
      { type: "download", href: FREIGHT_BILL_DOWNLOAD, label: "Download the free freight bill (Excel)", pdf: FREIGHT_BILL_PDF },
      { type: "h2", id: "what-is-a-freight-bill", text: "What is a freight bill?" },
      {
        type: "p",
        text: "The LR is the receipt and contract for one load; the freight bill is the invoice that asks the customer to pay for it. A transporter usually raises it after the signed POD is back, either for one LR or for all the LRs to a regular party in a period, such as a monthly bill for \"to be billed\" customers."
      },
      { type: "h2", id: "fields", text: "What should a freight bill contain?" },
      {
        type: "p",
        text: "Under GST, a goods transport agency's tax invoice must carry the normal invoice details under CGST rule 46 and, under rule 54(3), the consignment details:"
      },
      {
        type: "ul",
        items: [
          "Bill number in one series for the financial year, and the date",
          "Your name, address and GSTIN, and the customer's name, address and GSTIN",
          "Place of supply, which decides CGST + SGST or IGST",
          "The LR numbers and dates covered, and the vehicle number",
          "Consignor and consignee, origin and destination, description of goods and gross weight",
          "Freight and any other charges, and the taxable value",
          "Who is liable to pay the GST, with that party's GSTIN, and whether GST is payable on reverse charge",
          "If you charge GST yourself: the rate and the amount of CGST and SGST, or IGST",
          "Your signature or digital signature"
        ]
      },
      { type: "h2", id: "freight-bill-template", text: "Free freight bill format (template)" },
      {
        type: "p",
        text: "Here is the freight bill as it prints on one A4 page. Download the Excel file to fill in on a computer, or the PDF to print:"
      },
      {
        type: "image",
        src: FREIGHT_BILL_IMAGE,
        ...TEMPLATE_IMAGE_SIZE,
        alt: "Printable freight bill format on an A4 page, with fields for bill number, LR numbers covered, vehicle number, freight, detention, taxable value, GST and balance due",
        caption: "Freight bill format for transporters, printable on A4"
      },
      { type: "download", href: FREIGHT_BILL_DOWNLOAD, label: "Download Excel template", pdf: FREIGHT_BILL_PDF },
      {
        type: "nextStep",
        heading: "Typing freight bills by hand?",
        text: "If you run your own vehicles, ZUGEE Fleet raises GST bills for completed trips today, from the trip record, with your business and customer details on the invoice. Zugetics, the transport management software ZUGEE is building to bill freight from LRs, is not available yet.",
        links: [
          { href: "/fleet-management-software", text: "See ZUGEE Fleet" },
          { href: "/transport-management-software", text: "Zugetics: ask for early access" }
        ],
        whatsappDemo: { product: "ZUGEE Fleet", page: "freight bill format" }
      },
      { type: "p", text: "Or copy the fields straight into Excel or Google Sheets:" },
      { type: "template", caption: "Freight bill format", columns: ["Field", "Entry"], rows: FREIGHT_BILL_FIELDS },
      { type: "h2", id: "freight-bill-sample", text: "Freight bill sample (filled in)" },
      {
        type: "p",
        text: "The bill for the Salem to Chennai load in our LR guide, with one day of detention, raised to the consignee, a registered business that pays the GST under reverse charge:"
      },
      {
        type: "table",
        caption: "Sample freight bill for a Salem to Chennai load",
        columns: ["Field", "Entry (example)"],
        rows: FREIGHT_BILL_SAMPLE_ROWS,
        note: "Example figures for illustration. The vehicle number and parties are placeholders."
      },
      { type: "h2", id: "gst-on-freight-bill", text: "How is GST shown on a freight bill?" },
      {
        type: "p",
        text: "It depends on whether you bill under reverse charge or have opted to charge GST yourself (forward charge). For the same ₹25,500 bill within Tamil Nadu:"
      },
      {
        type: "table",
        caption: "GST on a ₹25,500 freight bill within one state",
        columns: ["How you bill", "GST on the bill", "Bill total"],
        rows: [
          { cells: ["Reverse charge (customer pays 5%)", "Nil; the customer pays ₹1,275", "₹25,500"] },
          { cells: ["Forward charge at 5%, no input tax credit", "CGST ₹637.50 + SGST ₹637.50", "₹26,775"] },
          { cells: ["Forward charge at 18%, with input tax credit", "CGST ₹2,295 + SGST ₹2,295", "₹30,090"] }
        ],
        note: "Between states, charge IGST at the full rate instead of CGST + SGST. Check your case with your CA."
      },
      {
        type: "ul",
        items: [
          "Reverse charge applies when the customer is a factory, a society or co-operative, a GST-registered person, a body corporate, a partnership firm or association of persons, or a casual taxable person. Write \"GST payable by the recipient under reverse charge\" on the bill.",
          "To charge GST yourself, you file a declaration (Annexure V) between 1 January and 31 March for the next financial year. The 18% with input tax credit option replaced the earlier 12% from 22 September 2025.",
          "Some freight is exempt, such as freight for agricultural produce, milk, salt and food grains, and small consignments up to ₹1,500 (or ₹750 for a single consignee)."
        ]
      },
      { type: "link", href: "/blog/lr-format", text: "LR format: the GST rules for transporters in detail" },
      { type: "h2", id: "freight-bill-vs-lr", text: "Is a freight bill the same as an LR?" },
      {
        type: "p",
        text: "No. The LR is issued when you take the goods, and travels with them; it is the receipt, the contract and, once signed, the proof of delivery. The freight bill is the invoice you raise to be paid, usually after the POD, and it lists the LRs it covers. GST rule 54(3) allows a transporter's document to serve as the tax invoice if it has all the required details, so some transporters bill on the LR itself; most raise a separate bill, especially for monthly billing."
      },
      {
        type: "mistakes",
        items: [
          { title: "Leaving out who pays the GST.", text: "Without \"payable by the recipient under reverse charge\" and the customer's GSTIN, the customer's accountant may hold the bill." },
          { title: "Not listing the LR numbers.", text: "The customer matches each bill to its LRs and PODs. A bill without them waits in their in-tray." },
          { title: "One lump sum for everything.", text: "Show freight, detention and loading as separate lines, as on the LR, so the customer can check each one." },
          { title: "Charging GST you have not opted for.", text: "Forward charge needs the Annexure V declaration filed in advance. Without it, freight to business customers is under reverse charge." },
          { title: "Billing late.", text: "Raise the bill as soon as the signed POD is back, and chase overdue bills weekly." }
        ]
      },
      { type: "link", href: "/blog/e-way-bill-for-transporters", text: "E-way bill for transporters: rules, validity and common mistakes" },
      { type: "link", href: "/blog/how-to-manage-transport-business", text: "How to manage a transport business: the complete guide" },
      { type: "link", href: "/transport-management-software", text: "Zugetics: see the demo and ask for early access" },
      {
        type: "faq",
        id: "faq",
        text: "Freight bill format: common questions",
        items: [
          {
            q: "What is a freight bill in transport?",
            a: "The transporter's tax invoice to its customer for carrying goods. It lists the LRs covered, the freight and other charges, the taxable value, who pays the GST, and the balance due."
          },
          {
            q: "What details are needed on a freight bill under GST?",
            a: "The invoice details of CGST rule 46 (bill number, date, your and the customer's GSTIN, place of supply, taxable value, tax) and the consignment details of rule 54(3): gross weight, consignor and consignee, vehicle number, goods, origin, destination and the GSTIN of the person liable to pay the GST."
          },
          {
            q: "What is the GST rate on a freight bill?",
            a: "Under reverse charge, the customer pays 5%. A transporter that has opted for forward charge charges 5% without input tax credit, or 18% with full input tax credit since 22 September 2025. Some freight is exempt."
          },
          {
            q: "Can the LR be used as the freight bill?",
            a: "Yes, if it carries all the details a tax invoice needs; GST rule 54(3) allows a transporter's document in place of a tax invoice. Most transporters still raise a separate freight bill, especially for monthly billing to regular parties."
          },
          {
            q: "When should a freight bill be raised?",
            a: "Usually as soon as the signed POD comes back, either for one LR or for all LRs to a regular party in the billing period."
          }
        ]
      },
      {
        type: "sources",
        text: "Sources",
        items: [
          { label: "CBIC: CGST Rules, rule 46 (tax invoice)", href: "https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule46_v1.00.html" },
          { label: "CBIC: CGST Rules, rule 54 (tax invoice in special cases)", href: "https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule54_v1.00.html" },
          { label: "Notification 15/2025-Central Tax (Rate): GTA forward charge at 18% with input tax credit, from 22 September 2025", href: "https://bcasonline.org/wp-content/uploads/2025/09/No.15-2025-Central-Tax-Rate.pdf" },
          { label: "PIB: GST rate rationalisation FAQs (goods transport agency at 5% or 18%)", href: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2163560" }
        ]
      }
    ]
  },
  {
    // Zugetics cluster (2026-12-20): "e-way bill for transporters", "waybill on closed tripsheet". Every
    // rule is from official text (sources block): CGST rule 138 as amended (state GST copy, since CBIC's
    // own rules page still shows the 2017 draft), the CBIC e-way bill FAQ, the GSTN advisory of 17 Dec
    // 2024, and CGST Act sections 122 and 129. Left out because unconfirmed: state intra-state limits,
    // the proposed "EWB closure" (on hold), a 13-digit EWB number, rule 138E blocking. E-way bill
    // generation in Zugetics is PLANNED (lib/zugetics.js plannedIntegrations) and said so.
    slug: "e-way-bill-for-transporters",
    published: true,
    title: "E-Way Bill for Transporters: Rules, Validity and Mistakes",
    h1: "E-Way Bill for Transporters: When It Is Needed, Validity and Common Mistakes",
    description:
      "E-way bill rules for Indian transporters: when it is needed, Part A and Part B, validity per 200 km, vehicle change, LR and trip sheet, and penalties.",
    category: "Fleet & Transport",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-20",
    dateModified: "2026-12-20",
    ogImage: "/og/blog-e-way-bill-for-transporters.jpg",
    relatedProductSlug: "fleet-management-software",
    cta: {
      heading: "Run your own vehicles today",
      textAfterProductName: "keeps your vehicles, drivers, bookings, trips, maintenance and billing in one system.",
      button: "See ZUGEE Fleet"
    },
    zugeticsCta: {
      heading: "LRs, lorry hire and freight bills in one place: Zugetics is coming soon",
      text: "Zugetics, the transport management software ZUGEE is building, is planned to keep each load's LR, lorry and bill together, with e-way bill generation planned too. It is not available yet. Try the demo and ask for early access on WhatsApp."
    },
    blocks: [
      {
        type: "p",
        text: "An e-way bill is needed when goods worth more than ₹50,000 move by road, counting the invoice value including GST. It is generated on the GST e-way bill portal in two parts: Part A with the invoice details, usually filled by the consignor, and Part B with the vehicle number or the LR number, which makes it valid for the road. It is valid for one day for every 200 km, and Part B must be updated before the goods move to another vehicle."
      },
      {
        type: "p",
        text: "This guide explains the rules a transporter deals with every day: when an e-way bill is needed and who generates it, Part A and Part B, validity and extensions, vehicle changes, how it relates to the LR and trip sheet, the 2025 changes, and the penalties."
      },
      {
        type: "summary",
        items: [
          "Needed when a consignment worth more than ₹50,000 (invoice value including GST) moves; exempt goods on the invoice are left out of the value.",
          "Part A holds the invoice details; Part B holds the vehicle number or the LR (transport document) number. Without Part B it is not valid for road movement.",
          "The consignor or consignee generates it; when goods are handed to a transporter, the transporter can generate it from Part A, and must in some cases.",
          "Valid for one day up to 200 km, and one more day for every 200 km or part after that; each day ends at midnight.",
          "Moving goods without a valid e-way bill can lead to detention of the goods and vehicle and a penalty of up to 200% of the tax."
        ]
      },
      { type: "h2", id: "when-is-it-needed", text: "When is an e-way bill needed?" },
      {
        type: "p",
        text: "Under CGST rule 138, a registered person moving goods with a consignment value above ₹50,000 needs an e-way bill, whether the movement is a sale, a return or any other movement. The value is the value on the invoice, bill of supply or delivery challan, including CGST, SGST or UTGST, IGST and cess. If one invoice has both exempt and taxable goods, the exempt goods are left out."
      },
      {
        type: "ul",
        items: [
          "Inter-state movement of goods for job work, and of handicraft goods, needs an e-way bill whatever the value.",
          "For movement within a state, that state's own GST rules apply and its limit can differ, so check your state's rule for local loads.",
          "Below ₹50,000, an e-way bill can be generated voluntarily."
        ]
      },
      {
        type: "p",
        text: "No e-way bill is needed for, among others: goods carried by a non-motorised conveyance; empty cargo containers; goods moved up to 20 km to or from a weighbridge with a delivery challan; LPG for households and kerosene under PDS; used personal and household effects; and petrol, diesel, crude, natural gas, aviation fuel and liquor. Many unprocessed farm and food goods are exempt under the GST rate notifications; check the exact goods before relying on this."
      },
      { type: "h2", id: "who-generates", text: "Who generates the e-way bill: consignor or transporter?" },
      {
        type: "ul",
        items: [
          "When the consignor or consignee moves the goods in its own or a hired vehicle, it generates the e-way bill and fills Part B itself.",
          "When the goods are handed to a transporter, the registered person fills Part A, and the transporter completes Part B and generates the e-way bill. The registered person can also authorise the transporter to fill Part A.",
          "If neither the consignor nor the consignee has generated one and the total value of goods in the vehicle is above ₹50,000, the rule requires the transporter to generate it from the invoice, bill of supply or challan.",
          "A transporter without GST registration enrols on the e-way bill portal and gets a 15-digit Transporter ID (TRANSIN) to share with its customers. A PAN is enough to enrol."
        ]
      },
      { type: "h2", id: "part-a-part-b", text: "What is Part A and Part B of the e-way bill?" },
      {
        type: "table",
        caption: "The two parts of an e-way bill",
        align: "left",
        columns: ["", "Part A", "Part B"],
        rows: [
          { cells: ["Contains", "Invoice or challan details: GSTINs, place of delivery, document number and date, value, HSN and reason for movement", "Transport details: the vehicle number for road, or the transport document number (the LR number)"] },
          { cells: ["Usually filled by", "The consignor or consignee, or a transporter it authorises", "Whoever moves the goods, usually the transporter"] },
          { cells: ["Without the other part", "Only a Part-A slip; its number can be completed with Part B within 15 days", "Not possible: Part B completes the e-way bill"] }
        ]
      },
      {
        type: "p",
        text: "One exception: within the same state, when goods move up to 50 km from the consignor's place of business to the transporter's place of business for further transport, Part B can be left blank for that first leg. Likewise, when goods move up to 50 km from the transporter's place to the consignee's place for final delivery, a change of vehicle need not be updated."
      },
      diagramBlock(DIAGRAMS.eWayBill),
      { type: "h2", id: "validity", text: "How long is an e-way bill valid?" },
      {
        type: "table",
        caption: "E-way bill validity for normal cargo (since 1 January 2021)",
        columns: ["Distance", "Validity"],
        rows: [
          { cells: ["Up to 200 km", "1 day"] },
          { cells: ["201 to 400 km", "2 days"] },
          { cells: ["401 to 600 km", "3 days"] },
          { cells: ["Each further 200 km or part of it", "1 more day"] }
        ],
        note: "Over-dimensional cargo, and multimodal movement that includes a ship, get one day for every 20 km instead."
      },
      {
        type: "ul",
        items: [
          "Validity starts when Part B is first entered, and each \"day\" ends at midnight of the day after the date of generation.",
          "If the goods cannot reach in time, because of an accident, a natural calamity, law and order trouble or a transhipment delay, the transporter carrying them can extend the validity after updating Part B, within eight hours of expiry.",
          "From 1 January 2025, an e-way bill can be extended only up to 360 days from when it was first generated."
        ]
      },
      {
        type: "p",
        text: "Worked example: a load from Salem to Chennai of about 340 km gets 2 days. An e-way bill generated at 3 pm on 10 March is valid until midnight at the end of 11 March, the first day, plus one more day, until midnight at the end of 12 March."
      },
      { type: "h2", id: "vehicle-change", text: "What if the goods move to another vehicle?" },
      {
        type: "ul",
        items: [
          "Before the goods are moved to another vehicle, Part B must be updated with the new vehicle number. Part B can be updated as often as needed, for example after a breakdown or at transhipment.",
          "The e-way bill can be assigned to another registered or enrolled transporter, who then updates Part B.",
          "When one lorry carries several consignments, the transporter can generate a consolidated e-way bill (form EWB-02) listing all of them before the movement. Each e-way bill inside keeps its own validity."
        ]
      },
      { type: "h2", id: "cancel-or-reject", text: "Can an e-way bill be cancelled or rejected?" },
      {
        type: "p",
        text: "An e-way bill can be cancelled within 24 hours of generation if the goods were not moved, or not moved as described, but not after it has been verified in transit. The other party to the transaction can accept or reject it; if they do nothing within 72 hours, or by the time the goods are delivered if that is sooner, it is treated as accepted."
      },
      { type: "h2", id: "lr-trip-sheet", text: "How is the e-way bill linked to the LR and the trip sheet?" },
      {
        type: "p",
        text: "The LR is the transport document for road: its number and date go into Part B. The trip sheet is your own record of the vehicle's trip and has no legal link to the e-way bill. Closing a trip sheet does not close an e-way bill, and there is no step to close it on delivery: the e-way bill simply runs until its validity ends. Goods waiting in your godown before delivery must still be covered by a valid e-way bill, so watch the validity of loads that stay overnight."
      },
      { type: "link", href: "/blog/lr-format", text: "LR format: free lorry receipt template and sample" },
      { type: "link", href: "/blog/trip-sheet-format", text: "Trip sheet format: free template for truck, taxi and bus" },
      { type: "h2", id: "changes-2025", text: "What changed in the e-way bill system in 2025?" },
      {
        type: "ul",
        items: [
          "From 1 January 2025, an e-way bill cannot be generated for an invoice or document dated more than 180 days earlier.",
          "From 1 January 2025, the total validity, including extensions, is capped at 360 days from generation.",
          "Multi-factor authentication for logging in to the e-way bill portal became compulsory in stages: from 1 January 2025 for taxpayers with turnover above ₹20 crore, 1 February 2025 above ₹5 crore, and 1 April 2025 for everyone else.",
          "From 11 February 2025, unregistered persons can enrol on the portal (form ENR-03) to generate e-way bills."
        ]
      },
      { type: "h2", id: "penalties", text: "What is the penalty for moving goods without an e-way bill?" },
      {
        type: "ul",
        items: [
          "Under section 129 of the CGST Act, goods and the vehicle can be detained. If the owner of the goods comes forward, the penalty is 200% of the tax payable; if not, it is the higher of 50% of the goods' value or 200% of the tax. Lower limits apply to exempt goods.",
          "A vehicle used only to carry the goods can be released on payment of the penalty or ₹1 lakh, whichever is less.",
          "Under section 122, transporting taxable goods without the required documents attracts a penalty of ₹10,000 or the tax evaded, whichever is higher."
        ]
      },
      {
        type: "mistakes",
        items: [
          { title: "Moving without Part B.", text: "A Part-A slip is not an e-way bill. Without the vehicle or LR number in Part B, the goods are not covered on the road." },
          { title: "Changing the lorry without updating Part B.", text: "After a breakdown or transhipment, update the new vehicle number before the goods move." },
          { title: "Letting validity lapse in the godown.", text: "Goods held overnight or over a weekend still need a valid e-way bill. Extend it within eight hours of expiry if delivery is delayed." },
          { title: "Counting the value without GST.", text: "The ₹50,000 limit is on the invoice value including GST and cess, less any exempt goods." },
          { title: "Generating for an old invoice.", text: "Since 2025 the portal will not accept documents more than 180 days old." }
        ]
      },
      {
        type: "p",
        text: "This guide is general information based on the CGST Act and rules as published. It is not tax advice. State rules for movement within a state, and any later notifications, can change the details, so confirm your own case with a chartered accountant or GST practitioner."
      },
      { type: "link", href: "/blog/tds-on-lorry-hire", text: "TDS on lorry hire: rates, limits and the 10-lorry rule" },
      { type: "link", href: "/blog/freight-bill-format", text: "Freight bill format: free Excel and PDF template with GST" },
      { type: "link", href: "/blog/how-to-manage-transport-business", text: "How to manage a transport business: the complete guide" },
      { type: "link", href: "/transport-management-software", text: "Zugetics: see the demo and ask for early access" },
      {
        type: "faq",
        id: "faq",
        text: "E-way bill for transporters: common questions",
        items: [
          {
            q: "What is the limit for an e-way bill?",
            a: "₹50,000 consignment value, counting the invoice value including GST and cess and leaving out exempt goods. Inter-state job work and handicraft goods need one whatever the value, and states can set their own limits for movement within the state."
          },
          {
            q: "Who should generate the e-way bill, the consignor or the transporter?",
            a: "The consignor or consignee, when it moves the goods itself. When goods are handed to a transporter, the registered person fills Part A and the transporter completes Part B; if no one has generated it and the goods in the vehicle are worth more than ₹50,000, the transporter must."
          },
          {
            q: "How many days is an e-way bill valid?",
            a: "One day up to 200 km, and one more day for every further 200 km or part of it. Each day ends at midnight. Over-dimensional cargo gets one day per 20 km."
          },
          {
            q: "Can I change the vehicle on an e-way bill?",
            a: "Yes. Update Part B with the new vehicle number before the goods move to it. Part B can be updated as many times as needed."
          },
          {
            q: "Does closing a trip sheet close the e-way bill?",
            a: "No. The trip sheet is your internal record and has no link to the e-way bill. An e-way bill runs until its validity ends; it can only be cancelled within 24 hours of generation, and the other party can accept or reject it."
          }
        ]
      },
      {
        type: "sources",
        text: "Sources",
        items: [
          {
            label: "CGST rule 138 (e-way bill), consolidated text with amendments, published by the Chhattisgarh GST department",
            href: "https://cggst.com/uploads/document/1754393662-rule-cgst-138.pdf"
          },
          {
            label: "CBIC: e-way bill FAQs",
            href: "https://cbic-gst.gov.in/pdf/18062019-FAQs-EwayBill-Faq.pdf"
          },
          {
            label: "GSTN advisory on updates to the e-way bill and e-invoice systems (17 December 2024)",
            href: "https://www.mahagst.gov.in/public/uploads/gstnadvisory/1760530021_309.Advisory%20on%20Updates%20to%20E-Way%20Bill%20and%20E-Invoice%20Systems.pdf"
          },
          {
            label: "CBIC: CGST Act, section 129 (detention, seizure and release of goods and conveyances in transit)",
            href: "https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter19/section129_v1.00.html"
          },
          {
            label: "CBIC: CGST Act, section 122 (penalty for certain offences)",
            href: "https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter19/section122_v1.00.html"
          }
        ]
      }
    ]
  },
  {
    // Zugetics cluster (2026-12-19): "transport management software", "what is TMS". Zugetics is
    // Coming Soon: every mention says planned/being built, features are quoted from lib/zugetics.js
    // `planned`, and the CTA is the Zugetics early-access box (zugeticsCta), not a product for sale.
    // relatedProductSlug stays the live ZUGEE Fleet page (the blog's product link must be for sale).
    // SXO (audit 2027-01-01): Google tested this post at positions 45–88 for "transport management
    // system/software" (~350 impressions a month, 0 clicks), where the results are software directories
    // and global shipper TMS vendors. The post now names "system", explains the two meanings of TMS
    // (a shipper's freight-planning system vs a transporter's business software) and shows how a TMS
    // works, so it answers the informational searches instead of competing with directories.
    slug: "what-is-transport-management-software",
    published: true,
    title: "What Is a Transport Management System (TMS)? Meaning & Uses",
    h1: "What Is a Transport Management System (TMS)? Meaning, How It Works and Who Needs One",
    description:
      "What is a transport management system (TMS)? Its two meanings, how it works from booking to payment, TMS vs fleet software, and which transporters need one.",
    category: "Fleet & Transport",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-19",
    dateModified: "2027-01-01",
    ogImage: "/og/blog-what-is-transport-management-software.jpg",
    relatedProductSlug: "fleet-management-software",
    cta: {
      heading: "Run your own vehicles today",
      textAfterProductName: "keeps your vehicles, drivers, bookings, trips, maintenance and billing in one system.",
      button: "See ZUGEE Fleet"
    },
    zugeticsCta: {
      heading: "Zugetics: transport management software, coming soon",
      text: "ZUGEE is building Zugetics for transporters who issue LRs, hire market lorries and bill freight. It is not available yet. Try the demo with sample data and ask for early access on WhatsApp."
    },
    blocks: [
      {
        type: "p",
        text: "Transport management software (TMS) is software that runs the work of moving goods for customers: taking bookings, issuing LRs, assigning your own or a hired lorry, paying lorry owners, billing freight and collecting payments. Where fleet management software is built around your own vehicles, a TMS is built around the load, so it suits transporters and brokers who move goods in other people's lorries as well as their own."
      },
      {
        type: "p",
        text: "This guide explains what a TMS does, how it differs from fleet management and accounting software, and which transport businesses need one."
      },
      {
        type: "summary",
        items: [
          "A TMS manages loads from booking to payment: enquiries, quotes, LRs, lorry assignment, lorry hire, PODs, freight bills and collections.",
          "Fleet management software is built around your own vehicles (trips, maintenance, drivers); a TMS is built around the load, whoever's lorry carries it.",
          "Transporters who hire market lorries, brokers and commission agents, and part-load transporters gain most from a TMS.",
          "Many transport businesses need both: a TMS for loads and lorry hire, and vehicle records for their own fleet.",
          "Accounting software such as Tally keeps the books; a TMS holds the loads, LRs and lorry payments behind them."
        ]
      },
      { type: "h2", id: "what-it-does", text: "What does transport management software do?" },
      {
        type: "ul",
        items: [
          "Bookings: enquiries and confirmed loads in one list, with the rate quoted to each customer",
          "LRs: a lorry receipt (consignment note) for every load, numbered in one series",
          "Lorry assignment: your own lorry or a hired market lorry for each load",
          "Lorry hire: the hire agreed, the advance, deductions, TDS and the balance due to the lorry owner after POD",
          "PODs: the signed proof of delivery recorded against each LR",
          "Freight bills: bills raised against LRs, with part payments and what each party still owes",
          "Reports: profit by load, route and customer, including the margin on hired lorries"
        ]
      },
      { type: "h2", id: "two-meanings", text: "What does TMS mean: shipper's system or transporter's software?" },
      {
        type: "p",
        text: "\"Transport management system\" is used for two different kinds of software. In global logistics, a TMS usually means a shipper's system: a manufacturer or retailer uses it to plan shipments, choose carriers, book freight and check carriers' bills across many transport companies. For an Indian transporter, broker or fleet owner, a TMS means the software that runs the transport business itself: bookings, LRs, own and hired lorries, lorry owners' payments, freight bills and collections."
      },
      {
        type: "table",
        caption: "The two kinds of software called a transport management system",
        align: "left",
        columns: ["", "Shipper's TMS", "Transporter's TMS"],
        rows: [
          { cells: ["Used by", "Manufacturers, retailers and large shippers", "Transport companies, brokers, fleet owners"] },
          { cells: ["Main job", "Plan shipments and choose and pay carriers", "Run loads, lorries, lorry owners and freight billing"] },
          { cells: ["Works with", "Many transport companies", "The transporter's customers, own lorries and market lorries"] },
          { cells: ["Typical records", "Orders, shipments, carrier rates, freight audit", "Bookings, LRs, lorry hire, PODs, freight bills, dues"] }
        ],
        note: "This guide is about the transporter's kind. If you ship goods and hire transport companies, you are looking for a shipper's TMS."
      },
      { type: "h2", id: "how-a-tms-works", text: "How does a transport management system work?" },
      {
        type: "table",
        caption: "One load in a transporter's TMS, from booking to payment",
        align: "left",
        columns: ["Step", "What happens in the TMS", "What it replaces"],
        rows: [
          { cells: ["1. Booking", "The customer's load is entered with the route, goods, weight and the rate quoted.", "The booking diary or a WhatsApp message"] },
          { cells: ["2. LR", "An LR (consignment note) is issued in one numbered series, with the consignor, consignee and who pays the GST.", "The hand-written LR book"] },
          { cells: ["3. Lorry", "Your own lorry, or a market lorry hired for the load, with the hire, the advance and the driver.", "Calls to brokers and a lorry hire notebook"] },
          { cells: ["4. Delivery and POD", "The signed POD is recorded against the LR.", "Waiting for the driver to bring the papers"] },
          { cells: ["5. Lorry owner's balance", "For a hired lorry, the balance after the advance, deductions and TDS is worked out and paid.", "Arguments over what is still due"] },
          { cells: ["6. Freight bill and payment", "The freight bill is raised from the LRs and payments are recorded against it. Reports show the margin on each load.", "A billing sheet that never matches the LR book"] }
        ]
      },
      { type: "h2", id: "tms-vs-fleet", text: "What is the difference between a TMS and fleet management software?" },
      {
        type: "table",
        caption: "Transport management software vs fleet management software",
        align: "left",
        columns: ["", "Transport management software (TMS)", "Fleet management software"],
        rows: [
          { cells: ["Built around", "The load: booking, LR, POD, freight bill", "Your own vehicles: trips, maintenance, drivers"] },
          { cells: ["Hired lorries", "Core: hire, advance, TDS, balance to the owner", "Usually not covered"] },
          { cells: ["Typical user", "Transporters, brokers, part-load and parcel operators", "Businesses that run their own vehicles"] },
          { cells: ["Main question it answers", "Which loads made money, and who owes or is owed what?", "Which vehicles made money, and what is due for service?"] }
        ],
        note: "Some products cover both. Ask any vendor which of these they actually provide."
      },
      { type: "link", href: "/blog/what-is-fleet-management-software", text: "What is fleet management software?" },
      { type: "h2", id: "vs-accounting", text: "Is a TMS the same as accounting software?" },
      {
        type: "p",
        text: "No. Accounting software such as Tally keeps the books: ledgers, vouchers and GST returns. It does not know which LR a payment belongs to, which hired lorry carried a load, or how much balance is still due to a lorry owner after the POD came back. A TMS holds those operations, and its totals go into the accounts."
      },
      { type: "h2", id: "who-needs-it", text: "Who needs transport management software?" },
      {
        type: "ul",
        items: [
          "Transport companies that hire market lorries as well as running their own",
          "Lorry brokers and commission agents who book loads and arrange lorries",
          "Part-load and parcel transporters who combine many small consignments",
          "Transporters with several branches booking loads for each other"
        ]
      },
      {
        type: "p",
        text: "The usual sign: LR books, a lorry hire notebook and a billing sheet that never quite agree, lorry owners asking for balances nobody can confirm, and PODs that hold up bills for weeks."
      },
      { type: "h2", id: "features-to-look-for", text: "What features should a TMS have for Indian transporters?" },
      {
        type: "ul",
        items: [
          "LRs with the details GST rules expect on a consignment note",
          "Market lorry hire with advance, deductions, TDS on lorry hire and the owner's balance after POD",
          "Freight terms: paid, to pay and to be billed",
          "Freight bills against LRs, with part payments and dues by age",
          "Part loads: several consignments in one lorry, with the hire split",
          "Detention charges beyond the free time",
          "Works on a phone for the booking desk and the yard"
        ]
      },
      { type: "link", href: "/blog/lr-format", text: "LR format: free lorry receipt template" },
      { type: "link", href: "/blog/tds-on-lorry-hire", text: "TDS on lorry hire: rates, limits and the 10-lorry rule" },
      { type: "h2", id: "zugetics", text: "What is Zugetics?" },
      {
        type: "p",
        text: "Zugetics is the transport management software ZUGEE is building for Indian transporters. It is not available yet and has no launch date. It is planned to cover bookings and LRs, own and market lorries with advances, TDS on lorry hire and the owner's balance after POD, freight bills and collections, lorry costs, part loads and detention, and profit reports. An interactive demo with a made-up company and sample figures shows how it is planned to work."
      },
      { type: "link", href: "/transport-management-software", text: "Zugetics: see the demo and ask for early access" },
      { type: "link", href: "/blog/freight-bill-format", text: "Freight bill format: free Excel and PDF template with GST" },
      { type: "link", href: "/blog/how-to-manage-transport-business", text: "How to manage a transport business: the complete guide" },
      {
        type: "faq",
        id: "faq",
        text: "Transport management software: common questions",
        items: [
          {
            q: "What is a transport management system?",
            a: "Software that manages the movement of goods. For a shipper, it plans shipments and chooses and pays carriers. For a transporter, it runs the business: bookings, LRs, own and hired lorries, lorry owners' payments, freight bills and collections."
          },
          {
            q: "How does a TMS work?",
            a: "It follows each load from booking to payment in one record: the booking, the LR, the lorry (own or hired), the POD, the lorry owner's balance and the freight bill, with payments recorded against the bill."
          },
          {
            q: "What is TMS in transport?",
            a: "TMS stands for transport management software: software that manages loads from booking to payment, including LRs, lorry assignment, hired lorries, PODs, freight bills and collections."
          },
          {
            q: "What is the difference between TMS and fleet management software?",
            a: "A TMS is built around the load and covers hired lorries and freight billing. Fleet management software is built around your own vehicles and covers trips, maintenance and drivers. Many transporters need both."
          },
          {
            q: "Who uses transport management software?",
            a: "Transport companies that hire market lorries, lorry brokers and commission agents, part-load and parcel transporters, and transporters with several branches."
          },
          {
            q: "Can Tally do the work of a TMS?",
            a: "No. Tally keeps the accounts. It does not track LRs, which hired lorry carried a load, or the balance due to a lorry owner after POD. A TMS holds those, and its totals go into the accounts."
          },
          {
            q: "Is Zugetics available?",
            a: "Not yet. Zugetics is ZUGEE's transport management software, coming soon with no launch date. You can try the demo with sample data and ask for early access on WhatsApp."
          }
        ]
      }
    ]
  },
  {
    // Zugetics cluster (2026-12-19): "market lorry hire", "lorry hire memo", "lorry advance balance".
    // Common practice is worded as practice, not law; the only legal points (TDS, cash limit) repeat
    // the sourced TDS guide. Zugetics features quoted from lib/zugetics.js and called planned.
    slug: "market-lorry-hire",
    published: true,
    title: "Market Lorry Hire: How to Manage Hired Lorries and Payments",
    h1: "Market Lorry Hire: How to Manage Hired Lorries, Advances and Balances",
    description:
      "How to manage market lorry hire: fixing the hire, advance and balance, POD, deductions, TDS, broker commission and a hire register, for Indian transporters.",
    category: "Fleet & Transport",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-19",
    dateModified: "2026-12-19",
    ogImage: "/og/blog-market-lorry-hire.jpg",
    relatedProductSlug: "fleet-management-software",
    cta: {
      heading: "Run your own vehicles today",
      textAfterProductName: "keeps your vehicles, drivers, bookings, trips, maintenance and billing in one system.",
      button: "See ZUGEE Fleet"
    },
    zugeticsCta: {
      heading: "Lorry hire, advances and balances in one place: coming soon",
      text: "Zugetics, the transport management software ZUGEE is building, is planned to handle market lorry hire with advances, TDS and the owner's balance after POD. It is not available yet. Try the demo and ask for early access on WhatsApp."
    },
    blocks: [
      {
        type: "p",
        text: "Managing market lorry hire well comes down to five things: agree the hire, advance and balance in writing before loading, pay the balance only against a signed POD, record any deductions with a reason, deduct TDS where it applies, and keep one register of every hired lorry and what is still owed. Most disputes with lorry owners come from a missing one of these, not from the rate itself."
      },
      {
        type: "p",
        text: "This guide walks through a hired-lorry load from booking to final payment, with the records that keep both you and the lorry owner clear on what is due."
      },
      {
        type: "summary",
        items: [
          "Agree the lorry hire, the advance at loading and the balance after delivery in writing, in a hire memo or challan.",
          "Pay the balance only against the signed POD, and record any deductions for shortage, damage or delay with the reason.",
          "Collect the lorry owner's PAN and, where it applies, their declaration of owning ten or less goods carriages, before the first payment.",
          "Keep commission to brokers separate from lorry hire: they have different TDS rates and limits.",
          "Keep a lorry hire register: one line per hired lorry with hire, advance, deductions, TDS, balance paid and balance due."
        ]
      },
      { type: "h2", id: "what-is-market-lorry-hire", text: "What is market lorry hire?" },
      {
        type: "p",
        text: "When a transporter's own lorries are busy, or a load needs a vehicle it does not have, it hires a lorry from another owner for that load. That is a market lorry, and the amount paid to its owner is the lorry hire. The transporter still issues the LR to its customer and bills the freight; the margin is the difference between the freight and the lorry hire, less the transporter's own costs."
      },
      { type: "h2", id: "fix-the-hire", text: "How do you fix the hire with a lorry owner?" },
      {
        type: "ul",
        items: [
          "Agree the lorry hire for the load, and what it includes: loading, unloading, tolls and any halting",
          "Agree the advance paid at loading and when the balance is paid",
          "Agree the free time at loading and unloading, and the detention rate beyond it",
          "Note the lorry number, the driver's name and mobile, and the owner's name, PAN and bank details",
          "Put it on a hire memo or challan signed by the owner or driver, with the LR number it carries"
        ]
      },
      { type: "h2", id: "advance-and-balance", text: "How should advance and balance be paid?" },
      {
        type: "p",
        text: "Pay the advance at loading, against the hire memo, so the driver has money for diesel and tolls. Pay the balance only after the signed POD reaches you, because the POD is what you bill your customer against. Pay by bank transfer, UPI or cheque: a cash payment for plying or hiring goods carriages above ₹35,000 to one person in a day can be disallowed as an expense."
      },
      { type: "h2", id: "deductions", text: "What deductions can be made from lorry hire?" },
      {
        type: "ul",
        items: [
          "Shortage or damage to the goods, as recorded on the POD",
          "Late delivery, if a penalty was agreed in the hire memo",
          "Advances, diesel or cash given to the driver on the way",
          "TDS, where it applies"
        ]
      },
      {
        type: "p",
        text: "Write each deduction against the hire with its reason and the document behind it, such as the POD remark. Deductions agreed before loading and recorded on paper are the ones lorry owners accept without a dispute."
      },
      { type: "h2", id: "tds-on-hire", text: "Do you deduct TDS from lorry hire?" },
      {
        type: "p",
        text: "Often yes. From 1 April 2026, TDS on lorry hire is under section 393 of the Income-tax Act, 2025: 1% for an individual or HUF owner and 2% for others, once one payment is over ₹30,000 or the year's total over ₹1,00,000, and 20% without a PAN. There is no TDS if the owner has ten or less goods carriages, gives you a declaration with PAN, and you report the payment."
      },
      { type: "link", href: "/blog/tds-on-lorry-hire", text: "TDS on lorry hire: rates, limits and the 10-lorry rule" },
      { type: "h2", id: "broker-commission", text: "How do you handle broker commission on hired lorries?" },
      {
        type: "p",
        text: "If a broker arranged the lorry or the load, show the broker's commission separately from the lorry hire. Commission is brokerage, not lorry hire, so it has its own TDS rate and limit (2% once the commission to that person is over ₹20,000 in the tax year). Mixing the two on one line makes both the TDS and the lorry owner's balance wrong."
      },
      { type: "h2", id: "hire-register", text: "What should a lorry hire register record?" },
      {
        type: "table",
        caption: "Columns for a lorry hire register (one line per hired lorry)",
        align: "left",
        columns: ["Column", "What to write"],
        rows: [
          { cells: ["Date and LR no.", "The loading date and the LR the lorry carries"] },
          { cells: ["Lorry no. and owner", "Vehicle number, owner's name and PAN"] },
          { cells: ["Route", "From and to"] },
          { cells: ["Hire agreed", "The lorry hire in the hire memo"] },
          { cells: ["Advance paid", "Amount, date and mode"] },
          { cells: ["Deductions", "Amount and reason (shortage, damage, delay, driver advance)"] },
          { cells: ["TDS", "Amount deducted, or \"declaration\" if none"] },
          { cells: ["POD received", "Date the signed POD reached you"] },
          { cells: ["Balance paid", "Amount, date and mode"] },
          { cells: ["Balance due", "What is still owed to the owner"] }
        ]
      },
      {
        type: "mistakes",
        items: [
          { title: "Agreeing the hire only on the phone.", text: "Without a hire memo, the advance, balance and detention terms become one word against another." },
          { title: "Paying the full balance before the POD.", text: "If the POD shows a shortage or damage, there is nothing left to deduct it from." },
          { title: "Deductions without a reason on paper.", text: "An unexplained cut from the balance is the most common cause of disputes with lorry owners." },
          { title: "Paying without a PAN.", text: "No PAN means 20% TDS. Collect it, and the 10-lorry declaration where it applies, before the first payment." },
          { title: "Mixing commission into lorry hire.", text: "They have different TDS rules. Keep them as separate lines." }
        ]
      },
      { type: "link", href: "/blog/what-is-transport-management-software", text: "What is transport management software (TMS)?" },
      { type: "link", href: "/blog/e-way-bill-for-transporters", text: "E-way bill for transporters: rules, validity and common mistakes" },
      { type: "link", href: "/blog/freight-bill-format", text: "Freight bill format: free Excel and PDF template with GST" },
      { type: "link", href: "/blog/how-to-manage-transport-business", text: "How to manage a transport business: the complete guide" },
      { type: "link", href: "/transport-management-software", text: "Zugetics: see the demo and ask for early access" },
      {
        type: "faq",
        id: "faq",
        text: "Market lorry hire: common questions",
        items: [
          {
            q: "What is a market lorry?",
            a: "A lorry hired from another owner for a load, when the transporter's own lorries are busy or it has no suitable vehicle. The amount paid to the owner is the lorry hire."
          },
          {
            q: "When should the balance lorry hire be paid?",
            a: "After the signed POD reaches you, so that any shortage or damage recorded at delivery can be deducted, and because the POD is what you bill your customer against."
          },
          {
            q: "Is TDS deducted on lorry hire?",
            a: "Often yes: 1% for an individual or HUF owner and 2% for others once one payment is over ₹30,000 or the year's total over ₹1,00,000. No TDS if the owner has ten or less goods carriages and gives a declaration with PAN."
          },
          {
            q: "Can lorry hire be paid in cash?",
            a: "Up to ₹35,000 to one person in a day for plying or hiring goods carriages. Above that, pay by bank transfer, UPI or cheque, or the expense can be disallowed."
          },
          {
            q: "What is a lorry hire memo?",
            a: "A note or challan, signed by the lorry owner or driver, that records the lorry number, route, LR number, the hire agreed, the advance paid and the terms for the balance and detention."
          }
        ]
      }
    ]
  },
  {
    // Transport cluster, "Cost" page (2026-12-19). NO amounts anywhere: ZUGEE publishes no prices
    // (lib/site-content.js), and market price ranges are not backed by data we hold. The page explains
    // what drives cost and how to compare quotes. ZUGEE's model is stated exactly as the site states it:
    // one-time setup fee per product + subscription by product, users and branches; Starter (1 branch,
    // up to 5 users) and Growth (multiple branches, up to 20 users) from lib/pricing.js; "No hidden AMC
    // charges and 1-click data export anytime" from lib/plan-content.js.
    slug: "fleet-management-software-cost",
    published: true,
    title: "How Much Does Fleet Management Software Cost in India?",
    h1: "How Much Does Fleet Management Software Cost in India?",
    description:
      "What does fleet management software cost? What drives the price (setup, users, branches, GPS devices), hidden costs to check, and how to compare quotes.",
    category: "Fleet & Transport",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-19",
    dateModified: "2026-12-19",
    ogImage: "/og/blog-fleet-management-software-cost.jpg",
    relatedProductSlug: "fleet-management-software",
    cta: {
      heading: "Get a clear quote for your fleet",
      textAfterProductName:
        "is priced on a one-time setup fee plus a subscription based on your users and branches. Tell us about your fleet on a short call and we send a written quote before you decide.",
      button: "Book a pricing call"
    },
    blocks: [
      {
        type: "p",
        text: "The cost of fleet management software depends on four things: which kind of software it is, how many users and branches you have, how much setup and data migration are included, and what you pay every year after that. GPS tracking is usually priced per vehicle and needs a device in each one; management software for bookings, trips and billing is usually priced by users or branches. Because vendors price so differently, compare quotes on the total for your first year, not on the headline number."
      },
      {
        type: "p",
        text: "This guide explains what drives the price, the pricing models you will meet, the costs vendors often leave out of the first quote, and how to compare quotes fairly. It gives no price list: prices change and depend on your fleet, so ask each vendor for a written quote."
      },
      {
        type: "summary",
        items: [
          "Cost depends on the kind of software (GPS tracking or management), users and branches, setup and data migration, and support.",
          "GPS tracking is usually priced per vehicle per month, plus a device and its installation for each vehicle.",
          "Management software is usually a subscription by users or branches, sometimes with a one-time setup fee.",
          "Check for costs left out of the first quote: devices, SIMs, extra users, data migration, training, customisation, AMC and price rises at renewal.",
          "Compare quotes on the total for the first year, including setup, for the same number of users, branches and vehicles."
        ]
      },
      { type: "h2", id: "what-drives-the-cost", text: "What decides the cost of fleet management software?" },
      {
        type: "ul",
        items: [
          "The kind of software: GPS tracking needs hardware in every vehicle; management software for bookings, trips, maintenance and billing usually does not",
          "Number of users: office staff, managers and drivers who log in",
          "Number of branches or locations",
          "Modules: some vendors charge extra for billing, maintenance, reports or a driver app",
          "Setup: configuration, bringing your existing data across from Excel or Tally, and training your staff",
          "Support: what is included, how you reach them, and whether it costs extra each year"
        ]
      },
      { type: "h2", id: "pricing-models", text: "How is fleet management software priced?" },
      {
        type: "table",
        caption: "Common pricing models for fleet software",
        align: "left",
        columns: ["Model", "How it works", "Watch for"],
        rows: [
          { cells: ["Per vehicle per month", "Common for GPS tracking: a monthly fee for each vehicle tracked", "Device cost, installation and SIM data are often extra"] },
          { cells: ["Per user or per branch subscription", "Common for management software: a monthly or yearly fee for the users or branches you need", "What happens to the price when you add users or a branch"] },
          { cells: ["Setup fee plus subscription", "A one-time fee for setup, data migration and training, then a subscription", "Exactly what the setup covers"] },
          { cells: ["One-time licence plus AMC", "A large first payment, then a yearly maintenance charge (AMC)", "The AMC, and whether updates are included"] },
          { cells: ["Free or freemium", "Free for a few vehicles or users, paid beyond that", "Limits, missing features and who owns your data"] }
        ]
      },
      { type: "h2", id: "hidden-costs", text: "What costs are often left out of a fleet software quote?" },
      {
        type: "mistakes",
        items: [
          { title: "GPS devices and installation.", text: "For tracking, each vehicle needs a device, fitting and often a SIM with a data plan. Ask whether these are in the monthly fee." },
          { title: "Extra users.", text: "A quote for three users can double when the drivers and branch staff are added. Price it for everyone who will log in." },
          { title: "Data migration and training.", text: "Moving your vehicles, drivers, customers and pending bills across, and training your staff, may be charged separately or not offered at all." },
          { title: "Customisation.", text: "Changes to forms, reports or bills to fit how you work are often quoted per change." },
          { title: "AMC and renewal increases.", text: "Ask for the yearly charge after the first year in writing, and how much it can rise at renewal." },
          { title: "Getting your data out.", text: "Ask how you export your data if you stop using the software, and whether that costs anything." }
        ]
      },
      { type: "h2", id: "compare-quotes", text: "How do you compare fleet software quotes fairly?" },
      {
        type: "ul",
        items: [
          "Ask every vendor to quote the same thing: the same number of users, branches and vehicles, and the modules you actually need",
          "Add up the first-year total: setup, subscription or licence, devices, training and support",
          "Then the yearly cost from the second year, including any AMC",
          "Get it in writing, with what is not included",
          "Ask for a demo with your own kind of trips before you pay"
        ]
      },
      { type: "link", href: "/blog/fleet-management-software-buyers-guide", text: "How to choose fleet management software: a buyer's guide" },
      { type: "h2", id: "how-zugee-prices", text: "How is ZUGEE Fleet priced?" },
      {
        type: "p",
        text: "ZUGEE Fleet is management software, not GPS tracking, so there is no device to buy. You pay a one-time setup fee, which covers setting it up for your business, bringing your existing data across from Excel or Tally, and training your staff. After that you pay a subscription based on the number of users and branches. The Starter plan is for one branch with up to 5 users; the Growth plan is for several branches with up to 20 users; larger businesses get a custom quote. There are no hidden AMC charges, and you can export your data at any time."
      },
      {
        type: "p",
        text: "We share the exact figure on a short pricing call, after understanding your fleet, and send it in writing before you decide."
      },
      { type: "link", href: "/fleet-management-software", text: "ZUGEE Fleet: fleet management software for Indian transport businesses" },
      { type: "h2", id: "is-it-worth-it", text: "Is fleet management software worth the cost?" },
      {
        type: "p",
        text: "Weigh it against what the current way of working loses: trips that are carried but never billed, services missed until a vehicle breaks down on a trip, document renewals that lapse, and the hours spent each month rebuilding reports from several sheets. If one of those happens even occasionally in your business, it is worth putting a number on it before you compare it with a quote."
      },
      { type: "link", href: "/blog/how-to-manage-transport-business", text: "How to manage a transport business: the complete guide" },
      { type: "link", href: "/blog/excel-vs-fleet-management-software", text: "Excel vs fleet management software: when to switch" },
      {
        type: "faq",
        id: "faq",
        text: "Fleet software cost: common questions",
        items: [
          {
            q: "How much does fleet management software cost in India?",
            a: "It depends on the kind of software and your fleet. GPS tracking is usually priced per vehicle per month plus a device for each vehicle; management software is usually a subscription by users or branches, sometimes with a one-time setup fee. Compare quotes on the first-year total for the same users, branches and vehicles."
          },
          {
            q: "Why do fleet software prices vary so much?",
            a: "Vendors price different things: per vehicle or per user, with or without devices, setup, data migration, training, support and AMC. Two quotes are only comparable when they cover the same items for the same fleet."
          },
          {
            q: "Is there a one-time cost for fleet management software?",
            a: "Often yes: a setup fee for configuration, data migration and training, or a licence fee for installed software. GPS tracking also needs a device and installation for each vehicle."
          },
          {
            q: "Do I need GPS devices for fleet management software?",
            a: "Only for GPS tracking. Fleet management software for bookings, trips, maintenance and billing works from a computer or phone without any device in the vehicle."
          },
          {
            q: "How is ZUGEE Fleet priced?",
            a: "A one-time setup fee, which covers setup, moving your data from Excel or Tally and staff training, plus a subscription based on your users and branches. There are no hidden AMC charges. The exact figure is shared on a short call and sent in writing."
          }
        ]
      }
    ]
  },
  {
    // Transport cluster, "What is" page (2026-12-19). A definition page, distinct from the buyer's
    // guide (which covers choosing one). ZUGEE Fleet is management software, not GPS tracking: it has
    // no live tracking (lib/products.js modules: vehicles, drivers, bookings, trips, maintenance,
    // billing). Zugetics is Coming Soon and only described as being built.
    slug: "what-is-fleet-management-software",
    published: true,
    // 2026-12-31: Search Console showed "how does fleet management software work" (position 15),
    // "what does fleet management software do" (17) and "... meaning" (12), so the title names "how it
    // works" and the post gained that section and a ZUGEE Fleet next-step box.
    title: "What Is Fleet Management Software? Meaning and How It Works",
    h1: "What Is Fleet Management Software? Meaning and How It Works",
    description:
      "What is fleet management software? Its meaning, how it works step by step, GPS tracking vs management software, and who needs it, for Indian transport owners.",
    category: "Fleet & Transport",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-19",
    dateModified: "2026-12-31",
    ogImage: "/og/blog-what-is-fleet-management-software.jpg",
    relatedProductSlug: "fleet-management-software",
    cta: {
      heading: "See fleet management software built for Indian transporters",
      textAfterProductName:
        "keeps your vehicles, drivers, bookings, trips, maintenance and billing in one system that runs in a web browser, on a computer or an Android phone. Our team sets it up for you in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "Fleet management software is software that keeps a transport business's vehicles, drivers, trips, maintenance and costs in one system, instead of in logbooks, trip sheets, Excel files and WhatsApp groups. It records what each vehicle did, what each trip cost and earned, when each vehicle is due for service, and what each customer owes, so the owner can run the fleet from one screen."
      },
      {
        type: "p",
        text: "The term covers two different kinds of software, and many transport owners mix them up. This guide explains both, what fleet management software does day to day, how it differs from accounting and transport management software, and who it is for."
      },
      {
        type: "summary",
        items: [
          "Fleet management software keeps vehicles, drivers, trips, maintenance, expenses and billing for a fleet in one system.",
          "There are two kinds: GPS tracking software, which shows where each vehicle is, and fleet management (operations) software, which runs the business: bookings, trips, costs, maintenance and bills. Some products do both.",
          "It is different from accounting software such as Tally, which keeps the books, not the trips and vehicles.",
          "It suits any business that runs its own vehicles: transporters, logistics firms, travel operators, and companies with delivery or service fleets.",
          "The main benefits: every trip recorded and billed, real profit per vehicle, maintenance on time, and less time spent copying the same details."
        ]
      },
      { type: "h2", id: "meaning", text: "What does fleet management software mean?" },
      {
        type: "p",
        text: "A fleet is a group of vehicles run by one business: trucks, tankers, tempos, buses, cabs or delivery vans. Fleet management is the daily work of keeping those vehicles earning: booking loads or duties, assigning vehicles and drivers, recording trips and expenses, servicing vehicles on time, renewing documents, and billing customers. Fleet management software is the system that holds all of that in one place."
      },
      { type: "h2", id: "two-kinds", text: "What is the difference between GPS tracking and fleet management software?" },
      {
        type: "table",
        caption: "The two kinds of software sold as \"fleet management\"",
        align: "left",
        columns: ["", "GPS tracking software", "Fleet management (operations) software"],
        rows: [
          { cells: ["Answers", "Where is each vehicle right now?", "What did each vehicle and trip earn and cost, and what is due?"] },
          { cells: ["Needs", "A GPS device fitted in each vehicle", "Usually nothing in the vehicle; the office and drivers enter data"] },
          { cells: ["Typical features", "Live location, route history, speed and idling alerts", "Bookings, trips, trip sheets, expenses, maintenance, documents, billing"] },
          { cells: ["Best for", "Watching vehicles on the road", "Running the business: costs, profit and billing"] }
        ],
        note: "Some products combine both. Ask any vendor which of the two they actually provide."
      },
      {
        type: "p",
        text: "If your problem is \"I don't know where my lorries are\", you need tracking. If your problem is \"I don't know which trips made money, which bills are unpaid, or when the lorry was last serviced\", you need management software. Many transport owners find the second problem costs them more."
      },
      { type: "h2", id: "what-it-does", text: "What does fleet management software do?" },
      {
        type: "ul",
        items: [
          "Vehicles: one record per vehicle with its details, service and repair history, and document dates such as insurance, permit and fitness",
          "Drivers: driver details and the trips each one has run",
          "Bookings: customer enquiries and confirmed loads or duties in one list",
          "Trips: a digital trip sheet for each trip, with the vehicle, driver, route, kilometres and expenses",
          "Maintenance: services and repairs recorded against each vehicle, so you can see what is due",
          "Billing: bills raised from the trip record, with what each customer has paid and still owes",
          "Reports: costs and earnings per vehicle, per route and per customer"
        ]
      },
      { type: "h2", id: "how-it-works", text: "How does fleet management software work?" },
      {
        type: "p",
        text: "It follows each trip from the booking to the payment. The office enters a booking once, and every later step adds to the same record instead of starting a new register. Here is one load, step by step:"
      },
      {
        type: "table",
        caption: "One trip in fleet management software, from booking to payment",
        align: "left",
        columns: ["Step", "What happens in the software", "What it replaces"],
        rows: [
          { cells: ["1. Booking", "The customer's load or duty is entered: who, from where to where, when and at what rate.", "The booking diary or a WhatsApp message"] },
          { cells: ["2. Vehicle and driver", "A free vehicle and driver are assigned. The office can see which vehicles are out, at the yard or in for service before promising one.", "Phone calls to find out which lorry is free"] },
          { cells: ["3. Trip", "The trip gets its own digital trip sheet: route, opening and closing kilometres, diesel, tolls and other expenses.", "The paper trip sheet from the cabin"] },
          { cells: ["4. Delivery", "When the load is delivered, the trip is closed.", "Waiting for the driver to come back with the papers"] },
          { cells: ["5. Bill", "The bill is raised from the trip record, with the customer, route and charges already filled in.", "Typing the bill from the diary days later"] },
          { cells: ["6. Payment and reports", "Payments are recorded against the bill. Reports show what each vehicle, route and customer earned and cost.", "Adding up the trip sheets at month end"] }
        ]
      },
      {
        type: "p",
        text: "Because every step adds to the same record, the owner can open any vehicle and see its trips, expenses, services and bills, or open any customer and see what is still unpaid. That is the difference from keeping the same details in a trip sheet, an Excel file and a bill book."
      },
      {
        type: "nextStep",
        heading: "See it on your own fleet",
        text: "ZUGEE Fleet is fleet management (operations) software: bookings, vehicles, drivers, trips, maintenance and GST billing in one system, in a web browser or on an Android phone. It does not include GPS tracking. Our team sets it up for your fleet in 14 days.",
        links: [{ href: "/fleet-management-software", text: "See ZUGEE Fleet" }],
        whatsappDemo: { product: "ZUGEE Fleet", page: "what is fleet management software" }
      },
      { type: "h2", id: "vs-tally-and-tms", text: "How is it different from Tally or transport management software?" },
      {
        type: "p",
        text: "Accounting software such as Tally keeps the books: ledgers, vouchers, GST returns and the balance sheet. It does not know which lorry ran which trip, what the diesel cost on that trip, or when the vehicle needs a service. Fleet management software holds the operations, and its totals can then be entered in the accounts. Many businesses use both."
      },
      {
        type: "p",
        text: "Transport management software (TMS) is built around the load rather than the vehicle: LRs, market lorry hire, freight bills and brokers, for transporters who move goods in other people's lorries as well as their own. Fleet management software is built around your own vehicles. If most of your loads go in hired lorries, a TMS fits better; ZUGEE is building one, Zugetics, which is not available yet."
      },
      { type: "h2", id: "who-needs-it", text: "Who needs fleet management software?" },
      {
        type: "ul",
        items: [
          "Transport companies and lorry owners with their own trucks or tankers",
          "Logistics and parcel businesses with delivery vehicles",
          "Travel operators and cab businesses running cars and buses",
          "Companies with their own delivery or service fleet, such as water, gas or milk distributors",
          "Schools and colleges running their own buses"
        ]
      },
      {
        type: "p",
        text: "The usual sign it is time: the same details are written in several places, trip sheets and PODs go missing, and working out which vehicle or route made money takes a day of work."
      },
      { type: "h2", id: "benefits", text: "What are the benefits of fleet management software?" },
      {
        type: "ul",
        items: [
          "Every trip is recorded and billed, so no load is carried for free",
          "Real cost and profit per vehicle, route and customer",
          "Services and document renewals done on time, before a breakdown or a fine",
          "Trip and vehicle history stays with the business when a driver or clerk leaves",
          "Less copying of the same details between LR books, trip sheets and bills"
        ]
      },
      { type: "link", href: "/blog/how-to-manage-transport-business", text: "How to manage a transport business: the complete guide" },
      { type: "link", href: "/blog/excel-vs-fleet-management-software", text: "Excel vs fleet management software: when to switch" },
      { type: "link", href: "/blog/fleet-management-software-buyers-guide", text: "How to choose fleet management software: a buyer's guide" },
      {
        type: "faq",
        id: "faq",
        text: "Fleet management software: common questions",
        items: [
          {
            q: "What is fleet management software in simple words?",
            a: "Software that keeps a business's vehicles, drivers, trips, maintenance, expenses and billing in one system, so the owner can see what each vehicle and trip earns and costs without logbooks and spreadsheets."
          },
          {
            q: "How does fleet management software work?",
            a: "It follows each trip from booking to payment in one record: the booking is entered, a vehicle and driver are assigned, the trip's kilometres and expenses are added, the trip is closed on delivery, the bill is raised from the trip, and the payment is recorded against the bill. Reports then show what each vehicle, route and customer earned and cost."
          },
          {
            q: "Is fleet management software the same as GPS tracking?",
            a: "No. GPS tracking shows where each vehicle is, using a device fitted in it. Fleet management software runs the business: bookings, trips, costs, maintenance and billing. Some products offer both."
          },
          {
            q: "Can I use Tally instead of fleet management software?",
            a: "Tally keeps your accounts, not your trips and vehicles. It cannot tell you which lorry ran which trip or when a vehicle is due for service. Most fleets use fleet software for operations and Tally for the books."
          },
          {
            q: "Who uses fleet management software?",
            a: "Transporters and lorry owners, logistics and delivery businesses, travel and cab operators, schools with buses, and companies that run their own delivery or service vehicles."
          },
          {
            q: "Does fleet management software need a device in the vehicle?",
            a: "Only GPS tracking does. Fleet management software for bookings, trips, costs and billing works from the office computer and the driver's or manager's phone, without any device in the vehicle."
          }
        ]
      }
    ]
  },
  {
    // Transport cluster, "Comparison" page (2026-12-19): Excel vs fleet software, no competitor named.
    // Honest about when Excel is enough. ZUGEE claims: 14-day setup, data moved across from Excel or
    // Tally, staff trained (as stated across the site), modules only. No prices (none are published).
    slug: "excel-vs-fleet-management-software",
    published: true,
    title: "Excel vs Fleet Management Software: When to Switch",
    h1: "Excel vs Fleet Management Software: Which Is Right for Your Transport Business?",
    description:
      "Excel or fleet management software for your transport business? An honest comparison: what Excel does well, where it breaks, and when to switch.",
    category: "Fleet & Transport",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-19",
    dateModified: "2026-12-19",
    ogImage: "/og/blog-excel-vs-fleet-management-software.jpg",
    relatedProductSlug: "fleet-management-software",
    cta: {
      heading: "Outgrown your Excel sheets?",
      textAfterProductName:
        "replaces the trip, vehicle and billing sheets with one system. Our team brings your records across from Excel or Tally, sets it up in 14 days and trains your staff.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "Excel is enough for a transport business with a few vehicles and one person who keeps the sheets. Fleet management software is better once several people record trips, the same details are typed into more than one sheet, or you need to know quickly which vehicle, route or customer is making money. The tipping point is usually not the number of lorries but the number of people and sheets involved."
      },
      {
        type: "p",
        text: "This guide compares the two honestly: what Excel does well, where it starts to cost you money, and how to move across without disturbing your trips."
      },
      {
        type: "summary",
        items: [
          "Excel works when one person keeps the records for a small fleet and has time to check them.",
          "It breaks when several people edit copies of the same sheet, details are typed twice, and nothing links a trip to its LR, POD and bill.",
          "Fleet software keeps one record per trip and vehicle, shared by the office and drivers, with costs and bills linked to it.",
          "Signs to switch: unbilled trips, missing trip sheets or PODs, services missed, and a day of work to find which lorry made money.",
          "Moving across is easier than it looks: your existing Excel sheets are the starting data."
        ]
      },
      { type: "h2", id: "comparison", text: "How do Excel and fleet management software compare?" },
      {
        type: "table",
        caption: "Excel vs fleet management software for a transport business",
        align: "left",
        columns: ["", "Excel", "Fleet management software"],
        rows: [
          { cells: ["Getting started", "Free or already paid for; start today", "Needs setup and a subscription"] },
          { cells: ["Who can use it", "Usually one person at a time; copies drift apart", "Office staff and drivers work on the same records"] },
          { cells: ["Linking records", "Trip, LR, POD and bill live in separate sheets", "The trip record links its vehicle, driver, expenses and bill"] },
          { cells: ["Mistakes", "Typing errors and broken formulas go unnoticed", "Fixed fields, lists and checks reduce typing errors"] },
          { cells: ["Maintenance and documents", "Only if someone remembers to look", "Service history and due dates kept against each vehicle"] },
          { cells: ["Profit per vehicle or route", "Possible, but hours of copying and formulas", "From the trip records, without rebuilding a sheet"] },
          { cells: ["On a phone", "Awkward to edit", "Built for entry from a phone"] },
          { cells: ["History when staff leave", "Often lost with the person's file or laptop", "Stays in the system"] }
        ]
      },
      { type: "h2", id: "when-excel-is-enough", text: "When is Excel enough for a transport business?" },
      {
        type: "ul",
        items: [
          "You run a few vehicles and do most of the bookings yourself",
          "One person keeps the sheets and checks them against receipts every week",
          "Every trip is billed within days and you rarely chase payments",
          "You can answer \"which vehicle made money last month?\" quickly"
        ]
      },
      {
        type: "p",
        text: "If all of these are true, a well-kept trip sheet and LR register in Excel may be all you need for now. Our free templates are a good starting point."
      },
      { type: "link", href: "/blog/trip-sheet-format", text: "Free trip sheet template in Excel" },
      { type: "h2", id: "where-excel-breaks", text: "Where does Excel start costing you money?" },
      {
        type: "mistakes",
        items: [
          {
            title: "Trips that are never billed.",
            text: "When the trip sheet, the POD and the bill sit in different sheets, a trip can be carried and never invoiced, and nobody notices."
          },
          {
            title: "Several copies of the same sheet.",
            text: "The office copy, the owner's copy and the accountant's copy each get edited separately, and no one knows which is right."
          },
          {
            title: "Typing the same details three times.",
            text: "The load is written in the LR book, typed into the trip sheet and typed again into the bill. Each copy is a chance for a mistake."
          },
          {
            title: "Services and documents missed.",
            text: "A sheet cannot remind you that a vehicle's service, insurance or permit is due. A missed one can mean a breakdown or a fine."
          },
          {
            title: "No answer to \"which lorry made money?\".",
            text: "Working out profit per vehicle or route means pulling numbers from several sheets, so it rarely gets done."
          }
        ]
      },
      { type: "h2", id: "signs-to-switch", text: "When should you switch from Excel to fleet software?" },
      {
        type: "ul",
        items: [
          "More than one person records trips or bookings",
          "Trip sheets or PODs regularly go missing between the vehicle and the office",
          "You have found a trip that was carried but never billed",
          "A service or document renewal was missed",
          "You spend hours each month building reports from several sheets"
        ]
      },
      { type: "h2", id: "how-to-switch", text: "How do you move from Excel to fleet software?" },
      {
        type: "ul",
        items: [
          "Start with the records you already have: the vehicle list, drivers, regular customers and pending bills in your Excel sheets",
          "Run new trips in the software from a fixed date, and finish old trips on paper",
          "Train the people who enter trips first, including drivers if they will use a phone",
          "Keep the Excel files as a read-only archive for the old period"
        ]
      },
      { type: "link", href: "/blog/how-to-manage-transport-business", text: "How to manage a transport business: the complete guide" },
      { type: "link", href: "/blog/what-is-fleet-management-software", text: "What is fleet management software?" },
      { type: "link", href: "/blog/fleet-management-software-buyers-guide", text: "How to choose fleet management software: a buyer's guide" },
      { type: "link", href: "/blog/fleet-management-software-cost", text: "How much does fleet management software cost?" },
      {
        type: "faq",
        id: "faq",
        text: "Excel vs fleet software: common questions",
        items: [
          {
            q: "Is Excel good enough to manage a fleet?",
            a: "For a few vehicles with one person keeping the records, yes. It struggles once several people edit the sheets, the same details are typed more than once, and trips, PODs and bills sit in different files."
          },
          {
            q: "What are the disadvantages of using Excel for fleet management?",
            a: "Copies of the same sheet drift apart, details are typed several times, nothing links a trip to its bill, it cannot remind you of services or document renewals, and profit per vehicle takes hours to work out."
          },
          {
            q: "When should a transport business switch from Excel to software?",
            a: "When more than one person records trips, trip sheets or PODs go missing, a trip has gone unbilled, a service or renewal was missed, or reports take hours to build."
          },
          {
            q: "Can I move my Excel data into fleet management software?",
            a: "Usually yes. Your vehicle list, drivers, customers and pending bills in Excel are the starting data. Ask the vendor who does the import and how it is checked."
          }
        ]
      }
    ]
  },
  {
    // PILLAR of the transport cluster (2026-12-19, topic-cluster plan): the problem a lorry owner has
    // before looking for software. Each section summarises one job and links to the guide that covers
    // it in full; every transport guide links back here. Facts and legal points stay inside what those
    // guides already state and source. ZUGEE Fleet claims stay inside its modules (bookings, trips,
    // vehicles, drivers, maintenance, billing). No statistics: none are backed by our own data yet.
    slug: "how-to-manage-transport-business",
    published: true,
    title: "How to Manage a Transport Business in India: Complete Guide",
    h1: "How to Manage a Transport Business in India: The Complete Guide",
    description:
      "How to manage a transport business in India: bookings and LRs, trip sheets, trip profit, market lorries and TDS, billing, vehicles and drivers, step by step.",
    category: "Fleet & Transport",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-19",
    dateModified: "2026-12-19",
    ogImage: "/og/blog-how-to-manage-transport-business.jpg",
    relatedProductSlug: "fleet-management-software",
    cta: {
      heading: "Run the whole transport business from one system",
      textAfterProductName:
        "keeps your vehicles, drivers, bookings, trips, maintenance and billing in one place, so you stop running the business from LR books, notebooks and WhatsApp groups. Our team sets it up for you in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "Managing a transport business means keeping six things under control: bookings and LRs, the trip record for every lorry, the real profit on each trip, payments to market lorries including TDS, freight bills and collections, and the vehicles and drivers themselves. Most transport owners lose money not on the road but in the gaps between these, such as a trip that was never billed, a lorry hire paid without TDS, or a service that was missed."
      },
      {
        type: "p",
        text: "This guide walks through each part in the order a load moves, with the free templates, calculators and detailed guides for each step."
      },
      {
        type: "summary",
        items: [
          "Every load starts with an LR (lorry receipt or bilty): the consignor's receipt, the driver's document and the paper the consignee signs at delivery.",
          "Every trip needs a trip sheet: the vehicle, driver, route, kilometres, diesel and expenses, checked against receipts.",
          "Real trip profit is freight minus running costs, wear costs and the fixed cost of the days the lorry was busy, not freight minus diesel.",
          "Payments to market lorries may need TDS: 1% or 2% above the limits, or none for owners of ten or less goods carriages who give a declaration with PAN.",
          "Bill every trip against its proof of delivery, track what each party owes, and keep each vehicle's service history and document dates in one place."
        ]
      },
      diagramBlock(DIAGRAMS.loadFlow),
      { type: "h2", id: "bookings-and-lrs", text: "How do you handle bookings and LRs?" },
      {
        type: "p",
        text: "A load starts as an enquiry: a call or a WhatsApp message with the route, the goods and the date. Note every enquiry in one list, with the rate you quoted, so the booking desk knows what is pending and what was agreed. When the load is confirmed, issue an LR. It is the receipt for the goods, the contract for the freight and, once the consignee signs it, the proof of delivery you bill against."
      },
      {
        type: "ul",
        items: [
          "Number LRs in one series and never reuse a number, even for a cancelled LR.",
          "Fill in the details GST rules expect on a goods transport agency's consignment note: weight, consignor and consignee, vehicle number, goods, origin and destination, and who pays the GST.",
          "Keep an LR register so every LR can be traced to its trip, its POD and its bill."
        ]
      },
      { type: "link", href: "/blog/lr-format", text: "LR format: free lorry receipt template, sample and LR register" },
      { type: "link", href: "/blog/e-way-bill-for-transporters", text: "E-way bill for transporters: rules, validity and common mistakes" },
      { type: "h2", id: "trip-sheets", text: "How do you keep a record of every trip?" },
      {
        type: "p",
        text: "A trip sheet is the record of one trip by one vehicle: the driver, the route, the opening and closing kilometres, diesel filled, tolls, bata and other expenses. The office checks it against the receipts when the lorry returns. Without it, there is no way to know what a trip really cost, or to spot a lorry whose diesel use has quietly gone up."
      },
      { type: "link", href: "/blog/trip-sheet-format", text: "Trip sheet format: free template for truck, taxi and bus" },
      { type: "h2", id: "trip-profit", text: "How do you know if a trip made money?" },
      {
        type: "p",
        text: "Freight minus diesel is not profit. A trip also uses tolls, the driver's bata, loading charges, the empty return, a share of tyres and service, and the EMI, insurance, permit and salary that are paid whether the lorry runs or not. Work out the cost of each day a lorry is busy and charge it to the trip. Done for every trip, this shows which routes, customers and lorries really make money."
      },
      { type: "link", href: "/blog/truck-trip-profit-calculation", text: "How to calculate profit on each truck trip, with a worked example" },
      { type: "link", href: "/tools/truck-trip-profit-calculator", text: "Free truck trip profit calculator" },
      { type: "h2", id: "market-lorries-and-tds", text: "What should you check when hiring market lorries?" },
      {
        type: "p",
        text: "When your own lorries are busy, you hire market lorries and pay the owner a lorry hire. Agree the hire, the advance and the balance in writing, and pay the balance only against the POD. Collect the lorry owner's PAN before the first payment: from 1 April 2026, TDS on lorry hire falls under section 393 of the Income-tax Act, 2025, at 1% or 2% above the limits, 20% without a PAN, and none for an owner of ten or less goods carriages who gives you a declaration."
      },
      { type: "link", href: "/blog/tds-on-lorry-hire", text: "TDS on lorry hire: rates, limits and the 10-lorry rule" },
      { type: "link", href: "/blog/market-lorry-hire", text: "Market lorry hire: managing hired lorries, advances and balances" },
      { type: "link", href: "/blog/what-is-transport-management-software", text: "What is transport management software (TMS)?" },
      { type: "h2", id: "billing-and-collections", text: "How do you make sure every trip is billed and paid?" },
      {
        type: "p",
        text: "Trips are lost money when the POD comes back late, the bill is never raised, or a part payment is not recorded. Raise the bill as soon as the signed POD is in, against the LR numbers it covers, and keep one list of what each party owes and for how long. Follow up overdue bills every week rather than at the end of the month."
      },
      {
        type: "ul",
        items: [
          "Chase missing PODs every week; no POD usually means no bill.",
          "Record every payment, including part payments, against the bill it settles.",
          "GST on freight depends on who the consignor and consignee are and how you charge GST. Settle it with your CA once, then apply it the same way on every bill."
        ]
      },
      { type: "link", href: "/blog/freight-bill-format", text: "Freight bill format: free Excel and PDF template with GST" },
      { type: "link", href: "/tools/gst-calculator", text: "Free GST calculator for invoices: CGST, SGST and IGST" },
      { type: "h2", id: "vehicles-and-drivers", text: "How do you manage vehicles and drivers?" },
      {
        type: "p",
        text: "A lorry that breaks down on a trip costs the repair, the delay and often the customer. Keep a service history for each vehicle, so you can see when it was last serviced and what was done before sending it on a long run. Track the expiry dates of each vehicle's documents, such as insurance, permit, fitness certificate and pollution certificate, and each driver's licence, so nothing lapses in the middle of a trip."
      },
      {
        type: "ul",
        items: [
          "One record per vehicle: service and repair history, tyres, diesel mileage and document dates.",
          "One record per driver: details, licence expiry and the trips they have run, so the history stays with your company when a driver leaves.",
          "Watch diesel mileage per vehicle; a sudden drop is often the first sign of a fault or of diesel going missing."
        ]
      },
      { type: "h2", id: "when-to-move-off-paper", text: "When should a transport business move off paper?" },
      {
        type: "p",
        text: "LR books, trip sheets and an Excel sheet work for a few lorries. They start to fail when the same details are written in three places, PODs and bills go missing between the yard and the office, and the owner cannot answer \"which lorry made money last month?\" without a day of work. That is usually the point to move bookings, trips, vehicles and billing into one system."
      },
      { type: "link", href: "/blog/what-is-fleet-management-software", text: "What is fleet management software? Meaning and how it works" },
      { type: "link", href: "/blog/excel-vs-fleet-management-software", text: "Excel vs fleet management software: when to switch" },
      { type: "link", href: "/blog/fleet-management-software-buyers-guide", text: "How to choose fleet management software: a buyer's guide" },
      { type: "link", href: "/blog/fleet-management-software-cost", text: "How much does fleet management software cost?" },
      {
        type: "mistakes",
        items: [
          {
            title: "Treating freight minus diesel as profit.",
            text: "It ignores tolls, bata, the empty return, tyres, service, EMI and insurance. Work out the real cost of every trip."
          },
          {
            title: "Billing late because PODs are missing.",
            text: "A trip without a bill is free transport. Chase PODs weekly and bill as soon as they arrive."
          },
          {
            title: "Paying market lorries without a PAN.",
            text: "No PAN means 20% TDS. Collect the PAN, and the 10-lorry declaration where it applies, before the first payment."
          },
          {
            title: "Keeping vehicle history in the driver's head.",
            text: "When the driver leaves, the history leaves too. Record every service and repair against the vehicle."
          },
          {
            title: "Writing the same details in three places.",
            text: "An LR book, a trip sheet and a billing sheet that each repeat the load details will disagree sooner or later. Link them by the LR number."
          }
        ]
      },
      {
        type: "faq",
        id: "faq",
        text: "Managing a transport business: common questions",
        items: [
          {
            q: "What documents does a transport business need for each load?",
            a: "An LR (lorry receipt or bilty) for the goods, a trip sheet for the vehicle's trip, the signed POD from the consignee, and the freight bill. An e-way bill may also be needed for the goods, depending on their value and the route."
          },
          {
            q: "How do I calculate the profit of a truck trip?",
            a: "Take the freight and subtract the running costs (diesel, tolls, bata, loading), a per-km provision for tyres and service, and the fixed cost per day (EMI, insurance, permit, road tax and salary divided by 365) for the days the lorry was busy."
          },
          {
            q: "Do I need to deduct TDS when I hire a market lorry?",
            a: "Often yes. From 1 April 2026 it is under section 393 of the Income-tax Act, 2025: 1% for an individual or HUF owner and 2% for others, once a payment is over ₹30,000 or the year's total over ₹1,00,000. There is no TDS if the owner has ten or less goods carriages and gives a declaration with PAN."
          },
          {
            q: "How do I stop trips from going unbilled?",
            a: "Link every LR to its trip and its bill, chase missing PODs every week, and raise the bill as soon as the signed POD arrives. Keep one list of what each party owes."
          },
          {
            q: "When should a transport business use fleet management software?",
            a: "When paper records stop keeping up: the same details are written in several places, PODs and bills go missing, and finding which lorry or route made money takes a day of work."
          }
        ]
      }
    ]
  },
  {
    // Transporter lead cluster (2026-12-17): "TDS on lorry hire", "194C transporter", "TDS on freight".
    // From 1 April 2026 the Income-tax Act, 2025 replaced the 1961 Act: old s.194C is s.393(1) Table
    // Sl. No. 6(i), the small-transporter exemption (old 194C(6)) is s.393(4) Table Sl. No. 8, no-PAN
    // 20% is s.397(2)(b)(i), commission (old 194H) is s.393(1) Sl. No. 1(ii), the 30% disallowance is
    // s.35(b)(i) and the ₹35,000 cash limit for goods carriages is s.35(6). All checked against the
    // gazette text (sources block). Form numbers and due dates under the Income-tax Rules, 2026 could
    // not be confirmed from official text, so the post names no form numbers or dates and points to a
    // CA. ZUGEE Fleet does not calculate TDS: the CTA claims only bookings, trips and billing.
    slug: "tds-on-lorry-hire",
    published: true,
    title: "TDS on Lorry Hire: Rates, Limits and the 10-Lorry Rule",
    h1: "TDS on Lorry Hire and Freight Payments: Rates, Limits and the 10-Lorry Rule (2026)",
    description:
      "Free TDS on lorry hire guide for Indian transporters: the 1% and 2% rates, the ₹30,000 and ₹1,00,000 limits, the 10-lorry rule and the new 2026 section.",
    category: "Fleet & Transport",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-17",
    dateModified: "2026-12-17",
    ogImage: "/og/blog-tds-on-lorry-hire.jpg",
    relatedProductSlug: "fleet-management-software",
    cta: {
      heading: "Keep every hire, trip and bill in one place",
      textAfterProductName:
        "keeps your bookings, trips, vehicles, drivers and billing in one system, so every payment you make or receive is tied to the trip it belongs to. Our team sets it up for you in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "When you pay a lorry owner or another transporter to carry goods, you may have to deduct TDS from the freight. From 1 April 2026 this falls under section 393 of the Income-tax Act, 2025, which replaced the old section 194C. The rate is 1% if the lorry owner is an individual or HUF and 2% for anyone else, once a single payment crosses ₹30,000 or the year's total crosses ₹1,00,000. No TDS is deducted at all if the lorry owner has ten or fewer goods carriages and gives you a declaration with their PAN."
      },
      {
        type: "p",
        text: "This guide explains who has to deduct, the rates and limits, the 10-lorry rule and its declaration, broker commission, cash payments, and what happens if you get it wrong, with a worked example."
      },
      {
        type: "summary",
        items: [
          "Section: from 1 April 2026, TDS on payments to contractors, including carriage of goods by road, is in section 393(1) of the Income-tax Act, 2025 (Table, Sl. No. 6(i)). It replaces section 194C.",
          "Rates: 1% if the lorry owner is an individual or HUF, 2% for a firm, company or anyone else, and 20% if the lorry owner gives no PAN.",
          "Limits: deduct when one payment is over ₹30,000, or when the year's total to that lorry owner is over ₹1,00,000. Once a limit is crossed, TDS applies to the whole amount.",
          "10-lorry rule: no TDS if the lorry owner owns ten or less goods carriages at any time in the tax year, gives you a declaration with their PAN, and you report the payment to the tax department.",
          "Not deducting can cost you: 30% of the freight is disallowed as an expense until the TDS is paid, plus interest."
        ]
      },
      { type: "h2", id: "what-is-tds-on-lorry-hire", text: "What is TDS on lorry hire?" },
      {
        type: "p",
        text: "TDS (tax deducted at source) means the person paying the money keeps back a small part of it and pays that part to the government on the receiver's behalf. The receiver later claims it against their own income tax."
      },
      {
        type: "p",
        text: "The Income-tax Act treats carrying goods by road as \"work\" done under a contract: the definition of work in section 402(47)(c) includes \"carriage of goods or passengers by any mode of transport other than by railways\". So when a transport company, a booking agent or a business hires a market lorry and pays the freight, that payment is a payment to a contractor, and the contractor TDS rules apply."
      },
      { type: "h2", id: "which-section", text: "Which section applies to lorry hire from April 2026?" },
      {
        type: "p",
        text: "The Income-tax Act, 2025 came into force on 1 April 2026 and replaced the Income-tax Act, 1961. Many guides online still quote the old section numbers. The rules for lorry hire mostly carried over, under new numbers:"
      },
      {
        type: "table",
        caption: "Old and new sections for TDS on lorry hire",
        align: "left",
        columns: ["What it covers", "Old section (1961 Act)", "New section (2025 Act)"],
        rows: [
          { cells: ["TDS on payments to contractors, including freight", "194C", "393(1), Table, Sl. No. 6(i)"] },
          { cells: ["No TDS for small transporters (10-lorry rule)", "194C(6) and (7)", "393(4), Table, Sl. No. 8"] },
          { cells: ["Higher rate when no PAN is given", "206AA", "397(2)(b)"] },
          { cells: ["TDS on commission and brokerage", "194H", "393(1), Table, Sl. No. 1(ii)"] },
          { cells: ["30% disallowance when TDS is not deducted or paid", "40(a)(ia)", "35(b)(i)"] },
          { cells: ["Cash payment limit for goods carriages (₹35,000 a day)", "40A(3)", "35(6)"] }
        ],
        note: "Section numbers from the Income-tax Act, 2025 as published in the Gazette of India. Check any later amendments with your CA."
      },
      { type: "h2", id: "tds-rates", text: "What is the TDS rate on lorry hire?" },
      {
        type: "table",
        caption: "TDS rate on freight paid to a lorry owner",
        columns: ["Lorry owner (who you pay)", "TDS rate"],
        rows: [
          { cells: ["Individual or HUF (most single-lorry and small fleet owners)", "1%"] },
          { cells: ["Firm, LLP, company or any other person", "2%"] },
          { cells: ["Any lorry owner who does not give a PAN", "20%"] },
          { cells: ["Owner of ten or less goods carriages who gives the declaration and PAN", "No TDS"] }
        ]
      },
      {
        type: "p",
        text: "The 20% rate comes from section 397(2)(b): when the receiver does not give a PAN, tax is deducted at the higher of the normal rate or 20%. Always collect the lorry owner's PAN before the first payment."
      },
      { type: "h2", id: "when-to-deduct", text: "When do you have to deduct TDS on freight?" },
      {
        type: "ul",
        items: [
          "One payment over ₹30,000: deduct TDS on that payment.",
          "Total payments to the same lorry owner over ₹1,00,000 in the tax year (April to March): deduct TDS, and on the whole amount, including the earlier smaller payments.",
          "The duty is on a \"designated person\", defined in section 402(11). Companies, firms and most other businesses are covered; individuals and HUFs are covered only in some cases, such as when their business turnover crossed a set limit. If you are a proprietor, check with your CA whether you are a designated person."
        ]
      },
      {
        type: "p",
        text: "TDS is deducted when the freight is credited to the lorry owner's account or paid, whichever happens first. An advance paid at loading counts as a payment."
      },
      { type: "h2", id: "ten-lorry-rule", text: "What is the 10-lorry rule for transporters?" },
      {
        type: "p",
        text: "Small lorry owners are exempt. Under section 393(4) (Table, Sl. No. 8), no TDS is deducted on a payment to a contractor when all four of these are true, in the words of the Act:"
      },
      {
        type: "ul",
        items: [
          "The sum is paid \"to the account of a contractor during the course of business of plying, hiring or leasing goods carriages\".",
          "\"That contractor owns ten or less goods carriages at any time during the tax year.\"",
          "The contractor \"furnishes a declaration to that effect along with his Permanent Account Number to the person paying or crediting the sum\".",
          "\"The person responsible for paying to the contractor furnishes to the prescribed income-tax authority the particulars\" of the payment, in the prescribed form and time."
        ]
      },
      {
        type: "p",
        text: "The last condition is easy to miss: the exemption is not just the lorry owner's declaration. You, the payer, still have to report these payments in your TDS return, showing that no tax was deducted because of the declaration. Ask your CA which form and code to use."
      },
      {
        type: "p",
        text: "\"Goods carriage\" has the meaning given in the Motor Vehicles Act, 1988: a vehicle built or adapted to carry goods. A lorry owner with 12 trucks does not qualify, even for a load carried in one of them, because the count is every goods carriage owned at any time in the tax year."
      },
      { type: "h2", id: "declaration", text: "What should the lorry owner's declaration say?" },
      {
        type: "p",
        text: "The Act asks for a declaration that the owner has ten or less goods carriages, with their PAN. In practice, transporters ask for a signed letter on the owner's letterhead, once for each tax year, that gives:"
      },
      {
        type: "ul",
        items: [
          "The owner's name, address and PAN",
          "The tax year it covers, for example 2026-27",
          "A statement that they are in the business of plying, hiring or leasing goods carriages and do not own more than ten goods carriages at any time during that tax year",
          "The registration numbers of the vehicles they own",
          "A promise to tell you at once if they come to own more than ten",
          "Signature, date and place"
        ]
      },
      {
        type: "p",
        text: "Keep a copy with your records and the lorry owner's PAN card. If the tax department later finds the owner had more than ten vehicles, the TDS that should have been deducted can be asked of you, so a fresh declaration every April is worth the effort."
      },
      { type: "h2", id: "worked-example", text: "Worked example: TDS on a ₹45,000 lorry hire" },
      {
        type: "p",
        text: "A Salem transport company hires a market lorry for a Salem to Chennai load and agrees ₹45,000 as lorry hire. The payment is over ₹30,000, so the limit is crossed. What it deducts depends on who owns the lorry:"
      },
      {
        type: "table",
        caption: "TDS on a ₹45,000 lorry hire, by type of lorry owner",
        columns: ["Lorry owner", "TDS", "Paid to the lorry owner"],
        rows: [
          { cells: ["Individual with 25 lorries, PAN given", "1% = ₹450", "₹44,550"] },
          { cells: ["Company or firm, PAN given", "2% = ₹900", "₹44,100"] },
          { cells: ["Individual with 6 lorries, declaration and PAN given", "Nil (report the payment)", "₹45,000"] },
          { cells: ["Any owner, no PAN", "20% = ₹9,000", "₹36,000"] }
        ],
        note: "Example figures for illustration. Deposit the TDS on time and give the lorry owner a TDS certificate; your CA will know the current forms and dates."
      },
      { type: "h2", id: "broker-commission", text: "Is TDS on a broker's commission different from lorry hire?" },
      {
        type: "p",
        text: "Yes. Freight paid to the lorry owner is a contractor payment (1% or 2%). Commission paid to a booking agent or broker for arranging the load is commission or brokerage, covered by section 393(1), Table, Sl. No. 1(ii), the old section 194H. The rate is 2%, and it applies once the commission to that person crosses ₹20,000 in the tax year. Show commission separately from freight on your bills so the right rate can be applied to each."
      },
      { type: "h2", id: "cash-payments", text: "Can you pay lorry hire in cash?" },
      {
        type: "p",
        text: "Up to a limit. Normally a business expense paid in cash above ₹10,000 to one person in a day is not allowed as a deduction. For payments \"for plying, hiring or leasing of goods carriages\" the limit is higher, ₹35,000 a day (section 35(6), the old section 40A(3)). Above that, pay by bank transfer, UPI or cheque, or the expense can be disallowed."
      },
      { type: "h2", id: "if-you-dont-deduct", text: "What happens if you don't deduct TDS on freight?" },
      {
        type: "ul",
        items: [
          "Expense disallowed: under section 35(b)(i), 30% of the freight is not allowed as an expense in that year if TDS was not deducted, or was deducted but not paid by your return's due date. It is allowed in the year you pay the TDS.",
          "Interest: 1% a month from when the TDS should have been deducted until it is deducted, and 1.5% a month from deduction until it is paid to the government (section 398(3)).",
          "Treated as a defaulter for the tax not deducted (section 398(1)), unless the lorry owner has shown the income in their own return and paid the tax, backed by an accountant's certificate."
        ]
      },
      {
        type: "mistakes",
        items: [
          {
            title: "Quoting section 194C after April 2026.",
            text: "Payments from 1 April 2026 fall under the Income-tax Act, 2025. Use the new section numbers on agreements and letters, and ask your CA to update your TDS setup."
          },
          {
            title: "Taking the 10-lorry declaration but not reporting the payments.",
            text: "Reporting the payments in your TDS return is one of the four conditions for no TDS. Without it, the exemption can be denied."
          },
          {
            title: "Using last year's declaration.",
            text: "The count is for each tax year. Collect a fresh declaration every April, and again if the owner buys more lorries."
          },
          {
            title: "Starting TDS only after the yearly total crosses ₹1,00,000.",
            text: "Once the yearly total crosses ₹1,00,000, TDS applies to the whole amount for the year, including the earlier small payments."
          },
          {
            title: "Paying without a PAN.",
            text: "No PAN means 20% TDS. Collect the PAN before the first trip."
          },
          {
            title: "Mixing commission into the freight.",
            text: "Freight and broker commission have different rates and limits. Bill them as separate lines."
          }
        ]
      },
      {
        type: "p",
        text: "This guide is general information for transporters, based on the Income-tax Act, 2025 as published. It is not tax advice. Forms, due dates and any later amendments come from the Income-tax Rules and Finance Acts, so confirm your own case with a chartered accountant."
      },
      { type: "link", href: "/blog/lr-format", text: "LR format: free lorry receipt template for transporters" },
      { type: "link", href: "/blog/truck-trip-profit-calculation", text: "How to calculate profit on each truck trip" },
      { type: "link", href: "/blog/market-lorry-hire", text: "Market lorry hire: managing hired lorries, advances and balances" },
      { type: "link", href: "/blog/what-is-transport-management-software", text: "What is transport management software (TMS)?" },
      { type: "link", href: "/blog/e-way-bill-for-transporters", text: "E-way bill for transporters: rules, validity and common mistakes" },
      { type: "link", href: "/blog/how-to-manage-transport-business", text: "How to manage a transport business: the complete guide" },
      {
        type: "faq",
        id: "faq",
        text: "TDS on lorry hire: common questions",
        items: [
          {
            q: "Is TDS applicable on lorry hire charges?",
            a: "Yes, when you are a person required to deduct TDS and a single payment to the lorry owner is over ₹30,000, or the year's total is over ₹1,00,000. The rate is 1% for an individual or HUF and 2% for others. There is no TDS if the owner has ten or less goods carriages and gives you a declaration with PAN."
          },
          {
            q: "What is the new section for 194C from April 2026?",
            a: "From 1 April 2026, TDS on payments to contractors, including freight for carrying goods by road, is in section 393(1) of the Income-tax Act, 2025, Table, Sl. No. 6(i). The small-transporter exemption is in section 393(4), Table, Sl. No. 8."
          },
          {
            q: "What is the 10-lorry rule in TDS?",
            a: "No TDS is deducted on payments to a lorry owner who is in the business of plying, hiring or leasing goods carriages, owns ten or less goods carriages at any time in the tax year, gives the payer a declaration with PAN, and whose payments the payer reports to the tax department."
          },
          {
            q: "What is the TDS rate if the lorry owner has no PAN?",
            a: "20%. When the receiver gives no PAN, tax is deducted at the higher of the normal rate or 20%."
          },
          {
            q: "Is TDS deducted on the whole freight or only the amount above ₹30,000?",
            a: "On the whole amount. Once a single payment is over ₹30,000, or the year's total to that lorry owner is over ₹1,00,000, TDS applies to the full sum."
          },
          {
            q: "Can lorry hire be paid in cash?",
            a: "Up to ₹35,000 to one person in a day for plying, hiring or leasing goods carriages. Cash payments above that can be disallowed as an expense, so pay by bank transfer, UPI or cheque."
          }
        ]
      },
      {
        type: "sources",
        text: "Sources",
        items: [
          {
            label: "The Income-tax Act, 2025 (Act No. 30 of 2025), Gazette of India: sections 35, 393, 397, 398 and 402",
            href: "https://egazette.gov.in/WriteReadData/2025/265620.pdf"
          },
          {
            label: "Income Tax Department: Income-tax Act, 2025 comes into force from 1 April 2026",
            href: "https://www.incometaxindia.gov.in/documents/d/guest/press-release-income-tax-act-2025-comes-into-force-from-01-april-2026-pdf"
          }
        ]
      }
    ]
  },
  {
    // Transporter lead cluster (2026-12-06): "LR format", "bilty format", "lorry receipt format". The
    // legal list comes from CGST rule 54(3) as published by CBIC (sources block). Everything else is
    // common practice and is worded as such. ZUGEE Fleet claims stay inside its modules (bookings,
    // trips, vehicles, drivers, maintenance, billing): it does NOT print LRs. Printing LRs is a
    // planned Zugetics feature, linked to its Coming Soon page and called planned. Tax points (RCM,
    // forward charge, e-way bill limits) are general and point to a CA.
    slug: "lr-format",
    published: true,
    // SXO (2026-12-20): Search Console showed impressions but a low click rate, so the title and
    // description now say what searchers ask for: free, Excel and PDF.
    title: "LR Format: Free Lorry Receipt (Bilty) Template, Excel & PDF",
    h1: "LR Format: Lorry Receipt and Bilty Template for Transporters (Free)",
    description:
      "Free LR format (lorry receipt / bilty) in Excel and PDF, plus an online LR generator that prints all 4 copies: GST fields, a filled sample and an LR register.",
    category: "Fleet & Transport",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-06",
    dateModified: "2026-12-26",
    ogImage: "/og/blog-lr-format.jpg",
    relatedProductSlug: "fleet-management-software",
    cta: {
      heading: "Run bookings, trips and billing in one place",
      textAfterProductName:
        "keeps your vehicles, drivers, bookings, trips, maintenance and billing in one system, so every trip is billed and nothing lives only in an LR book. Our team sets it up for you in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "Every load a transporter carries starts with an LR. It is the receipt the consignor gets for the goods, the document the driver carries, and the paper the consignee signs at delivery. When an LR is missing a detail, the result is a stopped lorry, a disputed bill or a claim nobody can settle."
      },
      {
        type: "p",
        text: "This guide explains what an LR is, the details GST rules expect on it, the usual copies and freight terms, and gives you a free LR format and LR register in Excel and printable PDF."
      },
      {
        type: "summary",
        items: [
          "An LR (lorry receipt), also called a bilty, GR or consignment note, is the document a transporter issues when it receives goods to carry by road.",
          "Under CGST rule 54(3), a goods transport agency's invoice or document in lieu must show the gross weight, consignor and consignee, vehicle number, goods, origin and destination, and the GSTIN of whoever pays the GST.",
          "Most transporters print each LR in four copies: consignor, consignee, driver and office.",
          "Fill in an LR online with the free generator below and print all four copies, or use the blank Excel and PDF templates for the LR and an LR register."
        ]
      },
      // Search Console (Dec 2026): "lorry receipt format" is this post's biggest query outside the top
      // 10 (position 13). A working generator answers it better than a blank form.
      { type: "h2", id: "lr-generator", text: "Free LR generator: fill in and print online" },
      {
        type: "p",
        text: "Fill in the load and print the LR in all four copies (consignor, consignee, driver and office), save it as a PDF from the print window, or download it as Excel. It adds up the freight and reminds you when an e-way bill is needed. No sign-up, and nothing you type leaves this page."
      },
      { type: "tool", tool: "lr-generator" },
      { type: "h2", id: "what-is-an-lr", text: "What is an LR (lorry receipt)?" },
      {
        type: "p",
        text: "LR stands for lorry receipt. Different regions and transporters call the same document a bilty, a GR (goods receipt) or a consignment note. It is issued by the transporter when it takes charge of the goods, and it does three jobs:"
      },
      {
        type: "ul",
        items: [
          "Receipt: proof that the transporter received these goods, in this condition and quantity, from the consignor",
          "Contract: the route, freight and who pays it, and the terms the goods travel on",
          "Proof of delivery: the consignee's signed copy (the POD) shows the goods arrived, and is what the transporter bills against"
        ]
      },
      {
        type: "p",
        // Answers "lr number means / lr no means" searches (Search Console, Sep–Dec 2026).
        text: "The LR number is the serial number printed on each lorry receipt. It identifies one consignment: the transporter, the consignor and the consignee all use it to track the load, match the signed proof of delivery and raise the freight bill. Numbers run in sequence in the LR book, and GST rules expect a serial number on every consignment note."
      },
      {
        type: "p",
        text: "Issuing a consignment note is also what makes a transporter a goods transport agency (GTA) for GST, and the transporter becomes responsible for the goods until they are delivered."
      },
      { type: "h2", id: "fields-to-include", text: "LR format: fields to include" },
      {
        type: "p",
        text: "CGST rule 54(3) says a goods transport agency must issue a tax invoice, or another document in its place, showing:"
      },
      {
        type: "ul",
        items: [
          "The gross weight of the consignment",
          "Name of the consignor and the consignee",
          "Registration number of the goods carriage (the vehicle)",
          "Details of the goods transported",
          "Place of origin and destination",
          "GSTIN of the person liable to pay the tax: consignor, consignee or the transporter",
          "The other invoice details under rule 46, such as the transporter's name, address and GSTIN, a serial number and the date"
        ]
      },
      {
        type: "p",
        text: "On top of those, transporters usually add the number of packages, the charged weight, the value of goods, the consignor's invoice and e-way bill numbers, the freight and other charges, the freight terms, and signatures. The template below has all of them."
      },
      { type: "h2", id: "lr-format-template", text: "Free LR format (lorry receipt template)" },
      {
        type: "p",
        text: "Here is the LR as it prints on one A4 page. Download the Excel file to fill in on a computer, or the PDF to print an LR book:"
      },
      {
        type: "image",
        src: LR_IMAGE,
        ...TEMPLATE_IMAGE_SIZE,
        alt: "Printable LR (lorry receipt) format on an A4 page, with fields for LR number, consignor, consignee, vehicle number, goods, weight, freight and who pays the GST",
        caption: "LR format (lorry receipt / bilty), printable on A4"
      },
      { type: "download", href: LR_DOWNLOAD, label: "Download Excel template", pdf: LR_PDF },
      {
        type: "nextStep",
        heading: "Running your own lorries?",
        text: "ZUGEE Fleet keeps trips, vehicles, drivers and GST billing in one system today: each completed trip is billed from its own record, so no trip is left unbilled. Zugetics, the transport management software ZUGEE is building for LRs and market lorries, is not available yet.",
        links: [
          { href: "/fleet-management-software", text: "See ZUGEE Fleet" },
          { href: "/transport-management-software", text: "Zugetics: ask for early access" }
        ],
        whatsappDemo: { product: "ZUGEE Fleet", page: "LR format" }
      },
      { type: "p", text: "Or copy the fields straight into Excel or Google Sheets:" },
      { type: "template", caption: "LR (lorry receipt) format", columns: ["Field", "Entry"], rows: LR_FIELDS },
      { type: "h2", id: "lr-sample", text: "LR sample (filled in)" },
      { type: "p", text: "Here is an LR filled in for one full-truck load:" },
      {
        type: "table",
        caption: "Sample LR for a Salem to Chennai load",
        columns: ["Field", "Entry (example)"],
        rows: LR_SAMPLE_ROWS,
        note: "Example figures for illustration. The vehicle number and parties are placeholders."
      },
      { type: "h2", id: "lr-copies", text: "LR copies: who gets which" },
      {
        type: "p",
        text: "Most transporters print each LR in four copies, often on different coloured paper:"
      },
      {
        type: "ul",
        items: [
          "Consignor copy: the sender's proof that the goods were handed over",
          "Consignee copy: travels with the goods and is signed at delivery",
          "Driver or lorry copy: what the driver shows at checkposts and to the consignee",
          "Office copy: stays in the LR book for billing and records"
        ]
      },
      {
        type: "p",
        text: "Some transporters add a fifth copy for the bank or the branch. Whatever the number, every copy must carry the same LR number."
      },
      diagramBlock(DIAGRAMS.lrCopies),
      { type: "h2", id: "freight-terms", text: "Paid, to pay and to be billed" },
      {
        type: "p",
        text: "Every LR should say how the freight will be settled:"
      },
      {
        type: "ul",
        items: [
          "Paid: the consignor pays the freight when the goods are booked",
          "To pay: the consignee pays the freight at delivery, before taking the goods",
          "To be billed (TBB): the freight goes on a bill to a regular party, usually monthly, on credit"
        ]
      },
      { type: "h2", id: "lr-charges", text: "What are LR charges?" },
      {
        type: "p",
        // Search Console (Dec 2026): "lr charges" at position 6 with no section answering it. Trade
        // practice only: no amounts, and the GST point is left to a CA.
        text: "LR charges, also called bilty charges or an LR fee, are a small fixed amount many transporters add to each LR for preparing the consignment note and its copies. They are separate from the freight and are written on the LR as their own line, so the customer can see what they are paying for. There is no fixed or official rate: each transporter sets its own."
      },
      {
        type: "p",
        text: "Other charges that often appear on an LR as separate lines:"
      },
      {
        type: "ul",
        items: [
          "Loading and unloading (hamali) charges",
          "Door delivery or door collection charges",
          "Detention charges when the lorry waits beyond the agreed free time",
          "Statistical or other charges some transporters add for paperwork"
        ]
      },
      {
        type: "p",
        text: "Show each charge on its own line and total them with the freight, so the bill raised later matches the LR. How GST applies to these charges depends on how you charge GST on freight; settle it once with your CA."
      },
      { type: "h2", id: "gst-on-lr", text: "GST, reverse charge and the LR" },
      {
        type: "p",
        // Freshness review (2026-12-20): rates from Notification 15/2025-CT(Rate), effective 22 Sept 2025
        // (forward charge with ITC 12% → 18%), opting from 06/2023-CT(Rate), RCM recipients from
        // 13/2017-CT(Rate), exemptions from 12/2017-CT(Rate) Sl. 21 and 21A. Sources block below.
        text: "GST on road freight by a goods transport agency is, by default, paid by the recipient under reverse charge, at 5%, when the recipient is a factory, a society or co-operative society, a GST-registered person, a body corporate, a partnership firm or association of persons, or a casual taxable person. A transporter can instead choose to charge GST itself (forward charge): 5% without input tax credit, or, from 22 September 2025, 18% with full input tax credit, which replaced the earlier 12% option."
      },
      {
        type: "ul",
        items: [
          "To charge GST itself, a transporter files a declaration (Annexure V) between 1 January and 31 March for the next financial year. The choice continues in later years until it files Annexure VI in the same window to go back to reverse charge.",
          "Exempt freight includes agricultural produce, milk, salt and food grains including flour, pulses and rice, and small loads: up to ₹1,500 for a consignment in one carriage, or up to ₹750 for a single consignee.",
          "Freight for an unregistered person is exempt, unless that person is a factory, society, co-operative, body corporate, partnership firm or a registered casual taxable person."
        ]
      },
      {
        type: "p",
        text: "Whichever applies, the LR must name who is liable to pay the GST and give that party's GSTIN, so both sides and their accountants agree. Confirm the treatment for each customer with your CA once, then apply it the same way on every LR and bill."
      },
      { type: "h2", id: "lr-and-e-way-bill", text: "LR and e-way bill" },
      {
        type: "p",
        text: "The LR and the e-way bill are different documents. The e-way bill is generated on the GST portal for goods above a value limit (generally ₹50,000), and the transporter's document number and vehicle number are entered in it. Write the e-way bill number on the LR, and make sure the vehicle number on both matches the lorry that actually carries the goods. Limits and exemptions vary by goods and state, so check the current rules."
      },
      { type: "h2", id: "lr-register", text: "LR register: track every LR" },
      {
        type: "p",
        text: "The LR book shows each consignment; a register shows the month. Keep one line per LR, so you can see at a glance which loads are delivered, which PODs are still missing and which LRs have not been billed:"
      },
      { type: "download", href: LR_REGISTER_DOWNLOAD, label: "Download LR register (Excel)", pdf: LR_REGISTER_PDF },
      { type: "h2", id: "common-mistakes", text: "5 common LR mistakes" },
      {
        type: "mistakes",
        items: [
          {
            title: "Gaps in LR numbers.",
            text: "Cancelled LRs thrown away look like missing loads. Keep a cancelled LR in the book, marked cancelled, so the series has no gaps."
          },
          {
            title: "Vehicle number that doesn't match.",
            text: "If the load moves to another lorry, update the LR and the e-way bill. A mismatch can stop the lorry on the road."
          },
          {
            title: "Who pays GST left blank.",
            text: "Without the liable party and its GSTIN, the customer's accountant may refuse the bill or the credit. Fill it in on every LR."
          },
          {
            title: "Weight not written.",
            text: "Freight, shortage claims and overload checks all depend on weight. Write the actual and charged weight on every LR."
          },
          {
            title: "POD not chased.",
            text: "Billing waits for the signed consignee copy. Note POD received in the register, and follow up the same week."
          }
        ]
      },
      { type: "h2", id: "when-lr-books-stop-working", text: "When the LR book stops working" },
      {
        type: "p",
        text: "An LR book works for a few lorries. With more loads and market lorries, the office spends days matching LRs, PODs and bills, and loads are found unbilled weeks later."
      },
      {
        type: "p",
        text: "ZUGEE Fleet is available today for bookings, trips, vehicles, drivers, maintenance and billing. Zugetics, ZUGEE's transport management software, is coming soon and is planned to issue LRs, track PODs and bill market-lorry loads. You can try its demo with sample data."
      },
      { type: "link", href: "/transport-management-software", text: "Zugetics: transport management software (coming soon)" },
      { type: "link", href: "/blog/what-is-transport-management-software", text: "What is transport management software (TMS)?" },
      { type: "link", href: "/blog/e-way-bill-for-transporters", text: "E-way bill for transporters: rules, validity and common mistakes" },
      { type: "link", href: "/blog/freight-bill-format", text: "Freight bill format: free Excel and PDF template with GST" },
      { type: "link", href: "/blog/how-to-manage-transport-business", text: "How to manage a transport business: the complete guide" },
      { type: "link", href: "/blog/what-is-fleet-management-software", text: "What is fleet management software? Meaning and how it works" },
      {
        type: "faq",
        id: "faq",
        text: "LR format: common questions",
        items: [
          {
            q: "What is the full form of LR in transport?",
            a: "LR stands for lorry receipt. It is the document a transporter issues when it receives goods to carry by road. It is also called a bilty, a GR (goods receipt) or a consignment note."
          },
          {
            q: "What does LR number mean?",
            a: "It is the serial number of the lorry receipt. Every copy of the same LR carries the same number, and it is how the load is tracked, matched to its proof of delivery and billed."
          },
          {
            q: "What are LR charges?",
            a: "A small fixed amount many transporters add to each LR for preparing the consignment note, also called bilty charges. It is separate from the freight, written as its own line on the LR, and each transporter sets its own rate."
          },
          {
            q: "What is an LR copy?",
            a: "One of the carbon copies of the same LR: the consignor's copy, the consignee's copy (signed on delivery as the proof of delivery), the driver's copy and the office copy."
          },
          {
            q: "What is an LR book?",
            a: "A bound book of pre-printed, serially numbered LRs, usually with carbon copies, so each LR is written once and its copies go to the consignor, the consignee, the driver and the office. Cancelled LRs stay in the book so the numbering has no gaps."
          },
          {
            q: "Is a bilty the same as an LR?",
            a: "Yes. Bilty is the common name for the LR in many parts of India. Both are the transporter's receipt and consignment note for goods carried by road."
          },
          {
            q: "What details must an LR have under GST?",
            a: "CGST rule 54(3) asks a goods transport agency to show the gross weight, the consignor and consignee, the vehicle registration number, the goods, the place of origin and destination, and the GSTIN of the person liable to pay the tax, along with the usual invoice details such as the transporter's name, GSTIN, a serial number and the date."
          },
          {
            q: "How many copies of an LR are made?",
            a: "Usually four: for the consignor, the consignee, the driver or lorry, and the office. Some transporters add a copy for the bank or branch. All copies carry the same LR number."
          },
          {
            q: "What does 'to pay' mean on an LR?",
            a: "To pay means the consignee pays the freight at delivery. Paid means the consignor paid it at booking, and to be billed means the freight goes on a bill to a regular party."
          },
          {
            q: "Is the LR the same as the e-way bill?",
            a: "No. The e-way bill is generated on the GST portal for goods above a value limit. The LR is the transporter's own document. Write the e-way bill number on the LR and keep the vehicle number the same on both."
          },
          {
            q: "Can I make an LR online for free?",
            a: "Yes. Use the free LR generator on this page: fill in the load, parties, goods and freight, then print all four copies, save them as a PDF, or download the LR as Excel. No sign-up is needed."
          }
        ]
      },
      {
        type: "sources",
        text: "Sources",
        items: [
          {
            label: "CBIC: CGST Rules, rule 54 (tax invoice in special cases)",
            href: "https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule54_v1.00.html"
          },
          {
            label: "CBIC: CGST Rules, rule 46 (tax invoice)",
            href: "https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule46_v1.00.html"
          },
          {
            label: "Notification 15/2025-Central Tax (Rate): GTA forward charge at 18% with input tax credit, from 22 September 2025",
            href: "https://bcasonline.org/wp-content/uploads/2025/09/No.15-2025-Central-Tax-Rate.pdf"
          },
          {
            label: "PIB: GST rate rationalisation FAQs (goods transport agency at 5% or 18%)",
            href: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2163560"
          },
          {
            label: "Notification 06/2023-Central Tax (Rate): opting for forward charge (Annexure V and VI)",
            href: "https://gstcouncil.gov.in/sites/default/files/2024-05/06-2023-ctr-eng.pdf"
          },
          {
            label: "Notification 12/2017-Central Tax (Rate), exemptions (consolidated to April 2019)",
            href: "https://gstcouncil.gov.in/sites/default/files/2024-02/12-exemption_cgst-01.04.2019-revised.pdf"
          },
          {
            label: "GST Council: Goods Transport Agency in GST",
            href: "https://gstcouncil.gov.in/sites/default/files/e-version-gst-flyers/Goods%20Transport%20Agency%20in%20GST_11%20September%202017.pdf"
          }
        ]
      }
    ]
  },
  {
    // SEO audit (2026-12-05): /pg-management-software was "Discovered - currently not indexed" and had no
    // supporting post. This is the trip-sheet pattern for PGs: a format, a printable template, a sample
    // and FAQs, linking to the product page. Claims about ZUGEE Hostels come from
    // lib/product-pages/hostels.js only: it records rent, deposits and dues per tenant; it does not
    // print receipts and WhatsApp reminders are "coming soon". Tax points (HRA, landlord PAN, revenue
    // stamp) are general and point to a CA.
    slug: "pg-rent-receipt-format",
    published: true,
    title: "PG Rent Receipt Format: Free Template and Rent Register",
    h1: "PG Rent Receipt Format and Tenant Rent Register (Free Template)",
    description:
      "Free PG rent receipt format and monthly rent register for paying guest and hostel owners in India: what to include, a sample, deposits and common mistakes.",
    category: "PG & Hostels",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-05",
    dateModified: "2026-12-05",
    ogImage: "/og/blog-pg-rent-receipt-format.jpg",
    relatedProductSlug: "pg-management-software",
    cta: {
      heading: "Stop chasing rent in a register",
      textAfterProductName:
        "keeps your rooms, beds, tenants, monthly rent, deposits and complaints in one system, so the unpaid-rent list is ready on the 5th of every month. Our team sets it up for you in 14 days and trains your warden or manager.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "In a PG or hostel, rent comes in every month from every bed, in cash, by UPI and sometimes in two parts. Without a proper receipt and a register, the owner ends up arguing with tenants about who paid what, and settling deposits from memory when they leave."
      },
      {
        type: "p",
        text: "This guide gives you a simple PG rent receipt format, a monthly tenant rent register, and a filled-in sample, with free Excel and printable PDF templates."
      },
      {
        type: "summary",
        items: [
          "A PG rent receipt is proof that a tenant paid rent for a month: receipt number, date, tenant, room and bed, month, rent, other charges, amount paid, payment mode and the owner's signature.",
          "Give a receipt for every payment, including part payments and the security deposit, and number them in sequence.",
          "Keep a monthly rent register with one line per bed, so the unpaid list is ready on the 5th instead of after a weekend with the diary.",
          "Free Excel and printable PDF templates for the receipt and the register are below."
        ]
      },
      { type: "h2", id: "what-is-a-pg-rent-receipt", text: "What is a PG rent receipt?" },
      {
        type: "p",
        text: "A PG rent receipt is a signed record that a tenant has paid rent, or part of it, for a given month. It protects both sides:"
      },
      {
        type: "ul",
        items: [
          "The tenant has proof of payment, and many salaried tenants need rent receipts for their employer",
          "The owner has a numbered record of every payment, so a missing rent shows up immediately",
          "Disputes at exit about unpaid months or deposits are settled from paper, not memory"
        ]
      },
      { type: "h2", id: "fields-to-include", text: "PG rent receipt format: fields to include" },
      {
        type: "ul",
        items: [
          "Receipt number: a running number, never repeated",
          "Date the payment was received",
          "Your PG or hostel name and address",
          "Tenant's full name, and their room and bed number",
          "The month the rent is for",
          "Monthly rent, plus electricity or other charges if you bill them separately, and any late fee",
          "Total due, amount paid and the balance still due",
          "Payment mode (cash, UPI or bank transfer) and the UPI or bank reference number",
          "Name and signature of the person who received the money"
        ]
      },
      { type: "h2", id: "pg-rent-receipt-template", text: "Free PG rent receipt template" },
      {
        type: "p",
        text: "Here is the receipt as it prints on one A4 page. Download it as an Excel file to fill in on a computer, or as a PDF to print a pad of receipts:"
      },
      {
        type: "image",
        src: PG_RENT_RECEIPT_IMAGE,
        ...TEMPLATE_IMAGE_SIZE,
        alt: "Printable PG rent receipt format on an A4 page, with fields for receipt number, tenant, room and bed, month, rent, other charges, amount paid, payment mode and signature",
        caption: "PG rent receipt format, printable on A4"
      },
      { type: "download", href: PG_RENT_RECEIPT_DOWNLOAD, label: "Download Excel template", pdf: PG_RENT_RECEIPT_PDF },
      { type: "p", text: "Or copy the fields straight into Excel or Google Sheets:" },
      { type: "template", caption: "PG rent receipt", columns: ["Field", "Entry"], rows: PG_RENT_RECEIPT_FIELDS },
      { type: "h2", id: "pg-rent-receipt-sample", text: "PG rent receipt sample" },
      { type: "p", text: "Here is a receipt filled in for one month's rent on a twin-sharing bed:" },
      {
        type: "table",
        caption: "Sample PG rent receipt for December",
        columns: ["Field", "Entry (example)"],
        rows: PG_RENT_RECEIPT_SAMPLE_ROWS,
        note: "Example figures for illustration. Use your own rent and charges."
      },
      { type: "h2", id: "tenant-rent-register", text: "Monthly tenant rent register" },
      {
        type: "p",
        text: "Receipts prove each payment; the register shows the whole month at a glance. Keep one sheet per month with a line for every bed, filled or vacant:"
      },
      {
        type: "ul",
        items: [
          "Room and bed, tenant name and mobile number",
          "Monthly rent and the deposit you hold for that tenant",
          "Date paid, amount paid, mode and receipt number",
          "Balance still due",
          "At the bottom: total rent due, total collected and pending, checked by the owner"
        ]
      },
      { type: "download", href: PG_RENT_REGISTER_DOWNLOAD, label: "Download rent register (Excel)", pdf: PG_RENT_REGISTER_PDF },
      { type: "h2", id: "security-deposit", text: "Recording the security deposit" },
      {
        type: "p",
        text: "The deposit causes more arguments than rent, usually because it was never written down properly. A few habits prevent that:"
      },
      {
        type: "ul",
        items: [
          "Give a separate receipt for the deposit when the tenant joins, marked \"Security deposit\", not rent",
          "Write the deposit amount against the tenant in the register every month",
          "Agree in writing at joining how much notice a tenant must give and what can be deducted from the deposit",
          "At exit, write down each deduction (unpaid rent, damage) and the amount returned, and get the tenant's signature"
        ]
      },
      { type: "h2", id: "rent-receipts-for-hra", text: "Rent receipts for a tenant's HRA claim" },
      {
        type: "p",
        text: "Salaried tenants often submit rent receipts to their employer to claim house rent allowance (HRA). Employers commonly ask for the landlord's PAN when the yearly rent is above a limit, and some ask for a revenue stamp on receipts for large cash payments. Rules and employer requirements change, so ask your CA what applies before you sign receipts for tax purposes."
      },
      { type: "h2", id: "common-mistakes", text: "5 common rent receipt mistakes" },
      {
        type: "mistakes",
        items: [
          {
            title: "No receipt for cash.",
            text: "Cash payments are the ones most often disputed later. Give a numbered receipt for every payment, whatever the mode."
          },
          {
            title: "Receipts without numbers.",
            text: "Without a running number, a missing receipt can't be noticed. Number every receipt and check for gaps each month."
          },
          {
            title: "Part payments written as full rent.",
            text: "If a tenant pays in two instalments, give two receipts and show the balance on the first one."
          },
          {
            title: "Deposit mixed with rent.",
            text: "When the deposit is written in the rent column, nobody can tell at exit how much was deposit. Keep it separate."
          },
          {
            title: "Updating the register once a week.",
            text: "By then payments are forgotten. Write each payment in the register the day it comes in."
          }
        ]
      },
      { type: "h2", id: "when-registers-stop-working", text: "When the rent register stops working" },
      {
        type: "p",
        text: "A register works for one small PG. With several floors or buildings, owners spend the first week of every month adding up columns and calling tenants to check who paid. Vacant beds are found by walking the floors."
      },
      {
        type: "p",
        text: "That is when PG owners move to software. Each payment is recorded against the tenant as it comes in, part payments and deposits are kept per person, and the unpaid list and free beds are visible from a phone."
      },
      {
        type: "faq",
        id: "faq",
        text: "PG rent receipts: common questions",
        items: [
          {
            q: "What should a PG rent receipt contain?",
            a: "A receipt number, the date, the PG name and address, the tenant's name, room and bed, the month the rent is for, the rent and any other charges, the amount paid, the payment mode with its reference, the balance due, and the signature of the person who received the money."
          },
          {
            q: "Should I give a receipt for UPI payments too?",
            a: "Yes. The UPI message shows money moved, but not which month or which charges it was for. A receipt for every payment, whatever the mode, keeps the register and the tenant's records matching."
          },
          {
            q: "Should the security deposit have its own receipt?",
            a: "Yes. Give a separate receipt marked as security deposit when the tenant joins, and write the amount against the tenant in your register, so it is clear at exit how much is to be returned."
          },
          {
            q: "Can tenants use PG rent receipts to claim HRA?",
            a: "Salaried tenants often do. Employers may ask for the landlord's PAN above a yearly rent limit, and some ask for a revenue stamp on large cash receipts. Ask your CA what applies to you before signing receipts for tax purposes."
          },
          {
            q: "Can I send rent receipts on WhatsApp?",
            a: "Yes. Many owners send a photo or PDF of the signed receipt on WhatsApp. Keep your own copy or the Excel entry, numbered in sequence, as your record."
          },
          {
            q: "How do I track rent paid in instalments?",
            a: "Give a receipt for each instalment showing the balance still due, and record both payments on the tenant's line in the monthly register, so the tenant isn't chased for the full amount."
          }
        ]
      }
    ]
  },
  {
    // A comparison page (/seo competitor-pages, 2026-12-04). Every Vyapar and myBillBook fact comes
    // from their official pricing and home pages as read on 2026-12-04 (listed in the sources block);
    // re-check them each quarter and bump dateModified. ZUGEE Omni's column says only what
    // lib/product-pages/zugee-omni.js backs; e-invoice and Tally export are "Coming Soon" in
    // docs/ZUGEE-PLATFORM-PLAN.md, and e-way bills and offline use are not offered. Where the others
    // are cheaper or better for a buyer, the post says so: that is what makes the comparison credible.
    // The URL names no other brand (owner, 2026-12-05). It was /blog/vyapar-mybillbook-alternative until
    // 2026-12-05; next.config.mjs redirects that path here permanently.
    slug: "gst-billing-app-alternatives",
    published: true,
    title: "Vyapar vs myBillBook vs ZUGEE Omni: Which One Fits You?",
    h1: "Vyapar and myBillBook Alternatives: When Your Business Needs More Than Billing",
    description:
      "Vyapar, myBillBook and ZUGEE Omni compared on price, platforms, GST, e-invoicing, CRM and setup, with an honest answer on which one fits which business.",
    category: "Business Software",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-04",
    dateModified: "2026-12-04",
    ogImage: "/og/blog-gst-billing-app-alternatives.jpg",
    relatedProductSlug: "erp-crm-software",
    cta: {
      heading: "Need leads, billing and stock in one place?",
      textAfterProductName:
        "keeps your leads, customers, GST bills, payments and stock in one system your whole team can use, and our team sets it up for you in 14 days. Book a demo and see it with your own products and customers.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "Vyapar and myBillBook are two of the most popular billing apps for small businesses in India. They are low-cost, quick to start, and very good at what they are built for: GST bills, stock and payments from a phone or a single computer."
      },
      {
        type: "p",
        text: "But some businesses outgrow a billing app. A distributor with three salespeople chasing enquiries, or a trader whose staff all need to see the same customer accounts, often needs more than a billing screen. This guide compares Vyapar, myBillBook and ZUGEE Omni, our own product, and says plainly which one fits which business."
      },
      {
        type: "summary",
        items: [
          "Choose Vyapar or myBillBook if you mainly need low-cost GST billing, stock, barcodes or POS billing, and you are happy to set it up yourself. Both cost a few thousand rupees a year.",
          "Vyapar has a free mobile plan and can make bills without internet. myBillBook offers a web version, and its Pro Max plan adds e-invoicing and e-way bills.",
          "Consider ZUGEE Omni if you also need leads and follow-ups, several staff working on the same customer accounts, and a team that sets everything up and moves your data for you.",
          "ZUGEE Omni does not offer e-invoicing, e-way bills, billing without internet or app-store apps today, and its price is quote-based with a setup fee."
        ]
      },
      { type: "h2", id: "comparison-table", text: "Vyapar vs myBillBook vs ZUGEE Omni at a glance" },
      {
        type: "p",
        text: "Facts about Vyapar and myBillBook come from their own pricing and home pages, as read on 4 December 2026. Prices change often, so check their sites before you buy. Their pages don't say whether GST is included in the prices."
      },
      {
        type: "table",
        caption: "Vyapar, myBillBook and ZUGEE Omni compared",
        align: "left",
        columns: ["", "Vyapar", "myBillBook", "ZUGEE Omni"],
        rows: [
          { cells: ["Best for", "Shops and small businesses that want low-cost billing they set up themselves", "Small businesses that want billing on phone, web and desktop", "Businesses with a sales team, credit customers and several staff, who want it set up for them"] },
          { cells: ["Price (as listed, 4 Dec 2026)", "Free mobile plan. Desktop + mobile: ₹2,799 for 1 year", "Plus ₹3,490/year, Pro ₹3,990/year, Pro Max from ₹570/month billed yearly", "Quote-based: one-time setup fee plus a monthly plan"] },
          { cells: ["Free plan or trial", "Free mobile plan; trial for desktop", "Free trial through the mobile app; 7-day money-back", "No; free live demo"] },
          { cells: ["Platforms", "Android, iOS, Windows and Mac apps", "Android, iOS and web; desktop app on Pro and Pro Max", "Web browser on computers and Android phones; no app-store app"] },
          { cells: ["Billing without internet", "Yes", "Not stated", "No, needs internet"] },
          { cells: ["GST bills", "Yes", "Yes", "Yes"] },
          { cells: ["E-invoicing and e-way bills", "Yes", "Pro Max plan", "Not offered today (e-invoicing coming soon)"] },
          { cells: ["Stock", "Yes", "Yes", "Yes"] },
          { cells: ["Barcode and POS billing", "Yes", "Barcode on all plans; POS on Pro Max", "Not offered today"] },
          { cells: ["Leads and follow-ups (CRM)", "Not on its billing plans (offered as a separate product)", "Not stated", "Yes: leads, follow-ups and customer history"] },
          { cells: ["Staff logins", "Role-based multi-user access", "1 user + 1 CA on Plus and Pro; 3 users on Pro Max", "Own login for each staff member"] },
          { cells: ["Tally", "Import and export Tally data", "Export to Tally on request (Pro Max)", "Exports billing data for your accountant; direct Tally export coming soon"] },
          { cells: ["WhatsApp", "Share bills and payment reminders", "SMS and WhatsApp marketing, 500 messages a year (Pro)", "Coming soon"] },
          { cells: ["Setup", "Set it up yourself; free demo from support", "Set it up yourself; free demo", "Our team sets it up in 14 days, moves your data from Excel or Tally and trains your staff"] }
        ],
        note: "Competitor details from vyaparapp.in and mybillbook.in, 4 December 2026. ZUGEE Omni is our product."
      },
      { type: "h2", id: "when-vyapar-or-mybillbook", text: "When Vyapar or myBillBook is the better choice" },
      {
        type: "ul",
        items: [
          "You mainly make GST bills at a counter and want to start today, on your own",
          "You need barcode scanning or POS billing for a shop",
          "You need e-invoices or e-way bills generated from the billing software",
          "Your internet is unreliable and you need to bill without it (Vyapar)",
          "Your budget is a few thousand rupees a year and one or two people do all the billing"
        ]
      },
      {
        type: "p",
        text: "For a single shop or a one-person business, a billing app is usually the right tool, and paying for more would be a waste."
      },
      { type: "h2", id: "when-you-need-more", text: "Signs you need more than a billing app" },
      {
        type: "ul",
        items: [
          "Enquiries come in by phone and WhatsApp, and follow-ups are forgotten because they live in someone's head",
          "Several staff need to see the same customer's bills, payments and dues, not just the person at the billing computer",
          "Credit customers pay in parts, and the outstanding list is right only on the day someone updates it",
          "You don't have time to set up software, import your item list and train staff yourself",
          "Your business has its own workflow (trips, admissions, rooms, job work) that a general billing app doesn't follow"
        ]
      },
      { type: "h2", id: "what-zugee-omni-does", text: "What ZUGEE Omni does differently" },
      { type: "h3", text: "Leads and follow-ups before the bill" },
      {
        type: "p",
        text: "Every enquiry from a walk-in, a phone call or a reference is saved as a lead with its next follow-up. When the customer buys, the lead becomes a customer and the order becomes a bill, so a sale is tracked from the first call to the last payment."
      },
      { type: "h3", text: "One record the whole team works from" },
      {
        type: "p",
        text: "Bills, customers, payments and stock live in one place that every authorised staff member opens with their own login, from the office computer or an Android phone. When a salesperson leaves, the customer history stays with the business."
      },
      { type: "h3", text: "Set up for you, not by you" },
      {
        type: "p",
        text: "Our team learns how you sell and bill, brings your customer list, item list and opening balances across from Excel or your Tally exports, and trains your counter, sales and accounts staff. Typical setup takes 14 days."
      },
      { type: "h3", text: "Software made for your industry" },
      {
        type: "p",
        text: "ZUGEE Omni is for general trading and service businesses. If you run a fleet, a school, a PG, a hospital or a garment unit, ZUGEE has a separate product built around that work."
      },
      { type: "h2", id: "what-zugee-omni-does-not-do", text: "What ZUGEE Omni does not do today" },
      {
        type: "ul",
        items: [
          "E-invoicing (IRN) is planned but not available yet, and e-way bills are not generated from ZUGEE",
          "It needs internet: it runs in a web browser",
          "There is no app-store app; Android phones use it in the browser",
          "Barcode scanning and POS billing are not offered",
          "Prices are not published: you get a quote on a call, and there is a one-time setup fee"
        ]
      },
      {
        type: "p",
        text: "If any of these is a must-have for you, Vyapar or myBillBook may suit you better. We would rather tell you now than after you pay."
      },
      { type: "h2", id: "how-to-choose", text: "How to choose in 5 questions" },
      {
        type: "mistakes",
        items: [
          { title: "Who will use it?", text: "One person at a counter points to a billing app. Several staff sharing customers and dues points to a system like ZUGEE Omni." },
          { title: "Do you sell through enquiries?", text: "If sales start with calls and follow-ups, you need leads in the same system as the bills." },
          { title: "Do you need e-invoices or e-way bills from the software?", text: "If yes, today choose a tool that generates them, such as Vyapar or myBillBook's Pro Max plan." },
          { title: "Who will set it up?", text: "Self-serve apps are cheap because you do the setup. If you want your data moved and staff trained, budget for a setup fee." },
          { title: "What does your accountant need?", text: "Ask your CA how they want your billing data. Many keep Tally for returns, whichever billing tool you choose." }
        ]
      },
      {
        type: "faq",
        id: "faq",
        text: "Vyapar, myBillBook and ZUGEE Omni: common questions",
        items: [
          {
            q: "What is the best alternative to Vyapar?",
            a: "It depends on why you are switching. For another low-cost billing app, myBillBook is the closest alternative. If you need leads, follow-ups and several staff working on the same customer accounts, with setup done for you, ZUGEE Omni is built for that."
          },
          {
            q: "Is Vyapar or myBillBook better?",
            a: "Both make GST bills and track stock. Vyapar has a free mobile plan and can make bills without internet. myBillBook has a web version, and its Pro Max plan adds e-invoicing, e-way bills and POS billing. Compare their current plans on their own sites, since prices change often."
          },
          {
            q: "Is ZUGEE Omni cheaper than Vyapar or myBillBook?",
            a: "No. Vyapar and myBillBook cost a few thousand rupees a year. ZUGEE Omni has a one-time setup fee and a monthly plan, quoted on a call, because our team sets up the software, moves your data and trains your staff."
          },
          {
            q: "Does ZUGEE Omni generate e-invoices and e-way bills?",
            a: "Not today. E-invoicing is planned, and e-way bills are not generated from ZUGEE. If you need them from your billing software now, choose a tool that offers them."
          },
          {
            q: "Can I move from Vyapar or myBillBook to ZUGEE Omni?",
            a: "Yes. During setup our team brings your customer list, item list with prices and opening balances across from Excel exports, and checks them with you before you go live."
          }
        ]
      },
      {
        type: "sources",
        text: "Sources (checked 4 December 2026)",
        items: [
          { label: "Vyapar pricing", href: "https://vyaparapp.in/index.php/pricing" },
          { label: "Vyapar home page and FAQ", href: "https://vyaparapp.in/" },
          { label: "myBillBook pricing", href: "https://mybillbook.in/pricing" }
        ]
      }
    ]
  },
  {
    // Search Console (Sep–Dec 2026): /hospital-management-software shows for "patient registration
    // software", "patient management software" and "patient admission software" at #70–99. This
    // post answers the how-to search behind them and links to the product page. Claims about ZUGEE
    // Care come from lib/product-pages/care.js only (no ABDM, HIPAA or ISO claims: see that file).
    // Legal points stay general and point to an adviser: health data is a YMYL topic.
    slug: "patient-registration-form-format",
    published: true,
    // SXO (2026-12-20): Search Console showed impressions but a low click rate, so the title and
    // description now say what searchers ask for: free, Excel and PDF.
    title: "Patient Registration Form Format: Free Template (PDF, Excel)",
    h1: "Patient Registration Form Format for Clinics and Hospitals (Free Template)",
    description:
      "Free patient registration form format for clinics and hospitals in India, in PDF and Excel: the fields, the registration steps, the UHID and mistakes to avoid.",
    category: "Healthcare",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-12-04",
    dateModified: "2026-12-20",
    ogImage: "/og/blog-patient-registration-form-format.jpg",
    relatedProductSlug: "hospital-management-software",
    cta: {
      heading: "Register each patient once",
      textAfterProductName:
        "keeps patient registration and history, appointments, OP and IP admissions, billing, pharmacy and lab reports in one record, so a returning patient never gets a second file. Our team sets it up for your hospital or clinic in 14 days and trains your reception staff.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "Every patient's journey through a clinic or hospital starts at the registration desk. The details written there decide whether the doctor knows about an allergy, whether the bill reaches the right insurer, and whether the patient's old reports can be found at the next visit."
      },
      {
        type: "p",
        text: "Yet many registration forms are copied from an old register, with fields nobody uses and important ones missing. This guide gives you a clear patient registration form format, explains what each field is for, and includes a free template you can print or use in Excel."
      },
      {
        type: "summary",
        items: [
          "A patient registration form records who the patient is, how to reach them, why they have come, and the medical and payment details the hospital needs before treatment.",
          "Fields to include: registration number (UHID), date, name, date of birth, sex, mobile, address, guardian, visit type, doctor, allergies, long-term conditions, current medicines, emergency contact, payment and consent.",
          "Give each patient one UHID for life, and search by mobile number before registering, so a returning patient never gets a second file.",
          "A free printable PDF and an Excel version of the form are below."
        ]
      },
      { type: "h2", id: "what-is-a-patient-registration-form", text: "What is a patient registration form?" },
      {
        type: "p",
        text: "A patient registration form is the first record a clinic or hospital makes for a patient. It is filled in once, at the first visit, and checked and updated at later visits. The hospital uses it to:"
      },
      {
        type: "ul",
        items: [
          "Identify the patient correctly at every visit",
          "Warn the doctor about allergies and long-term conditions before treatment",
          "Contact the patient or their family when needed",
          "Bill the patient, the insurer or the TPA correctly",
          "Link every visit, report and bill to one patient record"
        ]
      },
      { type: "h2", id: "fields-to-include", text: "Patient registration form format: fields to include" },
      { type: "h3", text: "1. Registration details" },
      {
        type: "ul",
        items: [
          "Registration number or UHID: one number per patient, never reused",
          "Date and time of registration",
          "Name of the staff member who registered the patient"
        ]
      },
      { type: "h3", text: "2. Patient details" },
      {
        type: "ul",
        items: [
          "Full name, spelt as on the patient's ID",
          "Date of birth, or age if the date is not known",
          "Sex",
          "Mobile number, and an alternate number",
          "Address with PIN code",
          "For a child, or a patient who cannot give details: guardian or attendant name and relation"
        ]
      },
      { type: "h3", text: "3. Identity (only what you need)" },
      {
        type: "ul",
        items: [
          "ID proof type and number, if your hospital or an insurer requires it",
          "ABHA (Ayushman Bharat Health Account) number, if the patient has one and wants it recorded"
        ]
      },
      { type: "h3", text: "4. Visit details" },
      {
        type: "ul",
        items: [
          "Visit type: OP, IP or emergency",
          "Department and doctor",
          "Referred by: a doctor's name, or self",
          "Reason for the visit, in the patient's own words"
        ]
      },
      { type: "h3", text: "5. Medical basics" },
      {
        type: "ul",
        items: [
          "Known allergies to medicines or food; write \"none known\" rather than leaving it blank",
          "Long-term conditions such as diabetes, high BP, asthma or heart disease",
          "Medicines the patient takes regularly",
          "Blood group, if known"
        ]
      },
      { type: "h3", text: "6. Emergency contact" },
      { type: "ul", items: ["Name", "Relation to the patient", "Mobile number"] },
      { type: "h3", text: "7. Payment" },
      {
        type: "ul",
        items: [
          "Payment mode: cash, UPI, card or insurance",
          "Insurance company or TPA name, and the policy or card number",
          "Employer or scheme, if the bill goes to one"
        ]
      },
      { type: "h3", text: "8. Consent and signature" },
      {
        type: "ul",
        items: [
          "Consent to register the patient and keep their records",
          "Patient's or guardian's signature, and the date"
        ]
      },
      { type: "h2", id: "patient-registration-form-template", text: "Free patient registration form template" },
      {
        type: "p",
        text: "Here is the form as it prints on one A4 page. Download it as an Excel file, or as a printable PDF for your registration desk:"
      },
      {
        type: "image",
        src: PATIENT_REGISTRATION_IMAGE,
        ...TEMPLATE_IMAGE_SIZE,
        alt: "Printable patient registration form on an A4 page, with fields for UHID, patient details, visit, allergies, long-term conditions, emergency contact, payment and consent",
        caption: "Patient registration form, printable on A4"
      },
      { type: "download", href: PATIENT_REGISTRATION_DOWNLOAD, label: "Download Excel template", pdf: PATIENT_REGISTRATION_PDF },
      { type: "p", text: "Or copy the fields straight into Excel or Google Sheets:" },
      { type: "template", caption: "Patient registration form", columns: ["Field", "Entry"], rows: PATIENT_REGISTRATION_FIELDS },
      { type: "h2", id: "uhid", text: "UHID: one number for each patient, for life" },
      {
        type: "p",
        text: "A UHID (unique hospital ID, also called the MR or hospital number) is the number a hospital gives a patient at the first visit. Every later visit, admission, report and bill is filed under the same number, so the patient's full history is in one place."
      },
      {
        type: "ul",
        items: [
          "Give the UHID at the first visit, and print it on the OP card the patient keeps",
          "Before registering anyone, search by mobile number and name to check whether they already have one",
          "Never reuse a number, even for a patient who has not come for years",
          "Give each visit its own OP number, linked to the patient's UHID"
        ]
      },
      { type: "h2", id: "op-vs-ip-registration", text: "OP registration and IP admission: what changes" },
      {
        type: "p",
        text: "OP (outpatient) registration is the form above, plus a visit slip or OP number for each visit. When a patient is admitted, the IP (inpatient) admission form adds the details the ward and the billing desk need:"
      },
      {
        type: "ul",
        items: [
          "Admission date and time",
          "Ward and bed number",
          "Admitting doctor and department",
          "Provisional diagnosis",
          "Attendant's name, relation and mobile",
          "Advance or deposit paid",
          "Consent for admission"
        ]
      },
      {
        type: "p",
        text: "Consent for a surgery or procedure is a separate form, signed before that procedure. The registration consent does not cover it."
      },
      { type: "h2", id: "keep-details-private", text: "Keep patient details private" },
      {
        type: "p",
        // Freshness review (2026-12-20): DPDP Rules, 2025 (G.S.R. 846(E), 13 Nov 2025) and the phased
        // commencement (G.S.R. 843(E)): main duties from 13 May 2027. Sources block below.
        text: "Health details are among the most sensitive information a business holds. India's Digital Personal Data Protection Act, 2023 covers personal data like this, and the Digital Personal Data Protection Rules, 2025, notified on 13 November 2025, bring it into force in stages. The main duties for a hospital, such as a clear notice to patients about their data, reasonable security safeguards, reporting a data breach and deleting data that is no longer needed, apply from 13 May 2027. Ask your legal adviser what they mean for your hospital. Some simple habits help in any case:"
      },
      {
        type: "ul",
        items: [
          "Collect only the fields you actually use",
          "Keep filled forms in a locked cupboard, not on the reception counter",
          "Don't send patient details or reports over personal WhatsApp groups",
          "Give each staff member access only to what their desk needs"
        ]
      },
      { type: "h2", id: "common-mistakes", text: "5 common registration mistakes" },
      {
        type: "mistakes",
        items: [
          {
            title: "A new file for a returning patient.",
            text: "When reception doesn't search first, the same patient ends up with two or three numbers, and their history is split between them. Always search by mobile number before registering."
          },
          {
            title: "Leaving the allergy field blank.",
            text: "A blank field could mean \"no allergies\" or \"nobody asked\". Ask every patient, and write \"none known\" when there are none."
          },
          {
            title: "Writing only the age.",
            text: "An age written today is wrong next year. Record the date of birth where the patient knows it."
          },
          {
            title: "No guardian details for a child.",
            text: "For a minor, record the parent or guardian's name, relation and mobile, and have them sign the consent."
          },
          {
            title: "Reports and bills filed separately.",
            text: "If lab reports and bills are not filed under the patient's UHID, the doctor can't find them at the next visit. Write the UHID on every report and bill."
          }
        ]
      },
      { type: "h2", id: "when-paper-stops-working", text: "When paper registration stops working" },
      {
        type: "p",
        text: "A paper form and an OP register work for a small clinic. As patient numbers grow, reception spends more time searching registers than seeing patients, duplicate files appear, and old reports become hard to find."
      },
      {
        type: "p",
        text: "That is when clinics and hospitals move registration into software. The patient is registered once and found by name or mobile number at every visit, and their appointments, bills and reports are added to the same record."
      },
      { type: "link", href: "/blog/hospital-bill-format", text: "Hospital bill format: free OP and IP bill template with an itemised charges sheet" },
      { type: "link", href: "/blog/opd-register-format", text: "OPD register format: free OP and IP register in Excel and PDF" },
      { type: "link", href: "/blog/how-to-manage-hospital-or-clinic", text: "How to manage a hospital or clinic in India: the complete guide" },
      {
        type: "faq",
        id: "faq",
        text: "Patient registration: common questions",
        items: [
          {
            q: "What is a patient registration form?",
            a: "It is the first record a clinic or hospital makes for a patient: their identity, contact details, reason for the visit, allergies and long-term conditions, emergency contact, payment details and consent. It is filled in at the first visit and checked at later visits."
          },
          {
            q: "What details are needed for patient registration?",
            a: "At a minimum: full name, date of birth or age, sex, mobile number, address, visit type, doctor or department, known allergies, emergency contact, payment mode and the patient's or guardian's signature. Add ID proof or insurance details only when you need them."
          },
          {
            q: "What are the steps of patient registration?",
            a: "1. Search for the patient by mobile number, so a returning patient keeps one record. 2. For a new patient, fill in the registration form and check it. 3. Give the patient a registration number (UHID). 4. Record the visit as OP, or as an IP admission with its extra details. 5. Take the patient's or guardian's consent and signature. 6. Collect the consultation or advance payment and send the patient to the doctor."
          },
          {
            q: "What is a UHID number in a hospital?",
            a: "A UHID is the unique number a hospital gives a patient at the first visit. Every later visit, admission, report and bill is filed under it, so the patient's history stays in one place. It should never be reused."
          },
          {
            q: "What is the difference between OP and IP registration?",
            a: "OP registration is for a patient who sees the doctor and goes home the same day. IP admission is for a patient who stays in the hospital, and it adds the admission date, ward and bed, admitting doctor, attendant details, advance paid and consent for admission."
          },
          {
            q: "Is the registration consent enough for a procedure?",
            a: "No. The registration consent covers registering the patient and keeping their records. Consent for a surgery or procedure is a separate form that the patient or guardian signs before it."
          },
          {
            q: "Can I use this patient registration form in Excel?",
            a: "Yes. Download the Excel template above. It is set up to print on A4, and you can also fill it in on a computer and save one file per patient."
          }
        ]
      },
      {
        type: "sources",
        text: "Sources",
        items: [
          {
            label: "PIB: Digital Personal Data Protection Rules, 2025 notified",
            href: "https://pib.gov.in/PressReleasePage.aspx?PRID=2190655"
          }
        ]
      }
    ]
  },
  {
    // A buyer's guide, so it doesn't compete with the product page for "fleet management software
    // India" (that page's H1 is the keyword itself): this post answers what owners research before
    // buying and sends them to /fleet-management-software. Everything said about ZUGEE Fleet is
    // backed by lib/product-pages/fleet.js; the rest is general advice, not claims.
    slug: "fleet-management-software-buyers-guide",
    published: true,
    title: "Fleet Management Software in India: A Buyer's Guide",
    h1: "How to Choose Fleet Management Software for Your Transport Business in India",
    description:
      "How to choose fleet management software for a transport business in India: the features that matter, what to ask about GPS and WhatsApp, and how to switch.",
    category: "Fleet & Transport",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-11-12",
    dateModified: "2026-12-02",
    ogImage: "/og/blog-fleet-management-software-buyers-guide.jpg",
    relatedProductSlug: "fleet-management-software",
    cta: {
      heading: "See fleet management software built for Indian transport",
      textAfterProductName:
        "keeps your vehicles, drivers, bookings, trips, maintenance and GST billing in one system, and runs in a browser on office computers and Android phones. Our team sets it up for your fleet in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "Most transport businesses in India start the same way: a logbook for trips, a WhatsApp group for drivers, an Excel sheet for bills and Tally for the accountant. With three or four vehicles it works. Somewhere past that, the owner spends the day on the phone asking where each lorry is, which trips are unbilled and when a vehicle was last serviced."
      },
      {
        type: "p",
        text: "Fleet management software puts all of that in one place. But there are many products, they all promise a lot, and the wrong choice costs months. This guide explains what the software should do for a transport business, what to check carefully before you pay, and how to switch without disturbing your trips."
      },
      {
        type: "summary",
        items: [
          "Fleet management software keeps vehicles, drivers, bookings, trips, maintenance and billing in one record that the whole office works from.",
          "The features that matter for Indian transport: bookings and dispatch, digital trip sheets, maintenance history per vehicle, GST billing from the trip, data your CA can use in Tally, and access from an Android phone.",
          "Check carefully before you pay: who supplies GPS and what it costs, whether WhatsApp sending is live today, and whether e-way bills are generated or only recorded.",
          "Ask every vendor who sets it up, who moves your data across, how long until you are live, and whether you can export your data."
        ]
      },
      { type: "h2", id: "what-it-does", text: "What fleet management software does" },
      {
        type: "p",
        text: "At its core, fleet management software is one record of your business that everyone works from. Instead of each person keeping their own notes, the office, the dispatch desk and the accounts team see the same vehicles, the same bookings and the same bills."
      },
      {
        type: "ul",
        items: [
          "Vehicles: every truck, tanker, cab or bus with its registration, type and history",
          "Drivers: their details and the trips each one has run",
          "Bookings: what the customer asked for, when, and at what rate",
          "Trips: which vehicle and driver ran which booking, on which route",
          "Maintenance: services, repairs and part changes for each vehicle, with costs",
          "Billing: bills raised from the trip, with GST, so no trip goes unbilled"
        ]
      },
      { type: "h2", id: "signs-you-need-it", text: "Signs your transport business needs it" },
      {
        type: "ul",
        items: [
          "You can't say how many trips a vehicle ran last month without counting logbook pages",
          "Drivers get their duty in WhatsApp messages that are buried by the next morning",
          "Bills are typed days after the trip, and now and then one is never raised",
          "Services are remembered rather than recorded, until a lorry breaks down loaded",
          "Only one person in the office knows the full picture, and the business stops when they are on leave"
        ]
      },
      {
        type: "table",
        caption: "Paper and WhatsApp, Excel, and fleet management software compared",
        align: "left",
        columns: ["Area", "Paper & WhatsApp", "Excel", "Fleet software"],
        rows: [
          { cells: ["Trip record", "Logbook, often late", "One sheet per person", "Saved against vehicle, driver and booking"] },
          { cells: ["Billing", "Typed from a diary", "Copied from sheets", "Raised from the trip"] },
          { cells: ["Maintenance", "From memory", "If someone updates it", "History per vehicle"] },
          { cells: ["Who knows what", "Whoever was on the call", "Whoever has the file", "Everyone with a login"] }
        ]
      },
      { type: "h2", id: "must-have-features", text: "Features that matter for Indian transport businesses" },
      { type: "h3", text: "Bookings and dispatch in one list" },
      {
        type: "p",
        text: "The dispatch desk should take a booking when the customer calls and assign a free vehicle and driver to it on the same screen. Check that you can see at a glance which vehicles are out, which are at the yard and which are in for service."
      },
      { type: "h3", text: "Digital trip sheets" },
      {
        type: "p",
        text: "Each trip should have its own record: the booking, vehicle, driver, route and charges. This replaces the paper trip sheet collected from the cabin at the end of the week, and it is what billing and profit reports are built from."
      },
      { type: "h3", text: "Maintenance history for every vehicle" },
      {
        type: "p",
        text: "Before a long run, the office should be able to check when the vehicle was last serviced and what was done. A history per vehicle also shows which lorries cost more to keep running than they earn."
      },
      { type: "h3", text: "GST billing from the trip record" },
      {
        type: "p",
        text: "The bill should come straight from the finished trip, with your business and customer details filled in. Ask how GST is handled for your customers, and have your CA confirm the treatment for your business."
      },
      { type: "h3", text: "Works with Tally, so your CA keeps their system" },
      {
        type: "p",
        text: "Most CAs in India work in Tally and won't want to change. Good fleet software runs your daily operations and billing, and gives your accountant the billing data they need for returns and audits."
      },
      { type: "h3", text: "Usable on an Android phone" },
      {
        type: "p",
        text: "Supervisors and staff are rarely at a desk. Check that the software opens on an ordinary Android phone, and that each person has their own login and sees only what their role needs."
      },
      { type: "h2", id: "ask-carefully", text: "What to check carefully before you pay" },
      {
        type: "p",
        text: "Some features sound simple in a sales call but depend on outside services, extra hardware or work that is still being built. Ask to see each one working, with your own example, before you count on it."
      },
      { type: "h3", text: "GPS tracking" },
      {
        type: "ul",
        items: [
          "Who supplies the GPS device or SIM-based tracking, and what does it cost per vehicle per month?",
          "Is tracking part of the software you are buying, or a separate provider's app?",
          "How is the driver's consent handled when tracking is by phone?"
        ]
      },
      { type: "h3", text: "WhatsApp messages to customers and drivers" },
      {
        type: "ul",
        items: [
          "Is WhatsApp sending live today, or planned?",
          "Does it use the official WhatsApp Business platform, and who pays the message charges?"
        ]
      },
      { type: "h3", text: "E-way bills, fuel and FASTag" },
      {
        type: "ul",
        items: [
          "Does the software generate e-way bills, or only record the number you created on the GST portal?",
          "Are fuel and FASTag entries typed in, or read from statements?"
        ]
      },
      {
        type: "p",
        text: "None of these is a reason to avoid a product. The point is to know exactly what you are getting on day one, and what is planned for later."
      },
      { type: "h2", id: "questions-to-ask", text: "6 questions to ask every vendor" },
      {
        type: "mistakes",
        items: [
          {
            title: "Who sets it up?",
            text: "Software you have to configure yourself often stays half set up. Ask whether the vendor's team maps your workflow and trains your staff."
          },
          {
            title: "Who moves my data across?",
            text: "Your vehicle list, drivers and customers already live in Excel or Tally. Ask who brings them across, and in what format they need it."
          },
          {
            title: "How long until we are live?",
            text: "Ask for a realistic timeline from signing to the first real booking, and what you need to provide each week."
          },
          {
            title: "How is it priced?",
            text: "Ask what the setup fee covers, what the monthly or yearly charge depends on (users, branches, vehicles) and whether there is any annual maintenance charge on top."
          },
          {
            title: "Can I export my data?",
            text: "Your trip and billing history belongs to you. Make sure you can export it at any time, and that leaving doesn't mean losing it."
          },
          {
            title: "Does it fit my vehicles?",
            text: "Trucks, tankers, cabs and buses run differently. Ask to see the software with your own vehicle numbers, routes and customers, not a generic demo."
          }
        ]
      },
      { type: "h2", id: "how-to-switch", text: "How to switch without disturbing your trips" },
      {
        type: "ul",
        items: [
          "Pick a quieter week, not the start of a peak season",
          "Start with the master lists: vehicles, drivers and customers",
          "Run new bookings in the software while finishing the old trips on paper",
          "Train the dispatch desk and the billing staff on their own screens first",
          "Once a full week of trips is billed from the software, retire the logbook"
        ]
      },
      { type: "h2", id: "where-zugee-fleet-fits", text: "Where ZUGEE Fleet fits" },
      {
        type: "p",
        text: "ZUGEE Fleet is fleet management software made for transport businesses in India: goods transport, truck and tanker owners, cab operators, tourist buses and school transport. It covers vehicles, drivers, bookings, trips, maintenance and GST billing, and runs in a web browser on office computers and Android phones."
      },
      {
        type: "p",
        text: "Our team sets it up for your business in 14 days, brings your vehicle, driver and customer lists across from Excel or your Tally exports, and trains your staff. Your accountant keeps Tally, and we export the billing data they need. WhatsApp sending is coming soon to ZUGEE products, and we will tell you on the demo call when it is ready."
      },
      { type: "link", href: "/blog/what-is-fleet-management-software", text: "What is fleet management software? Meaning and how it works" },
      { type: "link", href: "/blog/excel-vs-fleet-management-software", text: "Excel vs fleet management software: when to switch" },
      { type: "link", href: "/blog/how-to-manage-transport-business", text: "How to manage a transport business: the complete guide" },
      { type: "link", href: "/blog/fleet-management-software-cost", text: "How much does fleet management software cost?" },
      {
        type: "faq",
        id: "faq",
        text: "Fleet management software: common questions",
        items: [
          {
            q: "How much does fleet management software cost in India?",
            a: "It depends on the vendor. The price is usually a one-time setup fee plus a monthly or yearly charge that depends on users, branches or vehicles. GPS devices and message charges are often billed separately, so ask for every charge in writing before you sign."
          },
          {
            q: "Do I need GPS tracking to use fleet management software?",
            a: "No. Bookings, trips, maintenance and billing work without GPS. Tracking adds live vehicle location, but it needs a GPS device or phone-based tracking and usually has its own monthly charge per vehicle."
          },
          {
            q: "Can my accountant keep using Tally?",
            a: "Yes, if the software exports the billing data your CA needs. Fleet software runs your daily operations and billing; your CA can keep Tally for filings and audits."
          },
          {
            q: "Does fleet management software work for cabs and buses, not just trucks?",
            a: "It should. Check that it handles your vehicle types and the way you bill them. ZUGEE Fleet is made for goods transport, truck and tanker owners, cab operators, tourist buses and school transport."
          },
          {
            q: "How long does it take to switch from paper or Excel?",
            a: "It depends on who does the setup and how clean your current lists are. When the vendor's team maps your workflow, brings your data across and trains your staff, it can take a couple of weeks. ZUGEE's typical setup takes 14 days."
          }
        ]
      }
    ]
  },
  {
    // Topic and know-how drawn from the ZUGEE Fleet clickable prototype (fixed cost per day,
    // mileage checks, detention, lorry hire). Written as a guide: it claims nothing about what
    // ZUGEE Fleet does beyond its product page (lib/product-pages/fleet.js). Every ₹ figure is a
    // labelled example, not an industry average.
    slug: "truck-trip-profit-calculation",
    published: true,
    // Search Console (90 days to 2026-12-02): 106 impressions at average position 8.9 but 1 click,
    // so the title leads with the formula and the worked example people are searching for.
    // SXO (2026-12-20): Search Console showed impressions but a low click rate, so the title and
    // description now say what searchers ask for: free, Excel and PDF.
    title: "Truck Trip Profit Calculator: Formula and Worked Example",
    h1: "How to Calculate Profit on Each Truck Trip (With Example)",
    description:
      "Freight minus diesel isn't profit. A free truck trip profit calculator and formula, with fixed cost per day, tyre provision and a Salem to Chennai example.",
    category: "Fleet & Transport",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-11-04",
    dateModified: "2026-12-20",
    ogImage: "/og/blog-truck-trip-profit-calculation.jpg",
    relatedProductSlug: "fleet-management-software",
    cta: {
      heading: "Keep every trip's numbers in one place",
      textAfterProductName:
        "saves each trip against its vehicle, driver and booking, keeps every vehicle's maintenance history and what it cost, and raises the bill from the trip record. Our team sets it up for your fleet in 14 days.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "Ask a transport owner how much a trip made, and the usual answer is the freight minus the diesel. That number feels good, but it is not your profit. It leaves out the empty return, the tolls, the driver's bata, tyre wear, and the EMI and insurance that have to be paid whether the lorry runs or not."
      },
      {
        type: "p",
        text: "This guide shows how to work out the real profit on one trip, step by step, with a worked example you can copy for your own lorries."
      },
      {
        type: "summary",
        items: [
          "Real profit on a trip = freight − running costs − wear costs − fixed cost for the days the lorry was busy.",
          "Running costs: diesel, tolls, driver bata, loading and other trip expenses, for the loaded leg and the return.",
          "Wear costs: a per-km provision for tyres, service and repairs.",
          "Fixed costs: a year of EMI, insurance, permit, road tax and salary, divided by 365 to give a cost per day.",
          "In the worked example below, freight minus diesel suggests about ₹20,000. The real profit is ₹360."
        ]
      },
      { type: "h2", id: "trip-profit-calculator", text: "Truck trip profit calculator" },
      {
        type: "p",
        text: "Enter your own trip below. It starts with the example trip from this guide; every part of the sum is explained in the sections that follow."
      },
      { type: "tool", tool: "truck-trip-profit" },
      {
        type: "nextStep",
        heading: "Working this out for every trip?",
        text: "ZUGEE Fleet keeps each vehicle's trips, bills and the expenses you record in one place, so you can see what each vehicle costs to run. Our team sets it up for your fleet in 14 days.",
        links: [{ href: "/fleet-management-software", text: "See ZUGEE Fleet" }],
        whatsappDemo: { product: "ZUGEE Fleet", page: "truck trip profit" }
      },
      { type: "h2", id: "three-kinds-of-cost", text: "The three kinds of cost on every trip" },
      {
        type: "p",
        text: "Every rupee a lorry costs falls into one of three groups. Profit is what is left of the freight after all three."
      },
      { type: "h3", text: "1. Running costs: paid because the trip happened" },
      {
        type: "ul",
        items: [
          "Diesel, for the loaded leg and the return",
          "Tolls / FASTag deductions, both ways",
          "Driver bata and any helper's bata",
          "Loading and unloading charges you pay",
          "Other trip expenses: parking, weighbridge, police or check-post receipts"
        ]
      },
      { type: "h3", text: "2. Wear costs: paid per kilometre, but later" },
      {
        type: "ul",
        items: [
          "Tyres, which wear out with every kilometre",
          "Regular service: oil, filters, greasing",
          "Repairs that come with running: brakes, clutch, suspension"
        ]
      },
      {
        type: "p",
        text: "These don't come out of your pocket on the day of the trip, which is why they are easy to forget. Set aside a fixed amount per kilometre for them. Work it out from your own tyre and service bills over the last year divided by the kilometres run."
      },
      { type: "h3", text: "3. Fixed costs: paid whether the lorry runs or not" },
      {
        type: "ul",
        items: [
          "EMI on the vehicle loan",
          "Insurance premium",
          "Permit and road tax",
          "The driver's monthly salary, if you pay one on top of bata"
        ]
      },
      { type: "h2", id: "fixed-cost-per-day", text: "Work out your fixed cost per day" },
      {
        type: "p",
        text: "Fixed costs are billed monthly or yearly, but a trip takes days. Turn them into a cost per day, then charge each trip for the days it kept the lorry busy:"
      },
      {
        type: "p",
        text: "Fixed cost per day = (EMI × 12 + insurance + permit and road tax + driver salary × 12) ÷ 365"
      },
      {
        type: "table",
        caption: "Example fixed cost per day for one lorry",
        columns: ["Fixed cost (example)", "Per year"],
        rows: [
          { cells: ["EMI ₹45,000 × 12", "₹5,40,000"] },
          { cells: ["Insurance", "₹60,000"] },
          { cells: ["Permit and road tax", "₹40,000"] },
          { cells: ["Driver salary ₹18,000 × 12", "₹2,16,000"] },
          { cells: ["Total per year", "₹8,56,000"], bold: true },
          { cells: ["Per day (÷ 365)", "₹2,345"], bold: true }
        ],
        note: "Example figures for illustration. Use your own loan, policy and permit amounts."
      },
      {
        type: "p",
        text: "Divide by 365, not by the days the lorry actually ran. A lorry that stands idle for a week still pays its EMI that week, and spreading the cost over every day shows you what idle days really cost."
      },
      { type: "h2", id: "worked-example", text: "Worked example: one round trip" },
      {
        type: "p",
        text: "A 10-wheeler takes a 12-tonne load from Salem to Chennai for ₹28,000 freight and comes back empty. The round trip is 680 km and keeps the lorry busy for 2 days. The lorry normally gives 4 km per litre."
      },
      {
        type: "table",
        caption: "Example profit on one Salem to Chennai round trip",
        columns: ["Item (example)", "Amount"],
        rows: [
          { cells: ["Freight from the customer", "₹28,000"], bold: true },
          { cells: ["Diesel: 680 km ÷ 4 km/l = 170 L × ₹93", "− ₹15,810"] },
          { cells: ["Tolls, both ways", "− ₹3,200"] },
          { cells: ["Driver bata, 2 days", "− ₹1,000"] },
          { cells: ["Loading and unloading", "− ₹600"] },
          { cells: ["Other expenses", "− ₹300"] },
          { cells: ["Tyres and service: 680 km × ₹3", "− ₹2,040"] },
          { cells: ["Fixed cost: 2 days × ₹2,345", "− ₹4,690"] },
          { cells: ["Real profit on the trip", "₹360"], bold: true }
        ],
        note: "Example figures for illustration, not industry rates. Diesel price, mileage, tolls and bata vary by route and lorry."
      },
      {
        type: "p",
        text: "Freight minus the diesel to Chennai alone would have shown about ₹20,000. The real figure is ₹360. The lorry did not lose money, but it barely covered its costs, and only the full calculation shows that."
      },
      {
        type: "p",
        text: "The same sheet shows what would change the result. A return load from Chennai earns fresh freight while most of the return leg's costs are already counted above. Two days' detention billed to the customer, covered below, would turn ₹360 into several thousand."
      },
      { type: "h2", id: "profit-per-day", text: "Profit per day: compare trips of different lengths" },
      {
        type: "p",
        text: "A two-day trip that makes ₹4,000 and a one-day trip that makes ₹3,000 are not equal. In the second case the lorry is free a day earlier for another load. To compare them, divide each trip's real profit by the days it kept the lorry busy:"
      },
      { type: "p", text: "Profit per day = real profit on the trip ÷ days the lorry was busy" },
      {
        type: "p",
        text: "In the examples above, the two-day trip makes ₹2,000 a day and the one-day trip ₹3,000. Because the fixed cost per day is already counted in each trip, any profit per day above zero means the lorry earned more than it costs to own. Track it for each lorry and each route over a month, and the routes and customers worth chasing stand out."
      },
      { type: "h2", id: "check-diesel-mileage", text: "Check diesel mileage on every fill" },
      {
        type: "p",
        text: "Diesel is the biggest cost on most trips, so it is worth checking every time the tank is filled. Fill to full each time and note the odometer reading at the pump. Then:"
      },
      {
        type: "ul",
        items: [
          "Mileage = kilometres since the last full fill ÷ litres filled now",
          "Compare it with that lorry's normal figure, not the fleet average: an older lorry or a loaded tanker runs differently",
          "Decide how big a drop you will look into, for example 15 to 20% below normal, and check every fill that crosses it"
        ]
      },
      {
        type: "p",
        text: "A low figure has an explanation: a wrong odometer entry, a leak, tyre pressure, an overloaded trip, a hilly route, or diesel going missing. Asking the question on the day of the fill is far easier than a month later."
      },
      { type: "h2", id: "detention-charges", text: "Charge detention when the lorry is held" },
      {
        type: "p",
        text: "Every extra day a lorry waits at a factory gate costs you a day of fixed cost, and earns nothing unless you bill it. Detention only works if the terms are agreed before loading:"
      },
      {
        type: "ul",
        items: [
          "Free time at loading and at unloading, for example 24 hours",
          "A rate per day after that, by truck type",
          "Whether a part day counts as a full day",
          "Arrival and release times written on the LR or trip sheet and signed, so the bill can't be argued"
        ]
      },
      {
        type: "p",
        text: "Example: the lorry reaches the unloading point at 9 am Monday and is released at 1 pm Wednesday. That is 52 hours held. With 24 hours free, 28 hours are chargeable, which is 2 days if each started day counts. At ₹2,000 a day, add ₹4,000 to the freight bill."
      },
      { type: "h2", id: "market-lorry-trips", text: "If you hire a market lorry" },
      {
        type: "p",
        text: "When you carry a load in a hired lorry, the owner's running and fixed costs are not yours. Your margin on the trip is the freight from the customer minus the lorry hire, minus anything you pay on the owner's behalf. Two habits protect that margin:"
      },
      {
        type: "ul",
        items: [
          "Pay the owner's balance only after the signed LR (proof of delivery) reaches your office",
          "Write in the hire memo that shortage or damage in transit is deducted from the balance"
        ]
      },
      { type: "h2", id: "mistakes-that-hide-losses", text: "5 mistakes that hide losses" },
      {
        type: "mistakes",
        items: [
          {
            title: "Ignoring the empty return.",
            text: "A one-way load still burns diesel and tolls on the way back. Price the trip on the round trip unless a return load is confirmed."
          },
          {
            title: "Leaving out fixed costs.",
            text: "EMI, insurance and permits don't appear on a trip sheet, so they get forgotten. Charge every trip its days of fixed cost."
          },
          {
            title: "No provision for tyres and service.",
            text: "A set of tyres paid for in one month makes that month look terrible and the others look better than they were. A per-km provision spreads it fairly."
          },
          {
            title: "Not billing detention.",
            text: "If the waiting time isn't written down and signed, it can't be billed. Record arrival and release times on every trip."
          },
          {
            title: "Working from memory.",
            text: "Profit worked out at month end from a diary and phone calls is a guess. Each trip needs its own record of freight and expenses, written while the trip runs."
          }
        ]
      },
      { type: "h2", id: "keep-numbers-per-trip", text: "Keep the numbers per trip" },
      {
        type: "p",
        text: "None of this works without a record for every trip: the vehicle, the driver, the route, the freight and each expense. A proper trip sheet is the place to start. Once each trip has its own record, the profit sum above takes minutes, and patterns show up: which routes pay, which customers hold your lorries, and which lorry costs more than it earns."
      },
      {
        type: "link",
        href: "/blog/trip-sheet-format",
        text: "Trip sheet format, with a free Excel template"
      },
      { type: "link", href: "/blog/how-to-manage-transport-business", text: "How to manage a transport business: the complete guide" },
      { type: "link", href: "/blog/what-is-fleet-management-software", text: "What is fleet management software? Meaning and how it works" },
      {
        type: "faq",
        id: "faq",
        text: "Truck trip profit: common questions",
        items: [
          {
            q: "How do you calculate profit on a truck trip?",
            a: "Start with the freight. Subtract the running costs (diesel, tolls, driver bata, loading and other trip expenses, both ways), a per-km provision for tyres and service, and the lorry's fixed cost per day multiplied by the days the trip kept it busy. What is left is the real profit."
          },
          {
            q: "How do I work out the fixed cost per day of a lorry?",
            a: "Add up a year of EMI, insurance, permit and road tax, and the driver's salary if you pay one. Divide the total by 365. Use 365 rather than the days the lorry ran, so idle days show up as a cost."
          },
          {
            q: "How do I calculate profit per day for a truck?",
            a: "Divide the real profit on a trip by the number of days the trip kept the lorry busy. It lets you compare a long trip with a short one, and one route or customer with another."
          },
          {
            q: "How is truck diesel mileage calculated?",
            a: "Fill the tank to full each time and note the odometer reading at the pump. Mileage is the kilometres since the last full fill divided by the litres filled now. Compare it with that lorry's own normal figure."
          },
          {
            q: "What is a detention charge in transport?",
            a: "A charge to the customer for each day the lorry is held at loading or unloading beyond the agreed free time, at an agreed rate per day. Agree the terms before loading and record arrival and release times on the LR or trip sheet."
          }
        ]
      }
    ]
  },
  {
    slug: "trip-sheet-format",
    published: true,
    // Search Console (Oct–Nov 2026): this post's queries are "trip sheet", "trip sheet template",
    // "trip sheet sample", "taxi trip sheet", "travels trip sheet" and "daily trip sheet", so the
    // title names trucks, taxis and buses, and the post covers the cab duty slip and the daily sheet.
    // SXO (2026-12-20): Search Console showed impressions but a low click rate, so the title and
    // description now say what searchers ask for: free, Excel and PDF.
    title: "Trip Sheet Format: Free Excel & PDF for Truck, Taxi and Bus",
    h1: "Trip Sheet Format for Trucks, Taxis and Buses (Free Template)",
    description:
      "Free trip sheet format in Excel and PDF, plus an online generator, for truck, taxi and bus operators in India: the fields, a filled-in sample and mistakes.",
    category: "Fleet & Transport",
    // TODO(owner): founder name, ZUGEE. Until then the post is credited to the team (never render "TODO").
    author: "ZUGEE team",
    datePublished: "2026-10-31",
    dateModified: "2026-12-26",
    ogImage: "/og/blog-trip-sheet-format.jpg",
    relatedProductSlug: "fleet-management-software",
    cta: {
      heading: "Stop chasing paper trip sheets",
      // Rendered after the related product's name, read from lib/products.js at render time.
      textAfterProductName:
        "keeps every trip, vehicle, driver and bill in one place. Our team sets it up for your fleet in 14 days and moves your records across from Excel.",
      button: "Book a free demo"
    },
    blocks: [
      {
        type: "p",
        text: "If you run trucks, tankers, cabs or buses, the trip sheet is the most important paper in your business. It decides what you bill, what you pay the driver, and whether a trip made money or lost it."
      },
      {
        type: "p",
        text: "Yet in many transport offices, trip sheets are half-filled, collected days late, or lost in the driver's cabin. This guide gives you a clear trip sheet format you can start using today, and explains what each field is for."
      },
      {
        type: "summary",
        items: [
          "A trip sheet records one trip by one vehicle: the route, driver, odometer readings, load, expenses and the money settled.",
          "Fields to include: trip sheet number, date, customer, vehicle and driver, from and to, opening and closing km, LR and e-way bill numbers, diesel, toll, bata, advance, balance and freight.",
          "Cab and taxi operators use a duty slip, which also records time: garage-out and garage-in time, the package, extra km and extra hours.",
          "Fill in a trip sheet online with the free generator below and print it or download it as Excel, or use the blank Excel and PDF templates for the trip sheet, cab duty slip and daily trip sheet."
        ]
      },
      // Clarity (Dec 2026): a visitor left after 9 seconds without reaching the template, which sat
      // below several sections. The download is offered here too, right under the quick answer.
      { type: "download", href: TRIP_SHEET_DOWNLOAD, label: "Download the free trip sheet (Excel)", pdf: TRIP_SHEET_PDF },
      // Overall SEO plan (2026-12-26), priority 1: the page's searchers want a trip sheet, so they can
      // fill one in here, see the km and totals worked out, and print it or download it as Excel.
      { type: "h2", id: "trip-sheet-generator", text: "Free trip sheet generator: fill in online" },
      {
        type: "p",
        text: "Pick the vehicle type, fill in the trip, and the generator works out the total km, the expenses, the driver's balance and the freight less trip expenses. Then print it, save it as a PDF from the print window, or download it as Excel. No sign-up, and nothing you type leaves this page."
      },
      { type: "tool", tool: "trip-sheet-generator" },
      { type: "h2", id: "what-is-a-trip-sheet", text: "What is a trip sheet?" },
      {
        type: "p",
        text: "A trip sheet is a record of one trip by one vehicle. It notes where the vehicle went, who drove it, how far it travelled, what was carried, and what was spent on the way. The office uses it to:"
      },
      {
        type: "ul",
        items: [
          "Bill the customer correctly",
          "Settle the driver's advance and expenses",
          "Track fuel use and vehicle running",
          "Work out the profit on each trip"
        ]
      },
      { type: "h2", id: "fields-to-include", text: "Trip sheet format: fields to include" },
      { type: "h3", text: "1. Trip details" },
      {
        type: "ul",
        items: ["Trip sheet number (running, never repeated)", "Date", "Booking or order reference", "Customer name"]
      },
      { type: "h3", text: "2. Vehicle and driver" },
      {
        type: "ul",
        items: ["Registration number", "Vehicle type", "Driver name and mobile", "Helper or cleaner name, if any"]
      },
      { type: "h3", text: "3. Route" },
      {
        type: "ul",
        items: ["From", "To", "Stops in between", "Departure date and time", "Arrival date and time"]
      },
      { type: "h3", text: "4. Distance" },
      { type: "ul", items: ["Opening odometer", "Closing odometer", "Total km"] },
      { type: "h3", text: "5. Load details" },
      {
        type: "ul",
        items: [
          "Goods carried (or passengers)",
          "Weight or quantity",
          "LR / consignment note number",
          "E-way bill number, if one was generated"
        ]
      },
      { type: "h3", text: "6. Expenses during the trip" },
      {
        type: "ul",
        items: ["Diesel (litres and ₹)", "Toll / FASTag", "Loading and unloading", "Driver bata", "Other expenses", "Total"]
      },
      { type: "h3", text: "7. Money" },
      {
        type: "ul",
        items: [
          "Advance given",
          "Expenses paid by the driver",
          "Balance to return or pay",
          "Freight amount agreed with the customer"
        ]
      },
      { type: "h3", text: "8. Sign-off" },
      { type: "ul", items: ["Driver signature", "Office signature", "Proof of delivery received (yes/no)"] },
      { type: "h2", id: "trip-sheet-template", text: "Ready-to-use trip sheet template" },
      {
        type: "p",
        text: "Here is the trip sheet format as it prints on one A4 page. Download it as an Excel file to fill in on a computer, or as a printable PDF to make a pad for your drivers:"
      },
      {
        type: "image",
        src: TRIP_SHEET_IMAGE,
        ...TEMPLATE_IMAGE_SIZE,
        alt: "Printable trip sheet format on an A4 page, with fields for trip sheet number, vehicle, driver, route, odometer readings, load, expenses, advance, freight and signatures",
        caption: "Trip sheet format, printable on A4"
      },
      { type: "download", href: TRIP_SHEET_DOWNLOAD, label: "Download Excel template", pdf: TRIP_SHEET_PDF },
      {
        type: "nextStep",
        heading: "Tired of collecting trip sheets from the cabin?",
        text: "ZUGEE Fleet gives every trip its own digital trip sheet, tied to the vehicle, the driver and the booking, and raises the bill from the trip record. Our team sets it up for your fleet in 14 days.",
        links: [
          { href: "/fleet-management-software", text: "See ZUGEE Fleet" },
          { href: "/blog/how-to-manage-transport-business", text: "How to manage a transport business" }
        ],
        whatsappDemo: { product: "ZUGEE Fleet", page: "trip sheet format" }
      },
      { type: "p", text: "Or copy the fields straight into Excel or Google Sheets:" },
      { type: "template", caption: "Trip sheet", columns: ["Field", "Entry"], rows: TRIP_SHEET_FIELDS },
      { type: "h2", id: "trip-sheet-sample", text: "Trip sheet sample: one filled-in trip" },
      {
        type: "p",
        text: "Here is the same template filled in for one round trip: a lorry carrying 12 tonnes from Salem to Chennai and coming back empty."
      },
      {
        type: "image",
        src: TRIP_SHEET_SAMPLE_IMAGE,
        ...TEMPLATE_IMAGE_SIZE,
        alt: "Trip sheet sample filled in for a Salem to Chennai round trip: 680 km, diesel ₹15,810, toll ₹3,200, total expenses ₹20,910 and freight ₹28,000",
        caption: "Trip sheet sample: one Salem to Chennai round trip (example figures)"
      },
      {
        type: "table",
        caption: "Sample trip sheet for a Salem to Chennai round trip",
        columns: ["Field", "Entry (example)"],
        rows: TRIP_SHEET_SAMPLE_ROWS,
        note: "Example figures for illustration. The vehicle number is a placeholder."
      },
      {
        type: "p",
        text: "Freight minus these trip expenses is not the trip's profit: tyres, service, EMI and insurance still have to come out of it. Our guide to truck trip profit works through this same trip."
      },
      {
        type: "link",
        href: "/blog/truck-trip-profit-calculation",
        text: "How to calculate profit on each truck trip"
      },
      { type: "h2", id: "taxi-cab-trip-sheet", text: "Taxi and cab trip sheet (travels duty slip)" },
      {
        type: "p",
        text: "Cab, taxi and tourist vehicle operators bill differently from goods transport, so their trip sheet, often called a duty slip, is different too. The guest is usually billed on a package, such as 8 hours / 80 km for local use, or per km with a minimum per day for outstation trips. So the sheet records time as carefully as distance."
      },
      {
        type: "ul",
        items: [
          "Garage-to-garage km and time: start the reading when the car leaves your garage and close it when it returns, if that is what you agreed with the guest",
          "Extra km and extra hours beyond the package, billed at the agreed rate",
          "Tolls, parking and state permit charges, usually billed to the guest at actuals",
          "Driver bata, and a night allowance if the driver stays out overnight; agree both before the trip",
          "The guest's signature at the end of the duty, so the km and hours can't be disputed later"
        ]
      },
      { type: "template", caption: "Cab duty slip", columns: ["Field", "Entry"], rows: CAB_TRIP_SHEET_FIELDS },
      { type: "download", href: CAB_DUTY_SLIP_DOWNLOAD, label: "Download cab duty slip (Excel)", pdf: CAB_DUTY_SLIP_PDF },
      { type: "h2", id: "daily-trip-sheet", text: "Daily trip sheet for local runs" },
      {
        type: "p",
        text: "Not every vehicle does one long trip. A school van, a city delivery vehicle or a water tanker can make several short runs a day. For these, a daily trip sheet works better: one sheet per vehicle per day, with one line per run."
      },
      {
        type: "p",
        text: "Packaged drinking water businesses that deliver cans on daily routes usually need more than a trip sheet: which customer ordered how many cans, what was delivered on each route, and who still owes money. That is what water can delivery software is for."
      },
      {
        type: "link",
        href: "/water-supply-erp",
        text: "Water can delivery software for packaged drinking water businesses"
      },
      {
        type: "ul",
        items: [
          "Opening km at the start of the day and closing km at the end",
          "One line per run: time out, time in, from and to, customer or route, km",
          "Diesel filled that day, with the pump slip",
          "Day totals: number of runs, km and diesel",
          "Driver and supervisor signatures at the end of the day"
        ]
      },
      { type: "download", href: DAILY_TRIP_SHEET_DOWNLOAD, label: "Download daily trip sheet (Excel)", pdf: DAILY_TRIP_SHEET_PDF },
      // Search Console (Dec 2026): "trip sheet for contract carriages" (+ "pdf") at positions 24-39.
      { type: "h2", id: "bus-trip-sheet", text: "Trip sheet for contract carriages: tourist, staff and school buses" },
      {
        type: "p",
        text: "Under the Motor Vehicles Act, 1988, a contract carriage is a vehicle hired as a whole for an agreed trip or period, such as a tourist bus, a hired van or a tourist taxi, rather than one that picks up passengers fare by fare along a route (a stage carriage). Because the vehicle is hired by one party, its trip sheet records that party, the agreed route and the passengers, along with the usual kilometres and expenses."
      },
      {
        type: "p",
        text: "A bus hired for a tour, a wedding party or a company's staff runs on the same trip sheet as a cab, with a few additions, because the bus carries a group rather than one guest. Tourist and contract carriage operators usually record:"
      },
      {
        type: "ul",
        items: [
          "Party or company name, and the contact person's mobile",
          "Bus number, seating capacity, and the driver's and cleaner's names",
          "Route with pickup points and stops, and the places visited on a tour",
          "Number of passengers at the start",
          "Starting and closing km, and garage-out and garage-in time",
          "Tolls, parking and state entry charges, with receipts",
          "Driver bata and night halt allowance, as agreed for the trip",
          "Advance received from the party, and the balance to collect",
          "Permit number and validity, so the office can check it before an interstate trip",
          "The party's signature at the end of the trip"
        ]
      },
      {
        type: "p",
        text: "Permit conditions and the papers a bus must carry depend on the permit type and the states on the route, so confirm them with your RTO or transport consultant. For a school or staff bus that runs the same route every day, the daily trip sheet above works better, with the number of students or staff on each run in the remarks. For a printable contract carriage trip sheet, use the trip sheet PDF above for buses and vans, or the cab duty slip PDF for a hired car or taxi."
      },
      { type: "h2", id: "common-mistakes", text: "5 common trip sheet mistakes" },
      {
        type: "mistakes",
        items: [
          {
            title: "Not recording the odometer reading at the start.",
            text: "Without the opening reading, you can't check the kilometres or the diesel claimed. Make the driver note it before leaving the yard."
          },
          {
            title: "Collecting trip sheets at the end of the week.",
            text: "By then, receipts are lost and details are forgotten. Collect them as soon as the trip ends."
          },
          {
            title: "No running number.",
            text: "If trip sheets aren't numbered, a missing sheet means a trip that never gets billed. Number every sheet, and check for gaps."
          },
          {
            title: "Expenses without bills.",
            text: "Ask for a photo of every fuel slip and toll receipt. It protects both the owner and an honest driver."
          },
          {
            title: "Billing from memory.",
            text: "Raise the customer's bill from the trip sheet, not from a diary or a phone call. The trip sheet is your proof."
          }
        ]
      },
      { type: "h2", id: "when-paper-stops-working", text: "When paper trip sheets stop working" },
      {
        type: "p",
        text: "Paper works fine with one or two vehicles. As the fleet grows, problems pile up: sheets get lost, totals are added up wrongly, and no one can say how many trips a vehicle ran this month without counting pages."
      },
      {
        type: "p",
        text: "That's when transport owners move to digital trip sheets. Each trip is saved against its vehicle, driver and booking. Expenses are added as they happen, and the bill is raised straight from the trip record, so no trip is missed."
      },
      { type: "link", href: "/blog/e-way-bill-for-transporters", text: "E-way bill for transporters: rules, validity and common mistakes" },
      { type: "link", href: "/blog/how-to-manage-transport-business", text: "How to manage a transport business: the complete guide" },
      { type: "link", href: "/blog/what-is-fleet-management-software", text: "What is fleet management software? Meaning and how it works" },
      {
        type: "faq",
        id: "faq",
        text: "Trip sheet: common questions",
        items: [
          {
            q: "What is a trip sheet?",
            a: "A trip sheet is a record of one trip by one vehicle: the route, the driver, the kilometres, the load and the expenses. Transport offices use it to bill the customer, settle the driver's advance and work out the profit on the trip."
          },
          {
            q: "Who fills in the trip sheet?",
            a: "The driver fills in the route, odometer readings and expenses during the trip. When the trip ends, the office checks them against the fuel and toll receipts and fills in the freight and the balance."
          },
          {
            q: "Is a trip sheet the same as an LR?",
            a: "No. The LR (lorry receipt or consignment note) is the document for the goods and travels with the load. The trip sheet is your own record of the vehicle's trip. Write the LR number on the trip sheet so the two can be matched."
          },
          {
            q: "What is a trip sheet for a contract carriage?",
            a: "A contract carriage is a vehicle hired as a whole for an agreed trip, such as a tourist bus or a hired cab. Its trip sheet records the hiring party, the route and stops, the passengers, the permit, the opening and closing kilometres, and the expenses, and the party signs it at the end of the trip."
          },
          {
            q: "What is a duty slip in travels?",
            a: "It is the trip sheet of a cab or tourist vehicle. It records the km and time from garage out to garage in, so the guest can be billed for the package plus any extra kilometres and hours."
          },
          {
            q: "Can I keep trip sheets online instead of on paper?",
            a: "Yes. A shared Google Sheet with one row per trip works for a small fleet. Fleet management software goes further: each trip is saved against its vehicle, driver and booking, and the bill is raised from the trip record."
          },
          {
            q: "How do I print trip sheets?",
            a: "Download the printable PDF above, which fits one A4 page, or the Excel template if you want to fill it in on a computer. Print a pad of blank sheets and number them in sequence before you hand them to drivers, so a missing sheet shows up as a gap."
          },
          {
            q: "Can I make a trip sheet online for free?",
            a: "Yes. Use the free trip sheet generator on this page: choose truck, bus or taxi, fill in the trip, and it adds up the km and expenses and works out the driver's balance. Print it, save it as a PDF, or download it as Excel. No sign-up is needed."
          }
        ]
      },
      {
        type: "sources",
        text: "Sources",
        items: [
          { label: "The Motor Vehicles Act, 1988, section 2(7): contract carriage (India Code, as on 21 May 2025)", href: "https://www.indiacode.nic.in/bitstream/123456789/1798/1/eng.pdf" }
        ]
      }
    ]
  }
];

/** A post by slug, or null. Unpublished posts are returned too (the page route only builds published ones). */
export function getPost(slug) {
  return BLOG_POSTS.find((post) => post.slug === slug) || null;
}

/** Published posts, newest first. The blog list, the post routes and the sitemap all read this. */
export function publishedPosts() {
  return BLOG_POSTS.filter((post) => post.published !== false).sort((a, b) =>
    b.datePublished.localeCompare(a.datePublished)
  );
}

/**
 * Posts to suggest after this one: the same category first (newest first), then the rest. Keeps
 * readers, and crawlers, within one topic instead of jumping to whatever was published last.
 */
export function relatedPosts(post, count = 3) {
  const others = publishedPosts().filter((p) => p.slug !== post.slug);
  const sameCategory = others.filter((p) => p.category === post.category);
  return [...sameCategory, ...others.filter((p) => p.category !== post.category)].slice(0, count);
}

/** Guides listed on the Zugetics Coming Soon page: the transport-management cluster (zugeticsCta)
 *  plus the transporter guides it builds on (LR format, TDS on lorry hire), newest first. */
export function zugeticsGuides() {
  const extra = new Set(["lr-format", "tds-on-lorry-hire", "freight-bill-format"]);
  return publishedPosts().filter((post) => post.zugeticsCta || extra.has(post.slug));
}

/** Published guides whose CTA points at this product page ("fleet-management-software"), newest first. */
export function postsForProduct(pageSlug) {
  return publishedPosts().filter((post) => post.relatedProductSlug === pageSlug);
}

/** The post's URL path ("/blog/trip-sheet-format"). */
export function postPath(post) {
  return `/blog/${post.slug}`;
}

/** Table of contents: the post's H2s (an FAQ block's heading is one), in order. */
export function postHeadings(post) {
  return post.blocks
    .filter((block) => block.type === "h2" || block.type === "faq")
    .map(({ id, text }) => ({ id, text }));
}

/** The post's FAQ questions and answers, or [] when it has no FAQ block. */
export function postFaqs(post) {
  return post.blocks.filter((block) => block.type === "faq").flatMap((block) => block.items);
}

/** The first paragraph, for list-page excerpts. */
export function postExcerpt(post) {
  return post.blocks.find((block) => block.type === "p")?.text || post.description;
}

/** Article JSON-LD. Credited to the Organization until a named author is published. */
export function articleSchema(post, siteUrl = getSiteUrl()) {
  const url = `${siteUrl}${postPath(post)}`;
  const organization = { "@id": `${siteUrl}/#organization` };
  return {
    "@type": "Article",
    "@id": `${url}#article`,
    headline: post.h1,
    description: post.description,
    image: `${siteUrl}${post.ogImage}`,
    datePublished: post.datePublished,
    dateModified: post.dateModified || post.datePublished,
    author: { "@type": "Organization", name: "ZUGEE", ...organization },
    publisher: organization,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    articleSection: post.category,
    inLanguage: "en-IN"
  };
}

/** BreadcrumbList matching the post's visible breadcrumb: Home / Blog / post title. */
export function blogBreadcrumbSchema(post, siteUrl = getSiteUrl()) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: "Home", item: `${siteUrl}/` },
      { name: "Blog", item: `${siteUrl}/blog` },
      { name: post.h1, item: `${siteUrl}${postPath(post)}` }
    ].map((crumb, i) => ({ "@type": "ListItem", position: i + 1, ...crumb }))
  };
}

/** FAQPage for the post's FAQ block, word for word as rendered; null when the post has none. */
export function postFaqSchema(post, siteUrl = getSiteUrl()) {
  const faqs = postFaqs(post);
  if (!faqs.length) return null;
  return {
    "@type": "FAQPage",
    "@id": `${siteUrl}${postPath(post)}#faq`,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a }
    }))
  };
}

/**
 * JSON-LD for the /blog list: a CollectionPage listing the published posts in the order shown, and
 * the BreadcrumbList matching its visible breadcrumb (Home / Blog).
 */
export function blogIndexSchema(siteUrl = getSiteUrl()) {
  const url = `${siteUrl}/blog`;
  return {
    "@context": CONTEXT,
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: "ZUGEE Blog",
        isPartOf: { "@id": `${siteUrl}/#website` },
        publisher: { "@id": `${siteUrl}/#organization` },
        inLanguage: "en-IN",
        mainEntity: {
          "@type": "ItemList",
          itemListElement: publishedPosts().map((post, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${siteUrl}${postPath(post)}`,
            name: post.h1
          }))
        }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: url }
        ]
      }
    ]
  };
}

/** All of the post's schemas in one graph, for the post page's <script type="application/ld+json">. */
export function postPageSchema(post, siteUrl = getSiteUrl()) {
  const graph = [articleSchema(post, siteUrl), blogBreadcrumbSchema(post, siteUrl), postFaqSchema(post, siteUrl)];
  return { "@context": CONTEXT, "@graph": graph.filter(Boolean) };
}

/**
 * The post body as Markdown, for /llms-full.txt: AI crawlers read plain text far more reliably than
 * styled HTML. Covers every block type PostBody renders; links are made absolute.
 */
export function postMarkdown(post, siteUrl = getSiteUrl()) {
  const row = (cells) => `| ${cells.join(" | ")} |`;
  const table = (columns, rows) => [row(columns), row(columns.map(() => "---")), ...rows.map(row)].join("\n");
  const parts = post.blocks.map((block) => {
    switch (block.type) {
      case "p":
        return block.text;
      case "h2":
        return `## ${block.text}`;
      case "h3":
        return `### ${block.text}`;
      case "ul":
        return block.items.map((item) => `- ${item}`).join("\n");
      case "summary":
        return `**Quick answer**\n\n${block.items.map((item) => `- ${item}`).join("\n")}`;
      case "template":
        return table(block.columns, block.rows.map((r) => [r.label, ""]));
      case "table":
        return [table(block.columns, block.rows.map((r) => r.cells)), block.note && `_${block.note}_`].filter(Boolean).join("\n\n");
      case "download":
        return [`[${block.label}](${siteUrl}${block.href})`, block.pdf && `[Download PDF](${siteUrl}${block.pdf})`].filter(Boolean).join(" · ");
      case "image":
        return `![${block.alt}](${siteUrl}${block.src})`;
      case "link":
        return `Read next: [${block.text}](${siteUrl}${block.href})`;
      case "nextStep":
        return [`**${block.heading}** ${block.text}`, block.links.map((l) => `[${l.text}](${siteUrl}${l.href})`).join(" · ")].join("\n\n");
      case "tool":
        return `Free online tool: ${siteUrl}${POST_TOOL_PATHS[block.tool]}`;
      case "sources":
        return `**${block.text}**\n\n${block.items.map((item) => `- [${item.label}](${item.href})`).join("\n")}`;
      case "mistakes":
        return block.items.map((item, i) => `${i + 1}. **${item.title}** ${item.text}`).join("\n");
      case "faq":
        return [`## ${block.text}`, ...block.items.map((item) => `### ${item.q}\n\n${item.a}`)].join("\n\n");
      default:
        return "";
    }
  });
  return [`# ${post.h1}`, `${siteUrl}${postPath(post)}`, ...parts].filter(Boolean).join("\n\n");
}

/** "31 October 2026" (en-IN). Parsed as UTC so the date never shifts with the server's time zone. */
export function formatPostDate(isoDate) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00Z`)
  );
}
