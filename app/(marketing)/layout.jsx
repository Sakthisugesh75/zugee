// app/(marketing)/layout.jsx
// Public site chrome. The /admin routes live outside this group, so they never render the navbar or footer.
// .site-theme scopes the light theme's palette remapping (app/globals.css) to the public site.

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DeferredExtras from "@/components/layout/DeferredExtras";
import { Analytics } from "@vercel/analytics/next";
import WhatsAppButton from "@/components/layout/WhatsAppButton";

export default function MarketingLayout({ children }) {
  return (
    <div className="site-theme flex flex-col min-h-screen bg-canvas text-fg">
      <Navbar />
      <main id="main-content" className="flex-1">{children}</main>
      <Footer />
      <WhatsAppButton />
      {/* "Ask Tutu" assistant on every public page, and festival wishes during the dates in
          lib/festive.js. Loaded after the page is idle; in the layout, so a chat survives page changes. */}
      <DeferredExtras />
      {/* Vercel Web Analytics: counts page views without cookies, so it needs no consent notice. Public
          pages only (this layout); the admin portal is never counted. Disclosed in the Privacy Policy. */}
      <Analytics />
    </div>
  );
}
