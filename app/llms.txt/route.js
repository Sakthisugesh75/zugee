// app/llms.txt/route.js
// /llms.txt for AI answer engines, generated from the site's own data (lib/llms.js).
// Static: built once per deploy, like the sitemap.

import { buildLlmsTxt } from "@/lib/llms";

export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" }
  });
}
