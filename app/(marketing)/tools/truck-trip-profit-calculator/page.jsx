// app/(marketing)/tools/truck-trip-profit-calculator/page.jsx
// Free truck trip profit calculator. Static: built at deploy; the calculator runs in the visitor's
// browser (components/tools/TruckProfitCalculator.jsx). Copy and schema: lib/tools.js; maths:
// lib/truck-profit.js, the same formula as /blog/truck-trip-profit-calculation.

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ToolHeader from "@/components/tools/ToolHeader";
import TruckProfitCalculator from "@/components/tools/TruckProfitCalculator";
import { TRUCK_TOOL, TRUCK_TOOL_PATH, truckToolSchema } from "@/lib/tools";
import { serializeJsonLd } from "@/lib/structured-data";

const OG_IMAGE = "/og/tool-truck-trip-profit-calculator.jpg";

export const metadata = {
  title: { absolute: TRUCK_TOOL.title },
  description: TRUCK_TOOL.description,
  alternates: { canonical: TRUCK_TOOL_PATH },
  // openGraph and twitter replace the root layout's objects, so every field is repeated.
  openGraph: {
    title: TRUCK_TOOL.title,
    description: TRUCK_TOOL.description,
    url: TRUCK_TOOL_PATH,
    siteName: "ZUGEE",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: TRUCK_TOOL.h1 }],
    locale: "en_IN",
    type: "website"
  },
  twitter: { card: "summary_large_image", title: TRUCK_TOOL.title, description: TRUCK_TOOL.description, images: [OG_IMAGE] }
};

const H2 = "text-2xl sm:text-3xl font-extrabold text-fg tracking-tight leading-tight mb-4";
const P = "text-base sm:text-lg text-slate-300 leading-relaxed mb-4";

export default function TruckProfitCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(truckToolSchema()) }} />
      <ToolHeader name="Truck trip profit calculator" h1={TRUCK_TOOL.h1} intro={TRUCK_TOOL.intro} />

      <section aria-label="Truck trip profit calculator" className="py-10 sm:py-14 bg-canvas">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6">
          <TruckProfitCalculator />
        </div>
      </section>

      <article className="py-12 sm:py-16 bg-canvas-alt border-y border-ink/[0.06]">
        <div className="w-full max-w-3xl mx-auto px-4 sm:px-6">
          <h2 className={H2}>The formula</h2>
          <p className={P}>Real profit = freight + detention billed − running costs − tyres and service − fixed cost per day × days busy</p>
          <p className={P}>Fixed cost per day = (EMI × 12 + insurance + permit and road tax + driver salary × 12) ÷ 365</p>
          <p className={P}>
            Our guide walks through every part of it with the same Salem to Chennai example, and covers diesel mileage checks and detention charges.
          </p>
          <p className="mb-10">
            <Link href="/blog/truck-trip-profit-calculation" className="inline-flex items-center gap-2 text-base sm:text-lg font-semibold text-cyan-400 hover:text-cyan-300 hover:underline">
              <span>How to calculate profit on each truck trip</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </p>

          <h2 className={H2}>Common questions</h2>
          <div className="space-y-4">
            {TRUCK_TOOL.faqs.map((faq) => (
              <div key={faq.q} className="p-5 rounded-2xl bg-card border border-line shadow-card">
                <h3 className="text-lg font-bold text-fg mb-2">{faq.q}</h3>
                <p className="text-base text-slate-300 leading-relaxed m-0">{faq.a}</p>
              </div>
            ))}
          </div>

          <aside className="mt-12 p-6 sm:p-8 rounded-3xl bg-card border border-cyan-400/30 shadow-card">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-fg tracking-tight leading-tight mb-3">Keep every trip&apos;s numbers in one place</h2>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed mb-6">
              ZUGEE Fleet saves each trip against its vehicle, driver and booking, keeps every vehicle&apos;s maintenance history and what it cost, and raises the bill from the trip record. Our team sets it up for your fleet in 14 days.
            </p>
            <Link href="/fleet-management-software" className="btn-primary text-base !py-3.5 !px-8">
              <span>See ZUGEE Fleet</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </aside>

          <p className="mt-8 text-sm text-slate-400">
            The calculator gives planning estimates from the figures you enter, not accounting advice. Last updated 5 December 2026.
          </p>
        </div>
      </article>
    </>
  );
}
