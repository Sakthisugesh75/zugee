// lib/tools.js
// Free tools on the public site (/tools/*): their page copy, worked examples and JSON-LD. The maths is
// in lib/gst.js (also used by the chat assistant), so the page and the assistant always agree.
// No JSX and relative imports only, so `node --test` can load this file.
//
// Claim rules: tools give educational estimates, never tax advice; say so on the page.

import { getSiteUrl } from "./site.js";
import { calculateGstInvoice } from "./gst.js";

export const GST_TOOL_PATH = "/tools/gst-calculator";
export const GST_TOOL_UPDATED = "2026-12-05";

/** Suggested rates for the rate box. GST rates change, so any rate can be typed (docs/ZUGEE-PLATFORM-PLAN.md). */
export const GST_RATE_SUGGESTIONS = [0, 0.25, 3, 5, 12, 18, 28, 40];

export const GST_TOOL = {
  title: "GST Calculator for Invoices: CGST, SGST and IGST | ZUGEE",
  description:
    "Free GST calculator for Indian invoices: add items, discounts and transport, and get the taxable value, CGST, SGST, IGST and the rounded total instantly.",
  h1: "GST Calculator for Invoices (CGST, SGST and IGST)",
  intro:
    "Add the items on your bill to see the taxable value, the GST at each rate, and the invoice total, worked out both ways: CGST + SGST for a sale within your state, and IGST for a sale to another state. Free, with no sign-up. Everything is calculated in your browser, so nothing you type is sent anywhere.",
  faqs: [
    {
      q: "How is GST calculated on an invoice?",
      a: "Multiply quantity by price for each item and subtract any discount to get the taxable value. GST is the taxable value multiplied by the GST rate. Add the GST to the taxable value to get the invoice total."
    },
    {
      q: "When do I charge CGST + SGST and when IGST?",
      a: "When the supplier and the place of supply are in the same state, the GST is split equally into CGST and SGST. When they are in different states, the full rate is charged as IGST. The total tax is the same either way."
    },
    {
      q: "How do I calculate GST when the price already includes GST?",
      a: "Tick \"Prices include GST\". The calculator works the taxable value back from the price: taxable value = price × 100 ÷ (100 + GST rate). For example, ₹1,180 including 18% GST is ₹1,000 plus ₹180 GST."
    },
    {
      q: "Is a discount taken before or after GST?",
      a: "A discount shown on the invoice at the time of sale reduces the taxable value, so GST is calculated on the price after the discount."
    },
    {
      q: "Is transport or packing charged with GST?",
      a: "Charges the supplier adds to the invoice, such as packing or delivery, are usually part of the taxable value. Some transport services are taxed differently, so tick or untick \"Taxable\" for each charge and check with your CA."
    },
    {
      q: "Which GST rate applies to my product?",
      a: "It depends on the item's HSN or SAC code, and rates change from time to time. Check the current rate for your item with your CA or on the GST portal; the calculator accepts any rate you type."
    }
  ],
  // A worked example shown on the page, calculated by lib/gst.js at build time, so it can never drift
  // from what the calculator does.
  example: {
    lines: [{ description: "Office chairs", quantity: 10, unitPrice: 2500, gstRatePercent: 18, discountPercent: 10 }],
    charges: [{ label: "Delivery", amount: 500 }],
    roundOffTotal: true
  }
};

/** The worked example's result (formatted rupees), for the page. */
export function gstToolExample() {
  return calculateGstInvoice(GST_TOOL.example);
}

/** JSON-LD for the GST calculator page: the free web app and its visible breadcrumb. */
export function gstToolSchema(siteUrl = getSiteUrl()) {
  const url = `${siteUrl}${GST_TOOL_PATH}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name: "ZUGEE GST Calculator",
        url,
        description: GST_TOOL.description,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Any (runs in a web browser)",
        isAccessibleForFree: true,
        inLanguage: "en-IN",
        publisher: { "@id": `${siteUrl}/#organization` }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "GST calculator", item: url }
        ]
      }
    ]
  };
}
