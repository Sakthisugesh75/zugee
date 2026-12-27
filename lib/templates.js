// lib/templates.js
// The free templates page (/templates): every printable download from the blog in one place, grouped
// by industry, each with its guide and, where there is one, the online generator. Built from the
// download constants in lib/blog.js, so a file can't be listed here without existing there (tested).
// No JSX and relative imports only: `node --test` loads it.

import {
  CAB_DUTY_SLIP_DOWNLOAD,
  CAB_DUTY_SLIP_PDF,
  DAILY_TRIP_SHEET_DOWNLOAD,
  DAILY_TRIP_SHEET_PDF,
  FREIGHT_BILL_DOWNLOAD,
  FREIGHT_BILL_PDF,
  HOSPITAL_BILL_DOWNLOAD,
  HOSPITAL_BILL_ITEMS_DOWNLOAD,
  HOSPITAL_BILL_ITEMS_PDF,
  HOSPITAL_BILL_PDF,
  LR_DOWNLOAD,
  LR_PDF,
  LR_REGISTER_DOWNLOAD,
  LR_REGISTER_PDF,
  PATIENT_REGISTRATION_DOWNLOAD,
  PATIENT_REGISTRATION_PDF,
  PG_RENT_RECEIPT_DOWNLOAD,
  PG_RENT_RECEIPT_PDF,
  PG_RENT_REGISTER_DOWNLOAD,
  PG_RENT_REGISTER_PDF,
  TRIP_SHEET_DOWNLOAD,
  TRIP_SHEET_PDF
} from "./blog.js";

export const TEMPLATES_PATH = "/templates";
// Bump when a template is added or removed.
export const TEMPLATES_UPDATED = "2026-12-26";

/** { industry, product (page path), templates: [{ name, summary, xlsx, pdf, guide, generator? }] } */
export const TEMPLATE_GROUPS = [
  {
    industry: "Transport and logistics",
    product: "/fleet-management-software",
    templates: [
      {
        name: "LR (lorry receipt / bilty)",
        summary: "The consignment note for every load, with the GST fields of rule 54(3). Prints in four copies.",
        xlsx: LR_DOWNLOAD,
        pdf: LR_PDF,
        guide: "/blog/lr-format",
        generator: "/blog/lr-format#lr-generator"
      },
      {
        name: "LR register",
        summary: "One line per LR issued, so you can see which loads are unbilled or still waiting for a POD.",
        xlsx: LR_REGISTER_DOWNLOAD,
        pdf: LR_REGISTER_PDF,
        guide: "/blog/lr-format"
      },
      {
        name: "Trip sheet",
        summary: "One trip by one vehicle: route, odometer, diesel, toll, bata, advance and freight.",
        xlsx: TRIP_SHEET_DOWNLOAD,
        pdf: TRIP_SHEET_PDF,
        guide: "/blog/trip-sheet-format",
        generator: "/blog/trip-sheet-format#trip-sheet-generator"
      },
      {
        name: "Cab duty slip",
        summary: "The taxi and travels trip sheet: garage-out and garage-in time and km, package, extra km and hours.",
        xlsx: CAB_DUTY_SLIP_DOWNLOAD,
        pdf: CAB_DUTY_SLIP_PDF,
        guide: "/blog/trip-sheet-format"
      },
      {
        name: "Daily trip sheet",
        summary: "One sheet per vehicle per day, one line per run, for local and city deliveries.",
        xlsx: DAILY_TRIP_SHEET_DOWNLOAD,
        pdf: DAILY_TRIP_SHEET_PDF,
        guide: "/blog/trip-sheet-format"
      },
      {
        name: "Freight bill",
        summary: "The transporter's tax invoice against the LRs covered, with reverse charge or 5% / 18% GST.",
        xlsx: FREIGHT_BILL_DOWNLOAD,
        pdf: FREIGHT_BILL_PDF,
        guide: "/blog/freight-bill-format"
      }
    ]
  },
  {
    industry: "Hospitals and clinics",
    product: "/hospital-management-software",
    templates: [
      {
        name: "Patient registration form",
        summary: "The first-visit form: identity, contact, allergies, conditions, emergency contact, payment and consent.",
        xlsx: PATIENT_REGISTRATION_DOWNLOAD,
        pdf: PATIENT_REGISTRATION_PDF,
        guide: "/blog/patient-registration-form-format"
      },
      {
        name: "Hospital bill (OP and IP)",
        summary: "Patient details, summary of charges, discount, GST, advance, insurer's share and balance.",
        xlsx: HOSPITAL_BILL_DOWNLOAD,
        pdf: HOSPITAL_BILL_PDF,
        guide: "/blog/hospital-bill-format"
      },
      {
        name: "Itemised charges sheet",
        summary: "Every service, test and medicine behind a hospital bill, with quantity and unit price.",
        xlsx: HOSPITAL_BILL_ITEMS_DOWNLOAD,
        pdf: HOSPITAL_BILL_ITEMS_PDF,
        guide: "/blog/hospital-bill-format"
      }
    ]
  },
  {
    industry: "PGs and hostels",
    product: "/pg-management-software",
    templates: [
      {
        name: "PG rent receipt",
        summary: "A receipt for every rent payment, including part payments and deposits.",
        xlsx: PG_RENT_RECEIPT_DOWNLOAD,
        pdf: PG_RENT_RECEIPT_PDF,
        guide: "/blog/pg-rent-receipt-format"
      },
      {
        name: "PG rent register",
        summary: "One sheet per month, one line per bed, so unpaid rent and vacant beds show at a glance.",
        xlsx: PG_RENT_REGISTER_DOWNLOAD,
        pdf: PG_RENT_REGISTER_PDF,
        guide: "/blog/pg-rent-receipt-format"
      }
    ]
  }
];

export const allTemplates = () => TEMPLATE_GROUPS.flatMap((group) => group.templates);
