"use strict";
// Checks index.html and thank-you/index.html against the build brief
// (RPO_Webinar_LP_Build_Brief_2026-12-08_v1.0.md, sections 4, 5 and 7). Run from the repo root:
//   node --test hiring-cost-webinar-2027/tests/*.test.js

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const page = require("../assets/page.js");

const ROOT = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const thanks = fs.readFileSync(path.join(ROOT, "thank-you/index.html"), "utf8");

const formHtml = (html.match(/<form\b[^>]*id="form"[\s\S]*?<\/form>/) || [""])[0];
const attr = (tag, name) => (tag.match(new RegExp(`\\b${name}="([^"]*)"`)) || [])[1];
const tags = (src, re) => [...src.matchAll(re)].map((m) => m[0]);
const text = (src) => src.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");

function options(name) {
  const select = (formHtml.match(new RegExp(`<select\\b[^>]*name="${name}"[^>]*>([\\s\\S]*?)<\\/select>`)) || [])[1] || "";
  return [...select.matchAll(/<option value="([^"]*)">([^<]*)<\/option>/g)].map((m) => [m[2].replace(/&amp;/g, "&"), m[1]]);
}

test("the form posts straight to Zoho Webinar as a normal full-page post", () => {
  const open = formHtml.match(/<form\b[^>]*>/)[0];
  assert.equal(attr(open, "action"), "https://webinar.zoho.com/meeting/WebForm");
  assert.equal(attr(open, "method"), "POST");
  assert.equal(attr(open, "accept-charset"), "UTF-8");
  assert.doesNotMatch(html, /<iframe\b(?![^>]*googletagmanager)/, "no Zoho iframe");
  assert.doesNotMatch(html, /hbspt|hsforms/, "no HubSpot form");
});

test("every hidden field from the brief is sent, with the brief's values", () => {
  const hidden = Object.fromEntries(tags(formHtml, /<input\b[^>]*type="hidden"[^>]*>/g).map((t) => [attr(t, "name"), attr(t, "value")]));
  assert.deepEqual(hidden, {
    xnQsjsdp: "zkms1151090000001422811b0d684227fb68bc88dbb794aab36cef585f337a73a109afd1b4ccdc00db2c4ec8bb72da5b",
    zc_gad: "",
    xmIwtLD: "zkms1151090000001422815080a5b541ebd1686f06c1326b82bf112edb725149de41140f78b501751b8eeec9ac0b204496862a92038916cdceaf",
    actionType: "UmVnaXN0cmF0aW9ucw==",
    returnURL: page.THANK_YOU_URL, // TASC standard: conversions count on the thank-you page
    sysId: "5800854000000034012",
    isEmbedForm: "true",
    sourcetrackingId: page.DEFAULT_TRACKER.id, // never empty, even without the script
    timezone: "Asia/Riyadh",
    REGISTRATIONCF16: "lp-direct||||"
  });
});

test("visible fields are in the brief's order with the right names, types, lengths and required flags", () => {
  const controls = tags(formHtml, /<(input|select)\b(?![^>]*type="hidden")[^>]*>/g)
    .map((t) => ({ name: attr(t, "name"), id: attr(t, "id"), type: attr(t, "type") || "select", max: attr(t, "maxlength"), required: /\brequired\b/.test(t) }))
    .filter((c) => c.id !== "f-country-full");
  assert.deepEqual(controls.map((c) => [c.name, c.type, c.max, c.required]), [
    ["NAME", "text", "40", true],
    ["REGISTRATIONCF1", "text", "100", true],
    ["EMAIL", "email", "251", true],
    ["REGISTRATIONCF8", "text", "100", true],
    ["REGISTRATIONCF9", "text", "100", true],
    ["REGISTRATIONCF7", "tel", "100", false],
    ["REGISTRATIONCF13", "select", undefined, false],
    ["REGISTRATIONCF4", "select", undefined, false],
    ["REGISTRATIONCF15", "select", undefined, true]
  ]);
  // page.js validates the same fields the page marks as required, through the same ids.
  const required = controls.filter((c) => c.required);
  assert.deepEqual(required.map((c) => c.name), page.REQUIRED_FIELDS);
  required.forEach((c) => {
    assert.equal(page.FIELD_IDS[c.name], c.id, c.name);
    assert.match(formHtml, new RegExp(`id="${c.id}-error"`), `${c.id} has an inline error slot`);
  });
});

