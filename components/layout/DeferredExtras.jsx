// components/layout/DeferredExtras.jsx
// The "Ask Tutu" chat (with the live mascot) and the festival greeting, loaded only after the page
// has finished loading and the browser is idle. Neither is needed to read the page, and together
// they were the largest scripts on every page (the mascot engine alone is ~41 KB plus a 78 KB image),
// so deferring them keeps product and blog pages fast on phones. Nothing else on the site opens the
// chat, so mounting it a moment later loses nothing.
//
// The festival greeting's code is downloaded only on festival dates (lib/festive.js).

"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { activeGreeting } from "@/lib/festive";
import { CLARITY_PROJECT_ID } from "@/lib/clarity";
import { GTM_ID } from "@/lib/gtm";

const ChatWidget = dynamic(() => import("@/components/chat/ChatWidget"), { ssr: false });
const FestiveGreeting = dynamic(() => import("@/components/layout/FestiveGreeting"), { ssr: false });
// Microsoft Clarity, started after the page is idle. Loaded only when a project ID is set.
const ClarityLoader = dynamic(() => import("@/components/layout/ClarityLoader"), { ssr: false });
// Google Tag Manager (Google Analytics 4), started after the page is idle. lib/gtm.js.
const GtmLoader = dynamic(() => import("@/components/layout/GtmLoader"), { ssr: false });

// Upper bound on the idle wait, so the chat always appears even on a page that never goes idle.
const IDLE_TIMEOUT_MS = 3000;

export default function DeferredExtras() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let idleId;
    let timerId;
    const mount = () => setReady(true);
    const whenIdle = () => {
      if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(mount, { timeout: IDLE_TIMEOUT_MS });
      else timerId = window.setTimeout(mount, 1500);
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
    return () => {
      window.removeEventListener("load", whenIdle);
      if (idleId) window.cancelIdleCallback(idleId);
      window.clearTimeout(timerId);
    };
  }, []);

  if (!ready) return null;
  return (
    <>
      <ChatWidget />
      {CLARITY_PROJECT_ID && <ClarityLoader />}
      {GTM_ID && <GtmLoader />}
      {activeGreeting() && <FestiveGreeting />}
    </>
  );
}
