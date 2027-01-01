/* One single scrolling page. Top navigation scrolls to sections on this
   page. Old subpage deep links (#/experience, #/projects, #/test-lab,
   #/built, #/mentoring, #/quality) and old anchors (#lab, #quality)
   still land on the matching section here. */
(function(){
  "use strict";
  var ALIASES = {
    "":"home", "main":"home", "home":"home", "main-content":"home",
    "start":"start", "work":"work", "lab":"lab", "test-lab":"lab",
    "testlab":"lab", "experience":"experience", "skills":"skills",
    "projects":"projects", "github":"projects", "built":"built",
    "mentoring":"mentoring", "ask":"ask", "quality":"quality",
    "experience-teaser":"experience", "test-lab-teaser":"lab",
    "built-mentoring-teaser":"built", "quality-teaser":"quality"
  };
  function targetFor(hash){
    var raw = String(hash || "").replace(/^#/, "").replace(/^\//, "");
    var parts = raw.split("/").filter(Boolean);
    if(!parts.length) return "home";
    if(parts.length > 1 && document.getElementById(parts[1])) return parts[1];
    if(ALIASES[parts[0]]) return ALIASES[parts[0]];
    return document.getElementById(parts[0]) ? parts[0] : null;
  }
  function goTo(id, smooth){
    var el = id && document.getElementById(id);
    if(!el) return false;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({behavior: smooth && !reduce ? "smooth" : "auto", block: "start"});
    return true;
  }
  function handle(smooth){
    var id = targetFor(location.hash);
    if(!id) return;
    if(location.hash.indexOf("#/") === 0){
      try{ history.replaceState(null, "", "#" + id); }catch(e){}
    }
    goTo(id, smooth);
  }
  document.addEventListener("click", function(e){
    var a = e.target.closest ? e.target.closest("a[href^='#/']") : null;
    if(!a) return;
    var id = targetFor(a.getAttribute("href"));
    if(!id) return;
    e.preventDefault();
    try{ history.pushState(null, "", "#" + id); }
    catch(err){ location.hash = id; return; }
    goTo(id, true);
  });
  window.addEventListener("hashchange", function(){ handle(true); });
  window.addEventListener("popstate", function(){ handle(true); });
  window.PortfolioAnchors = {targetFor: targetFor, goTo: goTo};
  if(location.hash){
    handle(false);
    requestAnimationFrame(function(){ handle(false); });
  }
})();
