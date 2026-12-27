// lib/llms.js
// /llms.txt and /llms-full.txt (https://llmstxt.org): plain-text guides for AI answer engines
// (ChatGPT, Claude, Perplexity, Gemini). Built from the same data as the pages, products and blog,
// so a new post or product appears here without anyone editing a text file.
// No JSX and relative imports only, so `node --test` can load this file.
//
//   /llms.txt       the index: company facts, products, pages and posts, each with a link
//   /llms-full.txt  the same, plus every product page's copy and FAQs and every post in full

import { getSiteUrl, LOCATION_DISPLAY, PHONE_DISPLAY, SOCIAL_PROFILES, SUPPORT_EMAIL } from "./site.js";
import { productAtAGlance, productPages } from "./product-pages.js";
import { FAQ_ITEMS } from "./site-content.js";
import { postMarkdown, postPath, publishedPosts } from "./blog.js";
import { LEGAL_DRAFT, LEGAL_PAGES } from "./legal.js";

// Hand-written facts. Every line is backed by the site's pricing, onboarding and legal pages;
// change them together.
const COMPANY_FACTS = `## Pricing model

Custom scope-based pricing, confirmed on a 1-on-1 pricing call before any commitment. It depends on:

- **Chosen product**: each product is priced independently
- **Number of branches**:
  - Starter: 1 branch, up to 5 users
  - Growth: multiple branches, up to 20 users
  - Enterprise: 20+ users with dedicated cloud
- **One-time white-glove setup fee**: covers business discovery, account configuration, data migration (Excel, Tally), staff training and go-live support (typically 14 days)

No prices are published.

## Onboarding (white-glove setup)

1. Business discovery session
2. Account configuration (GST settings, branches, users, workflows)
3. Data migration from Excel, Tally or other systems
4. Staff walkthrough and training
5. Go-live support during the first days of use

## Key facts

- Sold to businesses in India, for business use only
- Runs in a web browser on computers and Android phones; there is no app-store app
- No auto-renewal, no card on file: each month is paid by UPI or bank transfer
- Monthly price is fixed for the life of a subscription
- Customers own their data and can export it at any time
- Billing data exported as Excel or CSV for the customer's chartered accountant, who can keep using Tally (a direct Tally export is planned, not available yet)
- WhatsApp sending is coming soon; it is not live yet
- Support: Monday to Saturday, 10 am to 6 pm IST, by email and WhatsApp
- No lock-in: cancel any month with 7 days' notice`;

function header(siteUrl) {
  const products = productPages();
  return `# Zugee Systems Technologies Pvt. Ltd.

> Industry-specific CRM, ERP and GST billing software for Indian SMEs: ${products.length} separate
> products, one per kind of business, each set up for the customer in about 14 days with data
> migration from Excel or Tally and staff training.

## Company

- **Legal name:** Zugee Systems Technologies Pvt. Ltd.
- **Brand:** ZUGEE
- **Headquarters:** ${LOCATION_DISPLAY}
- **Email:** ${SUPPORT_EMAIL}
- **Phone / WhatsApp:** ${PHONE_DISPLAY}
- **Website:** ${siteUrl}
${SOCIAL_PROFILES.map((p) => `- **${p.label}:** ${p.url}`).join("\n")}`;
}

function productList(siteUrl) {
  const products = productPages();
  const items = products.map(
    ({ product }, i) =>
      `${i + 1}. **${product.name}** — ${product.linkText} for ${product.industry.toLowerCase()}. ${product.description}\n   ${siteUrl}/${product.pageSlug}`
  );
  return `## Products (${products.length} available)

Each product is separate software with its own login, database and codebase, built for one kind of
business. All names below are ZUGEE products; they are not related to any other company or brand.

${items.join("\n\n")}`;
}

function pageList(siteUrl) {
  const pages = [
    ["All products", "/products"],
    ["Pricing", "/pricing"],
    ["About ZUGEE", "/about"],
    ["How setup works (14 days)", "/how-it-works"],
    ["Frequently asked questions", "/faq"],
    ["Book a free demo", "/contact"],
    ["Blog", "/blog"],
    ["Free tools", "/tools"],
    ["Free templates (LR, trip sheet, freight bill, hospital bill, patient registration, PG rent receipt) in Excel and PDF", "/templates"],
    ["Free GST invoice calculator (CGST, SGST, IGST)", "/tools/gst-calculator"],
    ["Free truck trip profit calculator", "/tools/truck-trip-profit-calculator"],
    ["Zugetics: transport management software (coming soon, demo only)", "/transport-management-software"],
    ["RSS feed of the blog", "/blog/feed.xml"]
  ];
  return `## Pages

${pages.map(([label, href]) => `- [${label}](${siteUrl}${href})`).join("\n")}`;
}

function postList(siteUrl) {
  const posts = publishedPosts();
  if (!posts.length) return "";
  return `## Guides (blog)

${posts.map((post) => `- [${post.h1}](${siteUrl}${postPath(post)}): ${post.description}`).join("\n")}`;
}

function legalList(siteUrl) {
  if (LEGAL_DRAFT) return "";
  return `## Legal

${LEGAL_PAGES.map((page) => `- [${page.label}](${siteUrl}${page.href})`).join("\n")}`;
}

/** The /llms.txt index. */
export function buildLlmsTxt(siteUrl = getSiteUrl()) {
  return [
    header(siteUrl),
    productList(siteUrl),
    COMPANY_FACTS,
    pageList(siteUrl),
    postList(siteUrl),
    legalList(siteUrl),
    `## Full text\n\n- [Every product page and guide in full](${siteUrl}/llms-full.txt)`
  ]
    .filter(Boolean)
    .join("\n\n") + "\n";
}

/** One product page as Markdown: what it is, who it is for, its features and FAQs. */
function productMarkdown({ product, page }, siteUrl) {
  const glance = productAtAGlance({ product, page });
  return [
    `## ${product.name}: ${page.h1}`,
    `${siteUrl}/${product.pageSlug}`,
    glance.answer,
    glance.facts.map((fact) => `- **${fact.label}:** ${fact.value}`).join("\n"),
    page.intro,
    page.features?.length && `### Features\n\n${page.features.map((f) => `- **${f.title}.** ${f.text}`).join("\n")}`,
    page.faqs?.length && `### FAQs\n\n${page.faqs.map((f) => `**${f.q}**\n\n${f.a}`).join("\n\n")}`
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** The /llms-full.txt document: the index, then the product pages, the homepage FAQ and every post. */
export function buildLlmsFullTxt(siteUrl = getSiteUrl()) {
  const homepageFaq = `## Frequently asked questions\n\n${FAQ_ITEMS.map((f) => `**${f.question}**\n\n${f.answer}`).join("\n\n")}`;
  return [
    buildLlmsTxt(siteUrl).trimEnd(),
    "---",
    "# Product pages",
    ...productPages().map((entry) => productMarkdown(entry, siteUrl)),
    "---",
    homepageFaq,
    "---",
    "# Guides",
    // Each post's own headings sit one level down, under this document's "# Guides".
    ...publishedPosts().map((post) => postMarkdown(post, siteUrl).replace(/^(#+) /gm, "#$1 "))
  ].join("\n\n") + "\n";
}
