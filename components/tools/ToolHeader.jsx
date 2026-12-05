// components/tools/ToolHeader.jsx
// The top of every free-tool page: breadcrumb (Home / Free tools / tool), "Free tool" label, H1 and
// intro. The breadcrumb matches the BreadcrumbList in lib/tools.js.

import Link from "next/link";
import { TOOLS_PATH } from "@/lib/tools";

export default function ToolHeader({ name, h1, intro }) {
  return (
    <header className="relative pt-28 pb-10 md:pt-36 md:pb-12 overflow-hidden bg-canvas light-mesh border-b border-ink/[0.06] print:hidden">
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-400 list-none p-0 m-0">
            <li>
              <Link href="/" className="hover:text-brand transition-colors">Home</Link>
            </li>
            <li aria-hidden="true" className="text-slate-600">/</li>
            <li>
              <Link href={TOOLS_PATH} className="hover:text-brand transition-colors">Free tools</Link>
            </li>
            <li aria-hidden="true" className="text-slate-600">/</li>
            <li aria-current="page" className="text-slate-200 font-medium">{name}</li>
          </ol>
        </nav>
        <p className="mb-5">
          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-ink/[0.03] border border-cyan-400/30 text-[11px] sm:text-xs font-mono font-bold uppercase tracking-[0.2em] text-cyan-400">
            Free tool
          </span>
        </p>
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-fg leading-[1.1] mb-5 max-w-4xl">{h1}</h1>
        <p className="text-lg sm:text-xl text-slate-300 leading-relaxed max-w-3xl m-0">{intro}</p>
      </div>
    </header>
  );
}
