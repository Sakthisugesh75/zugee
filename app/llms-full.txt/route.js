// app/llms-full.txt/route.js
// /llms-full.txt: every product page and blog post as plain Markdown (lib/llms.js).
// Static: built once per deploy, like the sitemap.

import { buildLlmsFullTxt } from "@/lib/llms";

export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsFullTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" }
  });
}
