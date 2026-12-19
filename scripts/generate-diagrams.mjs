// scripts/generate-diagrams.mjs
// Simple step diagrams for the blog (public/blog/diagram-*.webp): numbered boxes in two columns, so
// they stay readable when a phone shrinks them to ~350 px. Each is an SVG rendered by sharp, like
// scripts/generate-og-images.mjs. The steps come from lib/blog.js (DIAGRAMS), so the image, its alt
// text and the page always match.
// Run: npm run diagrams:generate

import sharp from "sharp";
import { mkdirSync, statSync } from "fs";
import { fileURLToPath, pathToFileURL } from "url";
import { dirname, join } from "path";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const { DIAGRAMS, DIAGRAM_GEOMETRY: G } = await import(pathToFileURL(join(rootDir, "lib", "blog.js")).href);

const FONT = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const { width: W, pad: PAD, gapX: GAP_X, gapY: GAP_Y, boxH: BOX_H, titleH: TITLE_H, footH: FOOT_H } = G;
const BOX_W = (W - PAD * 2 - GAP_X) / 2;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Splits text into lines of at most `max` characters, on word boundaries. */
function wrap(text, max) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    if ((line + " " + word).trim().length > max) { lines.push(line); line = word; } else line = (line + " " + word).trim();
  }
  if (line) lines.push(line);
  return lines;
}

function svg({ title, steps }) {
  const rows = Math.ceil(steps.length / 2);
  const H = TITLE_H + rows * BOX_H + (rows - 1) * GAP_Y + FOOT_H + PAD;
  const boxes = steps.map((step, i) => {
    // Reading order snakes so each arrow is short: row 1 left → right, row 2 right → left, and so on.
    const row = Math.floor(i / 2);
    const colInRow = i % 2;
    const col = row % 2 === 0 ? colInRow : 1 - colInRow;
    const x = PAD + col * (BOX_W + GAP_X);
    const y = TITLE_H + row * (BOX_H + GAP_Y);
    const lines = wrap(step.text, 22); // ~282 px of text per box at 23 px
    const text = lines.map((l, j) => `<tspan x="${x + 92}" dy="${j === 0 ? 0 : 30}">${esc(l)}</tspan>`).join("");
    if (lines.length > 2) throw new Error(`"${step.text}" needs more than two lines; shorten it in lib/blog.js DIAGRAMS`);
    const textY = y + (lines.length === 1 ? 80 : 66); // first text baseline, clear of the label at y + 34
    return { x, y, col, row, svg: `
  <rect x="${x}" y="${y}" width="${BOX_W}" height="${BOX_H}" rx="18" fill="#FFFFFF" stroke="#0E7490" stroke-width="2.5"/>
  <circle cx="${x + 46}" cy="${y + BOX_H / 2}" r="26" fill="#0E7490"/>
  <text x="${x + 46}" y="${y + BOX_H / 2 + 10}" text-anchor="middle" font-family="${FONT}" font-size="28" font-weight="700" fill="#FFFFFF">${i + 1}</text>
  <text x="${x + 92}" y="${y + 34}" font-family="${FONT}" font-size="27" font-weight="700" fill="#0F172A">${esc(step.label)}</text>
  <text y="${textY}" font-family="${FONT}" font-size="23" fill="#334155">${text}</text>` };
  });
  const arrows = boxes.slice(0, -1).map((b, i) => {
    const n = boxes[i + 1];
    if (n.row === b.row) {
      // Sideways arrow between the two boxes of a row.
      const y = b.y + BOX_H / 2;
      const [x1, x2] = n.x > b.x ? [b.x + BOX_W + 6, n.x - 6] : [b.x - 6, n.x + BOX_W + 6];
      const dir = n.x > b.x ? 1 : -1;
      return `<line x1="${x1}" y1="${y}" x2="${x2 - dir * 10}" y2="${y}" stroke="#0E7490" stroke-width="4"/><polygon points="${x2},${y} ${x2 - dir * 14},${y - 9} ${x2 - dir * 14},${y + 9}" fill="#0E7490"/>`;
    }
    // Down arrow to the next row, in the same column.
    const x = b.x + BOX_W / 2;
    const y1 = b.y + BOX_H + 6;
    const y2 = n.y - 6;
    return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2 - 10}" stroke="#0E7490" stroke-width="4"/><polygon points="${x},${y2} ${x - 9},${y2 - 14} ${x + 9},${y2 - 14}" fill="#0E7490"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#F1F7FA"/>
  <text x="${PAD}" y="${PAD + 26}" font-family="${FONT}" font-size="34" font-weight="800" fill="#0F172A">${esc(title)}</text>
  ${arrows.join("\n  ")}
  ${boxes.map((b) => b.svg).join("\n")}
  <text x="${W - PAD}" y="${H - PAD / 2 - 4}" text-anchor="end" font-family="${FONT}" font-size="20" font-weight="600" fill="#64748B">getzugee.com</text>
</svg>`;
}

const outDir = join(rootDir, "public", "blog");
mkdirSync(outDir, { recursive: true });
for (const diagram of Object.values(DIAGRAMS)) {
  const out = join(rootDir, "public", diagram.src);
  const image = sharp(Buffer.from(svg(diagram)));
  await image.webp({ quality: 88 }).toFile(out);
  const meta = await sharp(out).metadata();
  console.log(`${diagram.src.padEnd(42)} ${meta.width}x${meta.height}  ${(statSync(out).size / 1024).toFixed(1)} KB`);
}
