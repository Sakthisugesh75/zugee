// components/product/ProductCard.jsx
// A product card linking to the product's landing page: category label, name, one-line description.
// Used by the /products hub and the "Related ZUGEE products" row on each product page.
// A Coming Soon product (Zugetics) gets an amber "Coming soon" badge and links to its own page (`href`).

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAccent } from "@/lib/product-accents";
import { productPagePath } from "@/lib/products";
import { accentInk } from "@/lib/theme";

/** @param {{ product: import("@/lib/products").PRODUCTS[number], href?: string }} props */
export default function ProductCard({ product, href }) {
  const { accent, icon: Icon } = getAccent(product.slug);
  const comingSoon = product.status === "coming_soon";
  return (
    <Link
      href={href || productPagePath(product) || "/products"}
      className="group h-full p-6 flex flex-col rounded-2xl bg-card border border-line shadow-card hover:border-cyan-500/40 transition-colors"
    >
      <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] mb-3 text-slate-300">
        {/* Accent on the icon only: small accent-coloured text fails contrast for the darker accents. */}
        <Icon className="w-4 h-4" style={{ color: accentInk(accent) }} aria-hidden="true" />
        {product.categoryLabel}
      </span>
      {comingSoon && (
        <span className="self-start inline-flex items-center px-2.5 py-1 mb-3 rounded-full bg-amber-400/10 border border-amber-400/40 text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-amber-400">
          Coming soon
        </span>
      )}
      <h3 className="text-lg font-bold text-fg mb-2">{product.name}</h3>
      <p className="text-sm text-slate-300 leading-relaxed mb-4 flex-1">{product.description}</p>
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 group-hover:text-cyan-300">
        {product.linkText || `See ${product.name}`}
        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Link>
  );
}