test("labels match the brief", () => {
  const labels = tags(formHtml, /<label\b[^>]*>[\s\S]*?<\/label>/g).map((l) => text(l).replace("*", "").trim());
  assert.deepEqual(labels, ["First name", "Last name", "Work email", "Company", "Job title", "Mobile number (optional)",
    "Employees in Saudi Arabia", "Country", "Your country", "What best describes your hiring plans for 2027?"]);
});

test("select values are Zoho option IDs from the brief", () => {
  assert.deepEqual(options("REGISTRATIONCF13"), [
    ["Select", ""], ["1-20", "5800854000000007816"], ["21-50", "5800854000000007818"], ["51-100", "5800854000000007820"],
    ["101-250", "5800854000000007822"], ["251-500", "5800854000000007824"], ["501-1,000", "5800854000000007826"],
    ["1,001-5,000", "5800854000000007828"], ["5,000-10,000", "5800854000000007830"], ["More than 10,000", "5800854000000007832"]
  ]);
  assert.deepEqual(options("REGISTRATIONCF15"), [
    ["Select one", ""],
    ["We are reviewing how we recruit, and RPO is an option", "5800854000000034067"],
    ["We have been asked to cut hiring costs in 2027", "5800854000000034068"],
    ["A ramp-up or new project is coming", "5800854000000034069"],
    ["Hiring is steady and we want ideas", "5800854000000034070"],
    ["I work for a recruitment or staffing company", "5800854000000034071"]
  ]);
  const short = (formHtml.match(/<select\b[^>]*id="f-country"[^>]*>([\s\S]*?)<\/select>/) || [])[1];
  assert.deepEqual([...short.matchAll(/<option value="([^"]*)">([^<]*)</g)].map((m) => [m[2], m[1]]), [
    ["Select", ""], ["Saudi Arabia", "5800854000000008320"], ["United Arab Emirates", "5800854000000008404"], ["Qatar", "5800854000000008290"],
    ["Kuwait", "5800854000000008166"], ["Bahrain", "5800854000000007968"], ["Oman", "5800854000000008264"], ["Egypt", "5800854000000008064"],
    ["Other country", "other"]
  ]);
  const full = (formHtml.match(/<select\b[^>]*id="f-country-full"[^>]*>([\s\S]*?)<\/select>/) || [])[1];
  const ids = [...full.matchAll(/<option value="(\d+)">/g)].map((m) => m[1]);
  assert.equal(ids.length, 249, "Zoho's full country list");
  assert.equal(new Set(ids).size, ids.length);
  assert.match(formHtml, /<select\b[^>]*id="f-country-full"[^>]*\bdisabled\b/, "full list starts disabled so one REGISTRATIONCF4 posts");
});

test("the page uses the brief's copy for title, headings and buttons", () => {
  assert.match(html, /<title>Cutting the cost of hiring in 2027: free webinar for Saudi HR leaders \| TASC<\/title>/);
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  const h = tags(html, /<h[12]\b[^>]*>[\s\S]*?<\/h[12]>/g).map((t) => text(t).trim());
  assert.deepEqual(h, [
    "Cutting the cost of hiring in 2027", "Reserve your place", "Three pressures on hiring in 2027", "What we cover in 45 minutes",
    "Four measures every hiring plan should report", "Meet your hosts", "For the people who own the 2027 hiring plan",
    "What happens after you register", "Questions before you register", "Save your place for 19 January"
  ]);
  tags(html, /<(a|button)\b[^>]*class="[^"]*lp-btn[^"]*"[^>]*>[\s\S]*?<\/(a|button)>/g).forEach((b) => assert.equal(text(b).trim(), "Register free"));
  assert.ok(!text(html).includes("!"), "no exclamation marks in copy");
});

test("no result figures from the RPO microsite appear on the page", () => {
  const copy = text(html);
  ["30%", "25%", "92%", "91%", "205", "260+", "186"].forEach((figure) => assert.ok(!copy.includes(figure), figure));
  assert.ok(copy.includes("350+") && copy.includes("44,000+"), "the approved stat line is there");
});

