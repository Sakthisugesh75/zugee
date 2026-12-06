// app/(marketing)/faq/page.jsx
// /faq: the homepage FAQ on its own page, word for word, with the demo form.
// The homepage keeps its #faq section too.

import FAQSection from "@/components/home/FAQSection";
import ContactSection from "@/components/home/ContactSection";
import { DEMO_FORM_BUSINESS_TYPES } from "@/lib/products";
import { serializeJsonLd, sitePageSchema } from "@/lib/structured-data";

const TITLE = "FAQ: ZUGEE Business Software Questions Answered";
const DESCRIPTION =
  "Answers about ZUGEE: which products you can use today, the one-time setup fee, using Tally alongside ZUGEE, where your data is stored and WhatsApp plans.";

export const metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/faq" },
  // openGraph and twitter replace the root layout's objects, so every field is repeated.
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/faq",
    siteName: "ZUGEE",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: TITLE }],
    locale: "en_IN",
    type: "website"
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og.jpg"] }
};

export default function FaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(sitePageSchema({ name: "FAQ", path: "/faq", withFaq: true })) }}
      />
      {/* Clears the fixed navbar; the section itself starts with its own padding. */}
      <div className="pt-12 md:pt-16 bg-canvas" aria-hidden="true" />
      <section className="section-wrapper bg-canvas border-b border-ink/[0.08]">
        <div className="container">
          <FAQSection headingLevel="h1" />
        </div>
      </section>
      <ContactSection businessTypes={DEMO_FORM_BUSINESS_TYPES} />
    </>
  );
}
