// lib/routes.js
// Homepage sections that also have a page of their own. Links to them point to the page (a real URL
// search engines can index); on a page that already shows the section, the link scrolls to it instead.
// The homepage keeps each section's id, so old /#… links still land in the right place.

export const SECTION_PAGES = {
  "how-it-works": "/how-it-works",
  faq: "/faq",
  contact: "/contact"
};

/** The page for a section id, or the homepage anchor for a section without one. */
export function sectionHref(targetId) {
  return SECTION_PAGES[targetId] || `/#${targetId}`;
}
