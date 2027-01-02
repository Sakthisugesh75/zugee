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
  ENQUIRY_FORM_DOWNLOAD,
  ENQUIRY_FORM_PDF,
  FREIGHT_BILL_DOWNLOAD,
  FREIGHT_BILL_PDF,
  HOSPITAL_BILL_DOWNLOAD,
  HOSPITAL_BILL_ITEMS_DOWNLOAD,
  HOSPITAL_BILL_ITEMS_PDF,
  DISCHARGE_MEDICINES_DOWNLOAD,
  DISCHARGE_MEDICINES_PDF,
  DISCHARGE_SUMMARY_DOWNLOAD,
  DISCHARGE_SUMMARY_PDF,
  IP_REGISTER_DOWNLOAD,
  IP_REGISTER_PDF,
  OPD_REGISTER_DOWNLOAD,
  OPD_REGISTER_PDF,
  HOSPITAL_BILL_PDF,
  LEAD_TRACKER_DOWNLOAD,
  LEAD_TRACKER_PDF,
  LR_DOWNLOAD,
  LR_PDF,
  LR_REGISTER_DOWNLOAD,
  LR_REGISTER_PDF,
  PATIENT_REGISTRATION_DOWNLOAD,
  PATIENT_REGISTRATION_PDF,
  PG_RENT_RECEIPT_DOWNLOAD,
  SCHOOL_FEE_RECEIPT_DOWNLOAD,
  SCHOOL_FEE_RECEIPT_PDF,
  SCHOOL_FEE_REGISTER_DOWNLOAD,
  SCHOOL_FEE_REGISTER_PDF,
  SITE_VISIT_FORM_DOWNLOAD,
  SITE_VISIT_FORM_PDF,
  SITE_VISIT_REGISTER_DOWNLOAD,
  SITE_VISIT_REGISTER_PDF,
  PG_RENT_RECEIPT_PDF,
  PG_RENT_REGISTER_DOWNLOAD,
  PG_RENT_REGISTER_PDF,
  TOUR_ITINERARY_DOWNLOAD,
  TOUR_ITINERARY_PDF,
  TOUR_QUOTATION_DOWNLOAD,
  TOUR_QUOTATION_PDF,
  TRIP_SHEET_DOWNLOAD,
  WATER_CUSTOMER_CARD_DOWNLOAD,
  WATER_CUSTOMER_CARD_PDF,
  WATER_ROUTE_SHEET_DOWNLOAD,
  WATER_ROUTE_SHEET_PDF,
  TRIP_SHEET_PDF
} from "./blog.js";

