// app/layout.jsx
import localFont from "next/font/local";
import "./globals.css";
import { searchVerification, SITE_URL } from "@/lib/site";
import { FEED_ALTERNATE_TYPES } from "@/lib/feed";
import { organizationSchema, serializeJsonLd } from "@/lib/structured-data";
import { THEME_INIT_SCRIPT } from "@/lib/theme";

// Self-hosted (app/fonts/*.woff2, the Google Fonts latin files, SIL Open Font License), so builds
// never fetch Google Fonts: on 19 Dec 2026 a fresh Vercel build failed inside next/font/google
// ("queries have exactly one entry"). One variable file per family covers every weight used.
const plusJakartaSans = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  variable: "--font-sans",
  display: "swap",
  weight: "400 800"
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  variable: "--font-mono",
  display: "swap",
  weight: "400 700"
});

// The homepage's <title>, so og:title and twitter:title match it (SEO brief).
const SHARE_TITLE = "ZUGEE — CRM, ERP & GST Billing Software for Indian SMEs";
const SHARE_DESCRIPTION = "Industry-focused CRM, ERP, billing and operations software for Indian businesses.";

export const metadata = {
  // Relative URLs below (canonical, og:url, og:image, twitter:image) resolve against this.
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ZUGEE — Business Software for Indian Businesses",
    template: "%s | ZUGEE"
  },
  description: SHARE_DESCRIPTION,
  authors: [{ name: "Zugee Systems Technologies Pvt. Ltd." }],
  // Advertises the blog's RSS feed on every page. Pages that set their own `alternates` (canonical)
  // replace this object, so the blog pages repeat it.
  alternates: { types: FEED_ALTERNATE_TYPES },
  openGraph: {
    title: SHARE_TITLE,
    description: SHARE_DESCRIPTION,
    url: "/",
    siteName: "ZUGEE",
    // 1200×630 JPEG under 60 KB: WhatsApp and LinkedIn drop previews for large images.
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: SHARE_TITLE }],
    locale: "en_IN",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: SHARE_TITLE,
    description: SHARE_DESCRIPTION,
    images: ["/og.jpg"]
  },
  // Google / Bing / Yandex webmaster-tools ownership tags, from env vars (.env.example).
  verification: searchVerification(),
  // Rounded Z icon (the browser tab uses these). All icons come from scripts/generate-icons.mjs.
  icons: {
    icon: [
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" }
    ],
    apple: "/apple-touch-icon.png"
  }
};

export default function RootLayout({ children }) {
  return (
    // data-theme is replaced before first paint by THEME_INIT_SCRIPT, hence suppressHydrationWarning.
    <html
      lang="en-IN"
      data-theme="dark"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="antialiased bg-canvas text-fg selection:bg-[#00F0FF]/30 selection:text-fg">
        {/* Organization JSON-LD on every page; page-specific schema is added by each page. */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationSchema()) }} />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#00F0FF] focus:text-black focus:rounded-lg focus:font-bold focus:text-sm"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}

