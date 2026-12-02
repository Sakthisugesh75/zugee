// lib/feed.js
// The blog's RSS 2.0 feed (/blog/feed.xml), built from lib/blog.js.
// No JSX and relative imports only, so `node --test` can load this file.

import { getSiteUrl } from "./site.js";
import { postPath, publishedPosts } from "./blog.js";

export const FEED_PATH = "/blog/feed.xml";

/** For a page's metadata `alternates.types`: the <link rel="alternate"> that advertises the feed. */
export const FEED_ALTERNATE_TYPES = { "application/rss+xml": [{ url: FEED_PATH, title: "ZUGEE Blog" }] };

function escapeXml(text) {
  return text.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]);
}

/** "Thu, 12 Nov 2026 00:00:00 GMT", the RFC 822 date RSS requires. */
function rssDate(isoDate) {
  return new Date(`${isoDate}T00:00:00Z`).toUTCString();
}

/** The feed XML. Newest post first; lastBuildDate is the latest post change, not the build time. */
export function buildBlogFeed(siteUrl = getSiteUrl()) {
  const posts = publishedPosts();
  const lastChange = posts.map((post) => post.dateModified || post.datePublished).sort().at(-1);
  const items = posts.map((post) => {
    const url = `${siteUrl}${postPath(post)}`;
    return `    <item>
      <title>${escapeXml(post.h1)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(post.description)}</description>
      <category>${escapeXml(post.category)}</category>
      <pubDate>${rssDate(post.datePublished)}</pubDate>
    </item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>ZUGEE Blog</title>
    <link>${siteUrl}/blog</link>
    <description>Practical guides for Indian business owners: transport, billing and running operations.</description>
    <language>en-IN</language>
    <atom:link href="${siteUrl}${FEED_PATH}" rel="self" type="application/rss+xml" />
${lastChange ? `    <lastBuildDate>${rssDate(lastChange)}</lastBuildDate>\n` : ""}${items.join("\n")}
  </channel>
</rss>
`;
}
