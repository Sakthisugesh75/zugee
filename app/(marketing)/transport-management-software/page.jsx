// app/(marketing)/transport-management-software/page.jsx
// Zugetics "Coming Soon" page. Copy and structured data: lib/zugetics.js. Static. This route takes
// precedence over the [slug] product pages, which only cover Available products.

import Link from "next/link";
import { ArrowRight, ExternalLink, MessageCircle } from "lucide-react";
import { ZUGETICS, ZUGETICS_DEMO_URL, ZUGETICS_EARLY_ACCESS_URL, ZUGETICS_PATH, zugeticsSchema } from "@/lib/zugetics";
import { serializeJsonLd } from "@/lib/structured-data";
import { postPath, zugeticsGuides } from "@/lib/blog";

const OG_IMAGE = "/og/transport-management-software.jpg";

export const metadata = {
  title: { absolute: ZUGETICS.title },
  description: ZUGETICS.description,
  alternates: { canonical: ZUGETICS_PATH },
  openGraph: {
    title: ZUGETICS.title,
    description: ZUGETICS.description,
    url: ZUGETICS_PATH,
    siteName: "ZUGEE",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: ZUGETICS.title }],
    locale: "en_IN",
    type: "website"
  },
  twitter: { card: "summary_large_image", title: ZUGETICS.title, description: ZUGETICS.description, images: [OG_IMAGE] }
};

const H2 = "text-2xl sm:text-3xl font-extrabold text-fg tracking-tight leading-tight mb-4";
const CARD = "p-6 rounded-2xl bg-card border border-line shadow-card";

function Ctas() {
  return (
    <p className="flex flex-wrap gap-3 m-0">
      <a href={ZUGETICS_DEMO_URL} target="_blank" rel="noopener" className="btn-primary text-base !py-3 !px-7">
        <span>Try the live demo</span>
        <ExternalLink className="w-4 h-4" aria-hidden="true" />
      </a>
      <a href={ZUGETICS_EARLY_ACCESS_URL} target="_blank" rel="noopener" className="btn-secondary text-base !py-3 !px-7">
        <MessageCircle className="w-4 h-4" aria-hidden="true" />
        <span>Get early access on WhatsApp</span>
      </a>
    </p>
  );
}

export default function ZugeticsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(zugeticsSchema()) }} />

      <section className="relative pt-28 pb-14 md:pt-36 md:pb-20 overflow-hidden bg-canvas light-mesh">
        <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-400 list-none p-0 m-0">
              <li>
                <Link href="/" className="hover:text-brand transition-colors">Home</Link>
              </li>
              <li aria-hidden="true" className="text-slate-600">/</li>
              <li>
                <Link href="/products" className="hover:text-brand transition-colors">Products</Link>
              </li>
              <li aria-hidden="true" className="text-slate-600">/</li>
              <li aria-current="page" className="text-slate-200 font-medium">Zugetics</li>
            </ol>
          </nav>
          {/* No badge: the intro right below says "It is not available yet" (tests/zugetics.test.mjs). */}
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-fg leading-[1.1] mb-5 max-w-4xl">{ZUGETICS.h1}</h1>
          <p className="text-lg sm:text-xl text-slate-300 leading-relaxed max-w-3xl mb-8">{ZUGETICS.intro}</p>
          <Ctas />
          <p className="mt-4 text-sm text-slate-400 max-w-3xl">
            The demo opens in a new tab. Its company and figures are made up, and features marked Planned are simulated.
          </p>
          {/* Buyers who need software now should not have to scroll past a product that isn't on sale (SEO audit, 2026-12-29). */}
          <p className="mt-6 text-base text-slate-200 max-w-3xl">
            Need software for your own vehicles today?{" "}
            <Link href="/fleet-management-software" className="inline-flex items-center gap-1 font-semibold text-cyan-400 hover:text-cyan-300 hover:underline">
              ZUGEE Fleet is available now
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      <section aria-labelledby="planned" className="py-16 md:py-20 bg-canvas">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6">
          <h2 id="planned" className={H2}>What Zugetics is planned to cover</h2>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl mb-8">
            Everything below can be tried in the demo. None of it is available to buy yet.
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 list-none p-0 m-0">
            {ZUGETICS.planned.map((item) => (
              <li key={item.title} className={CARD}>
                <h3 className="text-lg font-bold text-fg mb-2">{item.title}</h3>
                <p className="text-base text-slate-300 leading-relaxed m-0">{item.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-base text-slate-300 leading-relaxed max-w-3xl">
            Also planned, and only simulated in the demo: {ZUGETICS.plannedIntegrations}.
          </p>
        </div>
      </section>

      <section aria-labelledby="for-whom" className="py-16 md:py-20 bg-canvas border-t border-ink/[0.06]">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <h2 id="for-whom" className={H2}>Who it is for</h2>
            <ul className="flex flex-wrap gap-2 list-none p-0 m-0">
              {ZUGETICS.audiences.map((a) => (
                <li key={a} className="px-3.5 py-1.5 rounded-full bg-card border border-line text-sm text-slate-200">{a}</li>
              ))}
            </ul>
          </div>
          <div className={CARD}>
            <h2 className="text-xl font-bold text-fg mb-2">Need software for your lorries today?</h2>
            <p className="text-base text-slate-300 leading-relaxed mb-4">
              ZUGEE Fleet is available now: vehicles, drivers, bookings, trips, maintenance and billing.
            </p>
            <Link href="/fleet-management-software" className="inline-flex items-center gap-1.5 text-base font-semibold text-cyan-400 hover:text-cyan-300">
              See ZUGEE Fleet
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <p className="text-sm text-slate-400 mt-4 mb-0">
              Free for transporters:{" "}
              <Link href="/tools/truck-trip-profit-calculator" className="text-cyan-400 hover:underline">truck trip profit calculator</Link>
              {" · "}
              <Link href="/blog/trip-sheet-format" className="text-cyan-400 hover:underline">trip sheet format</Link>
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="guides" className="py-16 md:py-20 bg-canvas border-t border-ink/[0.06]">
        <div className="w-full max-w-3xl mx-auto px-4 sm:px-6">
          <h2 id="guides" className={H2}>Guides for transporters</h2>
          <ul className="space-y-3 list-none p-0 m-0">
            {zugeticsGuides().map((post) => (
              <li key={post.slug}>
                <Link href={postPath(post)} className="text-cyan-400 hover:underline font-semibold">{post.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="faq" className="py-16 md:py-20 bg-canvas border-t border-ink/[0.06]">
        <div className="w-full max-w-3xl mx-auto px-4 sm:px-6">
          <h2 id="faq" className={H2}>Questions about Zugetics</h2>
          <div className="space-y-4 mb-10">
            {ZUGETICS.faqs.map((item) => (
              <div key={item.q} className={CARD}>
                <h3 className="text-lg font-bold text-fg mb-2">{item.q}</h3>
                <p className="text-base text-slate-300 leading-relaxed m-0">{item.a}</p>
              </div>
            ))}
          </div>
          <Ctas />
        </div>
      </section>
    </>
  );
}
