// scripts/generate-download-templates.mjs
// Writes the blog's printable Excel templates to public/downloads/: the trip sheet, cab duty slip and
// daily trip sheet (/blog/trip-sheet-format), the patient registration form
// (/blog/patient-registration-form-format) and the PG rent receipt and register (/blog/pg-rent-receipt-format).
// No dependencies: an .xlsx is a zip of XML files, so this builds a minimal OOXML package and zips it
// with node's zlib. The fields come from lib/blog.js, so each download always matches its post's table.
//
// Run: node scripts/generate-download-templates.mjs

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import {
  CAB_DUTY_SLIP_DOWNLOAD,
  CAB_TRIP_SHEET_FIELDS,
  DAILY_TRIP_SHEET,
  DAILY_TRIP_SHEET_DOWNLOAD,
  ENQUIRY_FORM_DOWNLOAD,
  ENQUIRY_FORM_FIELDS,
  FREIGHT_BILL_DOWNLOAD,
  FREIGHT_BILL_FIELDS,
  HOSPITAL_BILL_DOWNLOAD,
  HOSPITAL_BILL_FIELDS,
  HOSPITAL_BILL_ITEMS,
  DISCHARGE_MEDICINES,
  DISCHARGE_MEDICINES_DOWNLOAD,
  DISCHARGE_SUMMARY_DOWNLOAD,
  DISCHARGE_SUMMARY_FIELDS,
  HOSPITAL_BILL_ITEMS_DOWNLOAD,
  IP_REGISTER,
  IP_REGISTER_DOWNLOAD,
  OPD_REGISTER,
  OPD_REGISTER_DOWNLOAD,
  LEAD_TRACKER,
  LEAD_TRACKER_DOWNLOAD,
  LR_DOWNLOAD,
  LR_FIELDS,
  LR_REGISTER,
  LR_REGISTER_DOWNLOAD,
  PATIENT_REGISTRATION_DOWNLOAD,
  PATIENT_REGISTRATION_FIELDS,
  PG_RENT_RECEIPT_DOWNLOAD,
  PG_RENT_RECEIPT_FIELDS,
  PG_RENT_REGISTER,
  PG_RENT_REGISTER_DOWNLOAD,
  SCHOOL_FEE_RECEIPT_DOWNLOAD,
  SCHOOL_FEE_RECEIPT_FIELDS,
  SCHOOL_FEE_REGISTER,
  SCHOOL_FEE_REGISTER_DOWNLOAD,
  SITE_VISIT_FORM_DOWNLOAD,
  SITE_VISIT_FORM_FIELDS,
  SITE_VISIT_REGISTER,
  SITE_VISIT_REGISTER_DOWNLOAD,
  TOUR_ITINERARY,
  TOUR_ITINERARY_DOWNLOAD,
  TOUR_QUOTATION_DOWNLOAD,
  TOUR_QUOTATION_FIELDS,
  TRIP_SHEET_DOWNLOAD,
  WATER_CUSTOMER_CARD,
  WATER_CUSTOMER_CARD_DOWNLOAD,
  WATER_ROUTE_SHEET,
  WATER_ROUTE_SHEET_DOWNLOAD,
  TRIP_SHEET_FIELDS
} from "../lib/blog.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// created: the date stamped in the file's properties, fixed so each file is byte-identical on every run.
// A template with `fields` is a two-column form; one with `grid` is a log sheet with a line per run.
const TEMPLATES = [
  { title: "Trip Sheet", fields: TRIP_SHEET_FIELDS, href: TRIP_SHEET_DOWNLOAD, created: "2026-10-31" },
  { title: "Cab Duty Slip", fields: CAB_TRIP_SHEET_FIELDS, href: CAB_DUTY_SLIP_DOWNLOAD, created: "2026-12-04" },
  { title: "Daily Trip Sheet", grid: DAILY_TRIP_SHEET, href: DAILY_TRIP_SHEET_DOWNLOAD, created: "2026-12-04" },
  { title: "Patient Registration Form", fields: PATIENT_REGISTRATION_FIELDS, href: PATIENT_REGISTRATION_DOWNLOAD, created: "2026-12-04" },
  { title: "PG Rent Receipt", fields: PG_RENT_RECEIPT_FIELDS, href: PG_RENT_RECEIPT_DOWNLOAD, created: "2026-12-05" },
  { title: "PG Rent Register", grid: PG_RENT_REGISTER, href: PG_RENT_REGISTER_DOWNLOAD, created: "2026-12-05" },
  { title: "LR (Lorry Receipt)", fields: LR_FIELDS, href: LR_DOWNLOAD, created: "2026-12-06" },
  { title: "LR Register", grid: LR_REGISTER, href: LR_REGISTER_DOWNLOAD, created: "2026-12-06" },
  { title: "Freight Bill", fields: FREIGHT_BILL_FIELDS, href: FREIGHT_BILL_DOWNLOAD, created: "2026-12-24" },
  { title: "Hospital Bill", fields: HOSPITAL_BILL_FIELDS, href: HOSPITAL_BILL_DOWNLOAD, created: "2026-12-26" },
  { title: "Hospital Bill: Itemised Charges", grid: HOSPITAL_BILL_ITEMS, href: HOSPITAL_BILL_ITEMS_DOWNLOAD, created: "2026-12-26" },
  { title: "Discharge Summary", fields: DISCHARGE_SUMMARY_FIELDS, href: DISCHARGE_SUMMARY_DOWNLOAD, created: "2027-01-02" },
  { title: "Discharge Medicines & Follow-up Sheet", grid: DISCHARGE_MEDICINES, href: DISCHARGE_MEDICINES_DOWNLOAD, created: "2027-01-02" },
  { title: "OPD Register", grid: OPD_REGISTER, href: OPD_REGISTER_DOWNLOAD, created: "2026-12-31" },
  { title: "IP Admission Register", grid: IP_REGISTER, href: IP_REGISTER_DOWNLOAD, created: "2026-12-31" },
  { title: "Site Visit Form (Real Estate)", fields: SITE_VISIT_FORM_FIELDS, href: SITE_VISIT_FORM_DOWNLOAD, created: "2026-12-31" },
  { title: "Site Visit Register", grid: SITE_VISIT_REGISTER, href: SITE_VISIT_REGISTER_DOWNLOAD, created: "2026-12-31" },
  { title: "School Fee Receipt", fields: SCHOOL_FEE_RECEIPT_FIELDS, href: SCHOOL_FEE_RECEIPT_DOWNLOAD, created: "2026-12-31" },
  { title: "Class-wise Fee Register", grid: SCHOOL_FEE_REGISTER, href: SCHOOL_FEE_REGISTER_DOWNLOAD, created: "2026-12-31" },
  { title: "Tour Quotation", fields: TOUR_QUOTATION_FIELDS, href: TOUR_QUOTATION_DOWNLOAD, created: "2026-12-31" },
  { title: "Day-wise Itinerary", grid: TOUR_ITINERARY, href: TOUR_ITINERARY_DOWNLOAD, created: "2026-12-31" },
  { title: "Enquiry Form", fields: ENQUIRY_FORM_FIELDS, href: ENQUIRY_FORM_DOWNLOAD, created: "2026-12-31" },
  { title: "Lead Tracker", grid: LEAD_TRACKER, href: LEAD_TRACKER_DOWNLOAD, created: "2026-12-31" },
  { title: "Water Can Route Sheet", grid: WATER_ROUTE_SHEET, href: WATER_ROUTE_SHEET_DOWNLOAD, created: "2027-01-01" },
  { title: "Water Can Customer Card", grid: WATER_CUSTOMER_CARD, href: WATER_CUSTOMER_CARD_DOWNLOAD, created: "2027-01-01" }
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

const cell = (ref, text, style) =>
  text === null
    ? `<c r="${ref}" s="${style}"/>`
    : `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${esc(text)}</t></is></c>`;

/**
 * Two-column form: row 1 title (merged A1:B1), row 2 header, then one row per field.
 * Styles (cellXfs index): 1 title, 2 header, 3 field, 4 bold field, 5 entry cell.
 */
function formSheet({ title, fields }) {
  const rows = [
    `<row r="1" ht="30" customHeight="1">${cell("A1", title, 1)}${cell("B1", null, 1)}</row>`,
    `<row r="2" ht="22" customHeight="1">${cell("A2", "Field", 2)}${cell("B2", "Entry", 2)}</row>`,
    ...fields.map((field, i) => {
      const r = i + 3;
      return `<row r="${r}" ht="24" customHeight="1">${cell(`A${r}`, field.label, field.bold ? 4 : 3)}${cell(`B${r}`, null, 5)}</row>`;
    })
  ];
  return {
    lastCell: `B${fields.length + 2}`,
    cols: '<col min="1" max="1" width="34" customWidth="1"/><col min="2" max="2" width="52" customWidth="1"/>',
    rows,
    merges: ["A1:B1"],
    orientation: "portrait"
  };
}

/**
 * Log sheet (one line per run): title, label/entry rows above the grid, a column header row, blank
 * lines to fill in, then label/entry rows below. Each entry spans every column after the label.
 */
function gridSheet({ title, grid }) {
  const letters = grid.columns.map((_, i) => String.fromCharCode(65 + i));
  const last = letters.at(-1);
  const rows = [];
  const merges = [`A1:${last}1`];
  const add = (height, cells) => rows.push(`<row r="${rows.length + 1}" ht="${height}" customHeight="1">${cells}</row>`);
  const pair = (label) => {
    const r = rows.length + 1;
    merges.push(`B${r}:${last}${r}`);
    add(24, cell(`A${r}`, label, 3) + letters.slice(1).map((l) => cell(`${l}${r}`, null, 5)).join(""));
  };
  add(30, letters.map((l, i) => cell(`${l}1`, i === 0 ? title : null, 1)).join(""));
  grid.above.forEach(pair);
  const headRow = rows.length + 1;
  add(22, grid.columns.map((column, i) => cell(`${letters[i]}${headRow}`, column.label, 2)).join(""));
  for (let n = 0; n < grid.lines; n++) {
    const r = rows.length + 1;
    add(24, letters.map((l) => cell(`${l}${r}`, null, 5)).join(""));
  }
  grid.below.forEach(pair);
  return {
    lastCell: `${last}${rows.length}`,
    cols: grid.columns.map((column, i) => `<col min="${i + 1}" max="${i + 1}" width="${column.width}" customWidth="1"/>`).join(""),
    rows,
    merges,
    orientation: "landscape"
  };
}

/** The OOXML parts of one printable template: a two-column form, or a log sheet when it has a grid. */
function templateFiles(template) {
  const { title, created } = template;
  const { lastCell, cols, rows, merges, orientation } = template.grid ? gridSheet(template) : formSheet(template);
  const lastRow = lastCell.replace(/^[A-Z]+/, "");
  const lastCol = lastCell.replace(/\d+$/, "");

  const sheet = `${XML}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
<dimension ref="A1:${lastCell}"/>
<sheetViews><sheetView workbookViewId="0" showGridLines="1"><selection activeCell="B3" sqref="B3"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="15"/>
<cols>${cols}</cols>
<sheetData>${rows.join("")}</sheetData>
<mergeCells count="${merges.length}">${merges.map((ref) => `<mergeCell ref="${ref}"/>`).join("")}</mergeCells>
<printOptions horizontalCentered="1" gridLines="1"/>
<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>
<pageSetup paperSize="9" orientation="${orientation}" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;

  const styles = `${XML}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="3">
<font><sz val="11"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="16"/><name val="Calibri"/><family val="2"/></font>
</fonts>
<fills count="3">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="2">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border><left style="thin"><color auto="1"/></left><right style="thin"><color auto="1"/></right><top style="thin"><color auto="1"/></top><bottom style="thin"><color auto="1"/></bottom><diagonal/></border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="6">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

  const workbook = `${XML}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<bookViews><workbookView/></bookViews>
<sheets><sheet name="${title}" sheetId="1" r:id="rId1"/></sheets>
<definedNames><definedName name="_xlnm.Print_Area" localSheetId="0">'${title}'!$A$1:$${lastCol}$${lastRow}</definedName></definedNames>
</workbook>`;

  const files = {
    "[Content_Types].xml": `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`,
    "_rels/.rels": `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`,
    "docProps/core.xml": `${XML}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
<dc:title>${title} Template</dc:title><dc:creator>ZUGEE</dc:creator>
<dcterms:created xsi:type="dcterms:W3CDTF">${created}T00:00:00Z</dcterms:created>
<dcterms:modified xsi:type="dcterms:W3CDTF">${created}T00:00:00Z</dcterms:modified>
</cp:coreProperties>`,
    "docProps/app.xml": `${XML}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>ZUGEE</Application></Properties>`,
    "xl/workbook.xml": workbook,
    "xl/_rels/workbook.xml.rels": `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`,
    "xl/styles.xml": styles,
    "xl/worksheets/sheet1.xml": sheet
  };
  return files;
}

// ---------- Zip writer (deflate, no data descriptors) ----------
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// Fixed DOS timestamp (2026-10-31 00:00) so the file is byte-identical on every run.
const DOS_TIME = 0;
const DOS_DATE = ((2026 - 1980) << 9) | (10 << 5) | 31;

function zip(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, content] of Object.entries(entries)) {
    const nameBuf = Buffer.from(name, "utf8");
    const data = Buffer.from(content, "utf8");
    const compressed = zlib.deflateRawSync(data, { level: 9 });
    const crc = crc32(data);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4); // version needed
    local.writeUInt16LE(0x0800, 6); // UTF-8 names
    local.writeUInt16LE(8, 8); // deflate
    local.writeUInt16LE(DOS_TIME, 10);
    local.writeUInt16LE(DOS_DATE, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    locals.push(local, nameBuf, compressed);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4); // version made by
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(DOS_TIME, 12);
    central.writeUInt16LE(DOS_DATE, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, nameBuf);

    offset += local.length + nameBuf.length + compressed.length;
  }
  const centralDir = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(Object.keys(entries).length, 8);
  end.writeUInt16LE(Object.keys(entries).length, 10);
  end.writeUInt32LE(centralDir.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, centralDir, end]);
}

for (const template of TEMPLATES) {
  const out = path.join(ROOT, "public", template.href);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, zip(templateFiles(template)));
  const size = template.grid ? `${template.grid.columns.length} columns` : `${template.fields.length} fields`;
  console.log(`Wrote ${path.relative(ROOT, out)} (${size})`);
}
