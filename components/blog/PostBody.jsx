// components/blog/PostBody.jsx
// Renders a post's structured blocks (lib/blog.js) as article HTML. A server component.

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, FileText } from "lucide-react";
import WhatsAppDemoLink from "@/components/blog/WhatsAppDemoLink";
import LrGenerator from "@/components/tools/LrGenerator";
import TripSheetGenerator from "@/components/tools/TripSheetGenerator";
import TruckProfitCalculator from "@/components/tools/TruckProfitCalculator";

// Interactive tools a post can embed with { type: "tool", tool }. Their pages: lib/blog.js POST_TOOL_PATHS.
const TOOLS = { "truck-trip-profit": TruckProfitCalculator, "trip-sheet-generator": TripSheetGenerator, "lr-generator": LrGenerator };

const H2 = "scroll-mt-28 text-2xl sm:text-3xl font-extrabold text-fg tracking-tight leading-tight mt-12 mb-4";
const H3 = "text-lg sm:text-xl font-bold text-fg mt-8 mb-3";
const P = "text-base sm:text-lg text-slate-300 leading-relaxed mb-5";

function TemplateTable({ block }) {
  return (
    <div className="my-6 overflow-x-auto rounded-2xl bg-card border border-line shadow-card">
      <table className="w-full min-w-[320px] border-collapse text-left text-sm sm:text-base">
        <caption className="sr-only">{block.caption}</caption>
        <thead>
          <tr className="bg-ink/[0.04]">
            {block.columns.map((column, i) => (
              <th
                key={column}
                scope="col"
                className={`px-4 py-3 font-bold text-fg border-b border-line ${i === 0 ? "w-1/2 sm:w-2/5" : ""}`}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row) => (
            <tr key={row.label} className="border-b border-line last:border-b-0">
              <th scope="row" className={`px-4 py-2.5 align-top text-slate-200 ${row.bold ? "font-bold text-fg" : "font-medium"}`}>
                {row.label}
              </th>
              {/* Empty cell to fill in, with a faint rule so the printed sheet has a line to write on. */}
              <td className="px-4 py-2.5 border-l border-line">
                <span className="sr-only">(blank)</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * A filled-in table: the first cell of each row is its label, the rest are values. Values are right
 * aligned (amounts) unless the block says `align: "left"` (a comparison in words). A comparison
 * stacks on phones: each row becomes a card, every value labelled with its column, because four
 * columns of words don't fit 375px and a sideways-scrolling table hides the last column.
 */
function DataTable({ block }) {
  const comparison = block.align === "left";
  const valueAlign = comparison ? "text-left" : "text-right tabular-nums";
  // Phone-only stacking classes (max-sm: = below 640px).
  const stack = comparison
    ? {
        table: "max-sm:min-w-0",
        thead: "max-sm:hidden",
        tr: "max-sm:block max-sm:py-2",
        th: "max-sm:block max-sm:pb-1",
        td: "max-sm:flex max-sm:gap-3 max-sm:py-1 max-sm:before:content-[attr(data-label)] max-sm:before:w-28 max-sm:before:shrink-0 max-sm:before:text-slate-400 max-sm:before:text-xs max-sm:before:pt-0.5"
      }
    : { table: "", thead: "", tr: "", th: "", td: "" };
  return (
    <div className="my-6 overflow-x-auto rounded-2xl bg-card border border-line shadow-card">
      <table className={`w-full min-w-[320px] border-collapse text-left text-sm sm:text-base ${stack.table}`}>
        <caption className="sr-only">{block.caption}</caption>
        <thead className={stack.thead}>
          <tr className="bg-ink/[0.04]">
            {block.columns.map((column, i) => (
              <th key={column} scope="col" className={`px-4 py-3 font-bold text-fg border-b border-line ${i > 0 && !comparison ? "text-right" : ""}`}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {/* Rows are fixed content and never reorder, so the index is a safe key; a first cell can repeat
              (two enquiries on the same date). */}
          {block.rows.map((row, i) => (
            <tr key={i} className={`border-b border-line last:border-b-0 ${row.bold ? "bg-ink/[0.03]" : ""} ${stack.tr}`}>
              <th scope="row" className={`px-4 py-2.5 align-top ${row.bold ? "font-bold text-fg" : "font-medium text-slate-200"} ${stack.th}`}>
                {row.cells[0]}
              </th>
              {row.cells.slice(1).map((cell, i) => (
                <td
                  key={i}
                  data-label={block.columns[i + 1]}
                  className={`px-4 py-2.5 align-top ${valueAlign} ${row.bold ? "font-bold text-fg" : "text-slate-300"} ${stack.td}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {block.note && <p className="px-4 py-3 text-sm text-slate-400 border-t border-line m-0">{block.note}</p>}
    </div>
  );
}

function Block({ block }) {
  switch (block.type) {
    case "h2":
      return (
        <h2 id={block.id} className={H2}>
          {block.text}
        </h2>
      );
    case "h3":
      return <h3 className={H3}>{block.text}</h3>;
    case "p":
      return <p className={P}>{block.text}</p>;
    case "ul":
      return (
        <ul className="list-disc pl-6 mb-6 space-y-1.5 text-base sm:text-lg text-slate-300 leading-relaxed marker:text-cyan-400">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "template":
      return <TemplateTable block={block} />;
    case "table":
      return <DataTable block={block} />;
    case "download":
      return (
        <p className="mb-8 flex flex-wrap gap-3">
          <a href={block.href} download className="btn-primary text-base !py-3 !px-7">
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{block.label}</span>
          </a>
          {block.pdf && (
            <a href={block.pdf} download className="btn-secondary text-base !py-3 !px-7">
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Download PDF</span>
            </a>
          )}
        </p>
      );
    case "image":
      return (
        <figure className="my-8">
          <Image
            src={block.src}
            alt={block.alt}
            width={block.width}
            height={block.height}
            sizes="(max-width: 768px) 100vw, 720px"
            className="w-full h-auto rounded-2xl border border-line shadow-card bg-white"
          />
          {block.caption && <figcaption className="mt-3 text-sm text-slate-400 text-center">{block.caption}</figcaption>}
        </figure>
      );
    case "mistakes":
      return (
        <ol className="list-none p-0 m-0 mb-6 space-y-4">
          {block.items.map((item, i) => (
            <li key={item.title} className="flex gap-4 p-5 rounded-2xl bg-card border border-line shadow-card">
              <span
                className="shrink-0 w-8 h-8 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-400 font-bold text-sm inline-flex items-center justify-center"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed m-0">
                <strong className="text-fg font-bold">
                  <span className="sr-only">{i + 1}. </span>
                  {item.title}
                </strong>{" "}
                {item.text}
              </p>
            </li>
          ))}
        </ol>
      );
    case "summary":
      return (
        <aside aria-labelledby="quick-answer" className="my-8 p-5 sm:p-6 rounded-2xl bg-cyan-500/[0.06] border border-cyan-400/30">
          <p id="quick-answer" className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-400 mb-3">
            Quick answer
          </p>
          <ul className="list-disc pl-5 space-y-2 text-base sm:text-lg text-slate-200 leading-relaxed marker:text-cyan-400 m-0">
            {block.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </aside>
      );
    case "nextStep":
      // A short box right after a download: the reader has what they came for, so offer the next step.
      return (
        <aside className="mb-10 p-5 sm:p-6 rounded-2xl bg-card border border-line shadow-card">
          <p className="text-base sm:text-lg font-bold text-fg mb-2">{block.heading}</p>
          <p className="text-base text-slate-300 leading-relaxed mb-4">{block.text}</p>
          <p className="flex flex-wrap gap-x-6 gap-y-2 m-0">
            {block.links.map((link) => (
              <Link key={link.href} href={link.href} className="inline-flex items-center gap-2 font-semibold text-cyan-400 hover:text-cyan-300 hover:underline">
                <span>{link.text}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            ))}
            {block.whatsappDemo && <WhatsAppDemoLink product={block.whatsappDemo.product} page={block.whatsappDemo.page} />}
          </p>
        </aside>
      );
    case "link":
      return (
        <p className="mb-8">
          <Link href={block.href} className="inline-flex items-center gap-2 text-base sm:text-lg font-semibold text-cyan-400 hover:text-cyan-300 hover:underline">
            <span>Read next: {block.text}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>
        </p>
      );
    case "faq":
      return (
        <section aria-labelledby={block.id}>
          <h2 id={block.id} className={H2}>
            {block.text}
          </h2>
          <div className="space-y-4 mb-6">
            {block.items.map((item) => (
              <div key={item.q} className="p-5 rounded-2xl bg-card border border-line shadow-card">
                <h3 className="text-lg sm:text-xl font-bold text-fg mb-2">{item.q}</h3>
                <p className="text-base sm:text-lg text-slate-300 leading-relaxed m-0">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      );
    case "tool": {
      const Tool = TOOLS[block.tool];
      return Tool ? (
        <div className="my-8 -mx-4 sm:mx-0">
          <Tool compact />
        </div>
      ) : null;
    }
    case "sources":
      return (
        <aside aria-label={block.text} className="mt-10 pt-5 border-t border-line">
          <p className="text-sm font-bold text-slate-300 mb-2">{block.text}</p>
          <ul className="list-disc pl-5 space-y-1 text-sm text-slate-400 marker:text-slate-500 m-0">
            {block.items.map((item) => (
              <li key={item.href}>
                {/* Sources are cited, not endorsed: nofollow, and they open in a new tab. */}
                <a href={item.href} target="_blank" rel="nofollow noopener noreferrer" className="text-cyan-400 hover:underline break-all">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      );
    default:
      return null;
  }
}

/** @param {{ blocks: object[] }} props */
export default function PostBody({ blocks }) {
  return (
    <div>
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  );
}
