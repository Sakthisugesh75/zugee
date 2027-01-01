// tests/public-contact.test.mjs
// The public site publishes exactly one phone number: the company's own, written once in lib/site.js
// (PHONE_DISPLAY, PHONE_E164, WHATSAPP_CHAT_URL) and shown through those constants in the hero and
// footer. Any other number, tel: link or wa.me link in public source fails, and the structured data
// carries that same number as the Organization's telephone and no other.
//
// Not covered, on purpose: the admin portal (app/admin, components/admin), the API routes
// (app/api), the email templates (lib/email.js) and the server-only database code (lib/supabase.js,
// whose development seed rows hold dummy lead numbers). They handle the phone number a visitor typed
// into the form, shown as tel: and wa.me links for our team, and are never public pages.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { homePageSchema, organizationSchema } from "../lib/structured-data.js";
import { PHONE_DISPLAY, PHONE_E164, WHATSAPP_CHAT_URL } from "../lib/site.js";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");

// The company number in any format (with or without spaces, dashes or +91), any Indian +91 mobile
// number, and phone or WhatsApp links.
const PHONE_PATTERNS = [
  /9\D?6\D?2\D?9\D?1\D?4\D?4\D?6\D?4\D?8/,
  /\+\s?91[\s-]?\d{5}[\s-]?\d{5}/,
  /\btel:/i,
  /wa\.me/i,
  /api\.whatsapp\.com/i,
  /whatsapp:\/\//i
];

const NOT_PUBLIC = [
  path.join("app", "admin"),
  path.join("app", "api"),
  path.join("components", "admin"),
  path.join("lib", "email.js"),
  path.join("lib", "supabase.js")
];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function publicSourceFiles() {
  return ["app", "components", "lib"]
    .flatMap((dir) => walk(path.join(REPO_ROOT, dir)))
    .filter((file) => /\.(js|jsx|mjs)$/.test(file))
    .filter((file) => !NOT_PUBLIC.some((p) => path.relative(REPO_ROOT, file).startsWith(p)));
}

// The only allowed forms: the constants' own values (in lib/site.js) and a tel: link built from them.
const ALLOWED_COMPANY_CONTACT = [WHATSAPP_CHAT_URL, PHONE_DISPLAY, PHONE_E164, "tel:${PHONE_E164}"];

function withoutCompanyContact(source, file) {
  let text = source.split("tel:${PHONE_E164}").join("");
  if (path.relative(REPO_ROOT, file) === path.join("lib", "site.js")) {
    for (const value of ALLOWED_COMPANY_CONTACT) text = text.split(`"${value}"`).join('""');
  }
  return text;
}

test("no public page, component or shared library contains a phone number or phone link except the company's", () => {
  const files = publicSourceFiles();
  assert.ok(files.length > 20, "expected to scan the site source");
  for (const file of files) {
    const source = withoutCompanyContact(fs.readFileSync(file, "utf8"), file);
    // A form field's placeholder may show a sample number format (the restored demo form shows
    // "+91 98765 43210"). It is skipped for the generic "+91 number" check only; the company
    // number, tel: and wa.me checks still cover the whole file, placeholders included.
    const withoutPlaceholders = source.replace(/placeholder="[^"]*"/g, "");
    for (const pattern of PHONE_PATTERNS) {
      const text = pattern === PHONE_PATTERNS[1] ? withoutPlaceholders : source;
      assert.ok(!pattern.test(text), `${path.relative(REPO_ROOT, file)} matches ${pattern}`);
    }
  }
});

test("no file in public/ contains the company number or a phone link", () => {
  // latin1 so binary files (images) can be searched too.
  for (const file of walk(path.join(REPO_ROOT, "public"))) {
    const content = fs.readFileSync(file, "latin1");
    for (const pattern of PHONE_PATTERNS) {
      assert.ok(!pattern.test(content), `${path.relative(REPO_ROOT, file)} matches ${pattern}`);
    }
  }
});

test("the structured data carries only the company's own number", () => {
  assert.equal(organizationSchema("https://www.example.com").telephone, PHONE_E164);
  for (const schema of [organizationSchema("https://www.example.com"), homePageSchema("https://www.example.com")]) {
    const json = JSON.stringify(schema).split(PHONE_E164).join("");
    // Organization: its own telephone and its support ContactPoint's, both PHONE_E164 (checked above).
    assert.equal((json.match(/"telephone"/g) || []).length, schema["@type"] === "Organization" ? 2 : 0);
    if (schema["@type"] === "Organization") assert.equal(schema.contactPoint.telephone, PHONE_E164);
    for (const pattern of PHONE_PATTERNS) {
      assert.ok(!pattern.test(json), `structured data matches ${pattern}`);
    }
  }
});
