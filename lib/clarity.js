// lib/clarity.js
// Microsoft Clarity (session recordings and heatmaps) runs for every visitor of the public site,
// started late by components/layout/ClarityLoader.jsx. Disclosed in the Privacy Policy. Unset in
// Vercel = Clarity never loads.
// No JSX, so `node --test` can load this file.

export const CLARITY_PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || "";
