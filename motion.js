/* Motion layer — scroll reveal, counting metrics, reading progress, nav
   scrollspy. All of it is decoration: with JS off or reduced motion on,
   the page is complete and still. */
(function(){
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Evidence numbers count up to their real values, in step with the
     rows checking themselves off. Final text is restored exactly. */
  if(!reduce){
    Array.prototype.forEach.call(document.querySelectorAll(".ev-row .num"), function(el, i){
      var original = el.innerHTML;
      var m = el.textContent.match(/([\d,]+(?:\.\d+)?)/);
      if(!m) return;
      var target = parseFloat(m[1].replace(/,/g, ""));
      var decimals = (m[1].split(".")[1] || "").length;
      var prefix = el.textContent.slice(0, m.index);
      var suffixHTML = original.slice(original.indexOf(m[1]) + m[1].length);
      var start = null, delay = 550 + i * 130, duration = 950;
      function frame(ts){
        if(start === null) start = ts;
        var t = ts - start - delay;
        if(t < 0){ requestAnimationFrame(frame); return; }
        var p = Math.min(t / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = target * eased;
        el.innerHTML = prefix + val.toLocaleString("en-IN",{minimumFractionDigits:decimals,maximumFractionDigits:decimals}) + suffixHTML;
        if(p < 1) requestAnimationFrame(frame);
        else el.innerHTML = original;
      }
      requestAnimationFrame(frame);
    });
  }

  /* Reading progress line */
  if(!reduce){
    var bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    var ticking = false;
    function updateBar(){
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      bar.style.transform = "scaleX(" + p + ")";
      ticking = false;
    }
    window.addEventListener("scroll", function(){
      if(!ticking){ ticking = true; requestAnimationFrame(updateBar); }
    }, {passive:true});
    window.addEventListener("resize", updateBar);
    updateBar();
  }

  if(reduce || !("IntersectionObserver" in window)){
    /* Still draw the section rules — just without the travel. */
    Array.prototype.forEach.call(document.querySelectorAll(".sec-head"), function(h){ h.classList.add("drawn"); });
    return;
  }
  document.documentElement.classList.add("anim");

  /* Reveal major blocks once as they arrive, lightly staggered when a
     group enters together. Classes are cleaned up afterwards so hover
     transforms and shadows behave normally. */
  var targets = document.querySelectorAll(
    ".sec-head,.gh-head,.gh-card,.path,.teaser-panel,.lab-teaser,.teaser-column,.quality-teaser,.roles-grid,.lab,.skills-head,.skill-groups," +
    ".quality-verdict,.quality-table-wrap,.quality-fixes," +
    ".job,.edu,.built-row,.mentor-hero,.catalog-group,.mentor-more,.ask-copy,.chat,.send-card,.foot-grid");
  var io = new IntersectionObserver(function(entries){
    var batch = 0;
    entries.forEach(function(entry){
      if(!entry.isIntersecting) return;
      var el = entry.target;
      io.unobserve(el);
      var delay = Math.min(batch++ * 70, 210);
      el.style.setProperty("--d", delay + "ms");
      el.classList.add("in");
      if(el.classList.contains("sec-head")) el.classList.add("drawn");
      setTimeout(function(){
        el.classList.remove("reveal", "in");
        el.style.removeProperty("--d");
      }, 700 + delay);
    });
  }, {threshold: 0.12, rootMargin: "0px 0px -6% 0px"});
  Array.prototype.forEach.call(targets, function(el){
    /* Anything already on screen at load (the hero's neighbours) is left
       alone — the hero entrance covers the first impression. */
    var r = el.getBoundingClientRect();
    if(r.top < window.innerHeight * 0.92){
      if(el.classList.contains("sec-head")) el.classList.add("drawn");
      return;
    }
    el.classList.add("reveal");
    io.observe(el);
  });

  /* Scrollspy: mark the nav link for the section being read. */
  var links = {};
  Array.prototype.forEach.call(document.querySelectorAll('.nav-links a[href^="#"]:not([href^="#/"])'), function(a){
    links[a.getAttribute("href").slice(1)] = a;
  });
  var spy = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(!entry.isIntersecting) return;
      Object.keys(links).forEach(function(id){ links[id].classList.remove("active"); });
      var link = links[entry.target.id];
      if(link) link.classList.add("active");
    });
  }, {rootMargin: "-38% 0px -55% 0px"});
  Object.keys(links).forEach(function(id){
    var sec = document.getElementById(id);
    if(sec) spy.observe(sec);
  });
})();
