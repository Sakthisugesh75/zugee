// lib/track.js
// One call for a site event: a Microsoft Clarity custom event (lib/clarity.js) and a Google Analytics 4
// event through Google Tag Manager (lib/gtm.js). Each is skipped when its script has not loaded (local
// builds, previews, blockers), so calling this never breaks a page.
// GA4 already records template downloads (file_download) and clicks to WhatsApp (outbound click) by itself;
// these events add what it can't see: generator use, the demo WhatsApp link per page, and demo requests.
// Never put a name, phone number, email or anything typed into a form in `params`.
// No JSX, so `node --test` can load this file.

/** @param {string} name  snake_case event name, e.g. "lr_print". @param {Record<string, string>} [params] */
export function track(name, params = {}) {
  if (typeof window === "undefined") return;
  try {
    window.clarity?.("event", name);
  } catch {}
  try {
    window.gtag?.("event", name, params);
  } catch {}
}
