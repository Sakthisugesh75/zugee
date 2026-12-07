// tests/analytics-consent.test.mjs
// Microsoft Clarity loads only after a visitor clicks Allow: never by itself, never for advertising,
// and the typed text in the demo form and chat is masked from recordings.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { CONSENT_DENIED, CONSENT_GRANTED, CONSENT_KEY, readConsent, saveConsent } from "../lib/analytics-consent.js";

const read = (p) => fs.readFileSync(path.join(import.meta.dirname, "..", p), "utf8");

function memoryStorage() {
  const data = new Map();
  return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)) };
}

test("the stored choice reads back, and anything else counts as no choice", () => {
  const storage = memoryStorage();
  assert.equal(readConsent(storage), null);
  saveConsent(storage, CONSENT_GRANTED);
  assert.equal(readConsent(storage), CONSENT_GRANTED);
  saveConsent(storage, CONSENT_DENIED);
  assert.equal(readConsent(storage), CONSENT_DENIED);
  storage.setItem(CONSENT_KEY, "yes");
  assert.equal(readConsent(storage), null);
  const blocked = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  assert.equal(readConsent(blocked), null);
  assert.doesNotThrow(() => saveConsent(blocked, CONSENT_GRANTED));
});

test("Clarity starts only from the Allow path, with advertising storage denied", () => {
  const src = read("components/layout/AnalyticsConsent.jsx");
  assert.equal((src.match(/Clarity\.init\(/g) || []).length, 1, "one init call");
  assert.match(src, /if \(choice === CONSENT_GRANTED\) start\(\)/);
  assert.match(src, /ad_Storage: "denied", analytics_Storage: "granted"/);
  assert.ok(!/ad_Storage: "granted"/.test(src), "never advertising storage");
  // Only DeferredExtras mounts it, and only when a project ID is set.
  assert.match(read("components/layout/DeferredExtras.jsx"), /CLARITY_PROJECT_ID && <AnalyticsConsent \/>/);
});

test("typing in the demo form and the chat is masked from recordings", () => {
  assert.match(read("components/home/ContactSection.jsx"), /<form\s+data-clarity-mask="True"/);
  assert.match(read("components/chat/ChatWidget.jsx"), /data-clarity-mask="True"/);
});

test("visitors can change their mind from every page", () => {
  assert.match(read("components/layout/Footer.jsx"), /Cookie settings/);
});
