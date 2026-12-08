// lib/clarity.js
// Microsoft Clarity (session recordings and heatmaps) runs for every visitor of the public site,
// started late by components/layout/ClarityLoader.jsx. Disclosed in the Privacy Policy. Unset in
// Vercel = Clarity never loads.
// No JSX, so `node --test` can load this file.

import { CANONICAL_SITE_URL } from "./site.js";

export const CLARITY_PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || "";

/**
 * Record only the real site. Vercel preview addresses (*.vercel.app) are behind Vercel's login, so
 * Clarity can't load their styles and replays look broken; they are also visited by Vercel's own
 * headless browser after every deploy, which filled Clarity with fake US "visitors" (Dec 2026).
 */
export function shouldRecordHost(hostname) {
  return hostname === new URL(CANONICAL_SITE_URL).hostname;
}