export const TEMPLATES_PATH = "/templates";
// Bump when a template is added or removed.
export const TEMPLATES_UPDATED = "2027-01-02";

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
      },
      {
        name: "OPD register",
        summary: "One line per outpatient visit, with OP number, UHID, doctor and fee; one sheet per day.",
        xlsx: OPD_REGISTER_DOWNLOAD,
        pdf: OPD_REGISTER_PDF,
        guide: "/blog/opd-register-format"
      },
      {
        name: "IP admission register",
        summary: "One line per admission, from admission to discharge, with ward, bed, outcome and bill number.",
        xlsx: IP_REGISTER_DOWNLOAD,
        pdf: IP_REGISTER_PDF,
        guide: "/blog/opd-register-format"
      },
      {
        name: "Discharge summary",
        summary: "The IRDAI standard fields in order, plus allergies, condition at discharge, urgent-care advice and signatures.",
        xlsx: DISCHARGE_SUMMARY_DOWNLOAD,
        pdf: DISCHARGE_SUMMARY_PDF,
        guide: "/blog/discharge-summary-format"
      },
      {
        name: "Discharge medicines and follow-up sheet",
        summary: "One line per medicine with strength, dose, when to take it and for how many days, plus the follow-up date.",
        xlsx: DISCHARGE_MEDICINES_DOWNLOAD,
        pdf: DISCHARGE_MEDICINES_PDF,
        guide: "/blog/discharge-summary-format"
      }
    ]
  },
  {
    industry: "Real estate",
    product: "/real-estate-crm",
    templates: [
      {
        name: "Site visit form",
        summary: "One buyer's visit: source and channel partner, requirement and budget, units liked, interest and next follow-up.",
        xlsx: SITE_VISIT_FORM_DOWNLOAD,
        pdf: SITE_VISIT_FORM_PDF,
        guide: "/blog/site-visit-form-real-estate"
      },
      {
        name: "Site visit register",
        summary: "Every visit to a project on one sheet, so the sales head sees who still needs a follow-up call.",
        xlsx: SITE_VISIT_REGISTER_DOWNLOAD,
        pdf: SITE_VISIT_REGISTER_PDF,
        guide: "/blog/site-visit-form-real-estate"
      }
    ]
  },
  {
    industry: "Schools",
    product: "/school-management-software",
    templates: [
      {
        name: "School fee receipt",
        summary: "One receipt per payment, with each fee head, concession, payment reference and the balance due for the year.",
        xlsx: SCHOOL_FEE_RECEIPT_DOWNLOAD,
        pdf: SCHOOL_FEE_RECEIPT_PDF,
        guide: "/blog/school-fee-receipt-format"
      },
      {
        name: "Class-wise fee register",
        summary: "One sheet per class, one line per student, with each term's payment and the balance.",
        xlsx: SCHOOL_FEE_REGISTER_DOWNLOAD,
        pdf: SCHOOL_FEE_REGISTER_PDF,
        guide: "/blog/school-fee-receipt-format"
      }
    ]
  },
  {
    industry: "Travel agencies",
    product: "/tours-and-travels-crm",
    templates: [
      {
        name: "Tour quotation",
        summary: "Package, dates, travellers, hotels, meals, transport, inclusions, exclusions, cost, GST, advance and balance.",
        xlsx: TOUR_QUOTATION_DOWNLOAD,
        pdf: TOUR_QUOTATION_PDF,
        guide: "/blog/tour-quotation-format"
      },
      {
        name: "Day-wise itinerary",
        summary: "One line per day: route, sightseeing, night stay and meals. Attach it to the quotation.",
        xlsx: TOUR_ITINERARY_DOWNLOAD,
        pdf: TOUR_ITINERARY_PDF,
        guide: "/blog/tour-quotation-format"
      }
    ]
  },
  {
    industry: "Sales and enquiries (any business)",
    product: "/erp-crm-software",
    templates: [
      {
        name: "Lead tracker",
        summary: "One line per enquiry, with source, value, salesperson, next follow-up and stage. Filter by date for the day's calls.",
        xlsx: LEAD_TRACKER_DOWNLOAD,
        pdf: LEAD_TRACKER_PDF,
        guide: "/blog/lead-tracker-excel-template"
      },
      {
        name: "Enquiry form",
        summary: "One enquiry taken at the counter or on the phone: needs, quantity, rate quoted, follow-up notes and result.",
        xlsx: ENQUIRY_FORM_DOWNLOAD,
        pdf: ENQUIRY_FORM_PDF,
        guide: "/blog/lead-tracker-excel-template"
      }
    ]
  },
  {
    industry: "Water can delivery",
    product: "/water-supply-erp",
    templates: [
      {
        name: "Water can route sheet",
        summary: "One per van per day: cans delivered, empties collected, cans held, payment and balance for every stop.",
        xlsx: WATER_ROUTE_SHEET_DOWNLOAD,
        pdf: WATER_ROUTE_SHEET_PDF,
        guide: "/blog/water-can-delivery-register"
      },
      {
        name: "Water can customer card",
        summary: "One per regular customer per month, with the can deposit held and the monthly total for billing.",
        xlsx: WATER_CUSTOMER_CARD_DOWNLOAD,
        pdf: WATER_CUSTOMER_CARD_PDF,
        guide: "/blog/water-can-delivery-register"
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
