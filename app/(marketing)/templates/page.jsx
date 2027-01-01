// app/(marketing)/templates/page.jsx
// Every free printable template in one place (lib/templates.js), grouped by industry, with the Excel
// and PDF downloads, the guide, and the online generator where there is one. One page worth sharing
// with associations and groups. Static.

import Link from "next/link";
import { ArrowRight, Download, FileText, PencilLine } from "lucide-react";
import { allTemplates, TEMPLATE_GROUPS, TEMPLATES_PATH } from "@/lib/templates";
import { TOOLS_PATH } from "@/lib/tools";
import { getSiteUrl } from "@/lib/site";
import { serializeJsonLd } from "@/lib/structured-data";

const TITLE = "Free Templates: LR, Trip Sheet, Hospital Bill | ZUGEE";
const DESCRIPTION =
  "Free printable templates in Excel and PDF for Indian businesses: LR, trip sheet, freight bill, hospital bill, patient registration and PG rent receipt.";

export const metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: TEMPLATES_PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: TEMPLATES_PATH,
    siteName: "ZUGEE",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: TITLE }],
    locale: "en_IN",
    type: "website"
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og.jpg"] }
};

function templatesSchema(siteUrl = getSiteUrl()) {
  const url = `${siteUrl}${TEMPLATES_PATH}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: "Free business templates",
        description: DESCRIPTION,
        isPartOf: { "@id": `${siteUrl}/#website` },
        inLanguage: "en-IN",
        mainEntity: {
          "@type": "ItemList",
          itemListElement: allTemplates().map((t, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: t.name,
            url: `${siteUrl}${t.guide}`
          }))
        }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Free templates", item: url }
        ]
      }
    ]
  };
}

const PILL =
  "inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300 transition-colors";

export default function TemplatesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(templatesSchema()) }} />
      <section className="relative pt-28 pb-16 md:pt-36 md:pb-20 overflow-hidden bg-canvas light-mesh">
        <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-400 list-none p-0 m-0">
              <li>
                <Link href="/" className="hover:text-brand transition-colors">Home</Link>
              </li>
              <li aria-hidden="true" className="text-slate-600">/</li>
              <li aria-current="page" className="text-slate-200 font-medium">Free templates</li>
            </ol>
          </nav>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-fg leading-[1.1] mb-5">Free business templates</h1>
          <p className="text-lg sm:text-xl text-slate-300 leading-relaxed mb-4">
            Printable formats for the paperwork Indian transporters, hospitals and PGs fill in every day. Each one comes in Excel and as an A4 PDF, with a
            guide that explains every field and shows a filled-in sample. Free, with no sign-up.
          </p>
          <p className="text-base text-slate-400 leading-relaxed mb-12">
            Need a quick sum instead? See the{" "}
            <Link href={TOOLS_PATH} className="text-cyan-400 hover:text-cyan-300 underline">
              free calculators
            </Link>
            .
          </p>

          {TEMPLATE_GROUPS.map((group) => (
            <section key={group.industry} aria-labelledby={`t-${group.product.slice(1)}`} className="mb-14 last:mb-0">
              <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
                <h2 id={`t-${group.product.slice(1)}`} className="text-2xl sm:text-3xl font-extrabold text-fg tracking-tight m-0">
                  {group.industry}
                </h2>
                <Link href={group.product} className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:text-cyan-300">
                  Software for {group.industry.toLowerCase()}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 list-none p-0 m-0">
                {group.templates.map((t) => (
                  <li key={t.name} className="h-full p-6 flex flex-col rounded-2xl bg-card border border-line shadow-card">
                    <h3 className="text-xl font-bold text-fg mb-2">{t.name}</h3>
                    <p className="text-base text-slate-300 leading-relaxed mb-5 flex-1">{t.summary}</p>
                    <div className="flex flex-wrap gap-2">
                      {t.generator && (
                        <Link href={t.generator} className={`${PILL} !border-cyan-500/50 !text-cyan-300`}>
                          <PencilLine className="w-4 h-4" aria-hidden="true" />
                          Fill in online<span className="sr-only">: {t.name}</span>
                        </Link>
                      )}
                      <a href={t.xlsx} download className={PILL}>
                        <Download className="w-4 h-4" aria-hidden="true" />
                        Excel<span className="sr-only">: {t.name}</span>
                      </a>
                      <a href={t.pdf} download className={PILL}>
                        <FileText className="w-4 h-4" aria-hidden="true" />
                        PDF<span className="sr-only">: {t.name}</span>
                      </a>
                      <Link href={t.guide} className={PILL}>
                        Guide and sample<span className="sr-only">: {t.name}</span>
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
