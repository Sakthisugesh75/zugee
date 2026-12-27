// lib/sheet-output.js
// The printable A4 page of a filled form, shared by the free generators (trip sheet, LR). The page is
// written into a new window and printed from there; "Save as PDF" in the print dialog makes the PDF.
// No JSX: `node --test` loads it.

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * @param {{ title: string, rows: Array<[string, string, boolean?]>, copies?: string[], footer: string }} sheet
 *   copies: one page per copy, each marked with its name (e.g. the four LR copies); none = one page.
 */
export function printSheetHtml({ title, rows, copies = [""], footer }) {
  const body = rows
    .map(([label, value, bold]) => `<tr${bold ? ' class="b"' : ""}><th>${esc(label)}</th><td>${esc(value)}</td></tr>`)
    .join("");
  const pages = copies
    .map(
      (copy) => `<section class="page">
<h1>${esc(title)}</h1>${copy ? `<p class="copy">${esc(copy)}</p>` : ""}
<table><tbody>${body}</tbody></table>
<p class="foot">${esc(footer)}</p>
</section>`
    )
    .join("");
  return `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
@page { size: A4 portrait; margin: 12mm; }
* { box-sizing: border-box; }
body { margin: 0; color: #0f172a; font-family: "Segoe UI", Arial, sans-serif; }
.page { break-after: page; }
.page:last-child { break-after: auto; }
h1 { font-size: 22px; margin: 0 0 4px; }
.copy { display: inline-block; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; border: 1px solid #0f172a; padding: 2px 8px; margin: 2px 0 10px; }
table { width: 100%; border-collapse: collapse; font-size: 12.5px; margin-top: 8px; }
th, td { border: 1px solid #94a3b8; padding: 4px 9px; text-align: left; vertical-align: middle; height: 26px; }
th { width: 40%; font-weight: 500; }
tr.b th, tr.b td { font-weight: 700; }
.foot { font-size: 10.5px; color: #64748b; margin: 10px 0 0; }
</style></head><body>${pages}</body></html>`;
}
