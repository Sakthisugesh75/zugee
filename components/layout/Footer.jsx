// components/layout/Footer.jsx
// Footer. Links are real links (crawlable); a link to a section on the current page scrolls to it
// smoothly instead of navigating.
//
// Contact details (location, phone/WhatsApp, support email) come from lib/site.js.
// The full street address comes from lib/about.js (ADDRESS) once the owner fills it in; until then
// the city (LOCATION_DISPLAY) is shown.
// Never add a CIN, GSTIN, address or number that isn't real.

"use client";

import Link from "next/link";
import MascotLogo from "@/components/ui/MascotLogo";
import { availableProducts, productPagePath } from "@/lib/products";
import { LEGAL_PAGES } from "@/lib/legal";
import { ADDRESS, isFilled } from "@/lib/about";
import { LOCATION_DISPLAY, PHONE_DISPLAY, PHONE_E164, SOCIAL_PROFILES, SUPPORT_EMAIL, WHATSAPP_CHAT_URL } from "@/lib/site";
import { ArrowUp, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

// `href` links go to a page; `targetId` links go to a homepage section (and scroll when it is on this page).
const SITE_LINKS = [
  { label: "Products", href: "/products" },
  { label: "How it works", targetId: "how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Free tools", href: "/tools" },
  { label: "Zugetics (coming soon)", href: "/transport-management-software" },
  { label: "FAQ", targetId: "faq" },
  { label: "Book a demo", targetId: "contact" }
];

const linkClass = "text-slate-400 hover:text-brand transition-colors cursor-pointer bg-transparent border-none text-left p-0";

export default function Footer() {
  const listedProducts = availableProducts();

  const scrollToSection = (event, targetId) => {
    const section = document.getElementById(targetId);
    // Not on this page: let the link navigate to the homepage section.
    if (!section) return;
    event.preventDefault();

    const navbar = document.querySelector("header");
    const navbarHeight = navbar?.getBoundingClientRect().height || 0;
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    const targetPosition = sectionTop - navbarHeight - 16;

    window.scrollTo({
      top: Math.max(0, targetPosition),
      behavior: "smooth"
    });
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  return (
    <footer className="relative bg-gradient-to-b from-canvas via-canvas-alt to-canvas-alt border-t border-ink/[0.12] pt-16 pb-12 text-slate-400 overflow-hidden">
      {/* Subtle glow effect */}
      <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/[0.02] via-transparent to-transparent pointer-events-none" />
      
      <div className="container relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-ink/[0.15]">
          <div className="lg:col-span-2 flex flex-col gap-4">
            <MascotLogo size={44} showWordmark={true} showSubline={true} alt="ZUGEE logo" />
            <p className="text-sm text-slate-300 max-w-sm mt-2 leading-relaxed">
              Industry-focused CRM, ERP, billing and operations software for Indian businesses.
            </p>
            
            {/* Trust Badge */}
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/5 border border-cyan-500/20 w-fit">
              <svg className="w-4 h-4 text-cyan-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-xs font-semibold text-cyan-400">Built for Indian SMEs</span>
            </div>

            <address className="not-italic mt-2">
              <p className="text-xs font-bold text-fg uppercase tracking-wider mb-3">Contact</p>
              <ul className="flex flex-col gap-2.5 list-none p-0 m-0 text-sm">
                <li className="flex items-center gap-2 text-slate-300">
                  <MapPin className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>{isFilled(ADDRESS) ? ADDRESS.join(", ") : LOCATION_DISPLAY}</span>
                </li>
                <li className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <Phone className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
                  <a href={`tel:${PHONE_E164}`} className={linkClass}>
                    {PHONE_DISPLAY}
                  </a>
                  <span className="text-slate-500" aria-hidden="true">·</span>
                  <a
                    href={WHATSAPP_CHAT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-400 hover:text-[#25D366] transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    WhatsApp
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
                  <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>
                    {SUPPORT_EMAIL}
                  </a>
                </li>
              </ul>
            </address>

            <nav aria-label="ZUGEE on social media" className="mt-2">
              <p className="text-xs font-bold text-fg uppercase tracking-wider mb-3">Follow ZUGEE</p>
              <ul className="flex flex-wrap gap-2 list-none p-0 m-0">
                {SOCIAL_PROFILES.map((profile) => (
                  <li key={profile.url}>
                    <a
                      href={profile.url}
                      target="_blank"
                      rel="me noopener noreferrer"
                      aria-label={`Follow ZUGEE on ${profile.label}`}
                      className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-300 bg-ink/[0.04] border border-ink/[0.12] hover:text-brand hover:border-cyan-500/40 transition-colors"
                    >
                      {profile.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <nav aria-label="Site">
            <p className="text-xs font-bold text-fg uppercase tracking-wider mb-5">Quick Links</p>
            <ul className="flex flex-col gap-3 list-none p-0 m-0 text-sm">
              {SITE_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href || `/#${l.targetId}`}
                    onClick={l.href ? undefined : (e) => scrollToSection(e, l.targetId)}
                    className={linkClass}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Products">
            <p className="text-xs font-bold text-fg uppercase tracking-wider mb-5">Products</p>
            <ul className="flex flex-col gap-3 list-none p-0 m-0 text-sm">
              {/* Every Available product, linked to its own page. */}
              {listedProducts.map((p) => (
                <li key={p.slug}>
                  <Link href={productPagePath(p) || "/#products"} className={linkClass}>
                    {p.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/products" className="text-cyan-400 hover:text-cyan-300 transition-colors font-medium">
                  View all products →
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-slate-400">
            <p>© {new Date().getFullYear()} Zugee Systems Technologies Pvt. Ltd. All rights reserved.</p>
            <nav aria-label="Legal">
              <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 list-none p-0 m-0">
                {LEGAL_PAGES.map((page) => (
                  <li key={page.href}>
                    <Link href={page.href} className="text-slate-400 hover:text-brand transition-colors">
                      {page.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-ink/[0.05] border border-ink/[0.15] text-slate-300 hover:text-fg hover:bg-cyan-500/10 hover:border-cyan-500/30 transition-all duration-200 cursor-pointer group"
          >
            <span className="text-sm font-medium">Back to top</span>
            <ArrowUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
