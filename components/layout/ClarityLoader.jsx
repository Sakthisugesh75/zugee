// components/layout/ClarityLoader.jsx
// Starts Microsoft Clarity. Mounted late by DeferredExtras, so it never slows the first paint.
// Advertising storage is always denied. Typing in the demo form and the chat is masked from
// recordings (data-clarity-mask on those elements). See lib/clarity.js.

"use client";

import { useEffect } from "react";
import Clarity from "@microsoft/clarity";
import { CLARITY_PROJECT_ID, shouldRecordHost } from "@/lib/clarity";

let started = false;

export default function ClarityLoader() {
  useEffect(() => {
    if (started || !CLARITY_PROJECT_ID || !shouldRecordHost(window.location.hostname)) return;
    started = true;
    Clarity.init(CLARITY_PROJECT_ID);
    Clarity.consentV2({ ad_Storage: "denied", analytics_Storage: "granted" });
  }, []);
  return null;
}
