# Portfolio Quality Lab — Results

Target: https://nagaraju-gandu-portfolio.vercel.app  
Run (UTC): 2027-01-01T03:34:28.827342+00:00  
**118/124 passed (95.2%) · 6 warnings · 0 failures**

| Category | Pass | Warn | Fail | Total |
|---|---:|---:|---:|---:|
| Functional | 28 | 0 | 0 | 28 |
| Content | 12 | 0 | 0 | 12 |
| Accessibility | 28 | 0 | 0 | 28 |
| SEO | 12 | 0 | 0 | 12 |
| Performance | 6 | 0 | 0 | 6 |
| Security | 9 | 0 | 0 | 9 |
| Form/API | 4 | 0 | 0 | 4 |
| Responsive | 6 | 0 | 0 | 6 |
| Compatibility | 2 | 0 | 0 | 2 |
| Error handling | 2 | 0 | 0 | 2 |
| Link integrity | 9 | 6 | 0 | 15 |

| ID | Category | Check | Status | Detail |
|---|---|---|---|---|
| F01 | Functional | Home returns 200 | PASS | 200 |
| F02 | Functional | HTTPS enforced (HSTS present) | PASS | max-age=63072000; includeSubDomains; preload |
| F11 | Functional | Section #home exists | PASS |  |
| F12 | Functional | Section #start exists | PASS |  |
| F13 | Functional | Section #work exists | PASS |  |
| F14 | Functional | Section #lab exists | PASS |  |
| F15 | Functional | Section #experience exists | PASS |  |
| F16 | Functional | Section #built exists | PASS |  |
| F17 | Functional | Section #mentoring exists | PASS |  |
| F18 | Functional | Section #ask exists | PASS |  |
| F21 | Content | Key content present: Nagaraju Gandu | PASS |  |
| F22 | Content | Key content present: Salesforce | PASS |  |
| F23 | Content | Key content present: 1,370+ | PASS |  |
| F24 | Content | Key content present: 33% | PASS |  |
| F25 | Content | Key content present: 88% | PASS |  |
| F26 | Content | Key content present: 80% | PASS |  |
| F27 | Content | Key content present: 90% | PASS |  |
| F28 | Content | Key content present: 2018 | PASS |  |
| F29 | Content | Key content present: 2022 | PASS |  |
| F30 | Content | No 'Alexa' anywhere (positioning rule) | PASS |  |
| F31 | Content | No +91 phone number published | PASS |  |
| F32 | Functional | Resume download link present | PASS |  |
| F33 | Functional | 4 GitHub project cards linked | PASS | 5 project links |
| F34 | Functional | Topmate services link to own landing pages | PASS | 5 direct service links |
| F35 | Functional | Test Lab has 4 scenario checks + Run button | PASS | 5 scenarios |
| F36 | Functional | Ask Raju topic chips present (>=5) | PASS | 10 chips |
| F37 | Functional | All hash routes and in-page anchors resolve | PASS | 111 route/anchor links OK |
| F38 | Functional | Duplicate IDs: none | PASS | 118 ids |
| F39 | Functional | Main + 6 subpage page views exist | PASS | ['main', 'experience', 'projects', 'test-lab', 'built', 'mentoring', 'quality'] |
| F40 | Functional | Deep-link route for every subpage is linked | PASS | experience/projects/test-lab/built/mentoring/quality |
| F41 | Functional | Back to main page: top + bottom on every subpage | PASS | 12 back buttons |
| F42 | Functional | Other-subpage buttons: all 6 on every subpage, top + bottom | PASS | 72 subpage buttons |
| F43 | Functional | Old anchors map to subpages (#lab/#quality/#experience) | PASS | legacy anchor aliases present |
| F44 | Functional | Deep link + browser Back + exact main-scroll restore wired | PASS | router/history/session return point present |
| F45 | Functional | Short main page has experience/Test Lab/built/quality teasers | PASS | top teaser blocks present |
| F46 | Content | Displayed weekly-suite total is consistent everywhere | PASS | totals shown: ['124'] |
| F47 | Functional | Experience: 4 expandable cards, Salesforce open and 3 collapsed by default | PASS | cards/defaults: [('salesforce', 'true'), ('amazon', 'false'), ('apna', 'false'), ('gigamon', 'false')] |
| F48 | Functional | Projects: top 3 first, More info reveals CLI + All GitHub | PASS | top 3: ['playwright-python-ui-automation', 'api-contract-automation-python', 'agentic-testing-lab']; More info panel contains CLI + profile |
| F49 | Functional | Disclosure JS toggles aria/hidden/label; Amazon case study stays in expanded detail | PASS | shared disclosure handler + case study inside Amazon detail |
| F50 | Functional | Projects: every card click-expands to detail + GitHub link, collapsed by default | PASS | project cards/defaults: [('playwright', 'false'), ('api-contract', 'false'), ('agentic', 'false'), ('cli', 'false'), ('all-github', 'false')] |
| A01 | Accessibility | <html lang> set | PASS |  |
| A02 | Accessibility | Exactly one <h1> | PASS |  |
| A03 | Accessibility | Heading order has no skipped levels | PASS | 40 headings |
| A04 | Accessibility | Every <img> has alt attribute | PASS | 2 images |
| A05 | Accessibility | Images declare width/height (no CLS) | PASS |  |
| A06 | Accessibility | Every link has an accessible name | PASS | 139 links |
| A07 | Accessibility | Every button has an accessible name | PASS | 41 buttons |
| A08 | Accessibility | Every form field is labelled | PASS | 5 fields, 4 labels |
| A09 | Accessibility | Autocomplete on name/contact fields | PASS |  |
| A10 | Accessibility | Toggle buttons expose aria-pressed | PASS | 9 toggles |
| A11 | Accessibility | :focus-visible styling in CSS | PASS |  |
| A12 | Accessibility | prefers-reduced-motion respected | PASS |  |
| A13 | Accessibility | Viewport allows zoom (no user-scalable=no) | PASS | width=device-width, initial-scale=1, viewport-fit=cover |
| A14 | Accessibility | Skip-to-content link (target exists) | PASS | ->main-content |
| A15 | Accessibility | Landmarks: header/nav/main/footer | PASS | ['footer', 'header', 'main', 'nav'] |
| A16 | Accessibility | Live regions for dynamic status (aria-live) | PASS | 8 live regions |
| A17 | Accessibility | No positive tabindex (natural tab order) | PASS |  |
| A21 | Accessibility | Contrast AA (>=4.5:1): body ink on white | PASS | 20.38:1 |
| A22 | Accessibility | Contrast AA (>=4.5:1): royal blue on white | PASS | 7.05:1 |
| A23 | Accessibility | Contrast AA (>=4.5:1): white on royal blue | PASS | 7.05:1 |
| A24 | Accessibility | Contrast AA (>=4.5:1): muted text on white | PASS | 9.49:1 |
| A25 | Accessibility | Contrast AA (>=4.5:1): light blue on black | PASS | 8.45:1 |
| A26 | Accessibility | Contrast AA (>=4.5:1): green on white | PASS | 5.41:1 |
| A27 | Accessibility | Heading outline clean on main and every subpage | PASS | main:13h/0skip experience:15h/0skip projects:7h/0skip test-lab:2h/0skip built:4h/0skip mentoring:3h/0skip quality:5h/0skip |
| A28 | Accessibility | Tap targets >=44px in CSS (top bar, Back, subpage buttons) | PASS | nav 44px · back 48px · subpage 44px |
| A29 | Accessibility | Expandable controls are native buttons with aria, focus and >=44px targets | PASS | 10 disclosure buttons · job header 96px · action 48px · More info 56px |
| A30 | Accessibility | Collapsed detail stays in DOM and readable without JS / in print | PASS | 10 detail regions ship expanded in markup; JS applies defaults; print expands all |
| A31 | Accessibility | Project cards: native aria buttons, focus, >=44px, no-JS/print detail | PASS | 5 project toggles · header 132px desktop / 44px floor mobile · action 48px |
| S01 | SEO | Title present, 10-70 chars | PASS | Nagaraju Gandu — SDET, Salesforce · Ex-Amazon |
| S02 | SEO | Meta description 50-170 chars | PASS | 145 chars |
| S11 | SEO | og:title present | PASS |  |
| S12 | SEO | og:description present | PASS |  |
| S13 | SEO | og:image present | PASS |  |
| S14 | SEO | og:url present | PASS |  |
| S15 | SEO | og:type present | PASS |  |
| S20 | SEO | Twitter summary_large_image card | PASS |  |
| S21 | SEO | Canonical link | PASS | present |
| S31 | SEO | /robots.txt reachable | PASS | 200 |
| S32 | SEO | /sitemap.xml reachable | PASS | 200 |
| S40 | SEO | og:image loads as image | PASS | 200 image/png 51972B |
| P01 | Performance | Self-contained home HTML < 300 KB | PASS | 36 KB |
| P02 | Performance | CSS (inline or style.css) < 150 KB | PASS | https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800;900&family=Public+Sans:wght@400;500;600;700;800&family=Newsreader:ital,opsz,wght@1,6..72,500;1,6..72,600&family=IBM+Plex+Mono:wght@400;500;600&display=swap+style.css+style-extra.css: 122 KB |
| P03 | Performance | Median TTFB+download < 2.5s (3 runs) | PASS | median 0.55s runs [0.7, 0.45, 0.55] |
| P04 | Performance | Compression/cache headers present | PASS | public, max-age=0, must-revalidate |
| P05 | Performance | Font preconnect + display=swap | PASS |  |
| P06 | Performance | Resume PDF loads, is PDF, < 1 MB | PASS | 200 8 KB |
| SEC01 | Security | Content-Security-Policy header | PASS | present |
| SEC02 | Security | X-Content-Type-Options: nosniff | PASS | nosniff |
| SEC03 | Security | Referrer-Policy header | PASS | present |
| SEC04 | Security | Clickjacking protection (XFO / frame-ancestors) | PASS | present |
| SEC05 | Security | No mixed-content http:// resources | PASS | [] |
| SEC06 | Security | target=_blank links use rel=noopener | PASS | [] |
| SEC07 | Security | Send form posts over HTTPS | PASS | api.web3forms.com |
| SEC08 | Security | Honeypot botcheck field present | PASS |  |
| SEC09 | Security | Form access key present (value never logged) | PASS |  |
| API01 | Form/API | Name/contact/topic/question all required | PASS | ['name', 'contact', 'topic', 'question'] |
| API02 | Form/API | Fallback paths exist (Gmail + mailto + copy) | PASS |  |
| API03 | Form/API | Toast/status region exists for success+failure | PASS |  |
| API04 | Form/API | Client JS handles fetch failure (no fake success) | PASS |  |
| R01 | Responsive | Viewport meta with width=device-width | PASS |  |
| R02 | Responsive | CSS media queries for breakpoints (>=5) | PASS | 71 media queries |
| R03 | Responsive | Mobile breakpoint present (max-width <= 768px) | PASS |  |
| R04 | Compatibility | HTML5 doctype + UTF-8 charset | PASS |  |
| R05 | Compatibility | No obsolete tags (font/center/marquee) | PASS |  |
| R06 | Responsive | Every page view clips sideways overflow; subpage nav wraps | PASS | page-view overflow-x:clip + wrapping subpage nav |
| R07 | Responsive | Experience cards and Projects top 3 reflow without sideways scroll | PASS | desktop top-3 grid; phone single-column cards/projects |
| R08 | Responsive | Expandable project cards reflow single-column on phones | PASS | top-3 and More-info project cards stack without sideways scroll |
| E01 | Error handling | Unknown path returns 404 | PASS | 404 |
| E02 | Error handling | Salesforce logo asset loads | PASS | 200 |
| L01 | Link integrity | github.com/nagaraju76 | PASS | HTTP 200 |
| L02 | Link integrity | github.com/nagaraju76/agentic-testing-lab | PASS | HTTP 200 |
| L03 | Link integrity | github.com/nagaraju76/api-contract-automation-pyth | PASS | HTTP 200 |
| L04 | Link integrity | github.com/nagaraju76/cli-automation-python | PASS | HTTP 200 |
| L05 | Link integrity | github.com/nagaraju76/nagaraju-gandu-portfolio/tre | PASS | HTTP 200 |
| L06 | Link integrity | github.com/nagaraju76/playwright-python-ui-automat | PASS | HTTP 200 |
| L07 | Link integrity | job-hunt-war-room-beta.vercel.app | PASS | HTTP 200 |
| L08 | Link integrity | linkedin.com/in/hi-this-is-nagaraju-gandu | PASS | HTTP 200 |
| L09 | Link integrity | mail.google.com/mail/ | PASS | HTTP 200 |
| L10 | Link integrity | topmate.io/nagaraju_gandu76 | WARN | HTTP 403 |
| L11 | Link integrity | topmate.io/nagaraju_gandu76/2410246 | WARN | HTTP 403 |
| L12 | Link integrity | topmate.io/nagaraju_gandu76/2410250 | WARN | HTTP 403 |
| L13 | Link integrity | topmate.io/nagaraju_gandu76/2411107 | WARN | HTTP 403 |
| L14 | Link integrity | topmate.io/nagaraju_gandu76/2486193 | WARN | HTTP 403 |
| L15 | Link integrity | topmate.io/nagaraju_gandu76/2494054 | WARN | HTTP 403 |
