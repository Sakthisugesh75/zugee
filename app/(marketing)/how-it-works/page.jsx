// app/(marketing)/how-it-works/page.jsx
// /how-it-works: the homepage's onboarding section on its own page, with the demo form.
// The homepage keeps its #how-it-works section too.

import HowWeWork from "@/components/home/HowWeWork";
import ContactSection from "@/components/home/ContactSection";
import { DEMO_FORM_BUSINESS_TYPES } from "@/lib/products";
import { serializeJsonLd, sitePageSchema } from "@/lib/structured-data";

const TITLE = "How It Works: Setup in 14 Days | ZUGEE";
const DESCRIPTION =
  "How ZUGEE gets you started: we map your workflow, show a demo with your own examples, move your data from Excel or Tally, then train staff and go live.";

export const metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/how-it-works" },
  // openGraph and twitter replace the root layout's objects, so every field is repeated.
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/how-it-works",
    siteName: "ZUGEE",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: TITLE }],
    locale: "en_IN",
    type: "website"
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og.jpg"] }
};

export default function HowItWorksPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(sitePageSchema({ name: "How it works", path: "/how-it-works", withHowTo: true })) }}
      />
      {/* Clears the fixed navbar; the section itself starts with its own padding. */}
      <div className="pt-12 md:pt-16 bg-canvas-alt" aria-hidden="true" />
      <HowWeWork headingLevel="h1" />
      <ContactSection businessTypes={DEMO_FORM_BUSINESS_TYPES} />
    </>
  );
}
