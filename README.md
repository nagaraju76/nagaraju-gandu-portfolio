# Nagaraju Gandu — Portfolio
SDET portfolio for Nagaraju Gandu (Salesforce MTS, ex-Amazon): experience, Four-Gate Test Lab, mentoring catalog, Ask Raju and contact.
Live: https://nagaraju-gandu-portfolio.vercel.app
## Run locally
Open `index.html`, or `python3 -m http.server 8000` then visit http://localhost:8000
## Highlights
- One single scrolling page: hero/evidence, Start here, How I work (Five Hats), Test Lab, Experience, Projects, Built, Mentoring, Ask Raju, Quality Lab last
- Top navigation scrolls to sections on the same page (scrollspy marks the section being read); old subpage deep links (#/experience, #/quality, #/test-lab …) and old anchors (#lab, #quality) still land on the right section
- Experience roles are expandable cards (Salesforce open by default); Projects shows top 3 click-to-expand cards + More info for CLI/All GitHub expandable cards
- Interactive Test Lab: API contract, flaky RCA, AI eval, release gate
- Quality Lab: 126-check weekly automated suite plus 40 live in-browser checks with timer pill and verdict
- Sticky section navigation + Email / LinkedIn / Book session; direct Topmate service links and public email
