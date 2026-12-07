// components/layout/AnalyticsConsent.jsx
// Asks before recording: Microsoft Clarity loads only after the visitor clicks Allow, and never
// with advertising storage. "No thanks" (now or later, from "Cookie settings" in the footer) stops
// it, removes its cookies and reloads the page so no recording continues. Mounted late by
// DeferredExtras, so it never slows the first paint. See lib/analytics-consent.js.

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Clarity from "@microsoft/clarity";
import {
  CLARITY_COOKIES,
  CLARITY_PROJECT_ID,
  CONSENT_DENIED,
  CONSENT_GRANTED,
  CONSENT_OPEN_EVENT,
  readConsent,
  saveConsent
} from "@/lib/analytics-consent";

function removeClarityCookies() {
  const host = window.location.hostname;
  const domains = ["", host, `.${host.replace(/^www\./, "")}`];
  for (const name of CLARITY_COOKIES) {
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  }
}

export default function AnalyticsConsent() {
  const [open, setOpen] = useState(false);
  const started = useRef(false);

  const start = useCallback(() => {
    if (started.current || !CLARITY_PROJECT_ID) return;
    started.current = true;
    Clarity.init(CLARITY_PROJECT_ID);
    Clarity.consentV2({ ad_Storage: "denied", analytics_Storage: "granted" });
  }, []);

  useEffect(() => {
    if (!CLARITY_PROJECT_ID) return undefined;
    const choice = readConsent(window.localStorage);
    if (choice === CONSENT_GRANTED) start();
    else if (choice === null) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, [start]);

  if (!CLARITY_PROJECT_ID || !open) return null;

  const allow = () => {
    saveConsent(window.localStorage, CONSENT_GRANTED);
    setOpen(false);
    start();
  };

  const decline = () => {
    saveConsent(window.localStorage, CONSENT_DENIED);
    setOpen(false);
    removeClarityCookies();
    // Clarity was recording this page: tell it to stop, then reload so no recording continues.
    if (started.current) {
      Clarity.consentV2({ ad_Storage: "denied", analytics_Storage: "denied" });
      window.location.reload();
    }
  };

  return (
    <div
      role="region"
      aria-label="Usage recording choice"
      className="fixed z-[60] left-3 right-3 bottom-3 sm:left-5 sm:right-auto sm:bottom-5 sm:max-w-sm p-4 rounded-2xl bg-surface border border-line shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)] text-sm"
    >
      <p className="text-slate-300 leading-relaxed mb-3">
        May we record how you use this site, to find and fix problems? We use Microsoft Clarity. What you type in our
        forms and chat is hidden.{" "}
        <Link href="/privacy#cookies" className="text-cyan-400 hover:text-cyan-300 underline">
          Details
        </Link>
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={allow} className="btn-primary text-sm !py-2 !px-4">
          Allow
        </button>
        <button
          type="button"
          onClick={decline}
          className="px-4 py-2 rounded-full text-sm font-semibold text-slate-300 border border-line hover:text-fg hover:border-cyan-500/40 transition-colors"
        >
          No thanks
        </button>
      </div>
    </div>
  );
}
