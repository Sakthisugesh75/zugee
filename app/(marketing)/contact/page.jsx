// app/(marketing)/contact/page.jsx
// /contact: the demo-request form on its own page. "Book a demo" links point here; the homepage and
// the product pages keep their own #contact form (a product page preselects its product).

import ContactSection from "@/components/home/ContactSection";
import { DEMO_FORM_BUSINESS_TYPES } from "@/lib/products";
import { serializeJsonLd, sitePageSchema } from "@/lib/structured-data";

const TITLE = "Book a Free Demo | Contact ZUGEE";
const DESCRIPTION =
  "Book a free ZUGEE demo or ask for a pricing call. Tell us about your business and we will call or WhatsApp you to fix a time and show you the product live.";

export const metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/contact" },
  // openGraph and twitter replace the root layout's objects, so every field is repeated.
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/contact",
    siteName: "ZUGEE",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: TITLE }],
    locale: "en_IN",
    type: "website"
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og.jpg"] }
};

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(sitePageSchema({ name: "Book a demo", path: "/contact" })) }}
      />
      {/* Clears the fixed navbar; the section itself starts with its own padding. */}
      <div className="pt-12 md:pt-16 bg-canvas" aria-hidden="true" />
      <ContactSection businessTypes={DEMO_FORM_BUSINESS_TYPES} headingLevel="h1" />
    </>
  );
}
