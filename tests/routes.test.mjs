// tests/routes.test.mjs
// Navigation goes to real pages, not homepage #fragments (search engines ignore fragments).
// /how-it-works, /faq and /contact exist, are in the sitemap and llms.txt, and the homepage keeps
// its section ids so old /#… links still land in the right place.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { SECTION_PAGES, sectionHref } from "../lib/routes.js";
import { sitePageSchema } from "../lib/structured-data.js";
import { buildLlmsTxt } from "../lib/llms.js";

const SITE = "https://www.example.com";
const read = (p) => fs.readFileSync(path.join(import.meta.dirname, "..", p), "utf8");

test("each section page exists and has its own title, description and canonical", () => {
  for (const page of Object.values(SECTION_PAGES)) {
    const src = read(`app/(marketing)${page}/page.jsx`);
    assert.match(src, new RegExp(`canonical: "${page}"`), page);
    const title = src.match(/const TITLE = "([^"]+)"/)[1];
    const description = src.match(/const DESCRIPTION =\s+"([^"]+)"/)[1];
    assert.ok(title.length <= 60, `${page} title is ${title.length} characters`);
    assert.ok(description.length >= 140 && description.length <= 160, `${page} description is ${description.length} characters`);
  }
});

test("navbar and footer link to pages, never to /#sections", () => {
  for (const file of ["components/layout/Navbar.jsx", "components/layout/Footer.jsx"]) {
    const src = read(file);
    assert.ok(!/targetId:|["`]\/#/.test(src), `${file} has no /#section links`);
    for (const page of ["/products", "/how-it-works", "/pricing", "/faq", "/contact"]) {
      assert.ok(src.includes(`"${page}"`), `${file} links to ${page}`);
    }
  }
});

test("Book a demo links point to /contact", () => {
  for (const file of ["components/about/DemoCTA.jsx", "app/(marketing)/products/page.jsx", "components/chat/ChatWidget.jsx"]) {
    assert.ok(!read(file).includes('"/#contact"'), file);
  }
  assert.equal(sectionHref("contact"), "/contact");
  assert.equal(sectionHref("faq"), "/faq");
  assert.equal(sectionHref("how-it-works"), "/how-it-works");
  assert.equal(sectionHref("pricing"), "/#pricing");
});

test("the homepage keeps its section ids for old /#… links", () => {
  assert.match(read("components/home/HowWeWork.jsx"), /id="how-it-works"/);
  assert.match(read("components/home/FAQSection.jsx"), /id="faq"/);
  assert.match(read("components/home/ContactSection.jsx"), /id="contact"/);
});

test("the section pages are in the sitemap and llms.txt", () => {
  const sitemap = read("app/sitemap.js");
  const llms = buildLlmsTxt(SITE);
  for (const page of Object.values(SECTION_PAGES)) {
    assert.ok(sitemap.includes(`"${page}"`), `sitemap lists ${page}`);
    assert.ok(llms.includes(`${SITE}${page}`), `llms.txt lists ${page}`);
  }
});

test("section page schema: breadcrumb, and the FAQPage only on /faq", () => {
  const faq = sitePageSchema({ name: "FAQ", path: "/faq", withFaq: true }, SITE)["@graph"];
  assert.deepEqual(faq.map((n) => n["@type"]), ["BreadcrumbList", "FAQPage"]);
  assert.equal(faq[0].itemListElement[1].item, `${SITE}/faq`);
  const contact = sitePageSchema({ name: "Book a demo", path: "/contact" }, SITE)["@graph"];
  assert.deepEqual(contact.map((n) => n["@type"]), ["BreadcrumbList"]);
});

test("the H1 on /how-it-works and /pricing names the search term; the homepage keeps its tagline", () => {
  const how = read("components/home/HowWeWork.jsx");
  assert.match(how, /headingLevel === "h1" \? \["How ZUGEE setup works:"/);
  assert.match(how, /"How Does ZUGEE", "Set Up Your Software\?"/);
  const pricing = read("components/home/PricingSection.jsx");
  assert.match(pricing, /headingLevel === "h1" \? \["ZUGEE Pricing:"/);
  assert.match(pricing, /"Get the Best Price"/);
  assert.match(read("app/(marketing)/how-it-works/page.jsx"), /<HowWeWork headingLevel="h1"/);
  assert.match(read("app/(marketing)/pricing/page.jsx"), /headingLevel="h1"/);
});

test("/how-it-works carries a HowTo built from the rendered setup steps", async () => {
  const { onboardingHowToSchema } = await import("../lib/structured-data.js");
  const { ONBOARDING_STEPS } = await import("../lib/site-content.js");
  const howTo = onboardingHowToSchema("https://www.example.com");
  assert.equal(howTo["@type"], "HowTo");
  assert.deepEqual(howTo.step.map((s) => s.name), ONBOARDING_STEPS.map((s) => s.title));
  assert.match(read("app/(marketing)/how-it-works/page.jsx"), /withHowTo: true/);
});

test("ai.txt keeps the same rules as robots.txt", () => {
  const ai = read("public/.well-known/ai.txt");
  assert.match(ai, /Disallow: \/admin/);
  assert.match(ai, /Disallow: \/api/);
});
