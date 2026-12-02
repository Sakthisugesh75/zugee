// app/robots.js
// Dynamic robots.txt configuration for search engine and AI crawlers.
// Keeps the admin portal and API routes out of search indexes.

import { SITE_URL } from "@/lib/site";

const PRIVATE_PATHS = ["/admin", "/api"];

// Named explicitly so AI answer engines (ChatGPT, Claude, Perplexity, Gemini, Apple, DuckDuckGo)
// and Bing know they are welcome: the training crawlers, the search crawlers that decide what an
// answer can cite, and the user-triggered fetchers that open a page when someone asks about it.
// A crawler that matches a named group ignores the "*" group, so each group must repeat the
// private paths.
const WELCOMED_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "DuckAssistBot",
  "Bingbot"
];

export default function robots() {
  return {
    rules: [
      {
        userAgent: WELCOMED_CRAWLERS,
        allow: "/",
        disallow: PRIVATE_PATHS
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_PATHS
      }
    ],
    sitemap: `${SITE_URL}/sitemap.xml`
  };
}
