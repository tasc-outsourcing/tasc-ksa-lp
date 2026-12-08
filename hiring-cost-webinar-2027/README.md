# Hiring cost webinar 2027 landing page

Registration page and thank-you page for the TASC Outsourcing KSA webinar "Cutting the cost of hiring in 2027: what Saudi HR leaders are doing differently" (Tuesday 19 January 2027, 11:00 KSA, 12:00 UAE, Zoho Webinar ID 1054020764).

The form posts straight to Zoho Webinar. There is no HubSpot form on this page: Zoho sends the joining link and reminders and syncs every registrant, with every form answer, to HubSpot. Every registration carries its channel twice: a Zoho source tracker and a "Campaign reference" text field that lands on the HubSpot contact.

Built from the brief `RPO_Webinar_LP_Build_Brief_2026-12-08_v1.0.md`. The form logic, tracker logic, validation and tests come from the TCS Saudization webinar page (`tcs-lp` repo, `Saudization Webinar 2027/`, PR #21 and #22). The look comes from the RPO microsite in this repo (`recruitment-process-outsourcing/`).

## Routes

| Route | Source |
|---|---|
| `https://lp.tascoutsourcing.sa/hiring-cost-webinar-2027/` | `index.html` |
| `https://lp.tascoutsourcing.sa/hiring-cost-webinar-2027/thank-you/` | `thank-you/index.html` |

The no-slash paths redirect to the slash versions (`vercel.json`). Both pages are `noindex, nofollow` (and `robots.txt` disallows all crawling) and load GTM container `GTM-WQPBQDK`, like every page in this repo. `.vercelignore` keeps this README and `tests/` off the live site.

All asset URLs are absolute (`/hiring-cost-webinar-2027/assets/...`), so the pages only display properly when served from that path.

## Files

| File | What it is |
|---|---|
| `index.html` | Landing page with the registration form in the hero |
| `thank-you/index.html` | Thank-you page (`<body data-page="thank-you">`) |
| `assets/page.js` | Tracker config, campaign reference, UTM capture, time zone, validation and the conversion push for both pages. Exports its pure functions for the Node tests |
| `assets/page.css` | Styles the design system towards the RPO microsite: Figtree, microsite palette mapped onto design-system tokens, page sections (`hc-` classes) |
| `assets/tokens.css`, `assets/bundle.css` | Copies of the TASC Landing Page Design System (`tcs-lp/design-system`), frozen for this page |
| `assets/fonts/figtree-latin.woff2` | Figtree, copied from the RPO microsite |
| `assets/tasc-logo.svg`, `assets/tasc-logo-white.svg`, `assets/favicon.svg` | Master TASC logo and mark from the design system (never redraw them) |
| `assets/hero.webp`, `session.webp`, `band.webp`, `cta.webp` | Section photos from the TASC website image library (see "Images") |
| `assets/share-1200x630.jpg` | Open Graph and Twitter share image |
| `assets/hiring-cost-webinar-2027.ics` | "Add to calendar" file: 19 Jan 2027, 08:00 to 09:00 UTC |
| `tests/page.test.js` | Unit tests for `page.js` |
| `tests/page-html.test.js` | Checks both pages against the brief: form contract, hidden fields, option IDs, copy, no microsite result figures |
| `tests/styles.test.js` | Fails if a design-system blur over 40px can reach the page (see "iPhone rendering") |

## The form

- `POST` to `https://webinar.zoho.com/meeting/WebForm`, `accept-charset="UTF-8"`, a normal full-page post. No Zoho iframe.
- Hidden fields: `xnQsjsdp`, `zc_gad`, `xmIwtLD`, `actionType`, `returnURL` (the thank-you page; see "Conversion events"), `sysId` (`5800854000000034012`), `isEmbedForm`, `sourcetrackingId`, `timezone`, `REGISTRATIONCF16`. The two long tokens come as a pair from Zoho's form source for this webinar (copied 8 Dec 2026). If you ever replace them, replace both from the same snippet.
- Required on the page: first name, last name, work email, company, job title (Zoho has it optional; the team qualifies on it), mobile number (`REGISTRATIONCF7`, required since 8 Dec at Damian's request; 7 to 15 digits, optional leading +, country code not required) and hiring plans (`REGISTRATIONCF15`). Employees and country are optional.
- Select values are Zoho option IDs, not label text.
- Country shows a short list plus "Other country", which reveals Zoho's full list. Only one `REGISTRATIONCF4` select is enabled when the form posts.
- `timezone` is the visitor's IANA zone when it is in Zoho's list (legacy names are mapped), otherwise `Asia/Riyadh`.
- Required fields and the email format are checked in the page, with inline messages. No alert boxes. The message text sits in `MESSAGES` in `page.js`, so the Arabic page can swap it.

## UTM scheme

Every link the team uses must carry UTMs: on the Saudization webinar, 40% of registrations arrived with none, so their channel is unknown. Add `utm_campaign=hiring-cost-webinar-2027` to every link and, for ads, `utm_content=<ad name>`. Only `utm_source` and `utm_medium` decide the tracker; all four go into the campaign reference.

| Channel | URL | Tracker |
|---|---|---|
| LinkedIn ads | `https://lp.tascoutsourcing.sa/hiring-cost-webinar-2027/?utm_source=linkedin&utm_medium=paid&utm_campaign=hiring-cost-webinar-2027&utm_content=<ad name>` | linkedin-paid |
| LinkedIn guide thank-you button | `...?utm_source=linkedin&utm_medium=guide-thankyou&utm_campaign=hiring-cost-webinar-2027` | linkedin-guide |
| HubSpot emails | `...?utm_source=hubspot&utm_medium=email&utm_campaign=hiring-cost-webinar-2027` | hubspot-email |
| Personal invites from Faiz and Syed | `...?utm_source=sales&utm_medium=invite&utm_campaign=hiring-cost-webinar-2027` | sales-invite |
| HeyReach | `...?utm_source=heyreach&utm_medium=linkedin&utm_campaign=hiring-cost-webinar-2027` | heyreach |
| Website pop-ups | `...?utm_source=website&utm_medium=popup&utm_campaign=hiring-cost-webinar-2027` | website-popup |
| Smartlead | `...?utm_source=smartlead&utm_medium=email&utm_campaign=hiring-cost-webinar-2027` | smartlead |
| Organic LinkedIn posts | `...?utm_source=linkedin&utm_medium=organic&utm_campaign=hiring-cost-webinar-2027` | organic-linkedin |
| X posts | `...?utm_source=x&utm_medium=organic&utm_campaign=hiring-cost-webinar-2027` | organic-x |
| Meta ads (if used) | `...?utm_source=meta&utm_medium=paid&utm_campaign=hiring-cost-webinar-2027&utm_content=<ad name>` | meta-paid |
| No UTMs, or anything not listed | `https://lp.tascoutsourcing.sa/hiring-cost-webinar-2027/` | lp-direct |

Use the trailing slash in every URL. The no-slash path redirects, and an extra redirect is one more place for an ad platform to drop parameters.

Watch for:

- `utm_medium=invite` always counts as sales-invite, whatever the source.
- `utm_source=website` always counts as website-popup, whatever the medium.
- Any link with `utm_medium=email` counts as hubspot-email unless the source is `smartlead` (or `website`, `sales`, `heyreach`, which match earlier).
- Meta needs a paid medium. An organic Facebook or Instagram post falls through to lp-direct.

## Trackers

Defined once, in `TRACKERS` at the top of `assets/page.js`. Values are trimmed and lower-cased, then matched in this order; the first match wins.

| Tracker | `sourcetrackingId` | Matches when |
|---|---|---|
| heyreach | 5800854000000034081 | source `heyreach` |
| sales-invite | 5800854000000034077 | medium `invite` (any source), or source `sales` |
| website-popup | 5800854000000034073 | source `website` (any medium) |
| linkedin-guide | 5800854000000034085 | source `linkedin` and medium `guide-thankyou` |
| linkedin-paid | 5800854000000034024 | source `linkedin` and medium `paid`, `cpc`, `paid_social` or `paid-social` |
| meta-paid | 5800854000000034028 | source `facebook`, `instagram`, `fb`, `ig` or `meta`, and medium in `PAID_MEDIA` |
| hubspot-email | 5800854000000034032 | source `hubspot`; or medium `email` with any source except `smartlead` |
| smartlead | 5800854000000034036 | source `smartlead` |
| organic-linkedin | 5800854000000034040 | source `linkedin` with any other medium |
| organic-x | 5800854000000034044 | source `x` or `twitter` |
| lp-direct (default) | 5800854000000034048 | no UTMs, or anything not listed above |

`PAID_MEDIA` is `paid`, `cpc`, `ppc`, `cpm`, `paid_social`, `paid-social`, `paidsocial`, `social_paid`, `paid_search`, `display`.

How the tag is kept:

- On the first page load with any UTM, `utm_source`, `utm_medium`, `utm_campaign` and `utm_content` are saved in `sessionStorage` (key `tascHiringWebinarUtm`). A reload or an in-page "Register free" link keeps them. A new address with UTMs replaces them.
- `sourcetrackingId` and `REGISTRATIONCF16` are set again just before the form posts.
- The HTML defaults are lp-direct (`5800854000000034048`) and `lp-direct||||`, so a tracker is sent even if the script does not run. An empty `sourcetrackingId` is never sent.

### Campaign reference (`REGISTRATIONCF16`)

`<tracker>|<utm_source>|<utm_medium>|<utm_campaign>|<utm_content>`, lower-cased, empty parts left empty, cut to 100 characters, for example `linkedin-paid|linkedin|paid|hiring-cost-webinar-2027|ad-a`. A `|` inside a UTM value is replaced with a space so the five parts always split cleanly. Zoho syncs it to the HubSpot contact property "Webinar registration source" (`webinar_registration_source`).

### Adding a tracker

1. Create the source tracker in Zoho Webinar for webinar 1054020764 and copy its ID.
2. Add an entry to `TRACKERS` in `assets/page.js`, above any broader entry that would otherwise catch it first.
3. Add test cases in `tests/page.test.js`, including its ID in `BRIEF_IDS`.
4. Run the tests, then add the channel to the tables above.

Do not change or reuse an existing tracker's ID once registrations have started.

## Conversion events

The pages push events to `window.dataLayer`; GTM decides which tags fire. No tag or pixel code is hard-coded in the pages.

Conversions count on the **thank-you page view**, TASC's standard (Damian, 8 Dec 2026; this replaces the brief's submit-time conversion). `CONVERSION_ON` in `assets/page.js` is `'thank-you'`.

| Event | Pushed when | Fields |
|---|---|---|
| `webinar_form_submit` | A valid submit on the landing page, just before the form posts. Not a conversion: use it to check the redirect works (submits vs registrations) | `webinar_id` (`1054020764`), `webinar_tracker`, `webinar_hiring_plans`, `page_language: 'en'` |
| `webinar_thank_you_view` | Every thank-you page view | `webinar_id`, `page_language: 'en'` |
| `webinar_registration` | **The conversion.** On the thank-you page, once per session, only after a valid submit in the same tab | `webinar_id`, `webinar_tracker`, `webinar_hiring_plans` (the hiring plans answer label), `page_language: 'en'` |

How it works: `returnURL` is the thank-you page. On a valid submit the page notes the tracker and hiring plans answer in `sessionStorage` (key `tascHiringWebinarSubmitted`), pushes `webinar_form_submit` with an `eventCallback` and `eventTimeout: 2000`, then posts once, when GTM calls back or after 2 seconds. The thank-you page pushes `webinar_registration` when that note is there and the conversion has not been counted yet (key `tascHiringWebinarConverted`), so a reload, a bookmark or a direct visit does not count. If the browser blocks storage the view is counted with the default tracker.

**Risk: the redirect.** On the Saudization webinar (28 Nov 2026) Zoho ignored the `returnURL` in the post and showed its own confirmation page. If that happens here, registrants never reach the thank-you page and no conversion counts. Before ads start, turn on Zoho Webinar > Registration Setup > Other Configurations > "Redirect registrants to a custom page after registration" with `https://lp.tascoutsourcing.sa/hiring-cost-webinar-2027/thank-you/`, then confirm with a test registration that it lands there and `webinar_registration` fires. If Zoho cannot redirect, set `CONVERSION_ON = 'submit'`: `returnURL` goes back to Zoho's page and `webinar_registration` fires on submit instead (the thank-you page then counts nothing). The GTM trigger stays the same custom event in both modes.

### GTM setup (owner: Sourav)

To do in GTM-WQPBQDK, triggered by the custom event `webinar_registration` (fired on the thank-you page):

- LinkedIn Insight Tag conversion "Webinar registration" for the TASC KSA ad account 514962730. TODO: the conversion does not exist in this repo; create it and add its ID to the GTM tag.
- Meta Pixel `Lead` event.
- Optional: GA4 event with `webinar_tracker` and `webinar_hiring_plans` as parameters.

Do not fire conversion tags on `webinar_form_submit` or `webinar_thank_you_view`.

## Images

Real photography from the TASC website image library (OneDrive `08 Webinar/08 Images`), mixed nationalities. No AI-looking images. Converted to WebP at the sizes used.

| File | Source | Size |
|---|---|---|
| `hero.webp` | `sol__recruitment-process-outsourcing-rpo__hero.webp` (mixed team of four with a tablet) | 1200x1600 |
| `session.webp` | `sol__recruitment-process-outsourcing-rpo__section.webp` (presenter briefing a team) | 960x1067 |
| `band.webp` | `sol__riyadh__hero.webp` (KAFD towers), under a navy overlay | 900x1200 |
| `cta.webp` | `sol__recruitment-process-outsourcing-rpo__whoweworkwith-bg.webp`, under a navy overlay | 1920x933 |

`share-1200x630.jpg` is the hero photo with the title and date, built as a static HTML board (Figtree, the local hero photo and logo) and captured with headless Chromium at 1200x630, saved as JPG at quality 85. LinkedIn and Meta cache share images, so re-scrape the URL in their post inspector tools after a change.

## Run the tests

From the repo root (Node 18 or later; no dependencies):

```bash
node --test hiring-cost-webinar-2027/tests/*.test.js
```

## Preview locally

Because asset URLs are absolute, serve the repo root:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/hiring-cost-webinar-2027/`. Do not submit the form from a local preview unless you mean to create a real Zoho registration.

## iPhone rendering

The Saudization page took about 10 seconds to draw on an iPhone after go-live because the design system's glows and glass cards use very large blurs (`filter: blur(150px)`, `blur(260px)`, `backdrop-filter: blur(140px)`), which WebKit redraws in software. This page uses no glows, and the end of `page.css` switches those blurs off in case such a class is added later. `tests/styles.test.js` fails if a blur over 40px from `bundle.css` can reach the page. Keep both if `bundle.css` is replaced with a newer copy of the design system.

## Copy still to confirm

Text in square brackets is a deliberate placeholder. Leave it visible as normal text until it is confirmed:

- Faiz's and Syed's titles and bios (and photos, which replace the initials).
- A guest HR leader: the card `#host-guest` is in the page but hidden until confirmed.
- The mobile number hint wording.
- Faiz's sign-off on the agenda.
