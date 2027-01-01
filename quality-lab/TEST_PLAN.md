# Portfolio Quality Lab — Test Plan

**Product under test:** https://nagaraju-gandu-portfolio.vercel.app (HTML/CSS/JS on Vercel)
**Owner:** Nagaraju Gandu · **Version:** 3.0 (single page) · **Date:** 2027-01-01
**Goal:** Test this portfolio like a real product — every testing type, edge cases included —
and publish the evidence (plan, automated suite, results, coverage) on GitHub and on the page itself.

## 1. Scope

In scope: one single scrolling page — hero/evidence, Start here, How I work
(Five Hats), Test Lab simulation, Experience (expandable role cards, Amazon case
study, skills, education), Projects (top 3 + More info, 4 GitHub repos), Built,
Mentoring/Topmate, Ask Raju + Send-to-Raju form, and Quality Lab last (weekly
results + 40 live in-browser checks). Also: top-navigation section scrolling +
scrollspy, old subpage deep links (#/experience etc.) and old anchors (#lab,
#quality) landing on the right section, browser Back/Forward, resume PDF, footer,
SEO/social previews, visitor counter.
Out of scope: Topmate/LinkedIn/GitHub internals (link integrity only), Web3Forms delivery
internals (contract + fallback only; no spam submissions), employer-confidential data.

## 2. Test types & coverage

| # | Type | What is checked | Method |
|---|---|---|---|
| 1 | Smoke | Page loads, 200, HTTPS/HSTS | Automated |
| 2 | Functional | Single-page section order (Quality Lab last), no subpage views/back buttons/teasers, top-nav section anchors, old subpage deep links + old anchors landing right, browser Back/Forward, Experience expandable cards (Salesforce open; Amazon/Apna/Gigamon collapsed; Amazon case study inside), Projects top 3 click-to-expand cards + More info (CLI + All GitHub expandable cards), Test Lab 4 checks + Run, Ask chips, resume link | Automated + browser |
| 3 | Content / regression | Metrics (1,370+, 33%→88%, 80%→90%), B.Tech 2018–2022, no "Alexa", no phone number | Automated |
| 4 | Accessibility (WCAG 2.2 AA) | lang, single h1, heading order across the page, alt text, accessible names, labels, autocomplete, aria-pressed, focus-visible, reduced-motion, zoom allowed, skip link, landmarks, live regions, no positive tabindex, contrast ≥4.5:1 (6 colour pairs), tap targets ≥44px incl. nav/path buttons and disclosure controls, aria-expanded/aria-controls, keyboard operation, no-JS/print detail availability | Automated static + browser + manual AT |
| 5 | SEO / social | Title, description, Open Graph, Twitter card, canonical, robots.txt, sitemap.xml, og:image loads | Automated |
| 6 | Performance | HTML/CSS budgets, median load time (3 runs), cache headers, font preconnect/swap, PDF size | Automated |
| 7 | Security | CSP, nosniff, Referrer-Policy, clickjacking, mixed content, rel=noopener, HTTPS form, honeypot, key present (never logged) | Automated |
| 8 | Form / API contract | Required fields, fallbacks (Gmail/mailto/copy), toast/status, failure handling, no fake success | Automated static + manual submit |
| 9 | Responsive | Viewport, breakpoints, no horizontal overflow anywhere on the page (desktop + mobile), expandable-card/Projects reflow, sticky nav fit | Automated + browser device matrix |
| 10 | Compatibility | HTML5 doctype, UTF-8, no obsolete tags; browser matrix below | Automated + manual |
| 11 | Error handling | Unknown path → 404, assets load | Automated |
| 12 | Link integrity | Every external HTTPS link reachable (bot walls = WARN, verified manually) | Automated |
| 13 | Usability / exploratory | First-5-seconds clarity, one main action, recruiter vs mentee paths, charter-based sessions | Manual |
| 14 | Visual regression | Desktop/mobile screenshots per release, logo cut-off, card alignment, email wrap | Manual |
| 15 | Load / soak | Static CDN page; verify cache HIT + repeat-load timing; no origin to saturate | Automated timing |
| 16 | i18n / localisation | English copy, IST clock, ₹/date formats, no broken glyphs (× not ✕) | Manual + content checks |

## 3. Edge cases (must-cover)

- Keyboard only: tab order, visible focus, skip link, section navigation, Test Lab operable, form completable, Esc/close paths.
- Navigation: top nav, Start cards and footer scroll to the right section on the one page; scrollspy marks the section being read; browser Back/Forward behave; old subpage deep links (#/quality, #/experience, #/test-lab etc.) and old anchors (#lab, #quality, #experience) land on the right section; no Back-to-main or subpage buttons anywhere.
- Screen reader (VoiceOver iOS/macOS, NVDA): headings list, logo headings announced, verdict live region, toast announced.
- 200% zoom / 320px width: no horizontal scroll, sticky bar does not cover content, email does not wrap mid-address.
- Reduced motion ON: no count-ups/reveals blocking content; content visible without animation.
- JavaScript disabled/blocked: core content, resume, email, Topmate links still usable.
- Slow 3G / offline after load: fonts swap, no layout explosion, form failure shows Gmail/mailto/copy fallback with typed text preserved.
- Form abuse: empty submit, invalid email/phone, 5,000-char question, emoji/Unicode/Telugu text, double-submit, bot honeypot filled.
- Double-tap / rapid clicks on Run, chips, hat buttons: state stays consistent (progress 0/4 → 4/4, banner only at 4/4).
- Broken third parties: Web3Forms down, visitor-counter down, Google Fonts down, Topmate/LinkedIn bot walls — page must degrade, not blank.
- Long content: long names, long URLs in cards; small screens in landscape; iOS Safari 100vh/sticky quirks.
- Privacy: phone never published, form key is a public client key, no secrets in repo or reports.
- SEO edge: link shared to LinkedIn/WhatsApp/X shows og:image card; old Muse share link may lag Vercel.

## 4. Environments / matrix

Browsers: Chrome, Safari (iOS + macOS), Firefox, Edge, Samsung Internet.
Devices: iPhone (390×844), Android (360×800), tablet (768×1024), laptop (1280×800), desktop (1920×1080).
Network: Wi-Fi, Fast 3G throttle, offline-after-load. Assistive: VoiceOver, NVDA, keyboard-only, 200% zoom.

## 5. Entry / exit criteria

Entry: build deployed to Vercel production alias; resume PDF + og:image assets live.
Exit: 0 FAIL in automated suite; every WARN explained (bot wall vs real defect);
accessibility defects fixed or logged with severity; results + coverage published on the page and GitHub.

## 6. Defect severity

S1 Blocker: page/form/resume broken. S2 Major: a11y barrier, wrong metric, dead primary link.
S3 Minor: missing header/canonical, polish. S4 Cosmetic. Bot-wall 403s are WARN until manually verified.

## 7. How to run

```bash
python3 tests/run_tests.py            # stdlib only, no installs
python3 tests/run_tests.py --base https://nagaraju-gandu-portfolio.vercel.app
```
Writes `reports/results.json` + `reports/RESULTS.md`; exit code 1 on any FAIL (CI-ready).

## 8. Risks & honest limits

Static checks cannot prove screen-reader experience or visual quality — manual AT/visual passes remain.
External sites may bot-block automated link checks (Topmate 403) while working for humans.
Form delivery is verified by labelled manual submissions, not by spamming the inbox from CI.
