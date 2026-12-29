// lib/gtm.js
// Google Tag Manager runs for every visitor of the public site, started late by
// components/layout/GtmLoader.jsx. The container (GTM-MC8S2ZKZ, Dec 2026) holds one tag: Google
// Analytics 4 (G-N4CCQ39H8J) with enhanced measurement. Disclosed in the Privacy Policy; a new tag
// that collects anything else needs the policy changed first.
// The ID is public (it is in every page's HTML), so it has a default; NEXT_PUBLIC_GTM_ID overrides it.
// No JSX, so `node --test` can load this file.

export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? "GTM-MC8S2ZKZ";

/** Google consent mode defaults: statistics only, never advertising. */
export const GTM_CONSENT = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "granted"
};
