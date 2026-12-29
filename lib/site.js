// lib/site.js
// The only place the site's domain is written down. Metadata, JSON-LD, robots.txt, the sitemap and
// email links all derive from these, so a domain change is a one-file edit.

// The public production site. Used as-is where a link must point at the live site even when the
// app runs somewhere else (the signature in customer emails, for example).
export const CANONICAL_SITE_URL = "https://www.getzugee.com";

// The mailbox customers write to. Mailboxes live on the bare domain, without "www".
export const SUPPORT_EMAIL = "support@getzugee.com";

// Phone and WhatsApp share one number. PHONE_E164 is for dial links, PHONE_DISPLAY for people.
export const PHONE_DISPLAY = "+91 96291 44648";
export const PHONE_E164 = "+919629144648";
export const WHATSAPP_CHAT_URL =
  "https://wa.me/919629144648?text=Hi%20ZUGEE%20team%2C%20I%20would%20like%20to%20know%20more%20about%20your%20software";

/**
 * A WhatsApp chat that asks for a demo of one product and names the page it came from, so each lead can
 * be traced to the guide that sent it ("LR format"). Used beside free templates and tools.
 */
export function whatsappDemoUrl(product, page) {
  const text = `Hi ZUGEE team, I saw your ${page} page. Please show me a demo of ${product}.`;
  return `${WHATSAPP_CHAT_URL.split("?")[0]}?text=${encodeURIComponent(text)}`;
}

export const LOCATION_DISPLAY = "Salem, Tamil Nadu, India";

// IndexNow (https://www.indexnow.org): tells Bing, Yandex, Seznam, Naver and Yep the moment a page
// changes; DuckDuckGo shows Bing's index. The key is public by design: it proves we own the site
// because public/<key>.txt holds it. Submit with `npm run indexnow` after each deploy.
export const INDEXNOW_KEY = "5a96f634cae287b485889b6667f2929b";

/**
 * Ownership verification codes for the search engines' webmaster tools, from environment variables
 * (see .env.example), in the shape Next.js `metadata.verification` takes. Unset ones are left out.
 */
export function searchVerification(env = process.env) {
  const other = {};
  if (env.BING_SITE_VERIFICATION) other["msvalidate.01"] = env.BING_SITE_VERIFICATION;
  return {
    ...(env.GOOGLE_SITE_VERIFICATION ? { google: env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(env.YANDEX_SITE_VERIFICATION ? { yandex: env.YANDEX_SITE_VERIFICATION } : {}),
    ...(Object.keys(other).length ? { other } : {})
  };
}

// ZUGEE's own public profiles. Shown in the footer and emitted as the Organization's `sameAs`, so
// search and AI engines link the brand to them. Add a profile only once its URL opens the real page.
// Facebook answers every scripted request with an error page, so check its link in a browser.
export const SOCIAL_PROFILES = [
  { label: "Facebook", url: "https://www.facebook.com/61595091782687" },
  { label: "Reddit", url: "https://www.reddit.com/user/Getzugee/" },
  { label: "Threads", url: "https://www.threads.com/@getzugee" },
  { label: "Instagram", url: "https://www.instagram.com/getzugee" }
];

// Where this deployment is served from, without a trailing slash. Read on each call so that code
// running outside the Next.js build (tests, scripts) sees the current environment.
export function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || CANONICAL_SITE_URL).replace(/\/+$/, "");
}

export const SITE_URL = getSiteUrl();
