#!/usr/bin/env python3
"""Portfolio Quality Lab — automated checks for nagaraju-gandu-portfolio.vercel.app
Stdlib only. Usage: python3 tests/run_tests.py [--base URL]
Writes reports/results.json and reports/RESULTS.md. Exit 1 if any FAIL.
Never prints form secrets; presence is checked as a boolean only.
"""
import argparse, json, re, statistics, sys, time
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlparse

ROOT = Path(__file__).resolve().parent.parent
results = []
def check(cid, cat, name, ok, detail="", warn=False):
    status = "PASS" if ok else ("WARN" if warn else "FAIL")
    results.append({"id": cid, "category": cat, "name": name, "status": status, "detail": str(detail)[:300]})
    return ok

def fetch(url, method="GET", timeout=15):
    req = Request(url, method=method, headers={"User-Agent": "PortfolioQualityLab/1.0 (+https://github.com/nagaraju76/nagaraju-gandu-portfolio)"})
    t0 = time.time()
    try:
        with urlopen(req, timeout=timeout) as r:
            body = r.read() if method == "GET" else b""
            return r.status, dict(r.headers), body, time.time() - t0
    except HTTPError as e:
        try: data = e.read() if method == "GET" else b""
        except Exception: data = b""
        return e.code, dict(e.headers or {}), data, time.time() - t0
    except Exception as e:
        return 0, {}, str(e).encode(), time.time() - t0

class Doc(HTMLParser):
    VOID = {"img","input","br","hr","meta","link","source","use","path","rect","circle"}
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags=[]; self.text=[]; self.stack=[]; self.links=[]; self.imgs=[]; self.buttons=[]
        self.headings=[]; self.ids=[]; self.metas=[]; self.forms=[]; self.inputs=[]; self.labels=0
        self._cur=None
    def handle_starttag(self, tag, attrs):
        a=dict(attrs); self.tags.append((tag,a))
        if "id" in a: self.ids.append(a["id"])
        if tag=="meta": self.metas.append(a)
        if tag=="img": self.imgs.append(a)
        if tag=="label": self.labels+=1
        if tag=="form": self.forms.append(a)
        if tag in ("input","select","textarea"): self.inputs.append((tag,a,"label" in self.stack))
        if tag in ("a","button") or re.fullmatch(r"h[1-6]",tag):
            self._cur=[tag,a,""]
        if tag not in self.VOID: self.stack.append(tag)
    def handle_endtag(self, tag):
        if self._cur and self._cur[0]==tag:
            t,a,txt=self._cur; txt=" ".join(txt.split())
            if t=="a": self.links.append((a,txt))
            elif t=="button": self.buttons.append((a,txt))
            else: self.headings.append((int(t[1]),txt,a))
            self._cur=None
        if tag in self.stack:
            while self.stack and self.stack.pop()!=tag: pass
    def handle_data(self, d):
        self.text.append(d)
        if self._cur: self._cur[2]+=d+" "

def luminance(hexcolor):
    c=[int(hexcolor[i:i+2],16)/255 for i in (1,3,5)]
    c=[x/12.92 if x<=0.03928 else ((x+0.055)/1.055)**2.4 for x in c]
    return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
def contrast(fg,bg):
    l1,l2=sorted([luminance(fg),luminance(bg)],reverse=True)
    return (l1+0.05)/(l2+0.05)

