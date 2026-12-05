// app/(marketing)/tools/gst-calculator/page.jsx
// Free GST invoice calculator. Static: the page and its worked example are built at deploy time and
// the calculator runs in the visitor's browser (components/tools/GstCalculator.jsx), so it needs no
// server functions. Copy and schema live in lib/tools.js; the maths in lib/gst.js.

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import GstCalculator from "@/components/tools/GstCalculator";
import { GST_TOOL, GST_TOOL_PATH, gstToolExample, gstToolSchema } from "@/lib/tools";
import { serializeJsonLd } from "@/lib/structured-data";

export const metadata = {
  title: { absolute: GST_TOOL.title },
  description: GST_TOOL.description,
  alternates: { canonical: GST_TOOL_PATH },
  // openGraph and twitter replace the root layout's objects, so every field is repeated.
  openGraph: {
    title: GST_TOOL.title,
    description: GST_TOOL.description,
    url: GST_TOOL_PATH,
    siteName: "ZUGEE",
    images: [{ url: "/og/tool-gst-calculator.jpg", width: 1200, height: 630, alt: GST_TOOL.h1 }],
    locale: "en_IN",
    type: "website"
  },
  twitter: { card: "summary_large_image", title: GST_TOOL.title, description: GST_TOOL.description, images: ["/og/tool-gst-calculator.jpg"] }
};

const H2 = "text-2xl sm:text-3xl font-extrabold text-fg tracking-tight leading-tight mb-4";
const P = "text-base sm:text-lg text-slate-300 leading-relaxed mb-4";

export default function GstCalculatorPage() {
  const example = gstToolExample();
  const exampleLine = GST_TOOL.example.lines[0];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(gstToolSchema()) }} />

      <header className="relative pt-28 pb-10 md:pt-36 md:pb-12 overflow-hidden bg-canvas light-mesh border-b border-ink/[0.06] print:hidden">
        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-400 list-none p-0 m-0">
              <li>
                <Link href="/" className="hover:text-brand transition-colors">Home</Link>
              </li>
              <li aria-hidden="true" className="text-slate-600">/</li>
              <li aria-current="page" className="text-slate-200 font-medium">GST calculator</li>
            </ol>
          </nav>
          <p className="mb-5">
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-ink/[0.03] border border-cyan-400/30 text-[11px] sm:text-xs font-mono font-bold uppercase tracking-[0.2em] text-cyan-400">
              Free tool
            </span>
          </p>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-fg leading-[1.1] mb-5 max-w-4xl">{GST_TOOL.h1}</h1>
          <p className="text-lg sm:text-xl text-slate-300 leading-relaxed max-w-3xl m-0">{GST_TOOL.intro}</p>
        </div>
      </header>

      <section aria-label="GST calculator" className="py-10 sm:py-14 bg-canvas">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6">
          <GstCalculator />
        </div>
      </section>

      <article className="py-12 sm:py-16 bg-canvas-alt border-y border-ink/[0.06] print:hidden">
        <div className="w-full max-w-3xl mx-auto px-4 sm:px-6">
          <h2 className={H2}>How GST is calculated on an invoice</h2>
          <ol className="list-decimal pl-6 mb-6 space-y-2 text-base sm:text-lg text-slate-300 leading-relaxed">
            <li>For each item, multiply the quantity by the price.</li>
            <li>Subtract any discount shown on the invoice. What is left is the taxable value.</li>
            <li>Add charges the supplier bills, such as delivery, if they are taxable.</li>
            <li>GST = taxable value × GST rate ÷ 100.</li>
            <li>Invoice total = taxable value + GST, rounded to the nearest rupee if you round off.</li>
          </ol>

          <h3 className="text-lg sm:text-xl font-bold text-fg mt-8 mb-3">Worked example</h3>
          <p className={P}>
            {exampleLine.quantity} {exampleLine.description.toLowerCase()} at ₹{exampleLine.unitPrice.toLocaleString("en-IN")} each, with a {exampleLine.discountPercent}% discount, {exampleLine.gstRatePercent}% GST, and ₹
            {GST_TOOL.example.charges[0].amount.toLocaleString("en-IN")} {GST_TOOL.example.charges[0].label.toLowerCase()} charged on the bill:
          </p>
          <div className="mb-6 overflow-x-auto rounded-2xl bg-card border border-line shadow-card">
            <table className="w-full min-w-[300px] border-collapse text-left text-sm sm:text-base">
              <caption className="sr-only">Worked GST example</caption>
              <tbody>
                {[
                  ["Items", example.grossGoodsValue],
                  [`Discount (${exampleLine.discountPercent}%)`, `− ${example.discount}`],
                  ["Delivery (taxable)", example.taxableCharges],
                  ["Taxable value", example.taxableValue, true],
                  [`CGST (${exampleLine.gstRatePercent / 2}%) + SGST (${exampleLine.gstRatePercent / 2}%)`, `${example.intraState.cgst} + ${example.intraState.sgst}`],
                  [`or IGST (${exampleLine.gstRatePercent}%)`, example.interState.igst],
                  ["Invoice total", example.intraState.roundedTotal, true]
                ].map(([label, value, bold]) => (
                  <tr key={label} className={`border-b border-line last:border-b-0 ${bold ? "bg-ink/[0.03]" : ""}`}>
                    <th scope="row" className={`px-4 py-2.5 ${bold ? "font-bold text-fg" : "font-medium text-slate-200"}`}>{label}</th>
                    <td className={`px-4 py-2.5 text-right tabular-nums ${bold ? "font-bold text-fg" : "text-slate-300"}`}>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className={`${H2} mt-12`}>CGST + SGST or IGST?</h2>
          <p className={P}>
            When the supplier and the place of supply are in the same state, the GST is split into two equal halves: CGST for the centre and SGST for the state. When they are in different states, the whole rate is charged as IGST. The total tax is the same; only the split changes. The calculator shows both, so pick the one that matches your sale.
          </p>

          <h2 className={`${H2} mt-12`}>Common questions</h2>
          <div className="space-y-4">
            {GST_TOOL.faqs.map((faq) => (
              <div key={faq.q} className="p-5 rounded-2xl bg-card border border-line shadow-card">
                <h3 className="text-lg font-bold text-fg mb-2">{faq.q}</h3>
                <p className="text-base text-slate-300 leading-relaxed m-0">{faq.a}</p>
              </div>
            ))}
          </div>

          <aside className="mt-12 p-6 sm:p-8 rounded-3xl bg-card border border-cyan-400/30 shadow-card">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-fg tracking-tight leading-tight mb-3">Making GST bills every day?</h2>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed mb-6">
              ZUGEE Omni makes sales bills from your product list with the right price and tax on each line, and keeps your customers, payments and stock in the same place. Our team sets it up for you in 14 days.
            </p>
            <Link href="/erp-crm-software" className="btn-primary text-base !py-3.5 !px-8">
              <span>See ZUGEE Omni</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </aside>

          <p className="mt-8 text-sm text-slate-400">
            This calculator gives educational estimates, not tax advice. Check the GST rate and treatment for your transaction with your CA. Last updated 5 December 2026.
          </p>
        </div>
      </article>
    </>
  );
}
