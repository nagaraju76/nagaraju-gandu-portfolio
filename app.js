(function(){
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Expandable experience/project cards + Projects More info.
     Markup ships expanded so every detail is readable without JS;
     this applies each control's intended default state, then toggles
     aria-expanded, hidden and the visible hint together. Native
     buttons provide Enter/Space keyboard operation. */
  (function(){
    var toggles = document.querySelectorAll("[data-disclosure-toggle]");
    Array.prototype.forEach.call(toggles,function(btn){
      var panel = document.getElementById(btn.getAttribute("aria-controls") || "");
      if(!panel) return;
      var card = btn.closest ? btn.closest("[data-job-card],[data-project-card]") : null;
      var label = btn.querySelector("[data-toggle-label]");
      function setExpanded(expanded){
        btn.setAttribute("aria-expanded", expanded ? "true" : "false");
        panel.hidden = !expanded;
        if(card) card.classList.toggle("is-expanded", expanded);
        if(label) label.textContent = expanded ?
          (btn.getAttribute("data-expanded-label") || "Tap to collapse") :
          (btn.getAttribute("data-collapsed-label") || "Tap to expand");
      }
      var defaultExpanded = btn.getAttribute("data-default-expanded");
      if(defaultExpanded === null && card) defaultExpanded = card.getAttribute("data-default-expanded");
      setExpanded(defaultExpanded !== "false");
      btn.addEventListener("click",function(){
        setExpanded(btn.getAttribute("aria-expanded") !== "true");
      });
    });
  })();

  /* Bengaluru clock */
  var clock = document.getElementById("ist-clock");
  function tickClock(){
    try{
      clock.textContent = new Intl.DateTimeFormat("en-IN",{hour:"2-digit",minute:"2-digit",hour12:true,timeZone:"Asia/Kolkata"}).format(new Date()).toUpperCase();
    }catch(e){ clock.textContent = "--:--"; }
  }
  tickClock(); setInterval(tickClock, 30000);

  /* Portfolio unique visits — live counter (Abacus). Each browser/device is
     counted once: a localStorage flag is set before the single increment
     request, so repeat visits, refreshes and extra tabs only read the total.
     The display starts from a base of 50: 50 + unique visitors counted. */
  (function(){
    var num = document.getElementById("visits-count");
    var box = document.getElementById("visits");
    if(!num || !box || !window.fetch){ if(box) box.remove(); return; }
    var BASE = 50;
    var FLAG = "ng-portfolio-unique-visit-v1";
    var host = window.location.hostname || "";
    var isLocal = host === "localhost" || host === "127.0.0.1" || host === "";
    var counted = null; /* true: already counted · false: not yet · null: storage unavailable */
    try{ counted = window.localStorage.getItem(FLAG) === "1"; }catch(e){ counted = null; }
    var verb = "get";
    var flagSetByUs = false;
    if(counted === false && !isLocal && !navigator.webdriver){
      try{
        window.localStorage.setItem(FLAG, "1"); /* before the request: a second tab sees it and only reads */
        flagSetByUs = true;
        verb = "hit";
      }catch(e){ verb = "get"; /* storage blocked: read only, never count every load */ }
    }
    var hitConfirmed = false;
    fetch("https://abacus.jasoncameron.dev/" + verb + "/nagaraju-gandu-portfolio.vercel.app/unique-visits-v1", {cache:"no-store"})
      .then(function(r){
        if(r.status === 404 && verb === "get") return {value: 0}; /* fresh counter: nobody counted yet */
        if(!r.ok) throw new Error("counter");
        if(verb === "hit") hitConfirmed = true;
        return r.json();
      })
      .then(function(d){
        if(!d || typeof d.value !== "number" || d.value < 0) throw new Error("counter");
        box.classList.add("show");
        var target = BASE + d.value;
        if(reduceMotion || target < 2){ num.textContent = target.toLocaleString("en-IN"); return; }
        var start = null;
        function step(ts){
          if(!start) start = ts;
          var p = Math.min((ts - start) / 900, 1);
          num.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString("en-IN");
          if(p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      })
      .catch(function(){
        /* The increment never landed: clear the flag so a later visit can retry. */
        if(flagSetByUs && !hitConfirmed){ try{ window.localStorage.removeItem(FLAG); }catch(e){} }
        box.remove(); /* no count, no broken-looking box */
      });
  })();

  /* How I work — five hats */
  var roles = [
    {name:"Risk Hunter", plain:"I find the costly failures before users do.",
     desc:"Before testing everything equally, I ask: what failure would hurt users most? Example — a payment charged twice, or a refund that never arrives. I test those paths first, then the rest. All tests passing can still miss the one bug that costs people money."},
    {name:"Automation Architect", plain:"I build test frameworks teams actually maintain.",
     desc:"Playwright and Pytest frameworks built for the next engineer: reusable page objects, fixtures, API-based data setup, CI gates on every merge."},
    {name:"AI Verifier", plain:"AI drafts. I check whether it's right.",
     desc:"AI generates tests and answers at machine speed — somebody still has to verify the answer is true. Intent, extracted details, fallbacks, relevance, guardrails."},
    {name:"Release Gatekeeper", plain:"I decide: release now, or wait — based on evidence.",
     desc:"Entry and exit criteria, stability trends, honest quality reporting. Ship or hold — backed by numbers the whole room can inspect."},
    {name:"Mentor", plain:"QA → SDET, and everything around it.",
     desc:"I help QA and SDET professionals grow faster, online on Topmate:",
     points:[
       "<b>Tailored roadmap</b> — a QA → SDET plan built around your current level, gaps and timeline.",
       "<b>Honest mocks &amp; feedback</b> — Amazon QAE, coding and framework mocks, with feedback early enough to fix it.",
       "<b>Profile &amp; career growth</b> — resume, LinkedIn and Naukri audit, plus GenAI QA guidance to stand out."
     ]}
  ];
  var stage = document.getElementById("role-stage");
  var list = document.getElementById("role-list");
  var rolesGrid = stage.parentNode;
  var activeRole = 0;
  /* Stacked layout (phones/tablets): the panel lives directly under the
     active hat, so its content is always where the tap happened — never
     above the screen. Wide layout keeps the panel beside the list. */
  var stackedHats = window.matchMedia("(max-width:980px)");
  function placeStage(){
    if(stackedHats.matches){
      var btn = list.querySelectorAll(".role-btn")[activeRole];
      if(btn) list.insertBefore(stage, btn.nextSibling);
    } else if(stage.parentNode !== rolesGrid){
      rolesGrid.insertBefore(stage, list);
    }
  }
  function renderRole(i, fromTap){
    activeRole = i;
    var r = roles[i];
    stage.innerHTML = '<span class="idx">HAT 0'+(i+1)+' / 0'+roles.length+'</span><h3>'+r.name+'</h3><div class="plain">'+r.plain+'</div><p>'+r.desc+'</p>' + (r.points ? '<ol class="mentor-points">' + r.points.map(function(pt){ return '<li>'+pt+'</li>'; }).join('') + '</ol>' : '');
    Array.prototype.forEach.call(list.querySelectorAll(".role-btn"), function(btn, j){
      btn.classList.toggle("active", j===i);
      btn.setAttribute("aria-pressed", j===i ? "true" : "false");
    });
    placeStage();
    /* Only nudge the page if the opened panel would start off-screen
       (hat tapped at the very bottom edge): bring the hat just below the
       sticky bar so the content under it is fully in view. Smooth, no jump. */
    if(fromTap && stackedHats.matches){
      var stageTop = stage.getBoundingClientRect().top;
      if(stageTop > window.innerHeight - 140 || stageTop < 56){
        var btnTop = list.querySelectorAll(".role-btn")[i].getBoundingClientRect().top;
        var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({top: window.scrollY + btnTop - 56, behavior: reduce ? "auto" : "smooth"});
      }
    }
  }
  list.innerHTML = "";
  roles.forEach(function(r, i){
    var b = document.createElement("button");
    b.type = "button"; b.className = "role-btn";
    b.innerHTML = '<span class="n">0'+(i+1)+'</span><span><b>'+r.name+'</b><span class="sub">'+r.plain+'</span></span><span class="arrow">→</span>';
    b.addEventListener("click", function(){ renderRole(i, true); });
    list.appendChild(b);
  });
  renderRole(0);
  if(stackedHats.addEventListener) stackedHats.addEventListener("change", placeStage);
  else if(stackedHats.addListener) stackedHats.addListener(placeStage);

  /* Test Lab — four release checks: pick, run, verdict (simulation, demo data) */
  var gates = [
    {name:"API check", tag:"App ↔ server (API)",
     icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/></svg>',
     sub:"<strong>Catches:</strong> the app and server stop understanding each other.",
     example:"Price arrives as the text “499” instead of the number 499 — checkout breaks.",
     mission:"<b>Situation:</b> order data format changed. <b>Your job:</b> did anything break for shoppers?",
     file:"Now showing: Check 1 — does the app still understand its server?",
     lines:[
       ["cmd","▶ Running check 1 — app ↔ server (the API)…"],
       ["dim","Web, mobile and partner apps, tested against the new data."],
       ["pass","✓ Placing an order still works."],
       ["fail","× But price now arrives as text: “499”, not the number 499."],
       ["warn","⚠ Checkout expects a number — web and mobile break."],
       ["info","→ Exact field pinpointed for the engineer who changed it."],
       ["cmd","Result: 1 break found — update stopped before release."]
     ],
     stamp:"× Hold — do not release", stampClass:"hold", verdictClass:"is-hold",
     headline:"Stopped in time — this update would have broken checkout.",
     evidence:["<b>What changed:</b> the price switched from a number to text, with no warning","<b>Who it would hurt:</b> every shopper checking out on web or mobile","<b>The fix:</b> send the number again, or version it so apps can adapt"],
     proves:"An API is a promise. I test the promise, not just the reply."},
    {name:"Flaky-test check", tag:"Unreliable tests",
     icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l4 4-4 4M21 7H8a4 4 0 0 0-4 4v1M7 21l-4-4 4-4M3 17h13a4 4 0 0 0 4-4v-1"/></svg>',
     sub:"<strong>Catches:</strong> a test passes and fails randomly — nobody trusts it.",
     example:"The checkout test failed 3 of 20 runs — with zero code changes.",
     mission:"<b>Situation:</b> a checkout test failed 3 of 20 runs, no code changed. <b>Your job:</b> is the app broken, or the test?",
     file:"Now showing: Check 2 — can the team trust this test?",
     lines:[
       ["cmd","▶ Running check 2 — the unreliable (“flaky”) test…"],
       ["warn","⚠ Passed 17, failed 3 — same code every time."],
       ["dim","Replaying a failure: tap → read total → screenshot."],
       ["info","→ Found it: test read the total before it updated."],
       ["info","→ It paused a fixed time instead of waiting for the real total."],
       ["pass","✓ Fixed: test now waits until the total is ready."],
       ["pass","✓ Re-ran 20 times: 20/20 passed."],
       ["cmd","Result: fixed — the test can be trusted again."]
     ],
     stamp:"⚠ Fix — then it passed", stampClass:"fix", verdictClass:"is-fix",
     headline:"The app was fine. The test was impatient — now it's fixed.",
     evidence:["<b>Evidence, not a guess:</b> a second-by-second replay of the failure","<b>The fix:</b> wait for the real total instead of pausing a fixed time","<b>Proof:</b> 20/20 re-runs passed before returning to duty"],
     proves:"Re-running until it passes hides the evidence. I find the cause."},
    {name:"AI answer check", tag:"AI answers",
     icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/><path d="M9 12l2 2 4-4"/></svg>',
     sub:"<strong>Catches:</strong> confident AI answers that are simply wrong.",
     example:"The AI invents a 30-day refund window that doesn't exist.",
     mission:"<b>Situation:</b> an AI answers refund questions, always sounding certain. <b>Your job:</b> is it right?",
     file:"Now showing: Check 3 — is the AI telling the truth?",
     lines:[
       ["cmd","▶ Running check 3 — the AI's answers…"],
       ["dim","Scoring 120 refund answers against the real policy."],
       ["pass","✓ It understood the question 96% of the time."],
       ["fail","× But 9 answers invented a refund window the policy doesn't have."],
       ["warn","⚠ Confident and wrong is the most dangerous kind of wrong."],
       ["info","→ Rule: answer only from policy; unsure → human."],
       ["pass","✓ Re-asked all 120: correct answers 71% → 94%."],
       ["cmd","Result: held until the rule proved itself — then passed."]
     ],
     stamp:"× Hold → ✓ Pass", stampClass:"hold", verdictClass:"is-pass",
     headline:"Held, fixed, re-checked — then allowed to answer customers.",
     evidence:["<b>Measured, not vibes:</b> 120 answers scored against the policy","<b>The failure, named:</b> 9 invented refund details","<b>The result:</b> correct answers 71% → 94% before release"],
     proves:"AI drafts. A human owns the release — verified against the real policy."},
    {name:"Ship-or-hold decision", tag:"Release day",
     icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="18" rx="2"/><circle cx="12" cy="7.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="16.5" r="1.3" fill="currentColor" stroke="none"/></svg>',
     sub:"<strong>Catches:</strong> releasing too early — or delaying for no reason.",
     example:"1,370 checks pass and no serious bugs are open. Safe to release?",
     mission:"<b>Situation:</b> release day — results, open bugs, known risks. <b>Your job:</b> release, or wait?",
     file:"Now showing: Check 4 — release now, or wait?",
     lines:[
       ["cmd","▶ Running check 4 — the release-day decision…"],
       ["pass","✓ 1,370 automated checks pass — zero serious failures."],
       ["pass","✓ Checks are reliable: 88% clean runs (was 33%)."],
       ["pass","✓ No serious bugs open; 3 minor, with workarounds."],
       ["warn","⚠ One unreliable test set aside — owner and fix date named."],
       ["info","→ All release conditions met; undo plan rehearsed."],
       ["cmd","Result: safe to release — known risk tracked out loud."]
     ],
     stamp:"✓ Pass — safe to release", stampClass:"", verdictClass:"is-pass",
     headline:"Release it — conditions met, risks named.",
     evidence:["<b>Coverage:</b> key journeys pass across 10+ connected services","<b>Trust:</b> 88% clean runs — a green result finally means something","<b>Honesty:</b> the set-aside test is tracked, not buried"],
     proves:"A release call anyone can inspect. Evidence, no drama."}
  ];
  var term = document.getElementById("term");
  var runBtn = document.getElementById("run-btn");
  var nextBtn = document.getElementById("next-btn");
  var progress = document.getElementById("lab-progress");
  var missionEl = document.getElementById("lab-mission");
  var fileEl = document.getElementById("lab-file");
  var verdictEl = document.getElementById("verdict");
  var scenariosEl = document.getElementById("scenarios");
  var gateCountEl = document.getElementById("gate-count");
  var gateSuffixEl = document.getElementById("gate-suffix");
  var gateDots = document.getElementById("gate-dots").children;
  var completeEl = document.getElementById("lab-complete");
  var stepEls = document.getElementById("lab-steps").children;
  var currentGate = 0, running = false, verified = [false,false,false,false];
  /* stepper: 1 pick (done once a card is chosen) -> 2 run -> 3 verdict */
  function setStep(now, isRunning){
    Array.prototype.forEach.call(stepEls, function(el, j){
      var n = j + 1;
      el.classList.toggle("is-done", n < now);
      el.classList.toggle("is-now", n === now);
      el.classList.toggle("is-running", n === now && !!isRunning);
      el.querySelector(".step-n").textContent = n < now ? "✓" : String(n);
    });
  }
  function renderGateButtons(){
    Array.prototype.forEach.call(scenariosEl.children, function(btn, j){
      btn.classList.toggle("active", j === currentGate);
      btn.classList.toggle("done", verified[j]);
      btn.setAttribute("aria-pressed", j === currentGate ? "true" : "false");
      var doneEl = btn.querySelector(".s-done");
      if(doneEl) doneEl.textContent = verified[j] ? "✓ done" : "";
    });
    var n = verified.filter(Boolean).length;
    gateCountEl.textContent = n + " of 4";
    gateSuffixEl.textContent = n === 4 ? "checks done — all complete" : "checks done";
    Array.prototype.forEach.call(gateDots, function(dot, j){
      dot.classList.toggle("done", verified[j]);
      dot.classList.toggle("now", j === currentGate && !verified[j]);
      dot.textContent = verified[j] ? "✓" : String(j + 1);
    });
    completeEl.classList.toggle("show", n === 4);
    completeEl.hidden = n !== 4;
    completeEl.setAttribute("aria-hidden", n === 4 ? "false" : "true");
  }
  function selectGate(i, isInitial){
    if(running) return;
    currentGate = i;
    var g = gates[i];
    missionEl.innerHTML = g.mission;
    fileEl.textContent = g.file;
    term.innerHTML = '<div class="dim">Check ' + (i+1) + ' of 4 ready — the ' + g.name + '.</div><div class="dim">Press “Run this check” for your verdict.</div>';
    progress.style.width = "0%";
    runBtn.textContent = verified[i] ? "↻ Run it again" : "▶ Run this check";
    nextBtn.hidden = true;
    verdictEl.className = "verdict";
    verdictEl.innerHTML = '<p class="v-wait">⬆ Verdict appears here — <b>✓ pass</b>, <b>⚠ fix</b> or <b>× hold</b>, and why.</p>';
    setStep(isInitial ? 1 : 2, false);
    renderGateButtons();
  }
  scenariosEl.innerHTML = "";
  gates.forEach(function(g, i){
    var b = document.createElement("button");
    b.type = "button"; b.className = "scenario";
    b.innerHTML = '<span class="s-top"><span class="s-ico" aria-hidden="true">' + g.icon + '</span>' +
      '<span class="s-no">Check ' + (i+1) + ' · ' + g.tag + '</span><span class="s-done" aria-hidden="true">✓ done</span></span>' +
      '<b>' + g.name + '</b><span class="sub">' + g.sub + '</span>' +
      '<span class="s-eg"><span class="s-eg-tag">Example</span>' + g.example + '</span>';
    b.addEventListener("click", function(){ selectGate(i); });
    scenariosEl.appendChild(b);
  });
  function showVerdict(g){
    var items = g.evidence.map(function(e){ return "<li>" + e + "</li>"; }).join("");
    verdictEl.className = "verdict " + g.verdictClass;
    verdictEl.innerHTML =
      '<div class="verdict-head"><span class="verdict-stamp ' + g.stampClass + '">' + g.stamp + '</span><b>' + g.headline + '</b></div>' +
      "<ul>" + items + "</ul>" +
      '<p class="proves"><b>Why it matters:</b> ' + g.proves + "</p>";
    setStep(3, false);
    /* guide to the next unfinished check, if any */
    var nxt = -1;
    for(var j = 1; j <= 4; j++){
      var k = (currentGate + j) % 4;
      if(!verified[k]){ nxt = k; break; }
    }
    if(nxt >= 0){
      nextBtn.textContent = "Try check " + (nxt + 1) + " — " + gates[nxt].name + " →";
      nextBtn.hidden = false;
      nextBtn.onclick = function(){
        selectGate(nxt);
        scenariosEl.scrollIntoView({behavior: reduceMotion ? "auto" : "smooth", block: "start"});
      };
    } else {
      nextBtn.hidden = true;
    }
  }
  runBtn.addEventListener("click", function(){
    if(running) return;
    running = true; runBtn.disabled = true; runBtn.textContent = "Running the check…";
    nextBtn.hidden = true;
    setStep(2, true);
    var g = gates[currentGate];
    term.innerHTML = ""; progress.style.width = "0%";
    verdictEl.className = "verdict";
    verdictEl.innerHTML = '<p class="v-wait">Running… watch the lines above — the verdict lands here when the check finishes.</p>';
    var seq = g.lines, i = 0;
    var stepMs = reduceMotion ? 0 : 420;
    (function next(){
      if(i >= seq.length){
        running = false; runBtn.disabled = false; runBtn.textContent = "↻ Run it again";
        progress.style.width = "100%";
        verified[currentGate] = true;
        showVerdict(g);
        renderGateButtons();
        return;
      }
      var div = document.createElement("div");
      div.className = seq[i][0]; div.textContent = seq[i][1];
      term.appendChild(div);
      i++;
      progress.style.width = Math.round(i/seq.length*100) + "%";
      setTimeout(next, stepMs);
    })();
  });
  selectGate(0, true);

  /* Ask Raju — pre-written FAQ */
  var body = document.getElementById("chat-body");
  var form = document.getElementById("chat-form");
  var input = document.getElementById("chat-input");
  var TOPMATE = "https://topmate.io/nagaraju_gandu76";
  var LINKEDIN = "https://linkedin.com/in/hi-this-is-nagaraju-gandu";
  var TM = TOPMATE + "/";
  var faqs = [
    {chip:false, keys:["mock","interview practice","coding round","dsa"],
     a:"Pick your mock — each opens its own page:\n• Amazon QAE Mock: " + TM + "2411107\n• Full QA / SDET Mock: " + TM + "2410243\n• Coding & DSA Mock: " + TM + "2479163"},
    {chip:false, keys:["audit","resume","linkedin profile","naukri","ats"],
     a:"• LinkedIn + Naukri + Resume Audit: " + TM + "2410244\n• Audit + ATS Template Bundle: " + TM + "2494026\n• ATS Resume Template alone: " + TM + "2410735"},
    {chip:false, keys:["mentorship","1-month","one month","roadmap","discovery","where to start"],
     a:"• Discovery Call (start here): " + TM + "2410250\n• QA → SDET Roadmap: " + TM + "2410246\n• QA → SDET 1-Month Mentorship: " + TM + "2494042"},
    {chip:false, keys:["sprint","kit","bundle","package","priority dm","dm"],
     a:"• Amazon QAE Sprint: " + TM + "2484439\n• Product-Company QA / SDET Kit: " + TM + "2484512\n• Amazon QAE Prep Bundle: " + TM + "2494024\n• Priority DM: " + TM + "2410249/pay"},
    {chip:false, keys:["workbook","planner","python notes","guide","last-minute","last minute","scenarios","leadership principle"," lp ","digital","download","product"],
     a:"Digital products, each direct:\n• GenAI for QA Workbook: " + TM + "2494054\n• Last-Minute 50 SDET Scenarios: " + TM + "2483840\n• Amazon QAE LP Workbook: " + TM + "2484362\n• 60-Day Sprint Planner: " + TM + "2484568\n• Amazon QAE Practice Guide: " + TM + "2410779\n• Python Coding Notes: " + TM + "2410897"},
    {chip:false, keys:["framework prep","strategy call","amazon strategy"],
     a:"• Framework Prep: " + TM + "2410245\n• Amazon Strategy Call: " + TM + "2410241"},
    {q:"QA → SDET roadmap", keys:["qa to sdet","qa \u2192 sdet","become sdet","switch","transition","roadmap for","sdet roadmap"],
     a:"The honest order:\n1. One language properly — Python or Java, with DSA basics.\n2. API testing + one UI framework (Playwright first choice) you can explain end to end.\n3. CI/CD, SQL, logs — the SDET layer most QA resumes miss.\n4. Mocks before real loops, not after rejections.\nWant it mapped to your timeline? QA \u2192 SDET Roadmap: " + TM + "2410246\nOr 1-Month Mentorship (4 sessions + DM): " + TM + "2494042"},
    {q:"Amazon QAE prep", keys:["amazon qae","qae prep","qae interview","qae loop"],
     a:"Amazon QAE loops test three things: coding, test strategy / scenarios, and Leadership Principles with real examples. Raju has sat on the inside of that bar as an Amazon QAE.\n• Mock interview: " + TM + "2411107\n• Strategy call: " + TM + "2410241\n• LP + Test Strategy Workbook: " + TM + "2484362\n• Full Sprint (mocks + strategy + workbook): " + TM + "2484439"},
    {q:"GenAI QA", keys:["genai qa","genai","llm testing","ai qa","rag","agent testing","prompt"],
     a:"Testing AI is not testing screens. You verify: intent, extracted details, fallbacks when the model is unsure, relevance of answers, and guardrails when it is confidently wrong. Raju did this on AI-powered features at Amazon and wrote it down:\n• GenAI for QA Workbook (24 pages, 30 interview questions): " + TM + "2494054\nTry Check 3 (AI answer check) in the Test Lab section on this page — run it and read the verdict."},
    {q:"Resume / LinkedIn / Naukri audit", keys:["resume audit","linkedin audit","naukri audit","profile audit","not getting calls","shortlist"],
     a:"If you are not getting calls, it is usually positioning, not effort: title, keywords, result numbers, and whether LinkedIn, Naukri and resume tell the same story. The audit checks all three the way a recruiter sees them — guidance only, no shortlisting promises.\n• Book the audit: " + TM + "2410244\n• Audit + ATS Template Bundle: " + TM + "2494026"},
    {q:"Career story", keys:["career","story","journey","experience","background","worked","companies","salesforce","amazon","apna","gigamon"],
     a:"Gigamon, Chennai (2022–25): network-security products, 450+ automated cases, 90% critical-module coverage.\nApna (2025): SDET — API + UI frameworks, 50+ endpoints automated.\nAmazon (2025–26): QAE on AI-powered features — 1,370+ scenarios across 10+ microservices saving 15 hours per regression cycle, automation stability up 33% \u2192 88% and the stable suite caught 15+ real issues, coverage 80% \u2192 90% using real customer cases as test data, plus a bug-triage component (false positive / false negative / framework / product) saving ~2.5 hours per report, ~5 hours a week.\nSalesforce (Nov 2026–present): Software Engineering MTS, Quality — Python + Playwright automation, REST API validation, AI-assisted test design and failure analysis with human review, CI quality gates and release readiness. Full detail is in the Experience section on this page — tap any company card to expand it."},
    {q:"Technical strengths", keys:["skill","strength","tech","stack","tools","playwright","python","selenium","automation","api","llm","ai testing","genai"],
     a:"Core, daily (interview-deep): Python + Pytest, Playwright, REST APIs & microservices, LLM/AI testing (intent, details, fallbacks, relevance).\nStrong, proven in production: Selenium, Robot Framework, CI/CD quality gates (Jenkins, GitHub Actions), SQL, Linux, log analysis.\nFamiliar, honest depth: Java, JavaScript/TypeScript, Cypress, TestNG, REST Assured, JMeter — can read and ramp, not claimed as core. Python is the main language.\nThe honest Core / Strong / Familiar split is in the Skills section on this page, right after Experience."},
    {q:"Current projects", keys:["project","built","building","war room","test plan"],
     a:"• Job Hunt War Room — career pages, resume-to-JD matching, tracker, interview countdown: https://job-hunt-war-room-beta.vercel.app\n• GenAI for QA Workbook — LLM / RAG / agent testing, 30 interview questions: " + TM + "2494054\n• The Perfect Test Plan — free templates + filled examples: " + TM + "2486193"},
    {q:"Mentoring & Topmate", keys:["mentor","mentoring","topmate","session","book","price","cost","charge"],
     a:"Mentoring covers: QA \u2192 SDET · Amazon QAE mocks · coding/DSA · framework/API · GenAI QA · resume / LinkedIn / Naukri audit · roadmap.\nNot sure where to start? Discovery Call: " + TM + "2410250\nFree first step — The Perfect Test Plan: " + TM + "2486193\nEvery service, direct: " + TOPMATE},
    {q:"Get in touch", keys:["contact","touch","reach","connect","hire","hiring","job","opportunit","collaborat","talk","email","mail"],
     a:"Fastest: the Send to Raju form just below this chat — it sends to his inbox, with a pre-filled Gmail option if direct send is unavailable.\n• Email: nagarajugandu76@gmail.com\n• LinkedIn: " + LINKEDIN + "\n• GitHub: https://github.com/nagaraju76\n• Mentoring: " + TOPMATE}
  ];
  var guardKeys = ["phone","salary","ctc","password","internal","confidential","source code","address","whatsapp"];
  function addMsg(text, who){
    var d = document.createElement("div");
    d.className = "msg " + who;
    text.split(/(https?:\/\/[^\s]+|[\w.+-]+@[\w-]+\.[\w.]+)/g).forEach(function(part){
      if(/^https?:\/\//.test(part) || /^[^\s@]+@[^\s@]+$/.test(part)){
        var trail = "";
        while(/[.)\]]$/.test(part)){ trail = part.slice(-1) + trail; part = part.slice(0,-1); }
        var a = document.createElement("a");
        if(/^https?:\/\//.test(part)){ a.href = part; a.target = "_blank"; a.rel = "noopener"; }
        else { a.href = "mailto:" + part; }
        a.textContent = /topmate\.io\/nagaraju_gandu76\/\d/.test(part) ? "Open on Topmate \u2197"
          : part.indexOf("topmate.io") !== -1 ? "View all on Topmate \u2197"
          : part.indexOf("linkedin.com") !== -1 ? "LinkedIn \u2197"
          : part.indexOf("github.com") !== -1 ? "GitHub \u2197"
          : part.indexOf("vercel.app") !== -1 ? "Open War Room \u2197"
          : part.replace("https://","");
        d.appendChild(a);
        if(trail) d.appendChild(document.createTextNode(trail));
      } else {
        d.appendChild(document.createTextNode(part));
      }
    });
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
  }
  function answer(raw){
    var q = raw.toLowerCase();
    for(var g=0; g<guardKeys.length; g++){
      if(q.indexOf(guardKeys[g]) !== -1){
        return "That stays private. Email nagarajugandu76@gmail.com or connect on LinkedIn: " + LINKEDIN;
      }
    }
    var best = null, bestScore = 0;
    faqs.forEach(function(f){
      var score = 0;
      f.keys.forEach(function(k){ if(q.indexOf(k) !== -1) score++; });
      if(score > bestScore){ bestScore = score; best = f; }
    });
    if(best) return best.a;
    return "That one needs Raju himself. Use the Send to Raju form just below — add your name, email or phone, and the question; it sends to Raju's inbox at nagarajugandu76@gmail.com (with a pre-filled Gmail / mail-app fallback if direct send is unavailable). Or tap a topic below for an instant answer.";
  }
  function ask(text){
    if(!text.trim()) return;
    addMsg(text, "me");
    setTimeout(function(){ addMsg(answer(text), "bot"); }, reduceMotion ? 0 : 350);
  }
  var askChips = document.getElementById("ask-chips");
  askChips.innerHTML = "";
  faqs.forEach(function(f){
    if(f.chip === false) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "ask-chip"; b.textContent = f.q;
    b.addEventListener("click", function(){ ask(f.q); });
    askChips.appendChild(b);
  });
  form.addEventListener("submit", function(e){
    e.preventDefault();
    ask(input.value);
    input.value = "";
    input.focus();
  });
  /* Send to Raju — direct send via Web3Forms, no email app.
     On any failure/timeout we never fake success — the visitor gets a
     prominent pre-filled Gmail / mail-app / copy fallback with their
     typed message preserved. */
  var sendForm = document.getElementById("send-form");
  var sendStatus = document.getElementById("send-status");
  var sendToast = document.getElementById("send-toast");
  var sendFallback = document.getElementById("send-fallback");
  var toastTimer = null;
  function showToast(html, isError, ms){
    if(!sendToast) return;
    sendToast.innerHTML = html;
    sendToast.classList.toggle("is-error", !!isError);
    sendToast.classList.add("show");
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ sendToast.classList.remove("show"); }, ms || 4000);
  }
  if(sendForm){
    function field(name){ var el = sendForm.elements[name]; return el ? String(el.value || "").trim() : ""; }
    function buildMessage(){
      var name = field("name"), contact = field("contact");
      var topic = field("topic") || "Something else", question = field("question");
      var subject = "[Portfolio] " + topic + (name ? " \u2014 " + name : "");
      var bodyText = "Hi Raju,\n\n" + question + "\n\n\u2014\nName: " + name +
        "\nEmail / phone: " + contact + "\nTopic: " + topic +
        "\nSent from your portfolio (Ask Raju).";
      return {
        name: name, contact: contact, topic: topic, question: question,
        subject: subject, bodyText: bodyText,
        gmail: "https://mail.google.com/mail/?view=cm&fs=1&to=nagarajugandu76@gmail.com" +
          "&su=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(bodyText),
        mailto: "mailto:nagarajugandu76@gmail.com?subject=" + encodeURIComponent(subject) +
          "&body=" + encodeURIComponent(bodyText)
      };
    }
    function refreshAltLinks(){
      var m = buildMessage();
      [["send-gmail", m.gmail], ["send-mailto", m.mailto],
       ["send-fb-gmail", m.gmail], ["send-fb-mailto", m.mailto]].forEach(function(pair){
        var a = document.getElementById(pair[0]);
        if(a) a.href = pair[1];
      });
      return m;
    }
    sendForm.addEventListener("input", refreshAltLinks);
    sendForm.addEventListener("change", refreshAltLinks);
    refreshAltLinks();
    var copyBtn = document.getElementById("send-copy");
    if(copyBtn){
      copyBtn.addEventListener("click", function(){
        var m = buildMessage();
        var text = "To: nagarajugandu76@gmail.com\nSubject: " + m.subject + "\n\n" + m.bodyText;
        function done(){ copyBtn.textContent = "Copied \u2713 — paste it into any email"; }
        if(navigator.clipboard && navigator.clipboard.writeText){
          navigator.clipboard.writeText(text).then(done, function(){ copyBtn.textContent = "Copy blocked — use Gmail above"; });
        } else {
          var ta = document.createElement("textarea");
          ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select();
          try { document.execCommand("copy"); done(); }
          catch(e){ copyBtn.textContent = "Copy blocked — use Gmail above"; }
          document.body.removeChild(ta);
        }
      });
    }
    sendForm.addEventListener("submit", function(e){
      e.preventDefault();
      var m = refreshAltLinks();
      if(!m.name || !m.contact || !m.question) return;
      var btn = sendForm.querySelector('button[type="submit"]');
      var btnHTML = btn ? btn.innerHTML : "";
      if(btn){ btn.disabled = true; btn.textContent = "Sending\u2026"; }
      if(sendFallback) sendFallback.hidden = true;
      if(sendStatus){ sendStatus.style.display = "none"; sendStatus.classList.remove("is-error"); }
      var payload = {
        access_key: "4ad04774-1e3c-4042-aed1-438312ea63ea",
        name: m.name,
        contact: m.contact,
        topic: m.topic,
        subject: m.subject,
        message: m.bodyText
      };
      /* Web3Forms validates the email field, so only send it when the
         visitor actually gave an email — a phone number rides along in
         contact/message instead, so Raju can still reply. */
      if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.contact)) payload.email = m.contact;
      function restoreBtn(){ if(btn){ btn.disabled = false; btn.innerHTML = btnHTML; } }
      function fail(){
        restoreBtn();
        refreshAltLinks();
        var title = document.getElementById("send-fallback-title");
        var text = document.getElementById("send-fallback-text");
        if(title) title.textContent = "Direct send didn't go through.";
        if(text) text.textContent = "Your message is still here \u2014 send it from your own inbox instead, already pre-filled:";
        if(sendFallback){
          sendFallback.hidden = false;
          sendFallback.scrollIntoView({block: "nearest", behavior: "smooth"});
        }
        showToast('\u26a0 Couldn\u2019t send directly. <a href="' + m.gmail + '" target="_blank" rel="noopener">Tap here to open Gmail instead</a> \u2014 your message is pre-filled.', true, 10000);
        if(sendStatus){
          sendStatus.innerHTML = 'Not sent yet \u2014 use the <b>Gmail / mail app</b> buttons below; your message is pre-filled, nothing to retype.';
          sendStatus.classList.add("is-error");
          sendStatus.style.display = "block";
        }
      }
      var controller = ("AbortController" in window) ? new AbortController() : null;
      var timer = controller ? setTimeout(function(){ controller.abort(); }, 15000) : null;
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      }).then(function(res){
        return res.json().catch(function(){ return {}; }).then(function(data){
          if(timer) clearTimeout(timer);
          var ok = res.ok && data.success === true;
          if(!ok){
            fail();
            return;
          }
          restoreBtn();
          sendForm.reset();
          refreshAltLinks();
          if(sendFallback) sendFallback.hidden = true;
          showToast("\u2705 Mail sent to Raju", false, 4000);
          if(sendStatus){
            sendStatus.textContent = "\u2705 Mail sent to Raju \u2014 he'll reply to the email or phone you shared.";
            sendStatus.classList.remove("is-error");
            sendStatus.style.display = "block";
          }
        });
      }).catch(function(){ if(timer) clearTimeout(timer); fail(false); });
    });
  }

  /* Hide the sticky bar while typing, so it never covers the field or keyboard area */
  var topbar = document.querySelector(".topbar");
  [form, sendForm].forEach(function(f){
    if(!f || !topbar) return;
    f.addEventListener("focusin", function(){ topbar.classList.add("bar-hidden"); });
    f.addEventListener("focusout", function(){ setTimeout(function(){ if(!f.contains(document.activeElement)) topbar.classList.remove("bar-hidden"); }, 60); });
  });

  body.innerHTML = "";
  addMsg("Hi — ask about QA \u2192 SDET, Amazon QAE prep, GenAI QA, his career or projects. Tap a topic for a detailed answer, or send your question to Raju himself with the form below.", "bot");
})();
