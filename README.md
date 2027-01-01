# mountainstate.digital

Mountain State Digital's own website. Static HTML and CSS on Cloudflare Pages (project msd-site), deployed from main.

## Pages
- / (index.html): one page homepage
- /privacy/ and /sms-terms/: needed for texting (A2P) registration
- 404.html, robots.txt, sitemap.xml, _headers

## Look
- Fonts: Fraunces (display, variable, OFL) and Figtree (body, variable, OFL), self-hosted in /fonts
- Colors: paper #f3f5f1, ink #14261f, forest #1f4234, sage #6f8f7e, light sage #c3d0c6, rust #a8480f (hover #8c3b0b), sand #f2c48d on dark
- Signature: the layered ridge line under the hero
- House rule: no em dashes or double hyphens anywhere, so no CSS custom properties and no HTML comments

## Facts source
Pricing and offer come from Nic (Dec 16, 2026): $997 setup, $197 a month, $75 per change. Contact is sales@mountainstate.digital. Phone (304) 955-3165 (matches the Google Business Profile) is in the header, contact section, footer and business schema on every page.

## Contact form
form.js posts JSON to /api/lead (functions/api/lead.js, a Cloudflare Pages Function). It saves each request to D1 database msd-leads, table submissions (binding LEADS_DB), with a honeypot field (website), an Origin check and rate limits (3 per IP per 10 minutes, 40 real requests per hour overall). Spam filter: a request is kept with spam = 1 and seen = 1 (so the lead check and the email alert skip it) when it was not sent by form.js, was sent less than 3 seconds after the page loaded, or comes from a blocked sender listed at the top of lead.js. Bots answered Dec 17 to 30 posted straight to /api/lead without the script. Review flagged rows with SELECT * FROM submissions WHERE spam = 1. After saving it calls the Worker msd-lead-notify (service binding LEAD_NOTIFY), which emails ops@mountainstate.digital through Cloudflare Email Service from leads@notify.mountainstate.digital. The email never blocks saving. If saving fails, the page shows a mailto link to sales@ with the visitor's details filled in. Bindings and the IP_SALT secret are set on the Pages project, for preview and production (both use the same database). Swap for a GoHighLevel form once GHL is set up; keep the unchecked SMS consent box and its wording.

## Rollback
The coming soon page is saved on branch backup/coming-soon-2026-12-16 (commit 56f7ec6).

## Pages (Dec 16, 2026 rebuild)
Home, /website-cost/, /missed-call-text-back/, /cleaning-business-websites/, /auto-detailing-websites/, /barber-salon-websites/, /privacy/, /sms-terms/, 404. Header and footer are copied into every page; change all of them together.
Owner's personal name is kept off every page on purpose. Legal pages say "a sole proprietorship based in Huntington, West Virginia".
Rollback snapshot of the site before this rebuild: branch backup/pre-rebuild-2026-12-16.

## Site redesign (live Jan 1, 2027, built on branch redesign/uberdesigner-2026-12-31)
Live since Jan 1, 2027 on Nic's yes. Every page has the new look, each with its own layout. Rollback: branch backup/pre-redesign-2027-01-01 (commit d2b2f35), or Cloudflare Pages production deployment 1021baad.
- Built from uberdesigner free templates: Deep End (structure and motion: rail, giant condensed caps, word fill, card pile, word mosaic, timetable rows, hover lists, marquee) and DJ Zak (dark with hot orange, rolling menu letters, giant words across the foot). Mask Reveal timing from uberdesigner's text animation tool, done in plain CSS.
- Files: site.css and site.js are shared by every page (no libraries). form.js and /api/lead unchanged. styles.css is the old look, kept until launch.
- Fonts: Big Shoulders Display 900 and Schibsted Grotesk (variable), OFL, self-hosted in /fonts.
- Colors: paper #fbf7ee, chalk #f1ece0, ink #0f2219, forest #1f4234, deep #173327, ember #ff6a2b, ember text on paper #b4440f, sand #f3c79a.
- Signature: the climb. The left rail counts elevation from Huntington (564 ft) to Spruce Knob (4,863 ft) as you scroll; ridge seams between sections.
- On *.pages.dev the page shows a "Preview only" note and adds noindex.
- Inner pages (Dec 31): website cost (first year bar chart, table that turns into cards on phones, job value calculator, receipt), missed call text back (animated phone thread, timeline, 15 of 100 dot grid), cleaning (page plan card, service area card), detailing (package grid by vehicle size, search chips), barbers (service menu board, barber pole band, walk in signs), privacy and SMS terms (sticky contents list, text unchanged), 404 (ridges and sun).
- Header, menu, rail, footer and mobile bar are copied into every page from index.html. Change index.html first, then copy them to the other pages.

## Jan 1, 2027: FAQ fit and SEO pass
FAQ title on the homepage sized to its column on desktop. Title, meta, H1 keyword line, schema (address locality, alternateName) and footer wording say "web design agency". Search Console Domain property on ops@, sitemap submitted. Rollback: branch backup/pre-faq-seo-2027-01-01 (commit 520e2a4).
New pages Jan 1, 2027: /west-virginia-web-design/ and /service-area/ (Nic takes clients in WV, KY, OH, VA and beyond). Rollback: branch backup/pre-areas-2027-01-01.
