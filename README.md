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
Pricing and offer come from Nic (Dec 16, 2026): $997 setup, $197 a month, $75 per change. Contact is sales@mountainstate.digital. No phone number until MSD has its GoHighLevel number.

## Contact form
Builds an email to sales@ in the visitor's mail app (form.js). Swap for a GoHighLevel form once GHL is set up; keep the unchecked SMS consent box and its wording.

## Rollback
The coming soon page is saved on branch backup/coming-soon-2026-12-16 (commit 56f7ec6).

## Pages (Dec 16, 2026 rebuild)
Home, /website-cost/, /missed-call-text-back/, /cleaning-business-websites/, /auto-detailing-websites/, /barber-salon-websites/, /privacy/, /sms-terms/, 404. Header and footer are copied into every page; change all of them together.
Owner's personal name is kept off every page on purpose. Legal pages say "a sole proprietorship based in Huntington, West Virginia".
Rollback snapshot of the site before this rebuild: branch backup/pre-rebuild-2026-12-16.