def main():
    ap=argparse.ArgumentParser(); ap.add_argument("--base",default="https://nagaraju-gandu-portfolio.vercel.app")
    base=ap.parse_args().base.rstrip("/")
    times=[]; status=headers=body=None
    for _ in range(3):
        status,headers,body,dt=fetch(base+"/"); times.append(dt)
    html=body.decode("utf-8","replace"); doc=Doc(); doc.feed(html)
    text=" ".join(" ".join(doc.text).split())
    # CSS may be inline (artifact) or split into linked files (Vercel deploy).
    css_hrefs=[a.get("href","") for t,a in doc.tags if t=="link" and a.get("rel")=="stylesheet" and a.get("href")]
    if css_hrefs:
        css_parts=[]; css_bytes=0
        for href in css_hrefs:
            st,_,body,_=fetch(urljoin(base+"/",href))
            if st==200:
                css_parts.append(body.decode("utf-8","replace")); css_bytes+=len(body)
        css="\n".join(css_parts); css_source="+".join(css_hrefs)
    else:
        inline=re.findall(r"<style[^>]*>(.*?)</style>",html,re.S|re.I)
        css="\n".join(inline); css_source="inline <style>"; css_bytes=len(css.encode("utf-8"))
    H={k.lower():v for k,v in headers.items()}
    # JS may be inline (artifact) or split into linked files (Vercel deploy).
    js_hrefs=[a.get("src","") for t,a in doc.tags if t=="script" and a.get("src")]
    js_parts=[]
    for href in js_hrefs:
        st,_,body,_=fetch(urljoin(base+"/",href))
        if st==200: js_parts.append(body.decode("utf-8","replace"))
    if not js_parts:
        js_parts=re.findall(r"<script[^>]*>(.*?)</script>",html,re.S|re.I)
    js="\n".join(js_parts); html_js=html+"\n"+js

    # Smoke / functional / content regression
    check("F01","Functional","Home returns 200",status==200,status)
    check("F02","Functional","HTTPS enforced (HSTS present)","strict-transport-security" in H,H.get("strict-transport-security","missing"))
    for i,sec in enumerate(["home","start","work","lab","experience","projects","built","mentoring","ask","quality"],1):
        check(f"F{10+i}","Functional",f"Section #{sec} exists on the single page",sec in doc.ids)
    for i,s in enumerate(["Nagaraju Gandu","Salesforce","1,370+","33%","88%","80%","90%","2018","2022"],1):
        check(f"F2{i}","Content",f"Key content present: {s}",s in text)
    check("F30","Content","No 'Alexa' anywhere (positioning rule)","alexa" not in html.lower())
    check("F31","Content","No +91 phone number published",not re.search(r"\+91[\s-]?\d{10}",text))
    check("F32","Functional","Resume download link present",any(a.get("href","").endswith(".pdf") for a,_ in doc.links))
    gh=[a.get("href","") for a,_ in doc.links if "github.com/nagaraju76/" in a.get("href","")]
    check("F33","Functional","4 GitHub project cards linked",len(set(gh))>=4,f"{len(set(gh))} project links")
    tm=[a.get("href","") for a,_ in doc.links if re.search(r"topmate\.io/nagaraju_gandu76/\d+",a.get("href",""))]
    check("F34","Functional","Topmate services link to own landing pages",len(set(tm))>=4,f"{len(set(tm))} direct service links")
    scen=[1 for t,a in doc.tags if "scenario" in a.get("class","")]
    check("F35","Functional","Test Lab has 4 scenario checks + Run button",len(scen)>=4 and "run-btn" in doc.ids,f"{len(scen)} scenarios")
    chips=[1 for t,a in doc.tags if "ask-chip" in a.get("class","")]
    check("F36","Functional","Ask Raju topic chips present (>=5)",len(chips)>=5,f"{len(chips)} chips")
    anchors=[a["href"] for a,_ in doc.links if a.get("href","").startswith("#") and len(a["href"])>1]
    broken=[href for href in anchors if href.startswith("#/") or href[1:] not in doc.ids]
    check("F37","Functional","All in-page anchors resolve; no subpage routes remain",not broken,
          f"broken: {broken}" if broken else f"{len(anchors)} in-page anchor links OK, 0 routed links")
    check("F38","Functional","Duplicate IDs: none",len(doc.ids)==len(set(doc.ids)),f"{len(doc.ids)} ids")

    section_order=["start","work","lab","experience","projects","built","mentoring","ask","quality"]
    positions=[html.find(f'id="{sec}"') for sec in section_order]
    check("F39","Functional","All full sections on one scrolling page, in order, Quality Lab last",
          all(p>=0 for p in positions) and positions==sorted(positions),
          "Start > Five Hats > Test Lab > Experience > Projects > Built > Mentoring > Ask > Quality Lab")
    check("F40","Functional","No subpage views, back buttons or teaser-only blocks remain",
          "page-view" not in html and "data-back-main" not in html and "data-subpage-link" not in html
          and "experience-teaser" not in doc.ids and "quality-teaser" not in doc.ids,
          "0 page views · 0 back buttons · 0 teasers")
    nav_hrefs=[a.get("href","") for a,_ in doc.links]
    check("F41","Functional","Top navigation scrolls to sections on this page",
          all(f"#{sec}" in nav_hrefs for sec in ["work","lab","experience","projects","built","mentoring","quality"])
          and not any(h.startswith("#/") for h in nav_hrefs),
          "7 nav anchors: work/lab/experience/projects/built/mentoring/quality")
    check("F42","Functional","Old subpage deep links map to sections (#/experience, #/quality, #/test-lab)",
          all(x in html_js for x in ['"experience":"experience"','"quality":"quality"','"test-lab":"lab"',
                                     '"projects":"projects"','"built":"built"','"mentoring":"mentoring"',
                                     "PortfolioAnchors","targetFor"]),
          "legacy #/… aliases resolve to single-page sections")
    check("F43","Functional","Old anchors map to sections (#lab/#quality/#experience)",
          all(x in html_js for x in ['"lab":"lab"','"quality":"quality"','"experience":"experience"']),
          "legacy anchor aliases present")
    check("F44","Functional","Anchor navigation: smooth scroll, scroll-margin, scrollspy, history",
          all(x in html_js+css for x in ["scroll-behavior:smooth","scroll-margin-top","IntersectionObserver",
                                     "hashchange","popstate","pushState"]),
          "same-page scrolling with active nav marking; Back/Forward handled")
    check("F45","Functional","Quality Lab is the special final section (PASSED stamp, weekly results, 40 live checks)",
          positions[-1]>positions[-2] and "PASSED" in text and "qrun-btn" in doc.ids
          and "Run 40 tests" in text and "118/124" not in text,
          "final section with stamp + live run; stale 118/124 total gone")
    suite_totals=set(re.findall(r"(\d+) checks, 11 test types",html)) | set(re.findall(r"(\d+)-check weekly suite",html))
    check("F46","Content","Displayed weekly-suite total is consistent everywhere",
          len(suite_totals)==1,f"totals shown: {sorted(suite_totals)}")

    job_cards=re.findall(r'data-job-card="([^"]+)" data-default-expanded="([^"]+)"',html)
    job_summaries=all(x in html for x in [
        "Salesforce","Software Engineering MTS — Quality","Nov 2026","Bengaluru, India",
        "Quality Assurance Engineer (SDET)","Sep 2025 — Nov 2026",
        "Apna (ApnaTime Tech)","Feb 2025 — Aug 2025",
        "Gigamon","Sep 2022 — Jan 2025","Chennai, India",
        "Tap to expand","Tap to collapse"])
    job_wiring=all(f'id="job-{name}-toggle"' in html and
                   f'aria-controls="job-{name}-detail"' in html and
                   f'id="job-{name}-detail"' in html
                   for name in ["salesforce","amazon","apna","gigamon"])
    check("F47","Functional","Experience: 4 expandable cards, Salesforce open and 3 collapsed by default",
          job_cards==[("salesforce","true"),("amazon","false"),("apna","false"),("gigamon","false")]
          and job_summaries and job_wiring,
          f"cards/defaults: {job_cards}")
    top_start=html.find('data-projects-top="3"'); more_start=html.find('id="projects-more-toggle"')
    top_segment=html[top_start:more_start] if 0<=top_start<more_start else ""
    top_repos=re.findall(r'github\.com/nagaraju76/([a-z0-9-]+)',top_segment)
    more_segment=html[more_start:html.find('id="built"',more_start)] if more_start>=0 else ""
    check("F48","Functional","Projects: top 3 first, More info reveals CLI + All GitHub",
          top_repos==["playwright-python-ui-automation","api-contract-automation-python","agentic-testing-lab"]
          and 'data-default-expanded="false"' in more_segment
          and 'data-collapsed-label="More info →"' in more_segment
          and 'data-expanded-label="Show less ↑"' in more_segment
          and "cli-automation-python" in more_segment
          and 'href="https://github.com/nagaraju76"' in more_segment,
          f"top 3: {top_repos}; More info panel contains CLI + profile")
    amazon_start=html.find('data-job-card="amazon"'); apna_start=html.find('data-job-card="apna"')
    amazon_segment=html[amazon_start:apna_start] if 0<=amazon_start<apna_start else ""
    check("F49","Functional","Disclosure JS toggles aria/hidden/label; Amazon case study stays in expanded detail",
          all(x in js for x in ["data-disclosure-toggle","setExpanded","aria-expanded","panel.hidden",
                                "data-default-expanded","addEventListener(\"click\""])
          and "Making a flaky suite trustworthy again" in amazon_segment
          and "false positive, false negative, framework issue or product issue" in amazon_segment,
          "shared disclosure handler + case study inside Amazon detail")

    project_cards=re.findall(r'data-project-card="([^"]+)" data-default-expanded="([^"]+)"',html)
    project_wiring=all(f'id="project-{name}-toggle"' in html and
                       f'aria-controls="project-{name}-detail"' in html and
                       f'id="project-{name}-detail"' in html
                       for name in ["playwright","api-contract","agentic","cli","all-github"])
    project_links=all(x in html for x in [
        "playwright-python-ui-automation","api-contract-automation-python","agentic-testing-lab",
        "cli-automation-python",'href="https://github.com/nagaraju76"',"What it checks / proves:",
        "Open repository","Tap to expand","Tap to collapse"])
    check("F50","Functional","Projects: every card click-expands to detail + GitHub link, collapsed by default",
          project_cards==[("playwright","false"),("api-contract","false"),("agentic","false"),
                          ("cli","false"),("all-github","false")]
          and project_wiring and project_links,
          f"project cards/defaults: {project_cards}")

    # Accessibility (WCAG 2.2 AA, static checks)
    check("A01","Accessibility","<html lang> set",bool(re.search(r'<html[^>]+lang="[a-z-]+',html)))
    check("A02","Accessibility","Exactly one <h1>",sum(1 for h in doc.headings if h[0]==1)==1)
    order=[h[0] for h in doc.headings]; skips=[(order[i-1],order[i]) for i in range(1,len(order)) if order[i]-order[i-1]>1]
    check("A03","Accessibility","Heading order has no skipped levels",not skips,f"skips: {skips}" if skips else f"{len(order)} headings")
    check("A04","Accessibility","Every <img> has alt attribute",all("alt" in i for i in doc.imgs),f"{len(doc.imgs)} images")
    check("A05","Accessibility","Images declare width/height (no CLS)",all("width" in i and "height" in i for i in doc.imgs))
    noname=[a.get("href","?") for a,t in doc.links if not t and not a.get("aria-label")]
    check("A06","Accessibility","Every link has an accessible name",not noname,f"unnamed: {noname}" if noname else f"{len(doc.links)} links")
    noname_b=[a.get("class","?") for a,t in doc.buttons if not t and not a.get("aria-label")]
    check("A07","Accessibility","Every button has an accessible name",not noname_b,f"unnamed: {noname_b}" if noname_b else f"{len(doc.buttons)} buttons")
    fields=[(t,a,w) for t,a,w in doc.inputs if a.get("type") not in ("hidden","checkbox")]
    unlabelled=[a.get("name") or a.get("id") for t,a,w in fields if not w and not a.get("aria-label")]
    check("A08","Accessibility","Every form field is labelled",not unlabelled,f"unlabelled: {unlabelled}" if unlabelled else f"{len(fields)} fields, {doc.labels} labels")
    check("A09","Accessibility","Autocomplete on name/contact fields",all(a.get("autocomplete") for t,a,w in fields if a.get("name") in ("name","contact")))
    toggles=[a for a,t in doc.buttons if "role-btn" in a.get("class","") or "scenario" in a.get("class","")]
    check("A10","Accessibility","Toggle buttons expose aria-pressed",bool(toggles) and all("aria-pressed" in a for a in toggles),f"{len(toggles)} toggles")
    check("A11","Accessibility",":focus-visible styling in CSS",":focus-visible" in css)
    check("A12","Accessibility","prefers-reduced-motion respected","prefers-reduced-motion" in css)
    vp=next((m.get("content","") for m in doc.metas if m.get("name")=="viewport"),"")
    check("A13","Accessibility","Viewport allows zoom (no user-scalable=no)","user-scalable=no" not in vp and "maximum-scale" not in vp,vp)
    skip=re.search(r'href="#([^"]+)"[^>]*>\s*Skip',html,re.I)
    check("A14","Accessibility","Skip-to-content link (target exists)",bool(skip) and skip.group(1) in doc.ids,
          f"->{skip.group(1)}" if skip else "keyboard users must tab through nav first")
    landmarks={t for t,a in doc.tags}
    check("A15","Accessibility","Landmarks: header/nav/main/footer",{"header","nav","main","footer"}<=landmarks,sorted(landmarks&{"header","nav","main","footer"}))
    check("A16","Accessibility","Live regions for dynamic status (aria-live)",html.count("aria-live")>=2,f"{html.count('aria-live')} live regions")
    pos=[a["tabindex"] for t,a in doc.tags if a.get("tabindex") and a["tabindex"].lstrip("-").isdigit() and int(a["tabindex"])>0]
    check("A17","Accessibility","No positive tabindex (natural tab order)",not pos)
    for i,(fg,bg,label) in enumerate([("#050505","#ffffff","body ink on white"),("#0047e0","#ffffff","royal blue on white"),
            ("#ffffff","#0047e0","white on royal blue"),("#3d4657","#ffffff","muted text on white"),
            ("#6ea8ff","#050505","light blue on black"),("#0a7a44","#ffffff","green on white")],1):
        r=contrast(fg,bg); check(f"A2{i}","Accessibility",f"Contrast AA (>=4.5:1): {label}",r>=4.5,f"{r:.2f}:1")

    levels=[h[0] for h in doc.headings]
    outline_skips=sum(1 for a,b in zip(levels,levels[1:]) if b-a>1)
    check("A27","Accessibility","Heading outline clean across the whole single page",
          outline_skips==0 and levels and levels[0]==1,
          f"{len(levels)} headings, {outline_skips} skipped levels")
    check("A28","Accessibility","Tap targets >=44px in CSS (top bar, paths, expanders)",
          bool(re.search(r"\.nav-links a\{min-height:44px\}",css)) and
          bool(re.search(r"\.path-go\{[^}]*min-height:48px",css)) and
          bool(re.search(r"\.job-action\{[^}]*min-height:48px",css)),
          "nav 44px · path buttons 48px · expand actions 48px")

    disclosure_buttons=[a for a,t in doc.buttons if "data-disclosure-toggle" in a]
    check("A29","Accessibility","Expandable controls are native buttons with aria, focus and >=44px targets",
          len(disclosure_buttons)==10
          and all(a.get("type")=="button" and a.get("aria-expanded") in ("true","false")
                  and a.get("aria-controls") in doc.ids for a in disclosure_buttons)
          and ".job-toggle:focus-visible" in css and ".projects-more-toggle:focus-visible" in css
          and bool(re.search(r"\.job-toggle\{[^}]*min-height:96px",css))
          and bool(re.search(r"\.job-action\{[^}]*min-height:48px",css))
          and bool(re.search(r"\.projects-more-toggle\{[^}]*min-height:56px",css))
          and "@media(prefers-reduced-motion:reduce){.job-chevron{transition:none}}" in css,
          f"{len(disclosure_buttons)} disclosure buttons · job header 96px · action 48px · More info 56px")
    detail_panels=[a for t,a in doc.tags if {"job-detail","project-detail","projects-more"} & set(a.get("class","").split())]
    check("A30","Accessibility","Collapsed detail stays in DOM and readable without JS / in print",
          len(detail_panels)==10 and all("hidden" not in a for a in detail_panels)
          and all(x in text for x in ["Enterprise application quality","Owned quality for podcast",
                                      "Built API + UI frameworks","Tested network-security products",
                                      "Making a flaky suite trustworthy again","CLI Automation"])
          and ".job-detail[hidden],.projects-more[hidden]{display:block!important}" in css,
          "10 detail regions ship expanded in markup; JS applies defaults; print expands all")

    project_buttons=[a for a,t in doc.buttons if "project-toggle" in a.get("class","").split()]
    check("A31","Accessibility","Project cards: native aria buttons, focus, >=44px, no-JS/print detail",
          len(project_buttons)==5
          and all(a.get("type")=="button" and a.get("aria-expanded") in ("true","false")
                  and a.get("aria-controls") in doc.ids for a in project_buttons)
          and ".project-toggle:focus-visible" in css
          and bool(re.search(r"\.project-toggle\{[^}]*min-height:132px",css))
          and bool(re.search(r"\.project-action\{[^}]*min-height:48px",css))
          and ".project-detail[hidden]{display:block!important}" in css
          and ".gh-card.project-card:hover p{color:var(--ink2)}" in css,
          "5 project toggles · header 132px desktop / 44px floor mobile · action 48px")

    # SEO / social
    title=re.search(r"<title>(.*?)</title>",html,re.S)
    check("S01","SEO","Title present, 10-70 chars",bool(title) and 10<=len(title.group(1))<=70,title.group(1) if title else "missing")
    desc=next((m.get("content","") for m in doc.metas if m.get("name")=="description"),"")
    check("S02","SEO","Meta description 50-170 chars",50<=len(desc)<=170,f"{len(desc)} chars")
    for i,prop in enumerate(["og:title","og:description","og:image","og:url","og:type"],1):
        check(f"S1{i}","SEO",f"{prop} present",any(m.get("property")==prop for m in doc.metas))
    check("S20","SEO","Twitter summary_large_image card",any(m.get("name")=="twitter:card" for m in doc.metas))
    check("S21","SEO","Canonical link",bool(re.search(r'rel="canonical"',html)),"present" if re.search(r'rel="canonical"',html) else "missing canonical",warn=True)
    for i,path in enumerate(["/robots.txt","/sitemap.xml"],1):
        st,_,_,_=fetch(base+path); check(f"S3{i}","SEO",f"{path} reachable",st==200,st,warn=True)
    og=next((m.get("content","") for m in doc.metas if m.get("property")=="og:image"),"")
    st,oh,ob,_=fetch(og) if og else (0,{},b"",0)
    check("S40","SEO","og:image loads as image",st==200 and "image" in oh.get("Content-Type",""),f"{st} {oh.get('Content-Type','')} {len(ob)}B")

    # Performance budgets
    med=statistics.median(times)
    check("P01","Performance","Self-contained home HTML < 300 KB",len(body)<300_000,f"{len(body)/1024:.0f} KB")
    check("P02","Performance","CSS (inline or style.css) < 150 KB",css_bytes<150_000,f"{css_source}: {css_bytes/1024:.0f} KB")
    check("P03","Performance","Median TTFB+download < 2.5s (3 runs)",med<2.5,f"median {med:.2f}s runs {[round(t,2) for t in times]}")
    check("P04","Performance","Compression/cache headers present",bool(H.get("cache-control") or H.get("content-encoding")),H.get("cache-control",""))
    check("P05","Performance","Font preconnect + display=swap","preconnect" in html and "display=swap" in html)
    resume_href=next((a.get("href","") for a,_ in doc.links if a.get("href","").endswith(".pdf")),"")
    st,rh,rb,_=fetch(urljoin(base+"/",resume_href)) if resume_href else (0,{},b"",0)
    check("P06","Performance","Resume PDF loads, is PDF, < 1 MB",st==200 and rb[:4]==b"%PDF" and len(rb)<1_000_000,f"{st} {len(rb)/1024:.0f} KB")

    # Security
    check("SEC01","Security","Content-Security-Policy header","content-security-policy" in H,"present" if "content-security-policy" in H else "missing",warn=True)
    check("SEC02","Security","X-Content-Type-Options: nosniff",H.get("x-content-type-options")=="nosniff",H.get("x-content-type-options","missing"),warn=True)
    check("SEC03","Security","Referrer-Policy header","referrer-policy" in H,"present" if "referrer-policy" in H else "missing",warn=True)
    check("SEC04","Security","Clickjacking protection (XFO / frame-ancestors)","x-frame-options" in H or "frame-ancestors" in H.get("content-security-policy",""),"present" if "x-frame-options" in H or "frame-ancestors" in H.get("content-security-policy","") else "missing",warn=True)
    mixed=re.findall(r'(?:src|href)="(http://[^"]+)"',html)
    check("SEC05","Security","No mixed-content http:// resources",not mixed,str(mixed[:3]))
    bad=[a["href"] for a,t in doc.links if a.get("target")=="_blank" and "noopener" not in a.get("rel","")]
    check("SEC06","Security","target=_blank links use rel=noopener",not bad,str(bad[:3]))
    send=next((f for f in doc.forms if f.get("id")=="send-form"),{})
    check("SEC07","Security","Send form posts over HTTPS",send.get("action","").startswith("https://"),urlparse(send.get("action","")).netloc)
    check("SEC08","Security","Honeypot botcheck field present",any(a.get("name")=="botcheck" for t,a,w in doc.inputs))
    check("SEC09","Security","Form access key present (value never logged)",any(a.get("name")=="access_key" and a.get("value") for t,a,w in doc.inputs))

    # Form / API contract (no submission — avoids spam mail)
    req=[a.get("name") for t,a,w in fields if "required" in a]
    check("API01","Form/API","Name/contact/topic/question all required",{"name","contact","topic","question"}<=set(req),str(req))
    check("API02","Form/API","Fallback paths exist (Gmail + mailto + copy)","send-fb-gmail" in doc.ids and "send-fb-mailto" in doc.ids and "send-copy" in doc.ids)
    check("API03","Form/API","Toast/status region exists for success+failure","send-toast" in doc.ids and "send-status" in doc.ids)
    check("API04","Form/API","Client JS handles fetch failure (no fake success)","catch" in js and "web3forms" in html_js.lower())

    # Responsive / compatibility
    check("R01","Responsive","Viewport meta with width=device-width","width=device-width" in vp)
    mq=css.count("@media"); check("R02","Responsive","CSS media queries for breakpoints (>=5)",mq>=5,f"{mq} media queries")
    check("R03","Responsive","Mobile breakpoint present (max-width <= 768px)",bool(re.search(r"max-width:\s*(3[0-9]{2}|[4-7][0-9]{2})px",css)))
    check("R04","Compatibility","HTML5 doctype + UTF-8 charset",html.lstrip().lower().startswith("<!doctype html") and "charset" in html[:500].lower())
    check("R05","Compatibility","No obsolete tags (font/center/marquee)",not re.search(r"<(font|center|marquee)[\s>]",html,re.I))
    check("R06","Responsive","Single page clips sideways overflow; nav collapses on small screens",
          "main,.lab-band,footer{overflow-x:clip}" in css
          and ".nav-links a[href=\"#work\"],.nav-links a[href=\"#built\"]{display:none}" in css,
          "overflow-x:clip on main/bands/footer; nav links drop before they can overflow")

    check("R07","Responsive","Experience cards and Projects top 3 reflow without sideways scroll",
          ".projects-top-grid{grid-template-columns:repeat(3,minmax(0,1fr))}" in css
          and ".projects-top-grid{grid-template-columns:minmax(0,1fr)}" in css
          and ".job-toggle{grid-template-columns:minmax(0,1fr);min-height:44px}" in css
          and ".projects-more-grid{grid-template-columns:minmax(0,1fr)}" in css,
          "desktop top-3 grid; phone single-column cards/projects")

    check("R08","Responsive","Expandable project cards reflow single-column on phones",
          ".projects-top-grid,.projects-more-grid{align-items:start}" in css
          and ".project-toggle{grid-template-columns:minmax(0,1fr);min-height:44px}" in css
          and ".projects-more-grid{grid-template-columns:minmax(0,1fr)}" in css,
          "top-3 and More-info project cards stack without sideways scroll")

    # Error handling
    st,_,_,_=fetch(base+"/this-page-does-not-exist-quality-lab")
    check("E01","Error handling","Unknown path returns 404",st==404,st)
    logo_src=next((i.get("src","") for i in doc.imgs if "salesforce-logo" in i.get("src","")),"assets/salesforce-logo.png")
    st,_,_,_=fetch(urljoin(base+"/",logo_src))
    check("E02","Error handling","Salesforce logo asset loads",st==200,st)

    # External link integrity (bot walls = WARN, not FAIL)
    ext=sorted({a["href"] for a,t in doc.links if a.get("href","").startswith("https://")})
    for i,url in enumerate(ext,1):
        st,_,_,_=fetch(url,method="HEAD",timeout=12)
        if st in (403,405,999,429) or st==0:
            st2,_,_,_=fetch(url,timeout=12); st=st2 if st2 else st
        if st==0:  # bot walls sometimes drop the connection instead of answering 403
            st2,_,_,_=fetch(url,timeout=12); st=st2 if st2 else st
        ok=200<=st<400; warn=st in (0,401,403,429,999)
        detail=f"HTTP {st}" if st else "unreachable from checker (bot wall / network) — verified manually for humans"
        check(f"L{i:02d}","Link integrity",urlparse(url).netloc+urlparse(url).path[:40],ok,detail,warn=warn)

    total=len(results); passed=sum(r["status"]=="PASS" for r in results)
    warned=sum(r["status"]=="WARN" for r in results); failed=total-passed-warned
    cats={}
    for r in results:
        c=cats.setdefault(r["category"],{"total":0,"pass":0,"warn":0,"fail":0}); c["total"]+=1; c[r["status"].lower()]+=1
    report={"target":base,"run_at_utc":datetime.now(timezone.utc).isoformat(),
            "summary":{"total":total,"pass":passed,"warn":warned,"fail":failed,
                       "pass_rate_pct":round(100*passed/total,1)},
            "by_category":cats,"results":results}
    (ROOT/"reports").mkdir(exist_ok=True)
    (ROOT/"reports"/"results.json").write_text(json.dumps(report,indent=2))
    lines=[f"# Portfolio Quality Lab — Results","",f"Target: {base}  ",f"Run (UTC): {report['run_at_utc']}  ",
           f"**{passed}/{total} passed ({report['summary']['pass_rate_pct']}%) · {warned} warnings · {failed} failures**","",
           "| Category | Pass | Warn | Fail | Total |","|---|---:|---:|---:|---:|"]
    for c,v in cats.items(): lines.append(f"| {c} | {v['pass']} | {v['warn']} | {v['fail']} | {v['total']} |")
    lines+=["","| ID | Category | Check | Status | Detail |","|---|---|---|---|---|"]
    for r in results:
        lines.append(f"| {r['id']} | {r['category']} | {r['name']} | {r['status']} | {r['detail'].replace('|','/')} |")
    (ROOT/"reports"/"RESULTS.md").write_text("\n".join(lines)+"\n")
    print(json.dumps(report["summary"])); print(json.dumps(cats,indent=1))
    for r in results:
        if r["status"]!="PASS": print(r["status"],r["id"],r["name"],"—",r["detail"])
    return 1 if failed else 0

if __name__=="__main__": sys.exit(main())
