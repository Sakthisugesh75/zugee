// tests/zugetics.test.mjs
// Zugetics is Coming Soon: its page (lib/zugetics.js) must never claim it is available, must call
// the simulated integrations "planned", must fit search results, and must claim no price or rating.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ZUGETICS, ZUGETICS_DEMO_URL, ZUGETICS_PATH, zugeticsSchema } from "../lib/zugetics.js";
import { getProduct } from "../lib/products.js";
import { buildLlmsTxt } from "../lib/llms.js";

const SITE = "https://www.example.com";
const read = (p) => fs.readFileSync(path.join(import.meta.dirname, "..", p), "utf8");
// Questions are left out: "Is Zugetics available now?" is answered "Not yet".
const allCopy = JSON.stringify({ ...ZUGETICS, faqs: ZUGETICS.faqs.map((f) => f.a) });

test("the catalog entry is Zugetics, still Coming Soon, with no product-template page", () => {
  const product = getProduct("logistics");
  assert.equal(product.name, "Zugetics");
  assert.equal(product.status, "coming_soon");
  assert.equal(product.pageSlug, undefined);
});

test("title and description fit search results, and the description says it is coming soon", () => {
  assert.ok(ZUGETICS.title.length <= 60, `title is ${ZUGETICS.title.length} chars`);
  assert.ok(ZUGETICS.description.length >= 140 && ZUGETICS.description.length <= 155, `description is ${ZUGETICS.description.length} chars`);
  assert.match(ZUGETICS.title, /transport management software/i);
  assert.match(ZUGETICS.title, /zugetics/i);
  assert.match(ZUGETICS.description, /coming soon/i);
  assert.match(ZUGETICS.h1, /transport management software/i);
});

test("the copy never claims Zugetics is available, and names simulated integrations as planned", () => {
  assert.ok(!/\b(now available|available now|live now|is live|trusted by|customers use)\b/i.test(allCopy.replace(/ZUGEE Fleet is available (today|now)/g, "")));
  assert.ok(!/₹\s?\d|\bRs\.?\s?\d|\d+\s?(lorries|customers|transporters) (use|trust)/i.test(allCopy), "no prices or usage numbers");
  for (const word of ["GPS", "WhatsApp", "e-way bill", "Tally"]) {
    assert.ok(ZUGETICS.plannedIntegrations.includes(word), `${word} must be listed as planned`);
  }
  assert.ok(!/works offline|offline mode/i.test(allCopy));
});

test("structured data is a web page with a breadcrumb, nothing for sale and no ratings", () => {
  const graph = zugeticsSchema(SITE)["@graph"];
  assert.deepEqual(graph.map((n) => n["@type"]), ["WebPage", "BreadcrumbList"]);
  assert.equal(graph[0].url, `${SITE}${ZUGETICS_PATH}`);
  assert.ok(!/aggregateRating|review|offers|price|SoftwareApplication/i.test(JSON.stringify(graph)));
});

test("the page is linked: sitemap, footer, llms.txt, and the demo is the ZUGEE subdomain", () => {
  assert.match(read("app/sitemap.js"), /ZUGETICS_PATH/);
  assert.match(read("components/layout/Footer.jsx"), /href: "\/transport-management-software"/);
  assert.match(read("app/(marketing)/products/page.jsx"), /href=\{ZUGETICS_PATH\}/, "Zugetics card on /products");
  assert.match(read("components/product/ProductCard.jsx"), /coming_soon[\s\S]*Coming soon/, "the card shows the Coming soon badge");
  assert.match(read("components/layout/Navbar.jsx"), /label: "Products", href: "\/products"/, "navbar Products opens the /products page");
  assert.match(read("components/home/ProductShowcase.jsx"), /href="\/products"/, "homepage carousel links to all products");
  assert.ok(buildLlmsTxt(SITE).includes(`${SITE}${ZUGETICS_PATH}`));
  assert.equal(ZUGETICS_DEMO_URL, "https://zugetics.getzugee.com");
  assert.ok(fs.existsSync(path.join(import.meta.dirname, "..", "app", "(marketing)", "transport-management-software", "page.jsx")));
});

test("Zugetics cluster guides never claim Zugetics is available, and its page lists them", async () => {
  const { BLOG_POSTS, zugeticsGuides } = await import("../lib/blog.js");
  const cluster = BLOG_POSTS.filter((p) => p.zugeticsCta);
  assert.ok(cluster.length >= 2, "at least two Zugetics guides");
  for (const post of cluster) {
    // Answers only: FAQ questions such as "Is Zugetics available?" are answered "Not yet".
    const text = JSON.stringify([post.zugeticsCta, post.blocks.map((b) => (b.type === "faq" ? b.items.map((i) => i.a) : b))]);
    assert.ok(!/\b(now available|available now|live now|is live|sign up today|buy now)\b/i.test(text), `${post.slug} claims availability`);
    assert.match(text, /not available yet|coming soon/i, `${post.slug} says Zugetics is coming soon`);
    assert.ok(post.blocks.some((b) => b.type === "link" && b.href === ZUGETICS_PATH), `${post.slug} links to the Zugetics page`);
  }
  const listed = zugeticsGuides().map((p) => p.slug);
  for (const post of cluster) assert.ok(listed.includes(post.slug));
  assert.match(read("app/(marketing)/transport-management-software/page.jsx"), /zugeticsGuides\(\)/);
});

test("the Zugetics page intro still says it is not available yet (the hero has no badge)", () => {
  assert.match(ZUGETICS.intro, /not available yet/i);
});
