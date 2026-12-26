// tests/blog.test.mjs
// Blog posts (lib/blog.js) must meet the SEO brief, link to a real product page, and carry
// structured data that claims nothing the page doesn't show.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  BLOG_POSTS,
  TRIP_SHEET_DOWNLOAD,
  blogIndexSchema,
  articleSchema,
  blogBreadcrumbSchema,
  getPost,
  postFaqs,
  postHeadings,
  postMarkdown,
  postPageSchema,
  postPath,
  postsForProduct,
  publishedPosts,
  relatedPosts
} from "../lib/blog.js";
import { PRODUCTS, productPagePath } from "../lib/products.js";
import { buildBlogFeed } from "../lib/feed.js";
import { buildLlmsFullTxt, buildLlmsTxt } from "../lib/llms.js";

const SITE = "https://www.example.com";
const REQUIRED = ["slug", "title", "h1", "description", "category", "author", "datePublished", "dateModified", "ogImage", "relatedProductSlug", "blocks"];
const BANNED_KEYS = /^(aggregateRating|review|reviews|ratingValue|reviewCount|ratingCount|bestRating|offers|price|priceCurrency|priceRange|lowPrice|highPrice)$/i;

function allKeys(value) {
  if (Array.isArray(value)) return value.flatMap(allKeys);
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => [k, ...allKeys(v)]);
  return [];
}

function allStrings(value) {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(allStrings);
  if (value && typeof value === "object") return Object.values(value).flatMap(allStrings);
  return [];
}

test("every post has the required fields", () => {
  assert.ok(BLOG_POSTS.length > 0);
  for (const post of BLOG_POSTS) {
    for (const field of REQUIRED) {
      assert.ok(post[field] !== undefined && post[field] !== "", `${post.slug}: missing ${field}`);
    }
    assert.match(post.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${post.slug}: slug format`);
    assert.match(post.datePublished, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(post.dateModified, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(Array.isArray(post.blocks) && post.blocks.length > 0);
  }
});

test("slugs are unique", () => {
  const slugs = BLOG_POSTS.map((post) => post.slug);
  assert.equal(new Set(slugs).size, slugs.length);
});

test("titles and descriptions fit search results", () => {
  for (const post of BLOG_POSTS) {
    assert.ok(post.title.length <= 60, `${post.slug}: title is ${post.title.length} chars`);
    assert.ok(
      post.description.length >= 120 && post.description.length <= 160,
      `${post.slug}: description is ${post.description.length} chars`
    );
  }
});

test("each post has exactly one H1 and no H1 blocks in its body", () => {
  for (const post of BLOG_POSTS) {
    assert.equal(typeof post.h1, "string");
    assert.equal(post.blocks.filter((block) => block.type === "h1").length, 0, `${post.slug}: h1 block in body`);
  }
});

test("H2s have unique ids for the table of contents", () => {
  for (const post of BLOG_POSTS) {
    const ids = postHeadings(post).map((h) => h.id);
    assert.ok(ids.every(Boolean), `${post.slug}: H2 without id`);
    assert.equal(new Set(ids).size, ids.length, `${post.slug}: duplicate H2 id`);
  }
});

test("og images live under /og/", () => {
  for (const post of BLOG_POSTS) assert.match(post.ogImage, /^\/og\/[a-z0-9-]+\.(jpg|png)$/);
});

test("no unfilled TODO text reaches the page", () => {
  for (const post of BLOG_POSTS) {
    for (const s of allStrings(post)) assert.ok(!/TODO/.test(s), `${post.slug}: "${s}"`);
  }
});

test("structured data has no ratings, reviews or prices, and credits the organisation", () => {
  for (const post of BLOG_POSTS) {
    const article = articleSchema(post, SITE);
    for (const key of allKeys([article, blogBreadcrumbSchema(post, SITE)])) {
      assert.ok(!BANNED_KEYS.test(key), `${post.slug}: structured data contains "${key}"`);
    }
    assert.equal(article["@type"], "Article");
    assert.equal(article.headline, post.h1);
    assert.equal(article.image, `${SITE}${post.ogImage}`);
    assert.equal(article.publisher["@id"], `${SITE}/#organization`);
    assert.equal(article.author["@id"], `${SITE}/#organization`);
    assert.equal(article.mainEntityOfPage["@id"], `${SITE}/blog/${post.slug}`);

    const crumbs = blogBreadcrumbSchema(post, SITE).itemListElement.map((c) => c.name);
    assert.deepEqual(crumbs, ["Home", "Blog", post.h1]);
  }
});

test("each post's CTA product exists and has a landing page", () => {
  for (const post of BLOG_POSTS) {
    const product = PRODUCTS.find((p) => p.pageSlug === post.relatedProductSlug);
    assert.ok(product, `${post.slug}: no product with pageSlug ${post.relatedProductSlug}`);
    assert.equal(product.status, "available");
    assert.equal(productPagePath(product), `/${post.relatedProductSlug}`);
  }
});

test("helpers: getPost and publishedPosts", () => {
  assert.equal(getPost("trip-sheet-format")?.slug, "trip-sheet-format");
  assert.equal(getPost("no-such-post"), null);
  assert.ok(publishedPosts().some((p) => p.slug === "trip-sheet-format"));
});

test("the trip sheet Excel template exists in public/downloads", () => {
  const file = path.join(process.cwd(), "public", TRIP_SHEET_DOWNLOAD);
  assert.ok(fs.existsSync(file), `${file} is missing; run node scripts/generate-download-templates.mjs`);
  // An .xlsx is a zip: it starts with the local file header signature "PK\x03\x04".
  assert.equal(fs.readFileSync(file).subarray(0, 4).toString("binary"), "PK\x03\x04");
  for (const post of BLOG_POSTS) {
    for (const block of post.blocks.filter((b) => b.type === "download")) {
      assert.ok(fs.existsSync(path.join(process.cwd(), "public", block.href)), `${post.slug}: ${block.href} missing`);
    }
  }
});

test("every published post opens with a quick answer and ends with an FAQ", () => {
  for (const post of publishedPosts()) {
    const summary = post.blocks.find((b) => b.type === "summary");
    assert.ok(summary?.items.length >= 3, `${post.slug}: no quick-answer summary`);
    assert.ok(post.blocks.indexOf(summary) <= 3, `${post.slug}: quick answer should sit under the intro`);
    assert.ok(postFaqs(post).length >= 3, `${post.slug}: fewer than 3 FAQs`);
    assert.ok(postHeadings(post).some((h) => h.id === "faq"), `${post.slug}: FAQ missing from the contents`);
  }
});

test("FAQPage structured data matches the rendered FAQ word for word", () => {
  for (const post of publishedPosts()) {
    const graph = postPageSchema(post, SITE)["@graph"];
    assert.deepEqual(graph.map((node) => node["@type"]), ["Article", "BreadcrumbList", "FAQPage"]);
    const faq = graph[2];
    assert.equal(faq["@id"], `${SITE}${postPath(post)}#faq`);
    assert.deepEqual(
      faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]),
      postFaqs(post).map((item) => [item.q, item.a])
    );
    for (const key of allKeys(graph)) assert.ok(!BANNED_KEYS.test(key), `${post.slug}: "${key}"`);
  }
});

