import os from "node:os";

// This machine's LAN IPv4 addresses (e.g. 192.168.1.5), so phones and tablets on the same
// Wi-Fi can load dev-only assets. Next.js blocks cross-origin dev requests by default.
// Development only: allowedDevOrigins has no effect on production builds.
const lanAddresses = Object.values(os.networkInterfaces())
  .flat()
  .filter((iface) => iface && iface.family === "IPv4" && !iface.internal)
  .map((iface) => iface.address);

const isProduction = process.env.NODE_ENV === "production";

// Report-only for now: Next.js inlines scripts, so an enforcing CSP needs nonces (Phase 8).
// Browsers log violations to the console without blocking anything, which shows what a strict
// policy would break before we enforce it.
// Microsoft Clarity (loaded only after a visitor allows it; components/layout/AnalyticsConsent.jsx)
// fetches its script from *.clarity.ms and sends data to *.clarity.ms and c.bing.com.
const CLARITY_SOURCES = "https://*.clarity.ms https://c.bing.com";
// Google Tag Manager (components/layout/GtmLoader.jsx) loads from googletagmanager.com; its Google
// Analytics 4 tag sends hits to *.google-analytics.com and *.analytics.google.com.
const GOOGLE_TAG_SOURCES = "https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com";
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${CLARITY_SOURCES} https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${CLARITY_SOURCES} ${GOOGLE_TAG_SOURCES}`,
  "font-src 'self'",
  `connect-src 'self' https://*.supabase.co ${CLARITY_SOURCES} ${GOOGLE_TAG_SOURCES}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'"
].join("; ");

const securityHeaders = [
  // No other site may frame any page (clickjacking on the admin login in particular).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Content-Security-Policy-Report-Only", value: contentSecurityPolicy },
  // HSTS only in production: sending it from localhost would pin browsers to HTTPS for dev hosts.
  ...(isProduction ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }] : [])
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // LAN IPs for same-Wi-Fi phone testing, plus quick-tunnel hosts for testing from anywhere.
  allowedDevOrigins: [...lanAddresses, "*.trycloudflare.com", "*.loca.lt"],
  poweredByHeader: false,
  // Product pages that moved. Permanent (308), so any link or bookmark to the old path keeps working.
  // Domain consolidation: zugee.in → www.getzugee.com (permanent 301).
  async redirects() {
    return [
      { source: "/manufacturing-erp", destination: "/garment-manufacturing-erp", permanent: true },
      // Blog URLs name no other company's brand (owner, 2026-12-05).
      { source: "/blog/vyapar-mybillbook-alternative", destination: "/blog/gst-billing-app-alternatives", permanent: true },
      {
        source: "/:path*",
        has: [{ type: "host", value: "zugee.in" }],
        destination: "https://www.getzugee.com/:path*",
        permanent: true
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.zugee.in" }],
        destination: "https://www.getzugee.com/:path*",
        permanent: true
      },
      // Bare domain → www, so each page has one URL. Vercel already sends http → https, and Next.js
      // redirects a trailing slash to the URL without one (trailingSlash is off).
      {
        source: "/:path*",
        has: [{ type: "host", value: "getzugee.com" }],
        destination: "https://www.getzugee.com/:path*",
        permanent: true
      }
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  }
};

export default nextConfig;
