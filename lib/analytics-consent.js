// lib/analytics-consent.js
// Microsoft Clarity (usage recording) runs only for a visitor who clicks Allow on the consent notice
// (components/layout/AnalyticsConsent.jsx). The choice is kept in local storage; "Cookie settings" in
// the footer opens the notice again. With no project ID set, nothing loads and no notice is shown.
// No JSX and no browser globals at import time, so `node --test` can load this file.

export const CLARITY_PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || "";
export const CONSENT_KEY = "zugee-analytics-consent";
export const CONSENT_GRANTED = "granted";
export const CONSENT_DENIED = "denied";
/** Window event that reopens the notice (the footer's "Cookie settings" button). */
export const CONSENT_OPEN_EVENT = "zugee:analytics-consent-open";
/** Cookies Clarity sets on our domain, removed when a visitor withdraws consent. */
export const CLARITY_COOKIES = ["_clck", "_clsk"];

/** The stored choice: "granted", "denied", or null when the visitor hasn't chosen (or storage is blocked). */
export function readConsent(storage) {
  try {
    const value = storage?.getItem(CONSENT_KEY);
    return value === CONSENT_GRANTED || value === CONSENT_DENIED ? value : null;
  } catch {
    return null;
  }
}

export function saveConsent(storage, value) {
  try {
    storage?.setItem(CONSENT_KEY, value);
  } catch {
    // Storage blocked (private mode): the choice lasts for this page only.
  }
}