test("'Read next' links point at a published post or a product page", () => {
  const targets = new Set([
    ...publishedPosts().map(postPath),
    ...PRODUCTS.map(productPagePath).filter(Boolean),
    "/transport-management-software", // Zugetics Coming Soon page (lib/zugetics.js)
    "/tools/truck-trip-profit-calculator", // free tools (lib/tools.js)
    "/tools/gst-calculator",
    "/contact" // demo booking page (lib/routes.js)
  ]);
  for (const post of BLOG_POSTS) {
    const hrefs = [
      ...post.blocks.filter((b) => b.type === "link"),
      ...post.blocks.filter((b) => b.type === "nextStep").flatMap((b) => b.links)
    ];
    for (const block of hrefs) {
      assert.ok(targets.has(block.href), `${post.slug}: ${block.href} is not a live page`);
      assert.notEqual(block.href, postPath(post), `${post.slug}: links to itself`);
    }
  }
});

test("table rows have one cell per column", () => {
  for (const post of BLOG_POSTS) {
    for (const block of post.blocks.filter((b) => b.type === "table")) {
      for (const row of block.rows) assert.equal(row.cells.length, block.columns.length, `${post.slug}: ${row.cells[0]}`);
    }
  }
});

test("RSS feed lists every published post, newest first, as valid escaped XML", () => {
  const feed = buildBlogFeed(SITE);
  assert.match(feed, /^<\?xml version="1.0" encoding="UTF-8"\?>\n<rss version="2.0"/);
  const links = [...feed.matchAll(/<item>\s*<title>[^<]*<\/title>\s*<link>([^<]+)<\/link>/g)].map((m) => m[1]);
  assert.deepEqual(links, publishedPosts().map((post) => `${SITE}${postPath(post)}`));
  assert.ok(!/&(?!(lt|gt|amp|apos|quot);)/.test(feed), "unescaped ampersand");
});

test("llms.txt links every post; llms-full.txt carries every post in full", () => {
  const index = buildLlmsTxt(SITE);
  const full = buildLlmsFullTxt(SITE);
  for (const post of publishedPosts()) {
    assert.ok(index.includes(`${SITE}${postPath(post)}`), `${post.slug} missing from llms.txt`);
    assert.ok(full.includes(postFaqs(post)[0].a), `${post.slug} body missing from llms-full.txt`);
    assert.ok(postMarkdown(post, SITE).startsWith(`# ${post.h1}\n`));
  }
  for (const text of [index, full]) assert.ok(!/TODO|undefined|\[object Object\]/.test(text));
});