test("the four measures panel shows the four labels and no numbers", () => {
  const tower = (html.match(/<div class="hc-tower"[\s\S]*?<\/ul>/) || [""])[0];
  assert.deepEqual([...tower.matchAll(/hc-tile__label">([^<]*)</g)].map((m) => m[1]), ["Time to fill", "Cost per hire", "Quality of hire", "Saudization"]);
  assert.doesNotMatch(text(tower).replace("2027", ""), /\d/);
});

test("hosts show initials until photos arrive, and the guest card stays hidden", () => {
  const hosts = (html.match(/<section\b[^>]*id="hosts"[\s\S]*?<\/section>/) || [""])[0];
  assert.deepEqual([...hosts.matchAll(/hc-host__name">([^<]*)</g)].map((m) => m[1]), ["Faiz Nomani", "Syed Abdul Waheed", "[Guest HR leader]"]);
  assert.match(hosts, /<div class="hc-host" id="host-guest" hidden>/);
});

test("both pages load GTM-WQPBQDK and page.js, and are noindex", () => {
  [html, thanks].forEach((src) => {
    assert.match(src, /'GTM-WQPBQDK'/);
    assert.match(src, /ns\.html\?id=GTM-WQPBQDK/);
    assert.match(src, /<script src="\/hiring-cost-webinar-2027\/assets\/page\.js" defer><\/script>/);
    assert.match(src, /<meta name="robots" content="noindex, nofollow">/);
  });
});

test("the thank-you page has the brief's copy, calendar file and RPO link, and counts the conversion", () => {
  assert.match(thanks, /<body class="lp hc" data-page="thank-you">/);
  assert.match(thanks, /<h1 class="hc-hero__title">You're registered<\/h1>/);
  assert.ok(text(thanks).includes("Your joining link is on its way to your inbox, with a calendar invite. Add Tuesday 19 January, 11:00 KSA to your diary now."));
  assert.match(thanks, /href="\/hiring-cost-webinar-2027\/assets\/hiring-cost-webinar-2027\.ics" download/);
  assert.match(thanks, /href="https:\/\/tascoutsourcing\.sa\/services\/recruitment-process-outsourcing\/\?utm_source=website&amp;utm_medium=webinar-thankyou&amp;utm_campaign=hiring-cost-webinar-2027"/);
  assert.equal(page.CONVERSION_ON, "thank-you");
});

test("the calendar file is 19 Jan 2027, 08:00 to 09:00 UTC, with the page URL", () => {
  const ics = fs.readFileSync(path.join(ROOT, "assets/hiring-cost-webinar-2027.ics"), "utf8");
  assert.match(ics, /DTSTART:20270119T080000Z\r\n/);
  assert.match(ics, /DTEND:20270119T090000Z\r\n/);
  assert.match(ics, /SUMMARY:Cutting the cost of hiring in 2027: what Saudi HR leaders are doing differently\r\n/);
  assert.match(ics, /https:\/\/lp\.tascoutsourcing\.sa\/hiring-cost-webinar-2027\//);
});

test("every asset the pages reference exists", () => {
  [html, thanks].forEach((src) => {
    [...src.matchAll(/(?:src|href)="\/hiring-cost-webinar-2027\/(assets\/[^"#?]+)"/g)].forEach((m) => {
      assert.ok(fs.existsSync(path.join(ROOT, m[1])), m[1]);
    });
  });
});

test("a sticky call to action is on the page: sticky header on wide screens, bottom bar on phones, both linking to the form", () => {
  const bar = (html.match(/<div class="hc-stickybar" id="sticky-cta">[\s\S]*?<\/div>/) || [""])[0];
  assert.ok(bar, "sticky bar markup");
  assert.match(bar, /<a class="lp-btn lp-btn--sm" href="#form">Register free<\/a>/);
  const css = fs.readFileSync(path.join(ROOT, "assets/page.css"), "utf8");
  assert.match(css, /\.hc-header\{position:sticky;top:0;/);
  assert.match(css, /\.hc-stickybar\{position:fixed;/);
});
