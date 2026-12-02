// app/(marketing)/blog/feed.xml/route.js
// RSS 2.0 feed of the blog (lib/blog.js), linked from every page's <head> (app/layout.jsx).
// Feed readers, Bing and AI crawlers pick up new posts from it. Static: built once per deploy.

import { buildBlogFeed } from "@/lib/feed";

export const dynamic = "force-static";

export function GET() {
  return new Response(buildBlogFeed(), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" }
  });
}
