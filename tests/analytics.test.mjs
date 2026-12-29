// tests/analytics.test.mjs
// Analytics on the public site: Vercel Web Analytics (no cookies) and Microsoft Clarity (recordings).
// Neither runs on the admin portal, Clarity never uses advertising storage, and typed text is masked.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const read = (p) => fs.readFileSync(path.join(import.meta.dirname, "..", p), "utf8");

test("Clarity starts once, late, with advertising storage denied", () => {
  const src = read("components/layout/ClarityLoader.jsx");
  assert.equal((src.match(/Clarity\.init\(/g) || []).length, 1, "one init call");
  assert.match(src, /ad_Storage: "denied", analytics_Storage: "granted"/);
  assert.ok(!/ad_Storage: "granted"/.test(src), "never advertising storage");
  // Only DeferredExtras (public layout, after the page is idle) mounts it, and only with a project ID.
  assert.match(read("components/layout/DeferredExtras.jsx"), /CLARITY_PROJECT_ID && <ClarityLoader \/>/);
});

test("Clarity records only the real site, not Vercel previews or local builds", async () => {
  const { shouldRecordHost } = await import("../lib/clarity.js");
  assert.equal(shouldRecordHost("www.getzugee.com"), true);
  for (const host of ["zugee-7nphsj9z2-sakthisugesh75s-projects.vercel.app", "zugee.vercel.app", "localhost", "getzugee.com"]) {
    assert.equal(shouldRecordHost(host), false, host);
  }
  assert.match(read("components/layout/ClarityLoader.jsx"), /shouldRecordHost\(window\.location\.hostname\)/);
});

test("Google Tag Manager starts once, late, on the real site only, with advertising denied", async () => {
  const src = read("components/layout/GtmLoader.jsx");
  assert.equal((src.match(/googletagmanager\.com\/gtm\.js/g) || []).length, 1, "one container load");
  assert.match(src, /shouldRecordHost\(window\.location\.hostname\)/);
  // Consent mode is set before the container is requested.
  assert.ok(src.indexOf('"consent", "default"') < src.indexOf("createElement"), "consent before the script");
  const { GTM_CONSENT, GTM_ID } = await import("../lib/gtm.js");
  assert.match(GTM_ID, /^GTM-[A-Z0-9]+$/);
  assert.deepEqual(GTM_CONSENT, { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
  assert.match(read("components/layout/DeferredExtras.jsx"), /GTM_ID && <GtmLoader \/>/);
  // GA4 comes only through the container: a second, direct gtag.js would count every page view twice.
  for (const file of ["app/layout.jsx", "app/(marketing)/layout.jsx", "components/layout/DeferredExtras.jsx", "components/layout/GtmLoader.jsx"]) {
    assert.ok(!/gtag\/js\?id=G-/.test(read(file)), `${file} loads GA4 directly`);
  }
  // The policy names Google Analytics and its cookies.
  const privacy = read("app/(marketing)/privacy/page.jsx");
  assert.match(privacy, /Google \(Analytics and Tag Manager\)/);
  assert.match(privacy, /_ga and _ga_N4CCQ39H8J/);
});

test("site events go to Clarity and GA4 through one helper, with nothing personal", async () => {
  const { track } = await import("../lib/track.js");
  const calls = [];
  globalThis.window = { clarity: (...a) => calls.push(["clarity", ...a]), gtag: (...a) => calls.push(["gtag", ...a]) };
  try {
    track("lr_print");
    track("whatsapp_demo_click", { page_name: "LR format" });
    delete window.gtag;
    track("lr_excel"); // GA4 not loaded (local, preview or blocked): no error
  } finally {
    delete globalThis.window;
  }
  assert.deepEqual(calls, [
    ["clarity", "event", "lr_print"],
    ["gtag", "event", "lr_print", {}],
    ["clarity", "event", "whatsapp_demo_click"],
    ["gtag", "event", "whatsapp_demo_click", { page_name: "LR format" }],
    ["clarity", "event", "lr_excel"]
  ]);
  // The tools use the shared helper, and the demo form sends only the request type.
  for (const file of ["components/tools/LrGenerator.jsx", "components/tools/TripSheetGenerator.jsx"]) {
    assert.match(read(file), /from "@\/lib\/track"/, file);
    assert.ok(!/window\.clarity/.test(read(file)), `${file} calls Clarity directly`);
  }
  assert.match(read("components/home/ContactSection.jsx"), /track\("demo_request", \{ request_type: requestType \}\)/);
});

test("typing in the demo form and the chat is masked from recordings", () => {
  assert.match(read("components/home/ContactSection.jsx"), /<form\s+data-clarity-mask="True"/);
  assert.match(read("components/chat/ChatWidget.jsx"), /data-clarity-mask="True"/);
});

test("analytics run on public pages only, never the admin portal", () => {
  assert.match(read("app/(marketing)/layout.jsx"), /<Analytics \/>/);
  assert.match(read("app/(marketing)/layout.jsx"), /<DeferredExtras \/>/);
  const root = read("app/layout.jsx");
  assert.ok(!/@vercel\/analytics|DeferredExtras|ClarityLoader/.test(root), "not in the root layout, which also wraps /admin");
});

test("Supabase key check: secret keys pass, publishable and anon keys are named as wrong", async () => {
  const { serviceKeyProblem } = await import("../lib/supabase.js");
  const jwt = (role) => ["e30", Buffer.from(JSON.stringify({ role })).toString("base64url"), "sig"].join(".");
  assert.equal(serviceKeyProblem("sb_secret_abc"), null);
  assert.equal(serviceKeyProblem(jwt("service_role")), null);
  assert.match(serviceKeyProblem("sb_publishable_abc"), /publishable/);
  assert.match(serviceKeyProblem(jwt("anon")), /"anon" key/);
  assert.match(serviceKeyProblem("garbage"), /doesn't look like/);
});

test("fonts are self-hosted: no build-time Google Fonts download", () => {
  // A fresh Vercel build failed inside next/font/google on 2026-12-19; local files can't.
  for (const file of ["app/layout.jsx", "components/ui/MascotLogo.jsx"]) {
    assert.ok(!/from "next\/font\/google"/.test(read(file)), `${file} imports next/font/google`);
  }
  for (const font of ["plus-jakarta-sans-latin", "jetbrains-mono-latin", "michroma-latin"]) {
    assert.ok(fs.existsSync(path.join(import.meta.dirname, "..", "app", "fonts", `${font}.woff2`)), font);
  }
});
