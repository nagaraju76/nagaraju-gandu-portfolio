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
    css_status,css_headers,css_body,_=fetch(base+"/style.css"); css=css_body.decode("utf-8","replace")
    H={k.lower():v for k,v in headers.items()}

    # Smoke / functional / content regression
    check("F01","Functional","Home returns 200",status==200,status)
    check("F02","Functional","HTTPS enforced (HSTS present)","strict-transport-security" in H,H.get("strict-transport-security","missing"))
    for i,sec in enumerate(["home","start","work","lab","experience","built","mentoring","ask"],1):
        check(f"F1{i}","Functional",f"Section #{sec} exists",sec in doc.ids)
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
    anchors=[a["href"][1:] for a,_ in doc.links if a.get("href","").startswith("#") and len(a["href"])>1]
    broken=[x for x in anchors if x not in doc.ids]
    check("F37","Functional","All in-page anchors resolve",not broken,f"broken: {broken}" if broken else f"{len(anchors)} anchors OK")
    check("F38","Functional","Duplicate IDs: none",len(doc.ids)==len(set(doc.ids)),f"{len(doc.ids)} ids")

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

    # SEO / social
    title=re.search(r"<title>(.*?)</title>",html,re.S)
    check("S01","SEO","Title present, 10-70 chars",bool(title) and 10<=len(title.group(1))<=70,title.group(1) if title else "missing")
    desc=next((m.get("content","") for m in doc.metas if m.get("name")=="description"),"")
    check("S02","SEO","Meta description 50-170 chars",50<=len(desc)<=170,f"{len(desc)} chars")
    for i,prop in enumerate(["og:title","og:description","og:image","og:url","og:type"],1):
        check(f"S1{i}","SEO",f"{prop} present",any(m.get("property")==prop for m in doc.metas))
    check("S20","SEO","Twitter summary_large_image card",any(m.get("name")=="twitter:card" for m in doc.metas))
    check("S21","SEO","Canonical link",bool(re.search(r'rel="canonical"',html)),"missing canonical",warn=True)
    for i,path in enumerate(["/robots.txt","/sitemap.xml"],1):
        st,_,_,_=fetch(base+path); check(f"S3{i}","SEO",f"{path} reachable",st==200,st,warn=True)
    og=next((m.get("content","") for m in doc.metas if m.get("property")=="og:image"),"")
    st,oh,ob,_=fetch(og) if og else (0,{},b"",0)
    check("S40","SEO","og:image loads as image",st==200 and "image" in oh.get("Content-Type",""),f"{st} {oh.get('Content-Type','')} {len(ob)}B")

    # Performance budgets
    med=statistics.median(times)
    check("P01","Performance","Home HTML < 150 KB",len(body)<150_000,f"{len(body)/1024:.0f} KB")
    check("P02","Performance","style.css < 120 KB",css_status==200 and len(css_body)<120_000,f"{len(css_body)/1024:.0f} KB")
    check("P03","Performance","Median TTFB+download < 2.5s (3 runs)",med<2.5,f"median {med:.2f}s runs {[round(t,2) for t in times]}")
    check("P04","Performance","Compression/cache headers present",bool(H.get("cache-control") or H.get("content-encoding")),H.get("cache-control",""))
    check("P05","Performance","Font preconnect + display=swap","preconnect" in html and "display=swap" in html)
    st,rh,rb,_=fetch(base+"/Nagaraju_Gandu_SDET_Resume.pdf")
    check("P06","Performance","Resume PDF loads, is PDF, < 1 MB",st==200 and rb[:4]==b"%PDF" and len(rb)<1_000_000,f"{st} {len(rb)/1024:.0f} KB")

    # Security
    check("SEC01","Security","Content-Security-Policy header","content-security-policy" in H,"missing",warn=True)
    check("SEC02","Security","X-Content-Type-Options: nosniff",H.get("x-content-type-options")=="nosniff",H.get("x-content-type-options","missing"),warn=True)
    check("SEC03","Security","Referrer-Policy header","referrer-policy" in H,"missing",warn=True)
    check("SEC04","Security","Clickjacking protection (XFO / frame-ancestors)","x-frame-options" in H or "frame-ancestors" in H.get("content-security-policy",""),"missing",warn=True)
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
    check("API04","Form/API","Client JS handles fetch failure (no fake success)","catch" in html and "web3forms" in html.lower())

    # Responsive / compatibility
    check("R01","Responsive","Viewport meta with width=device-width","width=device-width" in vp)
    mq=css.count("@media"); check("R02","Responsive","CSS media queries for breakpoints (>=5)",mq>=5,f"{mq} media queries")
    check("R03","Responsive","Mobile breakpoint present (max-width <= 768px)",bool(re.search(r"max-width:\s*(3[0-9]{2}|[4-7][0-9]{2})px",css)))
    check("R04","Compatibility","HTML5 doctype + UTF-8 charset",html.lstrip().lower().startswith("<!doctype html") and "charset" in html[:500].lower())
    check("R05","Compatibility","No obsolete tags (font/center/marquee)",not re.search(r"<(font|center|marquee)[\s>]",html,re.I))

    # Error handling
    st,_,_,_=fetch(base+"/this-page-does-not-exist-quality-lab")
    check("E01","Error handling","Unknown path returns 404",st==404,st)
    st,_,_,_=fetch(base+"/assets/salesforce-logo.png")
    check("E02","Error handling","Salesforce logo asset loads",st==200,st)

    # External link integrity (bot walls = WARN, not FAIL)
    ext=sorted({a["href"] for a,t in doc.links if a.get("href","").startswith("https://")})
    for i,url in enumerate(ext,1):
        st,_,_,_=fetch(url,method="HEAD",timeout=12)
        if st in (403,405,999,429) or st==0:
            st2,_,_,_=fetch(url,timeout=12); st=st2 if st2 else st
        ok=200<=st<400; warn=st in (401,403,429,999)
        check(f"L{i:02d}","Link integrity",urlparse(url).netloc+urlparse(url).path[:40],ok,f"HTTP {st}",warn=warn)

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
    lines=[f"# Portfolio Quality Lab — Results","","Target: {base}  ",f"Run (UTC): {report['run_at_utc']}  ",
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
