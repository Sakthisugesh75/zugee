// app/(marketing)/tools/page.jsx
// The list of free tools (lib/tools.js TOOLS). Static.

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TOOLS, TOOLS_PATH } from "@/lib/tools";
import { getSiteUrl } from "@/lib/site";
import { serializeJsonLd } from "@/lib/structured-data";

const TITLE = "Free Business Calculators for Indian Businesses | ZUGEE";
const DESCRIPTION =
  "Free online tools from ZUGEE for Indian businesses: a GST invoice calculator for CGST, SGST and IGST, and a truck trip profit calculator. No sign-up needed.";

export const metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: TOOLS_PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: TOOLS_PATH,
    siteName: "ZUGEE",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: TITLE }],
    locale: "en_IN",
    type: "website"
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og.jpg"] }
};

function toolsSchema(siteUrl = getSiteUrl()) {
  const url = `${siteUrl}${TOOLS_PATH}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: "Free tools",
        isPartOf: { "@id": `${siteUrl}/#website` },
        inLanguage: "en-IN",
        mainEntity: {
          "@type": "ItemList",
          itemListElement: TOOLS.map((tool, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteUrl}${tool.path}`, name: tool.name }))
        }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Free tools", item: url }
        ]
      }
    ]
  };
}

export default function ToolsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(toolsSchema()) }} />
      <section className="relative pt-28 pb-16 md:pt-36 md:pb-20 overflow-hidden bg-canvas light-mesh">
        <div className="relative z-10 w-full max-w-4xl mx-auto px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-400 list-none p-0 m-0">
              <li>
                <Link href="/" className="hover:text-brand transition-colors">Home</Link>
              </li>
              <li aria-hidden="true" className="text-slate-600">/</li>
              <li aria-current="page" className="text-slate-200 font-medium">Free tools</li>
            </ol>
          </nav>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-fg leading-[1.1] mb-5">Free tools for Indian businesses</h1>
          <p className="text-lg sm:text-xl text-slate-300 leading-relaxed mb-10">
            Quick calculators for everyday business sums. Free, no sign-up, and calculated in your browser, so nothing you type is sent anywhere.
            Looking for a printable format instead?{" "}
            <Link href="/templates" className="text-cyan-400 hover:text-cyan-300 underline">
              See the free templates
            </Link>
            .
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 list-none p-0 m-0">
            {TOOLS.map((tool) => (
              <li key={tool.path}>
                <Link href={tool.path} className="group h-full p-6 flex flex-col rounded-2xl bg-card border border-line shadow-card hover:border-cyan-500/40 transition-colors">
                  <h2 className="text-xl font-bold text-fg mb-2">{tool.name}</h2>
                  <p className="text-base text-slate-300 leading-relaxed mb-4 flex-1">{tool.summary}</p>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 group-hover:text-cyan-300">
                    Open the calculator
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
