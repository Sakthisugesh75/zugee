// components/layout/GtmLoader.jsx
// Starts Google Tag Manager. Mounted late by DeferredExtras, so it never slows the first paint, and
// only on the real site (same rule as Clarity). Consent mode is set before the container loads, so
// advertising storage is always denied. Added from code rather than an inline <script>, which the
// Content Security Policy is moving away from. See lib/gtm.js.

"use client";

import { useEffect } from "react";
import { GTM_CONSENT, GTM_ID } from "@/lib/gtm";
import { shouldRecordHost } from "@/lib/clarity";

let started = false;

export default function GtmLoader() {
  useEffect(() => {
    if (started || !GTM_ID || !shouldRecordHost(window.location.hostname)) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    // gtag() must push the `arguments` object itself, not an array: that is how GTM tells commands apart.
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag("consent", "default", GTM_CONSENT);
    window.gtag("js", new Date());
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
    document.head.appendChild(script);
  }, []);
  return null;
}
