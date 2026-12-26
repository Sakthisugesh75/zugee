// The trip sheet generator (lib/trip-sheet.js) and its Excel file (lib/xlsx.js).
import test from "node:test";
import assert from "node:assert/strict";
import zlib from "node:zlib";
import {
  calculateTripSheet,
  EMPTY_TRIP_SHEET,
  formatDate,
  TRIP_SHEET_EXAMPLE,
  TripSheetInputError,
  tripSheetRows
} from "../lib/trip-sheet.js";
import { formSheetFiles, formSheetXlsx } from "../lib/xlsx.js";
import { TRIP_SHEET_SAMPLE_ROWS } from "../lib/blog.js";

test("the sample trip matches the post's filled-in trip sheet", () => {
  const r = calculateTripSheet(TRIP_SHEET_EXAMPLE);
  assert.equal(r.totalKm, 680);
  assert.equal(r.totalExpenses, 20910);
  assert.equal(r.balance, 90);
  assert.equal(r.freightLessExpenses, 7090);
  const sample = Object.fromEntries(TRIP_SHEET_SAMPLE_ROWS.map((row) => row.cells));
  assert.equal(sample["Total km"], "680");
  assert.equal(sample["Total expenses"], "₹20,910");
  assert.match(sample["Balance"], /₹90/);
});

test("a blank sheet gives zero expenses and no km, balance or freight", () => {
  assert.deepEqual(calculateTripSheet(EMPTY_TRIP_SHEET), { totalKm: null, totalExpenses: 0, balance: null, freightLessExpenses: null });
});

test("bad input is reported, not calculated", () => {
  assert.throws(() => calculateTripSheet({ ...TRIP_SHEET_EXAMPLE, closingKm: "45000" }), TripSheetInputError);
  assert.throws(() => calculateTripSheet({ ...TRIP_SHEET_EXAMPLE, toll: "abc" }), TripSheetInputError);
  assert.throws(() => calculateTripSheet({ ...TRIP_SHEET_EXAMPLE, toll: "-5" }), TripSheetInputError);
});

test("amounts accept commas and rupee signs, and paise don't drift", () => {
  const r = calculateTripSheet({ ...EMPTY_TRIP_SHEET, diesel: "₹1,000.10", toll: "0.20", advance: "1,000.30" });
  assert.equal(r.totalExpenses, 1000.3);
  assert.equal(r.balance, 0);
});

test("loading charges and LR rows are for goods vehicles only", () => {
  const bus = { ...TRIP_SHEET_EXAMPLE, vehicleType: "bus" };
  assert.equal(calculateTripSheet(bus).totalExpenses, 20310);
  const labels = tripSheetRows(bus, calculateTripSheet(bus)).map(([label]) => label);
  assert.ok(labels.includes("Passengers") && labels.includes("Trip amount (₹)"));
  assert.ok(!labels.some((l) => /LR no|E-way|Loading|POD/.test(l)));
});

test("the printed rows say who settles the balance", () => {
  const owed = { ...TRIP_SHEET_EXAMPLE, advance: "20000" };
  const balance = tripSheetRows(owed, calculateTripSheet(owed)).find(([label]) => label === "Balance (₹)")[1];
  assert.equal(balance, "₹910 to be paid to the driver");
  assert.equal(formatDate("2026-12-26"), "26 Dec 2026");
  assert.equal(formatDate("Day 1"), "Day 1");
});

test("the Excel download is a valid zip holding the filled sheet", () => {
  const rows = tripSheetRows(TRIP_SHEET_EXAMPLE, calculateTripSheet(TRIP_SHEET_EXAMPLE));
  const bytes = Buffer.from(formSheetXlsx({ title: "Trip Sheet", rows }));
  assert.equal(bytes.readUInt32LE(0), 0x04034b50);
  const files = formSheetFiles({ title: "Trip Sheet", rows });
  // Walk the local headers and check each stored file's CRC and contents.
  let at = 0;
  const seen = [];
  while (bytes.readUInt32LE(at) === 0x04034b50) {
    const size = bytes.readUInt32LE(at + 18);
    const nameLength = bytes.readUInt16LE(at + 26);
    const name = bytes.subarray(at + 30, at + 30 + nameLength).toString("utf8");
    const data = bytes.subarray(at + 30 + nameLength, at + 30 + nameLength + size);
    assert.equal(bytes.readUInt32LE(at + 14), zlib.crc32(data), `${name}: CRC`);
    assert.equal(data.toString("utf8"), files[name]);
    seen.push(name);
    at += 30 + nameLength + size;
  }
  assert.deepEqual(seen, Object.keys(files));
  assert.match(files["xl/worksheets/sheet1.xml"], /Salem → Chennai → Salem/);
  assert.match(files["xl/worksheets/sheet1.xml"], /₹20,910/);
});

test("text typed into the sheet is escaped in the Excel XML", () => {
  const files = formSheetFiles({ title: "Trip Sheet", rows: [["Customer", 'A & B <Ltd> "X"', false]] });
  assert.match(files["xl/worksheets/sheet1.xml"], /A &amp; B &lt;Ltd&gt; &quot;X&quot;/);
});
