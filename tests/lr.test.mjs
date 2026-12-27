// The LR generator (lib/lr.js), the shared print page (lib/sheet-output.js) and the free templates
// page (lib/templates.js).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { calculateLr, EMPTY_LR, LR_COPIES, LR_EXAMPLE, LrInputError, lrRows } from "../lib/lr.js";
import { printSheetHtml } from "../lib/sheet-output.js";
import { allTemplates, TEMPLATE_GROUPS } from "../lib/templates.js";
import { PRODUCTS, productPagePath } from "../lib/products.js";
import { LR_FIELDS, LR_SAMPLE_ROWS, POST_TOOL_PATHS, getPost, postPath, publishedPosts } from "../lib/blog.js";

const ROOT = path.join(import.meta.dirname, "..");

test("the sample LR matches the post's sample and asks for the e-way bill", () => {
  const r = calculateLr(LR_EXAMPLE);
  assert.equal(r.totalFreight, 24000);
  assert.equal(r.needsEWayBill, true);
  const sample = Object.fromEntries(LR_SAMPLE_ROWS.map((row) => row.cells));
  assert.equal(sample["Freight"], "₹24,000");
  assert.equal(sample["Packages"], LR_EXAMPLE.packages);
});

test("no e-way bill reminder at ₹50,000 or with a number filled in", () => {
  assert.equal(calculateLr({ ...LR_EXAMPLE, goodsValue: "50000" }).needsEWayBill, false);
  assert.equal(calculateLr({ ...LR_EXAMPLE, ewayBillNo: "123456789012" }).needsEWayBill, false);
  assert.equal(calculateLr(EMPTY_LR).totalFreight, null);
  assert.equal(calculateLr({ ...EMPTY_LR, freight: "24,000", otherCharges: "1,500.50" }).totalFreight, 25500.5);
});

test("bad amounts are reported", () => {
  assert.throws(() => calculateLr({ ...LR_EXAMPLE, freight: "abc" }), LrInputError);
  assert.throws(() => calculateLr({ ...LR_EXAMPLE, goodsValue: "-1" }), LrInputError);
});

test("the printed LR carries every rule 54(3) field of the blank LR", () => {
  const labels = lrRows(LR_EXAMPLE, calculateLr(LR_EXAMPLE)).map(([label]) => label);
  for (const field of ["Actual (gross) weight", "Consignor name, address & GSTIN", "Consignee name, address & GSTIN", "Vehicle registration no.", "Description of goods", "From (place of origin)", "To (destination)"]) {
    assert.ok(LR_FIELDS.some((f) => f.label === field), `${field} is a blank LR field`);
    assert.ok(labels.includes(field), `${field} is printed`);
  }
  assert.ok(labels.some((l) => l.startsWith("GST payable by")));
});

test("the print page has one page per copy and escapes what was typed", () => {
  const html = printSheetHtml({ title: "LR", rows: [["Consignor", "<A & B>", false]], copies: LR_COPIES, footer: "x" });
  assert.equal(html.match(/<section class="page">/g).length, 4);
  assert.match(html, /Consignee copy \(signed as POD\)/);
  assert.match(html, /&lt;A &amp; B&gt;/);
  assert.equal(printSheetHtml({ title: "T", rows: [], footer: "x" }).match(/<section class="page">/g).length, 1);
});

test("every free template's files exist and its guide is a published post", () => {
  const live = new Set(publishedPosts().map(postPath));
  for (const t of allTemplates()) {
    for (const file of [t.xlsx, t.pdf]) assert.ok(fs.existsSync(path.join(ROOT, "public", file)), `${t.name}: ${file} is missing`);
    assert.ok(live.has(t.guide), `${t.name}: ${t.guide} is not a live post`);
    if (t.generator) assert.ok(Object.values(POST_TOOL_PATHS).includes(t.generator), `${t.name}: ${t.generator} is not a tool`);
  }
  const productPages = new Set(PRODUCTS.map(productPagePath).filter(Boolean));
  for (const group of TEMPLATE_GROUPS) assert.ok(productPages.has(group.product), `${group.product} is not a product page`);
});

test("the generators are embedded in the posts their links point to", () => {
  for (const [tool, href] of Object.entries(POST_TOOL_PATHS)) {
    if (!href.startsWith("/blog/")) continue;
    const slug = href.slice("/blog/".length).split("#")[0];
    assert.ok(getPost(slug).blocks.some((b) => b.type === "tool" && b.tool === tool), `${slug} embeds ${tool}`);
  }
});
