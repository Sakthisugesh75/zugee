// components/home/Hero.jsx
// ZenXAI-inspired high-impact Hero with a two-tab product preview (owner view / field staff view).
// H1: the search terms (CRM, ERP, GST billing software); the line under it: specialised software for
// each industry, set up for you in 14 days. Each ZUGEE product
// is separate (own login, own database), so nothing here may claim a shared login or shared data.

import Link from "next/link";
import { ArrowRight, CheckCircle2, MessageCircle } from "lucide-react";
import SmoothScrollLink from "@/components/layout/SmoothScrollLink";
import HeroProductPreview from "@/components/home/HeroProductPreview";
import { WHATSAPP_CHAT_URL } from "@/lib/site";

export default function Hero() {
  return (
    <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden bg-canvas light-mesh border-b border-ink/[0.06]">
      {/* Background ambient lighting. Fixed px offsets, not % of the section: the section grows while
          the page streams in, and %-positioned glows moved with it (counted as layout shift, CLS). */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[120px] left-1/2 -translate-x-1/2 w-[850px] h-[500px] bg-cyan-500/[0.07] rounded-full ambient-glow lg:blur-[180px]" />
        <div className="absolute top-[520px] right-[10%] w-[450px] h-[400px] bg-violet-600/[0.04] rounded-full ambient-glow lg:blur-[160px]" />
        {/* Subtle cyber grid */}
        <div
          className="absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage: "linear-gradient(to right, color-mix(in srgb, var(--color-ink) 6%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--color-ink) 6%, transparent) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <div className="container relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        {/* Top Eyebrow Badge */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-ink/[0.03] border border-cyan-400/30 backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.15)]">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-[0.2em] text-cyan-300">
              INDUSTRY-SPECIFIC BUSINESS SOFTWARE
            </span>
          </div>
        </div>

        {/* Hero Headline */}
        <div className="max-w-4xl mx-auto text-center mb-6">
          {/* The search terms people use (CRM, ERP, GST billing software) in the page's one H1. */}
          <h1 className="text-[2rem] sm:text-5xl md:text-[3.5rem] font-black tracking-tight text-fg leading-[1.08] uppercase">
            Industry-Specific CRM, ERP &amp; GST Billing Software{" "}
            <span
              className="inline-block"
              style={{
                backgroundImage: "linear-gradient(135deg, #06B6D4 20%, #3B82F6 60%, #8B5CF6 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              for Indian Businesses
            </span>
          </h1>
          {/* A tagline, not a paragraph: the first paragraph below is the page's direct answer to
              "what is ZUGEE?", which AI answer engines quote. */}
          <div className="mt-5 text-lg sm:text-xl md:text-2xl font-bold text-fg tracking-tight">
            Specialised software for your industry, set up for you in 14 days.
          </div>
        </div>

        {/* Subhead Value Proposition */}
        <p className="text-base sm:text-lg md:text-xl text-slate-300 max-w-2xl mx-auto text-center leading-relaxed mb-8">
          ZUGEE is a software company in Salem, Tamil Nadu, that makes a separate CRM, ERP and GST billing product for each
          kind of Indian business: fleet and transport, travel, water supply, real estate, garment manufacturing, schools,
          colleges, PGs, resorts and hospitals. Instead of re-entering the same details across WhatsApp, Excel and Tally, you
          work in one system built for your trade. Our team sets it up in 14 days, moves your data across and trains your staff.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-10">
          <Link
            href="/products"
            className="group/btn w-full sm:w-auto px-8 py-3.5 rounded-full text-white text-sm font-bold uppercase tracking-[0.1em] inline-flex items-center justify-center gap-2.5 transition-all duration-300 cursor-pointer shadow-[0_8px_32px_rgba(6,182,212,0.35)] hover:scale-105"
            style={{
              background: "linear-gradient(135deg, #06B6D4, #3B82F6)",
            }}
          >
            <span>Explore All Products</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
          </Link>

          <SmoothScrollLink
            targetId="contact"
            className="w-full sm:w-auto px-7 py-3.5 rounded-full text-slate-200 hover:text-fg text-sm font-semibold tracking-wide inline-flex items-center justify-center bg-ink/[0.04] light:bg-surface light:shadow-card border border-ink/[0.12] hover:border-cyan-400/40 hover:bg-ink/[0.08] transition-all duration-300"
          >
            Book a 1-on-1 Live Demo
          </SmoothScrollLink>

          <a
            href={WHATSAPP_CHAT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-7 py-3.5 rounded-full text-slate-200 hover:text-fg text-sm font-semibold tracking-wide inline-flex items-center justify-center gap-2 bg-ink/[0.04] light:bg-surface light:shadow-card border border-[#25D366]/40 hover:border-[#25D366]/70 hover:bg-[#25D366]/10 transition-all duration-300"
          >
            <MessageCircle className="w-4 h-4 text-[#25D366]" aria-hidden="true" />
            Chat on WhatsApp
          </a>
        </div>

        {/* Proof Checkpoints */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 sm:gap-8 mb-5 text-sm text-slate-300">
          <span className="flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            Zero Double Data Entry
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-4 h-4 text-blue-400" />
            Live Setup in 2 Weeks
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-4 h-4 text-violet-400" />
            Dedicated Setup Support
          </span>
        </div>

        {/* Each product is separate: own login, own database */}
        <p className="text-center text-sm text-slate-400 leading-relaxed mb-12 max-w-xl mx-auto">
          Each ZUGEE product is separate software with its own login and its own data.
          Choose the one built for your business.
        </p>

        {/* Product preview: owner view and field staff view of one business */}
        <div className="max-w-4xl mx-auto">
          <HeroProductPreview />
        </div>
      </div>
    </section>
  );
}
