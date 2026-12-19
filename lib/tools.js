// lib/tools.js
// Free tools on the public site (/tools/*): their page copy, worked examples and JSON-LD. The maths is
// in lib/gst.js (also used by the chat assistant), so the page and the assistant always agree.
// No JSX and relative imports only, so `node --test` can load this file.
//
// Claim rules: tools give educational estimates, never tax advice; say so on the page.

import { getSiteUrl } from "./site.js";
import { calculateGstInvoice } from "./gst.js";
import { calculateTripProfit } from "./truck-profit.js";

export const TOOLS_PATH = "/tools";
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
      // AEO (2026-12-20): "taxable value formula" reached position 3 in Search Console.
      q: "What is the formula for taxable value in GST?",
      a: "Taxable value = quantity × unit price − discount + taxable charges such as transport or packing billed on the same invoice. GST is then charged on the taxable value: CGST + SGST within a state, or IGST between states."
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

/** JSON-LD for a tool page: the free web app and its visible breadcrumb (Home / Free tools / tool). */
function toolSchema({ path, name, description, category }, siteUrl) {
  const url = `${siteUrl}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name,
        url,
        description,
        applicationCategory: category,
        operatingSystem: "Any (runs in a web browser)",
        isAccessibleForFree: true,
        inLanguage: "en-IN",
        publisher: { "@id": `${siteUrl}/#organization` }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Free tools", item: `${siteUrl}${TOOLS_PATH}` },
          { "@type": "ListItem", position: 3, name, item: url }
        ]
      }
    ]
  };
}

/** JSON-LD for the GST calculator page. */
export function gstToolSchema(siteUrl = getSiteUrl()) {
  return toolSchema({ path: GST_TOOL_PATH, name: "GST calculator", description: GST_TOOL.description, category: "FinanceApplication" }, siteUrl);
}

// ---------------------------------------------------------------------------
// Truck trip profit calculator. The formula is the one /blog/truck-trip-profit-calculation teaches,
// and its example is that post's worked example, so the post, the tool and lib/truck-profit.js agree.
// ---------------------------------------------------------------------------
export const TRUCK_TOOL_PATH = "/tools/truck-trip-profit-calculator";
export const TRUCK_TOOL_UPDATED = "2026-12-05";

/** The post's Salem → Chennai round trip; also the calculator's starting values. Example figures only. */
export const TRUCK_TRIP_EXAMPLE = {
  freight: 28000,
  detention: 0,
  distanceKm: 680,
  mileageKmPerLitre: 4,
  dieselPrice: 93,
  tolls: 3200,
  driverBata: 1000,
  loadingUnloading: 600,
  otherExpenses: 300,
  wearPerKm: 3,
  emiMonthly: 45000,
  insuranceYearly: 60000,
  permitTaxYearly: 40000,
  driverSalaryMonthly: 18000,
  daysBusy: 2
};

export const TRUCK_TOOL = {
  title: "Truck Trip Profit Calculator: Real Profit per Trip (Free)",
  description:
    "Free truck trip profit calculator for Indian lorry owners: freight minus diesel, tolls, bata, tyre wear and fixed cost per day, with break-even freight.",
  h1: "Truck Trip Profit Calculator",
  intro:
    "Freight minus diesel is not profit. Enter one trip's freight and costs to see what it really made after tolls, driver bata, tyre wear, and the EMI, insurance and permit the lorry pays every day, whether it runs or not. Free, no sign-up, and calculated in your browser.",
  faqs: [
    {
      q: "How is the profit on a truck trip calculated?",
      a: "Profit = freight (plus any detention billed) − running costs (diesel, tolls, bata, loading and other trip expenses) − tyre and service wear for the kilometres run − the lorry's fixed cost per day × the days the trip kept it busy."
    },
    {
      q: "What is the fixed cost per day of a lorry?",
      a: "A year of EMI, insurance, permit and road tax, and driver salary, divided by 365. Dividing by 365 rather than the days the lorry ran means idle days show up as a cost."
    },
    {
      q: "What distance should I enter for a one-way load?",
      a: "Enter the whole round trip, including the empty return, unless a return load is confirmed. The return leg still burns diesel and pays tolls."
    },
    {
      q: "What is break-even freight?",
      a: "The freight at which this trip only covers its costs. Quoting below it means the trip loses money once fixed costs and tyre wear are counted."
    },
    {
      q: "How do I find my tyres and service cost per km?",
      a: "Add up the last year's tyre, service and running-repair bills for the lorry and divide by the kilometres it ran in that year."
    }
  ]
};

export function truckToolExample() {
  return calculateTripProfit(TRUCK_TRIP_EXAMPLE);
}

export function truckToolSchema(siteUrl = getSiteUrl()) {
  return toolSchema(
    { path: TRUCK_TOOL_PATH, name: "Truck trip profit calculator", description: TRUCK_TOOL.description, category: "BusinessApplication" },
    siteUrl
  );
}

/** Every free tool, for the /tools list. */
export const TOOLS = [
  { path: GST_TOOL_PATH, name: "GST calculator", summary: "Taxable value, CGST, SGST, IGST and the rounded invoice total for any bill." },
  { path: TRUCK_TOOL_PATH, name: "Truck trip profit calculator", summary: "Real profit on one trip after diesel, tolls, bata, tyre wear and fixed cost per day." }
];
