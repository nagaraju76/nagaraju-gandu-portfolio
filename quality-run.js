/* Quality Lab live run — the visitor runs real checks against this page
   in their own browser. Checks execute one by one over ~30 seconds so
   there is time to explore; a sticky dock keeps the countdown and a
   rotating "discover this" tip on screen wherever they scroll. Nothing
   is faked: every result below is measured from the live DOM, and the
   verdict distinguishes this in-browser subset from the full weekly
   124-check automated suite. */
(function(){
  "use strict";
  var btn = document.getElementById("qrun-btn");
  if(!btn) return;
  var live = document.getElementById("qrun-live");
  var clockEl = document.getElementById("qrun-clock");
  var nowTitle = document.getElementById("qrun-now-title");
  var nowSub = document.getElementById("qrun-now-sub");
  var barEl = document.getElementById("qrun-bar");
  var logEl = document.getElementById("qrun-log");
  var tipEl = document.getElementById("qrun-tip");
  var resultEl = document.getElementById("qresult");
  var dock = document.getElementById("qdock");
  var dockTitle = document.getElementById("qdock-title");
  var dockSub = document.getElementById("qdock-sub");
  var dockBar = document.getElementById("qdock-bar");
  var dockCount = document.getElementById("qdock-count");
  var dockView = document.getElementById("qdock-view");
  var dockCancel = document.getElementById("qdock-cancel");
  var dockClose = document.getElementById("qdock-close");
  var pill = document.getElementById("qtimer");
  var pillMain = document.getElementById("qtimer-main");
  var pillLabel = document.getElementById("qtimer-label");
  var pillBar = document.getElementById("qtimer-bar");
  var pillClose = document.getElementById("qtimer-close");
  var announceEl = document.getElementById("qrun-announce");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var TOTAL_MS = 30000;

  function all(sel){ return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function one(sel){ return document.querySelector(sel); }
  function pageText(){
    return all("main, .lab-band, footer").map(function(el){ return el.textContent || ""; }).join(" ");
  }
  function nameOf(el){
    return (el.getAttribute("aria-label") || el.textContent || el.getAttribute("title") || "").trim();
  }
  function esc(s){
    return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }
  function P(d){ return {s:"pass", d:d}; }
  function W(d){ return {s:"warn", d:d}; }
  function F(d){ return {s:"fail", d:d}; }
  function ok(cond, passDetail, failDetail){ return cond ? P(passDetail) : F(failDetail); }

  var checks = [
    /* Functional */
    {cat:"Functional", name:"Skip-to-content link jumps to the main content", run:function(){
      var a = one("a.skip-link");
      return ok(a && a.getAttribute("href") === "#main-content" && one("#main-content"),
        "Skip link present and its target exists", "Skip link or its target is missing"); }},
    {cat:"Functional", name:"Page has one main heading and a main landmark", run:function(){
      var h = all("h1").length;
      return ok(h === 1 && one("main"), "Exactly 1 <h1> and a <main> landmark",
        "Found " + h + " <h1> elements"); }},
    {cat:"Functional", name:"Test Lab run button is present and enabled", run:function(){
      var b = one("#run-btn");
      return ok(b && !b.disabled, "“Run this check” is ready to press", "Test Lab run button missing or disabled"); }},
    {cat:"Functional", name:"Ask Raju question box is present", run:function(){
      return ok(one("#chat-input") && one("#chat-form button"),
        "Question input and send button found", "Ask Raju input or button missing"); }},
    {cat:"Functional", name:"Book session button points to Topmate", run:function(){
      var a = one("a.nav-book");
      return ok(a && (a.getAttribute("href") || "").indexOf("topmate.io") > -1,
        "Booking link goes to topmate.io", "Booking link does not point to Topmate"); }},

    {cat:"Functional", name:"Every subpage route opens as its own page view", run:function(){
      var routes = ["experience","projects","test-lab","built","mentoring","quality"];
      var missing = routes.filter(function(r){
        return !one('.page-view[data-page="' + r + '"]') || !one('a[href="#/' + r + '"]');
      });
      var deep = window.PortfolioRouter && window.PortfolioRouter.parseHash("#/quality").page === "quality";
      return ok(missing.length === 0 && deep,
        "Main + 6 subpages routed; #/quality deep link parses to Quality Lab",
        "Missing route/page: " + missing.join(", ")); }},
    {cat:"Functional", name:"Back + other-subpage buttons on every subpage", run:function(){
      var routes = ["experience","projects","test-lab","built","mentoring","quality"];
      var bad = routes.filter(function(r){
        var view = one('.page-view[data-page="' + r + '"]');
        if(!view) return true;
        var backs = view.querySelectorAll("[data-back-main]").length;
        var links = routes.filter(function(x){ return view.querySelector('a[href="#/' + x + '"]'); }).length;
        return backs < 2 || links < routes.length;
      });
      return ok(bad.length === 0,
        "Each subpage has Back to main (top + bottom) and buttons to all subpages",
        "Navigation incomplete on: " + bad.join(", ")); }},
    {cat:"Functional", name:"Old anchors, browser Back, scroll restore and expandable cards are wired", run:function(){
      var router = window.PortfolioRouter;
      var oldOk = router && router.parseHash("#lab").page === "test-lab" &&
        router.parseHash("#quality").page === "quality" &&
        router.parseHash("#experience").page === "experience";
      var restoreOk = router && typeof router.backToMain === "function" &&
        typeof router.mainReturn === "function" && "pushState" in history;
      var jobs = all("[data-job-card]");
      var jobsOk = jobs.length === 4 && jobs.every(function(card){
        var btn = card.querySelector("[data-disclosure-toggle]");
        var panel = btn && document.getElementById(btn.getAttribute("aria-controls") || "");
        return btn && panel && btn.getAttribute("aria-expanded") === String(!panel.hidden);
      });
      var defaultsOk = one('[data-job-card="salesforce"]').getAttribute("data-default-expanded") === "true" &&
        ["amazon","apna","gigamon"].every(function(name){
          return one('[data-job-card="' + name + '"]').getAttribute("data-default-expanded") === "false";
        });
      var more = one("#projects-more-toggle");
      var morePanel = one("#projects-more");
      var top = all("[data-projects-top] [data-project-card]").map(function(c){ return c.getAttribute("data-project-card"); });
      var projectCards = all("[data-project-card]");
      var projectCardsOk = projectCards.length === 5 && projectCards.every(function(card){
        var btn = card.querySelector("[data-disclosure-toggle]");
        var panel = btn && document.getElementById(btn.getAttribute("aria-controls") || "");
        return card.getAttribute("data-default-expanded") === "false" && btn && panel &&
          btn.getAttribute("aria-expanded") === String(!panel.hidden) &&
          !!panel.querySelector('a[href^="https://github.com/nagaraju76"]');
      });
      var projectsOk = top.join(",") === "playwright,api-contract,agentic" && projectCardsOk &&
        more && morePanel && more.getAttribute("aria-expanded") === String(!morePanel.hidden) &&
        !!morePanel.querySelector('a[href*="cli-automation-python"]');
      return ok(oldOk && restoreOk && jobsOk && defaultsOk && projectsOk,
        "Routes/restore wired; Salesforce defaults open, roles/projects default collapsed, Projects top 3 + More info state matches its panel",
        "Route, scroll-restore, experience-card or Projects More info wiring is inconsistent"); }},
    /* Content regression */
    {cat:"Content regression", name:"Name headline reads “Nagaraju Gandu”", run:function(){
      var h = one(".hero-name");
      return ok(h && h.textContent.replace(/\s+/g," ").trim() === "Nagaraju Gandu",
        "Hero headline is intact", "Hero headline changed or missing"); }},
    {cat:"Content regression", name:"Salesforce, ex-Amazon and latest suite result are stated", run:function(){
      var t = pageText();
      return ok(t.indexOf("Salesforce") > -1 && t.indexOf("Amazon") > -1 && t.indexOf("118/124") > -1,
        "Both employers and 118/124 are named across main + subpages", "An employer name or the suite result is missing"); }},
    {cat:"Content regression", name:"No placeholder or lorem-ipsum text", run:function(){
      var t = pageText().toLowerCase();
      return ok(t.indexOf("lorem ipsum") === -1 && t.indexOf("todo:") === -1,
        "No filler text anywhere on the page", "Placeholder text found on the page"); }},
    /* Accessibility */
    {cat:"Accessibility", name:"Page language is declared for screen readers", run:function(){
      return ok(document.documentElement.getAttribute("lang") === "en",
        "lang=\"en\" is set", "Page language is not declared"); }},
    {cat:"Accessibility", name:"Every image carries alt text", run:function(){
      var imgs = all("img");
      var bad = imgs.filter(function(i){ return !i.hasAttribute("alt"); }).length;
      return ok(bad === 0, imgs.length + " images, all with alt attributes",
        bad + " image(s) without alt text"); }},
    {cat:"Accessibility", name:"Every button has an accessible name", run:function(){
      var bs = all("button");
      var bad = bs.filter(function(b){ return !nameOf(b); }).length;
      return ok(bad === 0, bs.length + " buttons, all named for assistive tech",
        bad + " button(s) with no accessible name"); }},
    {cat:"Accessibility", name:"Every link has an accessible name", run:function(){
      var as = all("a[href]");
      var bad = as.filter(function(a){ return !nameOf(a); }).length;
      return ok(bad === 0, as.length + " links, all named (icon links included)",
        bad + " link(s) with no accessible name"); }},
    {cat:"Accessibility", name:"Every form field is labelled", run:function(){
      var fields = all("input, select, textarea").filter(function(f){
        return f.type !== "hidden" && f.getAttribute("aria-hidden") !== "true";
      });
      var bad = fields.filter(function(f){
        if(f.getAttribute("aria-label")) return false;
        var n = f.parentNode;
        while(n){ if(n.tagName === "LABEL") return false; n = n.parentNode; }
        return !(f.id && one("label[for=\"" + f.id + "\"]"));
      }).length;
      return ok(bad === 0, fields.length + " visible fields, all labelled",
        bad + " field(s) without a label"); }},
    {cat:"Accessibility", name:"Heading levels never skip on main or any subpage", run:function(){
      var bad = 0, total = 0;
      all(".page-view").forEach(function(view){
        var levels = Array.prototype.map.call(view.querySelectorAll("h1, h2, h3, h4, h5, h6"),
          function(h){ return parseInt(h.tagName.charAt(1), 10); });
        total += levels.length;
        if(view.getAttribute("data-page") !== "main" && !view.querySelector("h2")) bad++;
        for(var i = 1; i < levels.length; i++){ if(levels[i] > levels[i-1] + 1) bad++; }
      });
      return ok(bad === 0, total + " headings across main + subpages, clean outline per page",
        bad + " heading problem(s) found across page views"); }},
    /* SEO & social */
    {cat:"SEO & social", name:"Page title is present and a sensible length", run:function(){
      var t = document.title || "";
      return ok(t.length >= 10 && t.length <= 80, "Title is " + t.length + " characters",
        "Title length is " + t.length + " characters"); }},
    {cat:"SEO & social", name:"Meta description is present", run:function(){
      var m = one("meta[name=\"description\"]");
      var c = m ? (m.getAttribute("content") || "") : "";
      return ok(c.length >= 50, "Description is " + c.length + " characters",
        "Meta description missing or too short"); }},
    {cat:"SEO & social", name:"Canonical HTTPS URL and Open Graph tags are complete", run:function(){
      var l = one("link[rel=\"canonical\"]");
      var href = l ? (l.getAttribute("href") || "") : "";
      var need = ["og:title","og:description","og:image"];
      var missing = need.filter(function(p){ return !one("meta[property=\"" + p + "\"]"); });
      return ok(href.indexOf("https://") === 0 && missing.length === 0,
        "Canonical HTTPS plus og:title, og:description and og:image",
        "Canonical or Open Graph tag missing: " + missing.join(", ")); }},
    /* Performance */
    {cat:"Performance", name:"Page load time on your connection", run:function(){
      var entries = (window.performance && performance.getEntriesByType)
        ? performance.getEntriesByType("navigation") : [];
      if(!entries.length || !entries[0].duration) return W("Your browser did not report a load time");
      var sec = entries[0].duration / 1000;
      var detail = "Loaded in " + sec.toFixed(1) + "s on this device and connection";
      return sec <= 4 ? P(detail) : W(detail + " — slower than the 4s budget here"); }},
    {cat:"Performance", name:"Images are sized and actually loaded", run:function(){
      var imgs = all("img");
      var unsized = imgs.filter(function(i){ return !i.getAttribute("width") || !i.getAttribute("height"); }).length;
      if(unsized) return F(unsized + " image(s) without width/height — layout can jump");
      var unloaded = imgs.filter(function(i){ return !i.naturalWidth; }).length;
      if(unloaded) return W(unloaded + " image(s) still loading or failed to load");
      return P(imgs.length + " images sized and loaded, no layout jump"); }},
    {cat:"Performance", name:"Page size stays lean (DOM nodes)", run:function(){
      var n = all("*").length;
      return ok(n < 2500, n.toLocaleString("en-IN") + " elements — well under the 2,500 budget",
        n.toLocaleString("en-IN") + " elements — over the 2,500 budget"); }},
    /* Security */
    {cat:"Security", name:"New-tab links cannot hijack this tab (rel=noopener)", run:function(){
      var as = all("a[target=\"_blank\"]");
      var bad = as.filter(function(a){
        return (a.getAttribute("rel") || "").indexOf("noopener") === -1;
      }).length;
      return ok(bad === 0, as.length + " new-tab links, all rel=noopener",
        bad + " new-tab link(s) without rel=noopener"); }},
    {cat:"Security", name:"No insecure http:// links or resources", run:function(){
      var bad = all("a[href], img[src], script[src], link[href]").filter(function(el){
        var v = el.getAttribute("href") || el.getAttribute("src") || "";
        return v.indexOf("http://") === 0;
      }).length;
      return ok(bad === 0, "Everything loads over HTTPS or locally",
        bad + " insecure http:// reference(s) found"); }},
    {cat:"Security", name:"Contact form submits over HTTPS", run:function(){
      var f = one("#send-form");
      var action = f ? (f.getAttribute("action") || "") : "";
      return ok(action.indexOf("https://") === 0, "Form posts to an HTTPS endpoint",
        "Form action is not HTTPS"); }},
    {cat:"Security", name:"No inline event handlers in the markup", run:function(){
      var n = all("[onclick], [onload], [onerror], [onsubmit]").length;
      return ok(n === 0, "Behaviour lives in scripts, not inline handlers",
        n + " inline handler(s) found"); }},
    /* Form / API contract */
    {cat:"Form / API contract", name:"Required contact fields are enforced", run:function(){
      var f = one("#send-form");
      if(!f) return F("Contact form not found");
      var names = ["name","contact","topic","question"];
      var missing = names.filter(function(n){
        var el = f.elements[n];
        return !el || !el.required;
      });
      return ok(missing.length === 0, "Name, contact, topic and question are all required",
        "Not required: " + missing.join(", ")); }},
    {cat:"Form / API contract", name:"Contact field accepts email or phone; topics listed", run:function(){
      var f = one("#send-form");
      if(!f) return F("Contact form not found");
      var contact = f.elements["contact"];
      var topic = f.elements["topic"];
      var opts = topic ? topic.options.length : 0;
      return ok(contact && contact.getAttribute("autocomplete") === "email" && opts >= 5,
        "Email/phone contact field plus " + opts + " topics to pick from",
        "Contact field or topic list is incomplete"); }},
    {cat:"Form / API contract", name:"Gmail / mail-app fallback links exist", run:function(){
      return ok(one("#send-fb-gmail") && one("#send-fb-mailto"),
        "If direct send fails, a pre-filled fallback is ready",
        "Send fallback links are missing"); }},
    /* Responsive */
    {cat:"Responsive", name:"Mobile viewport is configured", run:function(){
      var m = one("meta[name=\"viewport\"]");
      var c = m ? (m.getAttribute("content") || "") : "";
      return ok(c.indexOf("width=device-width") > -1, "width=device-width is set",
        "Viewport meta missing or wrong"); }},
    {cat:"Responsive", name:"No sideways scrolling on this page; every page view clips overflow", run:function(){
      var sw = document.documentElement.scrollWidth;
      var iw = window.innerWidth;
      var clipped = all(".page-view").every(function(v){
        var cs = window.getComputedStyle(v);
        return cs.overflowX === "clip" || cs.overflowX === "hidden";
      });
      return ok(sw <= iw + 1 && clipped,
        "Current page " + sw + "px in a " + iw + "px viewport; main + subpages clip sideways overflow",
        "Overflow: " + sw + "px in a " + iw + "px viewport, clipped=" + clipped); }},
    {cat:"Responsive", name:"Key tap targets are finger-sized (run, book, back, subpage, expanders)", run:function(){
      function targetH(el){
        if(!el) return 0;
        var rectH = Math.round(el.getBoundingClientRect().height);
        var minH = parseFloat(window.getComputedStyle(el).minHeight) || 0;
        return Math.max(rectH, Math.round(minH));
      }
      var runH = targetH(btn);
      var bookH = targetH(one("a.nav-book"));
      var backH = targetH(one("#page-quality [data-back-main]"));
      var subH = targetH(one("#page-quality [data-subpage-link]"));
      var jobH = Math.min.apply(null, all(".job-toggle").map(targetH));
      var projectH = Math.min.apply(null, all(".project-toggle").map(targetH));
      var moreH = targetH(one("#projects-more-toggle"));
      return ok(runH >= 48 && bookH >= 44 && backH >= 44 && subH >= 44 && jobH >= 44 && projectH >= 44 && moreH >= 44,
        "Run " + runH + "px, Book " + bookH + "px, Back " + backH + "px, subpage " + subH +
          "px, experience cards " + jobH + "px, project cards " + projectH + "px, More info " + moreH + "px",
        "A key tap target is too small (run " + runH + "px, book " + bookH +
          "px, back " + backH + "px, subpage " + subH + "px, experience " + jobH +
          "px, projects " + projectH + "px, More info " + moreH + "px)"); }},
    /* Compatibility */
    {cat:"Compatibility", name:"Your browser supports the layout engine used", run:function(){
      var grid = !!(window.CSS && CSS.supports && CSS.supports("display:grid"));
      return ok(grid, "CSS grid is supported in this browser",
        "CSS grid is not supported in this browser"); }},
    {cat:"Compatibility", name:"Modern web APIs the page relies on", run:function(){
      var hasFetch = typeof window.fetch === "function";
      var hasIO = "IntersectionObserver" in window;
      if(hasFetch && hasIO) return P("fetch and IntersectionObserver both available");
      if(hasFetch || hasIO) return W("One modern API is missing — page still works, with less polish");
      return F("fetch and IntersectionObserver are both missing"); }},
    /* Error handling */
    {cat:"Error handling", name:"Send failures are announced and recoverable", run:function(){
      var status = one("#send-status");
      var fallback = one("#send-fallback");
      return ok(status && status.getAttribute("aria-live") && fallback,
        "Status is announced politely and a fallback path exists",
        "Send status announcement or fallback is missing"); }},
    {cat:"Error handling", name:"Chat and toast updates are announced politely", run:function(){
      var chat = one("#chat-body");
      var toast = one("#send-toast");
      return ok(chat && chat.getAttribute("aria-live") === "polite" && toast && toast.getAttribute("role") === "status",
        "Live regions are set for chat answers and confirmations",
        "A live region is missing"); }},
    /* Link integrity */
    {cat:"Link integrity", name:"Every route and in-page link lands somewhere real", run:function(){
      var anchors = all("a[href^=\"#\"]").filter(function(a){ return a.getAttribute("href").length > 1; });
      var bad = anchors.filter(function(a){
        var href = a.getAttribute("href");
        if(href.indexOf("#/") === 0){
          var parsed = window.PortfolioRouter ? window.PortfolioRouter.parseHash(href) : null;
          return !parsed || !one('.page-view[data-page="' + parsed.page + '"]') ||
            (parsed.section && !document.getElementById(parsed.section));
        }
        return !document.getElementById(href.slice(1));
      }).length;
      return ok(bad === 0, anchors.length + " route/in-page links, every page and section exists",
        bad + " route/in-page link(s) point at a missing page or section"); }},
    {cat:"Link integrity", name:"All links use safe destinations", run:function(){
      var as = all("a[href]");
      var bad = as.filter(function(a){
        var href = a.getAttribute("href") || "";
        return !(href.indexOf("https://") === 0 || href.indexOf("mailto:") === 0 ||
                 href.charAt(0) === "#" || href.indexOf("assets/") === 0);
      }).length;
      return ok(bad === 0, as.length + " links — HTTPS, mail, in-page or local files only",
        bad + " link(s) with an unexpected destination"); }},
    {cat:"Link integrity", name:"Resume PDF, all 4 projects and full GitHub test suite are linked", run:function(){
      var resume = one("a[href*=\"Nagaraju_Gandu_SDET_Resume.pdf\"]");
      var suite = one("a[href*=\"quality-lab\"]");
      var projects = ["playwright-python-ui-automation","api-contract-automation-python",
        "agentic-testing-lab","cli-automation-python"].filter(function(name){
          return one('a[href*="' + name + '"]');
        }).length;
      return ok(!!resume && !!suite && projects === 4,
        "Resume, test plan/suite/results and all 4 project repositories are linked",
        "Resume PDF, GitHub quality-lab link or a project repository is missing"); }}
  ];

  var tips = [
    {href:"#/test-lab", label:"the Test Lab page", short:"try the Test Lab",
     panel:"Four release checks — pick, run, see if the update ships or stops, and why."},
    {href:"#/experience", label:"the Amazon case study", short:"see the Amazon story",
     panel:"How a flaky suite became a trusted release gate — evidence first."},
    {href:"#/built", label:"things I built", short:"see things I built",
     panel:"Products, not just test cases — plus open-source test projects."},
    {href:"#/mentoring", label:"mentoring on Topmate", short:"see mentoring",
     panel:"QA today, SDET next — roadmaps, mocks, profile audits, real ratings."},
    {href:"#/ask", label:"Ask Raju on the main page", short:"try Ask Raju",
     panel:"Instant answers, or message Raju directly."}
  ];

  var running = false, minimized = false, idx = 0, results = [], startedAt = 0, deadline = 0;
  var stepTimer = null, tickTimer = null, tipIdx = -1;

  function fmt(ms){
    var sec = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(sec / 60) + ":" + ("0" + (sec % 60)).slice(-2);
  }
  function announce(msg){ announceEl.textContent = msg; }
  function counts(){
    var c = {pass:0, warn:0, fail:0};
    results.forEach(function(r){ c[r.s]++; });
    return c;
  }
  function setTip(i){
    if(i === tipIdx) return;
    tipIdx = i;
    var tip = tips[i % tips.length];
    tipEl.innerHTML = "<span class=\"tip-tag\">While you wait · discover " + ((i % tips.length) + 1) +
      " of " + tips.length + "</span>Go see <a href=\"" + tip.href + "\">" + tip.label + "</a> — " + tip.panel;
    if(running){
      dockSub.innerHTML = "Meanwhile: <a href=\"" + tip.href + "\">" + tip.short + "</a>";
    }
  }
  function renderLog(){
    var last = results.slice(-5);
    logEl.innerHTML = last.map(function(r){
      var mark = r.s === "pass" ? "✓" : (r.s === "warn" ? "⚠" : "×");
      return "<li><span class=\"mark " + r.s + "\">" + mark + "</span><span class=\"what\">" +
        esc(r.cat) + " — " + esc(r.name) + "</span></li>";
    }).join("");
  }
  function updateClocks(){
    var now = Date.now();
    var remaining = deadline - now;
    var elapsed = now - startedAt;
    var pct = Math.min(100, Math.max(0, (elapsed / TOTAL_MS) * 100));
    clockEl.textContent = fmt(remaining);
    barEl.style.width = pct + "%";
    dockBar.style.width = pct + "%";
    pillBar.style.width = pct + "%";
    if(running){
      dockTitle.textContent = "Tests running · " + fmt(remaining) + " left";
      dockCount.textContent = idx + " of " + checks.length + " checks";
      pillLabel.textContent = fmt(remaining) + " left · " + idx + "/" + checks.length;
      btn.textContent = "Running… " + fmt(remaining) + " left · locked — keep exploring";
    }
    setTip(Math.floor(elapsed / 6000));
  }
  function executeNext(){
    if(idx >= checks.length){ complete(false); return; }
    var check = checks[idx];
    var outcome;
    try{ outcome = check.run(); }
    catch(e){ outcome = F("Check errored: " + (e && e.message ? e.message : e)); }
    results.push({cat:check.cat, name:check.name, s:outcome.s, d:outcome.d});
    idx++;
    var c = counts();
    renderLog();
    updateClocks(); /* keep the countdown honest even if timers are throttled */
    if(idx < checks.length){
      nowTitle.textContent = "Checking " + checks[idx].cat + "…";
      nowSub.textContent = idx + " of " + checks.length + " done · " + c.pass + " passing" +
        (c.warn ? " · " + c.warn + " warning" + (c.warn > 1 ? "s" : "") : "") +
        (c.fail ? " · " + c.fail + " failed" : "") +
        " — timer follows you.";
      stepTimer = setTimeout(executeNext, TOTAL_MS / checks.length);
    } else {
      complete(false);
    }
  }
  function clearTimers(){
    if(stepTimer) clearTimeout(stepTimer);
    if(tickTimer) clearInterval(tickTimer);
    stepTimer = null; tickTimer = null;
  }
  function start(){
    if(running) return;
    running = true; minimized = false; idx = 0; results = []; tipIdx = -1;
    startedAt = Date.now(); deadline = startedAt + TOTAL_MS;
    btn.disabled = true;
    btn.setAttribute("aria-disabled", "true");
    live.classList.add("show");
    logEl.innerHTML = "";
    nowTitle.textContent = "Checking " + checks[0].cat + "…";
    nowSub.textContent = "0 of " + checks.length + " done — keep scrolling; timer follows. × shrinks it, tests keep running.";
    resultEl.className = "qresult";
    resultEl.innerHTML = "<p><b>Testing this portfolio page — thanks for helping me.</b> Explore freely; verdict here in ~30s. Button locked meanwhile; Finish now / Cancel still work.</p>";
    dock.classList.remove("done");
    dock.classList.add("show");
    pill.classList.remove("show");
    pill.classList.remove("done");
    pillClose.hidden = true;
    pillMain.setAttribute("aria-label", "Reopen the full test run timer");
    pillLabel.textContent = fmt(TOTAL_MS) + " left · 0/" + checks.length;
    document.body.classList.remove("qpill-open");
    document.body.classList.add("qdock-open");
    dockTitle.textContent = "Tests running · " + fmt(TOTAL_MS) + " left";
    dockCount.textContent = "0 of " + checks.length + " checks";
    dockView.textContent = "Finish now";
    dockCancel.hidden = false;
    dockClose.setAttribute("aria-label", "Shrink timer to a small pill — tests keep running");
    dockClose.title = "Shrink to small timer — tests keep running";
    updateClocks();
    announce("Testing this portfolio page started — thanks for helping me. About 30 seconds. Keep exploring; verdict in the Quality Lab. The cross shrinks the timer to a small pill; tests keep running.");
    tickTimer = setInterval(updateClocks, 100);
    stepTimer = setTimeout(executeNext, TOTAL_MS / checks.length);
  }
  function cancel(){
    if(!running){ hideDock(); return; }
    clearTimers(); running = false;
    btn.disabled = false;
    btn.removeAttribute("aria-disabled");
    btn.textContent = "▶ Run 40 tests on this portfolio page";
    live.classList.remove("show");
    hideDock();
    resultEl.className = "qresult";
    resultEl.innerHTML = "<p><b>Run cancelled.</b> Press again anytime — ~30s to test this portfolio page.</p>";
    announce("Test run on this portfolio page cancelled.");
  }
  function hideDock(){
    minimized = false;
    dock.classList.remove("show");
    pill.classList.remove("show");
    document.body.classList.remove("qdock-open");
    document.body.classList.remove("qpill-open");
  }
  /* x while running: shrink to the small pill, never stop or hide the run */
  function minimizeDock(){
    minimized = true;
    dock.classList.remove("show");
    document.body.classList.remove("qdock-open");
    document.body.classList.add("qpill-open");
    pill.classList.add("show");
    updateClocks();
    announce("Timer shrunk to a small pill. Tests keep running; tap the pill to reopen the full timer.");
    pillMain.focus({preventScroll:true});
  }
  function expandDock(){
    minimized = false;
    pill.classList.remove("show");
    document.body.classList.remove("qpill-open");
    document.body.classList.add("qdock-open");
    dock.classList.add("show");
    updateClocks();
    dockView.focus({preventScroll:true});
  }
  function finishNow(){
    if(!running) return;
    clearTimers();
    while(idx < checks.length){
      var check = checks[idx];
      var outcome;
      try{ outcome = check.run(); }
      catch(e){ outcome = F("Check errored: " + (e && e.message ? e.message : e)); }
      results.push({cat:check.cat, name:check.name, s:outcome.s, d:outcome.d});
      idx++;
    }
    complete(true);
  }
  function complete(finishedEarly){
    clearTimers(); running = false;
    var c = counts();
    var total = results.length;
    var tookSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    var stamp = c.fail ? "× Fail" : (c.warn ? "⚠ Pass with warnings" : "✓ Pass");
    var stampClass = c.fail ? " fail" : (c.warn ? " warn" : "");
    /* category breakdown, in suite order */
    var cats = [], byCat = {};
    results.forEach(function(r){
      if(!byCat[r.cat]){ byCat[r.cat] = {pass:0, warn:0, fail:0, total:0}; cats.push(r.cat); }
      byCat[r.cat][r.s]++; byCat[r.cat].total++;
    });
    var catRows = cats.map(function(cat){
      var b = byCat[cat];
      var cls = b.fail ? " bad" : (b.warn ? " warn" : "");
      return "<li><span>" + esc(cat) + "</span><span class=\"r" + cls + "\">" +
        b.pass + "/" + b.total + (b.warn ? " · " + b.warn + " warn" : "") +
        (b.fail ? " · " + b.fail + " fail" : "") + "</span></li>";
    }).join("");
    var problems = results.filter(function(r){ return r.s !== "pass"; });
    var problemHtml;
    if(!problems.length){
      problemHtml = "<div class=\"qfail-none\"><b>Failed: none.</b> " +
        "No warnings either — every live check passed on your device.</div>";
    } else {
      problemHtml = "<ul class=\"qfail-list\">" + problems.map(function(r){
        return "<li class=\"is-" + r.s + "\"><b>" + (r.s === "fail" ? "× FAILED" : "⚠ WARNING") +
          " · " + esc(r.cat) + " — " + esc(r.name) + "</b><span>" + esc(r.d) + "</span></li>";
      }).join("") + "</ul>" +
      (c.fail === 0 ? "<p class=\"qresult-meta\">No failures — above are warnings only.</p>" : "");
    }
    var finishedAt = new Date().toLocaleTimeString("en-IN", {hour:"numeric", minute:"2-digit"});
    resultEl.className = "qresult done";
    resultEl.setAttribute("tabindex", "-1");
    resultEl.innerHTML =
      "<div class=\"qresult-head\">" +
        "<span class=\"qresult-stamp" + stampClass + "\">" + stamp + "</span>" +
        "<span class=\"qresult-score\">" + c.pass + "/" + total + " <small>live checks on this portfolio page passed</small></span>" +
        "<span class=\"qresult-counts\">" +
          "<span class=\"c-pass\">✓ " + c.pass + " passed</span>" +
          "<span class=\"c-warn\">⚠ " + c.warn + " warnings</span>" +
          "<span class=\"c-fail\">× " + c.fail + " failed</span>" +
        "</span>" +
      "</div>" +
      "<p class=\"qresult-thanks\"><b>Thanks for helping me.</b> " +
        (c.fail ? "You found something real — failed cases below are exactly what this suite catches."
                : "Evidence first, decision second — this portfolio page held up on your device.") + "</p>" +
      "<p class=\"qresult-meta\">Finished at " + finishedAt + " · took " + tookSec + "s" +
        (finishedEarly ? " (finished early)" : "") +
        " · ran only in your browser — unaffected by anyone else pressing now.</p>" +
      "<div class=\"qresult-cols\">" +
        "<div><h4>Result by test type</h4><ul class=\"qcat-list\">" + catRows + "</ul></div>" +
        "<div><h4>Failed &amp; warning test cases</h4>" + problemHtml + "</div>" +
      "</div>" +
      "<div class=\"qresult-foot\">" +
        "<p>Live: " + total + " checks on this page, in your browser. " +
        "Full suite: 124 checks auto-run weekly; latest results auto-update on this page (latest 118/124, 0 failures, 6 Topmate warnings): " +
        "<a href=\"https://github.com/nagaraju76/nagaraju-gandu-portfolio/tree/main/quality-lab\" target=\"_blank\" rel=\"noopener\">test plan, suite &amp; full results ↗</a></p>" +
        "<button class=\"qrun-again\" id=\"qrun-again\" type=\"button\">▶ Run them on this page again</button>" +
      "</div>";
    btn.disabled = false;
    btn.removeAttribute("aria-disabled");
    btn.textContent = "▶ Run the 40 tests on this page again";
    live.classList.remove("show");
    clockEl.textContent = "0:00";
    dock.classList.add("done");
    dockTitle.textContent = "Done · " + c.pass + "/" + total + " passed" +
      (c.fail ? " · " + c.fail + " failed" : (c.warn ? " · " + c.warn + " warning" + (c.warn > 1 ? "s" : "") : ""));
    dockCount.textContent = total + " of " + total + " checks";
    dockSub.textContent = "Thanks for helping me";
    dockBar.style.width = "100%";
    dockView.textContent = "View result ↓";
    dockCancel.hidden = true;
    dockClose.setAttribute("aria-label", "Close this timer");
    dockClose.title = "Close";
    if(minimized){
      /* finished while shrunk: the pill itself announces the result */
      pill.classList.add("done");
      pillLabel.textContent = "Done · " + c.pass + "/" + total + " passed — view result";
      pillBar.style.width = "100%";
      pillClose.hidden = false;
      pillMain.setAttribute("aria-label", "Tests finished: " + c.pass + " of " + total +
        " passed. View my result in the Quality Lab");
    }
    announce("Done. " + c.pass + " of " + total + " checks passed, " +
      c.warn + " warnings, " + c.fail + " failed. Thanks for helping me. " +
      "Verdict in the Quality Lab — tap the timer to view it.");
  }
  function viewResult(){
    hideDock(); /* the verdict is on screen now — the dock has done its job */
    if(window.PortfolioRouter && window.PortfolioRouter.current() !== "quality"){
      window.PortfolioRouter.go("quality",{section:"qresult",focus:false});
    }else{
      resultEl.scrollIntoView({behavior: reduceMotion ? "auto" : "smooth", block:"start"});
    }
    setTimeout(function(){ resultEl.focus({preventScroll:true}); }, reduceMotion ? 50 : 650);
  }

  btn.addEventListener("click", start);
  document.getElementById("qrun-finish").addEventListener("click", finishNow);
  document.getElementById("qrun-cancel").addEventListener("click", cancel);
  dockCancel.addEventListener("click", cancel);
  dockView.addEventListener("click", function(){
    if(running) finishNow();
    else viewResult();
  });
  dockClose.addEventListener("click", function(){
    if(running) minimizeDock(); /* x shrinks, never cancels */
    else hideDock();
  });
  pillMain.addEventListener("click", function(){
    if(running) expandDock();
    else viewResult();
  });
  pillClose.addEventListener("click", hideDock);
  resultEl.addEventListener("click", function(e){
    if(e.target && e.target.id === "qrun-again") start();
  });
})();
