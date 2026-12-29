// components/blog/WhatsAppDemoLink.jsx
// "Send me a demo on WhatsApp" beside a free template or tool. The message names the product and the
// page (lib/site.js whatsappDemoUrl), and the click is recorded as whatsapp_demo_click with the page
// name (lib/track.js), so a lead can be traced to the guide that sent it.

"use client";

import { MessageCircle } from "lucide-react";
import { whatsappDemoUrl } from "@/lib/site";
import { track } from "@/lib/track";

/** @param {{ product: string, page: string }} props */
export default function WhatsAppDemoLink({ product, page }) {
  return (
    <a
      href={whatsappDemoUrl(product, page)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("whatsapp_demo_click", { page_name: page, product })}
      className="inline-flex items-center gap-2 font-semibold text-[#25D366] hover:underline"
    >
      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>Send me a demo on WhatsApp</span>
    </a>
  );
}
