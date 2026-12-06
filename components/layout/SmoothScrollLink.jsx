// components/layout/SmoothScrollLink.jsx
"use client";

import { sectionHref } from "@/lib/routes";

/**
 * A real link to a section, so crawlers can follow it and it works without JavaScript. Sections
 * with a page of their own (lib/routes.js: /contact, /faq, /how-it-works) link to that page; others
 * to the homepage anchor. When the section is on the current page it scrolls there smoothly, below
 * the fixed navbar, without changing the URL.
 */
export default function SmoothScrollLink({ targetId, className, style, children, onClick }) {
  const handleClick = (e) => {
    // Call any additional onClick handler
    if (onClick) {
      onClick(e);
    }

    const section = document.getElementById(targetId);
    // Not on this page: let the link navigate.
    if (!section) return;
    e.preventDefault();

    // Calculate the actual navbar height
    const navbar = document.querySelector("header");
    const navbarHeight = navbar?.getBoundingClientRect().height || 0;

    // Calculate target position with a small breathing space
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    const targetPosition = sectionTop - navbarHeight - 16; // 16px breathing space

    window.scrollTo({
      top: Math.max(0, targetPosition),
      behavior: "smooth"
    });
  };

  return (
    <a href={sectionHref(targetId)} onClick={handleClick} className={className} style={style}>
      {children}
    </a>
  );
}