test("related posts put the same category first and never repeat the post itself", () => {
  for (const post of publishedPosts()) {
    const related = relatedPosts(post);
    assert.ok(related.length <= 3);
    assert.ok(!related.some((p) => p.slug === post.slug), `${post.slug} suggests itself`);
    const firstOther = related.findIndex((p) => p.category !== post.category);
    if (firstOther !== -1) {
      assert.ok(related.slice(firstOther).every((p) => p.category !== post.category), `${post.slug}: same-category post after another category`);
    }
  }
  // Every other Fleet & Transport post comes before any post from another category.
  const tripSheet = getPost("trip-sheet-format");
  const sameCategory = publishedPosts().filter((p) => p.slug !== tripSheet.slug && p.category === tripSheet.category);
  assert.deepEqual(
    relatedPosts(tripSheet).slice(0, sameCategory.length).map((p) => p.slug),
    sameCategory.slice(0, 3).map((p) => p.slug)
  );
});

test("each product page lists exactly the guides whose CTA points at it", () => {
  for (const product of PRODUCTS.filter((p) => p.pageSlug)) {
    const guides = postsForProduct(product.pageSlug);
    assert.deepEqual(
      guides.map((p) => p.slug),
      publishedPosts().filter((p) => p.relatedProductSlug === product.pageSlug).map((p) => p.slug)
    );
  }
  assert.ok(postsForProduct("fleet-management-software").some((p) => p.slug === "trip-sheet-format"));
});

test("template images and PDFs exist, with alt text and the declared size", async () => {
  const { default: sharp } = await import("sharp");
  for (const post of BLOG_POSTS) {
    for (const block of post.blocks.filter((b) => b.type === "image")) {
      const file = path.join(process.cwd(), "public", block.src);
      assert.ok(fs.existsSync(file), `${post.slug}: ${block.src} missing; run node scripts/generate-template-previews.mjs`);
      assert.ok(block.alt.length >= 40, `${post.slug}: ${block.src} needs descriptive alt text`);
      const meta = await sharp(file).metadata();
      assert.deepEqual([meta.width, meta.height], [block.width, block.height], `${post.slug}: ${block.src} size`);
    }
    for (const block of post.blocks.filter((b) => b.type === "download" && b.pdf)) {
      const file = path.join(process.cwd(), "public", block.pdf);
      assert.ok(fs.existsSync(file), `${post.slug}: ${block.pdf} missing`);
      assert.equal(fs.readFileSync(file).subarray(0, 5).toString(), "%PDF-");
    }
  }
});

test("sources blocks cite https pages, and a post that names competitors cites its sources", () => {
  for (const post of BLOG_POSTS) {
    for (const block of post.blocks.filter((b) => b.type === "sources")) {
      assert.ok(block.items.length > 0, `${post.slug}: empty sources`);
      for (const item of block.items) assert.match(item.href, /^https:\/\//, `${post.slug}: ${item.href}`);
    }
  }
  const comparison = getPost("gst-billing-app-alternatives");
  assert.ok(comparison.blocks.some((b) => b.type === "sources"), "comparison post must list its sources");
  // The comparison must say what ZUGEE Omni doesn't do, not only what it does.
  assert.ok(postHeadings(comparison).some((h) => h.id === "what-zugee-omni-does-not-do"));
});

test("blog URLs never name another company's brand, and the renamed comparison URL redirects", () => {
  // Owner rule (2026-12-05): other brands may be named in a post's text, never in its URL.
  const OTHER_BRANDS = /vyapar|mybillbook|tally|zoho|marg|busy/i;
  for (const post of BLOG_POSTS) {
    assert.ok(!OTHER_BRANDS.test(post.slug), `${post.slug}: URL names another brand`);
    assert.ok(!OTHER_BRANDS.test(post.ogImage), `${post.slug}: image URL names another brand`);
  }
  const config = fs.readFileSync(path.join(process.cwd(), "next.config.mjs"), "utf8");
  assert.match(
    config,
    /source: "\/blog\/vyapar-mybillbook-alternative", destination: "\/blog\/gst-billing-app-alternatives", permanent: true/
  );
});

test("the blog list's CollectionPage lists every published post in order", () => {
  const [page, crumbs] = blogIndexSchema(SITE)["@graph"];
  assert.equal(page["@type"], "CollectionPage");
  assert.deepEqual(
    page.mainEntity.itemListElement.map((item) => item.url),
    publishedPosts().map((post) => `${SITE}${postPath(post)}`)
  );
  assert.deepEqual(crumbs.itemListElement.map((c) => c.name), ["Home", "Blog"]);
});
