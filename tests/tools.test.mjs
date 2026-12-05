// tests/tools.test.mjs
// The free GST calculator page (lib/tools.js): search-friendly copy, a worked example that matches
// lib/gst.js to the paisa, and structured data that claims no ratings, reviews or prices.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { GST_RATE_SUGGESTIONS, GST_TOOL, GST_TOOL_PATH, gstToolExample, gstToolSchema } from "../lib/tools.js";

const SITE = "https://www.example.com";

test("title and description fit search results", () => {
  assert.ok(GST_TOOL.title.length <= 70, `title is ${GST_TOOL.title.length} chars`);
  assert.ok(GST_TOOL.description.length >= 120 && GST_TOOL.description.length <= 160, `description is ${GST_TOOL.description.length} chars`);
});

test("the worked example matches the GST engine: ₹22,500 goods + ₹500 delivery at 18%", () => {
  const r = gstToolExample();
  assert.equal(r.taxableValue, "₹23,000.00");
  assert.equal(r.intraState.cgst, "₹2,070.00");
  assert.equal(r.intraState.sgst, "₹2,070.00");
  assert.equal(r.interState.igst, "₹4,140.00");
  assert.equal(r.intraState.roundedTotal, "₹27,140.00");
});

test("structured data is a free web app with a breadcrumb, and claims no ratings or prices", () => {
  const graph = gstToolSchema(SITE)["@graph"];
  assert.deepEqual(graph.map((n) => n["@type"]), ["WebApplication", "BreadcrumbList"]);
  assert.equal(graph[0].url, `${SITE}${GST_TOOL_PATH}`);
  assert.equal(graph[0].isAccessibleForFree, true);
  assert.ok(!/aggregateRating|review|offers|price/i.test(JSON.stringify(graph)));
});

test("the rate box suggests rates but the page says to check the current rate", () => {
  assert.ok(GST_RATE_SUGGESTIONS.includes(18));
  assert.ok(GST_TOOL.faqs.some((f) => /rates change/i.test(f.a)));
});

test("the calculator page is in the sitemap and the footer", () => {
  const read = (p) => fs.readFileSync(path.join(import.meta.dirname, "..", p), "utf8");
  assert.match(read("app/sitemap.js"), /GST_TOOL_PATH/);
  assert.match(read("components/layout/Footer.jsx"), /href: "\/tools"/);
});

test("truck tool: copy fits search results, schema has a 3-level breadcrumb, and every listed tool has a page", async () => {
  const { TRUCK_TOOL, truckToolSchema, TOOLS } = await import("../lib/tools.js");
  assert.ok(TRUCK_TOOL.title.length <= 70);
  assert.ok(TRUCK_TOOL.description.length >= 120 && TRUCK_TOOL.description.length <= 160, `${TRUCK_TOOL.description.length}`);
  const crumbs = truckToolSchema(SITE)["@graph"][1].itemListElement.map((c) => c.name);
  assert.deepEqual(crumbs, ["Home", "Free tools", "Truck trip profit calculator"]);
  for (const tool of TOOLS) {
    const page = path.join(import.meta.dirname, "..", "app", "(marketing)", ...tool.path.split("/").filter(Boolean), "page.jsx");
    assert.ok(fs.existsSync(page), `${tool.path} has no page`);
  }
});

test("posts only embed tools that exist", async () => {
  const { BLOG_POSTS, POST_TOOL_PATHS } = await import("../lib/blog.js");
  for (const post of BLOG_POSTS) {
    for (const block of post.blocks.filter((b) => b.type === "tool")) {
      assert.ok(POST_TOOL_PATHS[block.tool], `${post.slug}: unknown tool ${block.tool}`);
    }
  }
});
