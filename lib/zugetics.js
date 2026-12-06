// lib/zugetics.js
// Zugetics (product id "logistics" in lib/products.js): transport management software for
// transporters. It is COMING SOON. Only an interactive demo with made-up sample data exists, at
// https://zugetics.getzugee.com (separate repository, noindex). This file holds the copy for its
// "Coming Soon" page, /transport-management-software, plus the page's structured data.
// No JSX and relative imports only, so `node --test` can load this file.
//
// Claim rules (CLAUDE.md): nothing here may say Zugetics is available, live or in use. Every
// feature is described as planned or "in the demo". No prices, dates, customer names or numbers.
// Integrations the demo only simulates (GPS, WhatsApp sending, e-way bill, FASTag, Tally) are
// named as planned. tests/zugetics.test.mjs checks these rules.

import { getSiteUrl, PHONE_DISPLAY, WHATSAPP_CHAT_URL } from "./site.js";

export const ZUGETICS_PATH = "/transport-management-software";
export const ZUGETICS_DEMO_URL = "https://zugetics.getzugee.com";
// A plain date, as every other sitemap entry uses (a Date object prints as a full timestamp).
export const ZUGETICS_UPDATED = "2026-12-06";
// The company WhatsApp chat (lib/site.js, the only place the number is written) with its own message.
export const ZUGETICS_EARLY_ACCESS_URL =
  WHATSAPP_CHAT_URL.split("?")[0] +
  "?text=" +
  encodeURIComponent("Hi ZUGEE, I'd like early access to Zugetics for my transport company.");

export const ZUGETICS = {
  // The title targets the search term; "coming soon" is in the description and on the page itself.
  title: "Transport Management Software India | Zugetics",
  description:
    "Zugetics by ZUGEE is transport management software for Indian transporters, coming soon: LRs, lorry hire, freight bills and lorry costs. Try the demo.",
  h1: "Zugetics: transport management software for Indian transporters",
  intro:
    "Zugetics is the software ZUGEE is building for transport companies that run their own lorries and hire market lorries. It is not available yet. Try the interactive demo with sample data, and tell us on WhatsApp if you would like early access.",
  // What the demo shows, grouped as a transporter works. Every group is planned, not live.
  planned: [
    {
      title: "Bookings and LRs",
      text: "Enquiries from calls and WhatsApp in one list, quotes with past rates on the same lane, and LRs (consignment notes) printed like your LR book."
    },
    {
      title: "Own and market lorries",
      text: "Assign your own lorry or hire a market lorry, with advances, TDS on lorry hire, the owner's balance after POD and a hire memo."
    },
    {
      title: "Freight bills and collections",
      text: "Freight invoices per party or per branch, commission invoices, part payments, and who owes what by age."
    },
    {
      title: "Lorry costs",
      text: "Diesel and mileage, service job cards, a tyre register by serial number, EMIs and insurance, so every lorry shows its real cost per km."
    },
    {
      title: "Part loads and detention",
      text: "Combine small consignments in one lorry with the hire split by weight, and charge detention beyond the free time."
    },
    {
      title: "Profit reports",
      text: "Profit by trip, route, customer and lorry, with a day book of every rupee in and out."
    }
  ],
  plannedIntegrations: "GPS tracking, WhatsApp sending, e-way bill generation, FASTag statements and a Tally export",
  audiences: ["Transport companies", "Fleet owners", "Lorry brokers and commission agents", "Parcel and part-load transporters"],
  faqs: [
    {
      q: "Is Zugetics available now?",
      a: "Not yet. Zugetics is coming soon, and there is no launch date. The demo shows how it is planned to work, using a made-up company and sample figures."
    },
    {
      q: "How is Zugetics different from ZUGEE Fleet?",
      a: "ZUGEE Fleet is available today for businesses that run their own vehicles: vehicles, drivers, bookings, trips, maintenance and billing. Zugetics is planned for transporters who also issue LRs, hire market lorries and pay lorry owners."
    },
    {
      q: "Will Zugetics have GPS tracking, WhatsApp and e-way bills?",
      a: "These are planned. In the demo, GPS, WhatsApp sending, e-way bill generation, FASTag statements and the Tally export are simulated and marked Planned. Nothing in the demo is sent anywhere."
    },
    {
      q: "Is the data in the demo real?",
      a: "No. Sri Murugan Logistics and every name, number and amount in the demo are made up. Anything you type stays in your own browser."
    },
    {
      q: "How much will Zugetics cost?",
      a: "Pricing is not set yet. Early-access transporters will hear it on a call before they decide."
    },
    {
      q: "How do I get early access?",
      a: `Message us on WhatsApp at ${PHONE_DISPLAY}. Tell us how many lorries you run and whether you hire market lorries, and we will keep you posted.`
    }
  ]
};

/** WebPage + BreadcrumbList for the Coming Soon page. No SoftwareApplication, offers or ratings: nothing is for sale yet. */
export function zugeticsSchema(siteUrl = getSiteUrl()) {
  const url = `${siteUrl}${ZUGETICS_PATH}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: ZUGETICS.title,
        description: ZUGETICS.description,
        isPartOf: { "@id": `${siteUrl}/#website` },
        publisher: { "@id": `${siteUrl}/#organization` },
        inLanguage: "en-IN",
        dateModified: ZUGETICS_UPDATED
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Products", item: `${siteUrl}/products` },
          { "@type": "ListItem", position: 3, name: "Zugetics", item: url }
        ]
      }
    ]
  };
}
