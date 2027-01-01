/* Subpage router — short main page, full-detail hash-routed page views.
   Back to main restores the exact scroll position (and originating link)
   the visitor left from. History state carries each page's scroll position
   so browser Back/Forward restore it too; sessionStorage keeps the main
   return point across a subpage reload/deep link in the same tab. */
(function(){
  "use strict";
  var PAGES={
    "main":{label:"Main page",title:"Nagaraju Gandu — SDET, Salesforce · Ex-Amazon"},
    "experience":{label:"Experience page",title:"Experience — Nagaraju Gandu"},
    "projects":{label:"Projects page",title:"Projects — Nagaraju Gandu"},
    "test-lab":{label:"Test Lab page",title:"Test Lab — Nagaraju Gandu"},
    "built":{label:"Built page",title:"Things I Built — Nagaraju Gandu"},
    "mentoring":{label:"Mentoring page",title:"Mentoring — Nagaraju Gandu"},
    "quality":{label:"Quality Lab page",title:"Quality Lab — Nagaraju Gandu"}
  };
  var ALIASES={
    "":"main","home":"main","main":"main","main-content":"main","start":"main","ask":"main",
    "work":"experience","experience":"experience","skills":"experience",
    "projects":"projects","github":"projects",
    "lab":"test-lab","test-lab":"test-lab","testlab":"test-lab",
    "built":"built","mentoring":"mentoring","quality":"quality"
  };
  var SECTION_PAGE={
    home:"main",start:"main","experience-teaser":"main","test-lab-teaser":"main",
    "built-mentoring-teaser":"main",ask:"main","quality-teaser":"main",
    work:"experience",experience:"experience",skills:"experience",
    projects:"projects",lab:"test-lab",built:"built",mentoring:"mentoring",
    quality:"quality",qresult:"quality",qrun:"quality"
  };
  var views={};
  Array.prototype.forEach.call(document.querySelectorAll(".page-view[data-page]"),function(el){
    views[el.getAttribute("data-page")]=el;
  });
  var announceEl=document.getElementById("page-announce");
  var current="main";
  var mainReturn={scrollY:0,origin:null};
  var pageScroll={};
  var restoring=false;
  try{
    var saved=JSON.parse(window.sessionStorage.getItem("ng-main-return-v1")||"null");
    if(saved&&typeof saved.scrollY==="number") mainReturn=saved;
  }catch(e){}
  if("scrollRestoration" in history) history.scrollRestoration="manual";

  function routeHash(page,section){
    var base=page==="main"?"#/":"#/"+page;
    return section?base+"/"+section:base;
  }
  function parseHash(hash){
    var raw=String(hash||"").replace(/^#/,"");
    if(raw===""||raw==="/") return {page:"main",section:null,legacy:false};
    if(raw.charAt(0)==="/"){
      var parts=raw.slice(1).split("/").filter(Boolean);
      var page=ALIASES[parts[0]]||"main";
      return {page:page,section:parts[1]||null,legacy:false};
    }
    var legacyPage=ALIASES[raw]||SECTION_PAGE[raw]||"main";
    return {page:legacyPage,section:raw==="main-content"||raw==="home"?null:raw,legacy:true};
  }
  function saveMainReturn(){
    try{window.sessionStorage.setItem("ng-main-return-v1",JSON.stringify(mainReturn));}catch(e){}
  }
  function stateFor(page,scrollY,section){
    return {portfolioPage:page,scrollY:typeof scrollY==="number"?scrollY:window.scrollY,
      section:section||null,mainReturn:mainReturn};
  }
  function rememberCurrent(){
    pageScroll[current]=window.scrollY;
    try{
      var st=history.state||{};
      history.replaceState(stateFor(current,window.scrollY,st.section||null),"",routeHash(current,st.section||null));
    }catch(e){}
  }
  function setActiveNav(page){
    Array.prototype.forEach.call(document.querySelectorAll("[data-nav-page]"),function(a){
      var active=a.getAttribute("data-nav-page")===page;
      a.classList.toggle("active",active);
      if(active) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current");
    });
  }
  function instantScroll(y){
    var root=document.documentElement;
    var previous=root.style.scrollBehavior;
    root.style.scrollBehavior="auto";
    window.scrollTo(0,Math.max(0,y));
    requestAnimationFrame(function(){root.style.scrollBehavior=previous;});
  }
  function scrollToSection(section){
    if(!section){instantScroll(0);return;}
    var el=document.getElementById(section);
    if(!el){instantScroll(0);return;}
    var top=el.getBoundingClientRect().top+window.scrollY-58;
    instantScroll(top);
  }
  function render(page,options){
    options=options||{};
    if(!views[page]) page="main";
    current=page;
    Object.keys(views).forEach(function(key){
      var active=key===page;
      views[key].hidden=!active;
      views[key].classList.toggle("is-active",active);
    });
    document.body.setAttribute("data-current-page",page);
    document.title=PAGES[page].title;
    setActiveNav(page);
    if(announceEl) announceEl.textContent=PAGES[page].label;
    restoring=true;
    if(typeof options.scrollY==="number"){
      instantScroll(options.scrollY);
    }else if(options.section){
      scrollToSection(options.section);
    }else{
      instantScroll(0);
    }
    requestAnimationFrame(function(){
      if(typeof options.scrollY==="number") instantScroll(options.scrollY);
      else if(options.section) scrollToSection(options.section);
      if(options.focusOrigin&&mainReturn.origin){
        var origin=document.querySelector('[data-route-origin="'+mainReturn.origin+'"]');
        if(origin) origin.focus({preventScroll:true});
      }else if(options.focus!==false){
        views[page].focus({preventScroll:true});
      }
      /* Focus must never move the restored position. */
      if(typeof options.scrollY==="number") instantScroll(options.scrollY);
      else if(options.section) scrollToSection(options.section);
      restoring=false;
      window.dispatchEvent(new Event("resize"));
    });
  }
  function go(page,options){
    options=options||{};
    if(!views[page]) page="main";
    var section=options.section||null;
    if(current==="main"&&page!=="main"&&!options.keepMainReturn){
      mainReturn={scrollY:window.scrollY,origin:options.origin||null};
      saveMainReturn();
    }
    rememberCurrent();
    var targetScroll;
    if(page==="main"&&options.restoreMain!==false&&!section){
      targetScroll=mainReturn.scrollY||0;
    }else if(typeof options.scrollY==="number"){
      targetScroll=options.scrollY;
    }else if(!section&&options.restorePageScroll&&typeof pageScroll[page]==="number"){
      targetScroll=pageScroll[page];
    }
    var hash=routeHash(page,section);
    if(options.push!==false){
      try{history.pushState(stateFor(page,typeof targetScroll==="number"?targetScroll:0,section),"",hash);}catch(e){location.hash=hash;}
    }
    render(page,{section:section,scrollY:targetScroll,focus:options.focus,
      focusOrigin:page==="main"&&options.restoreMain!==false&&!section});
    if(options.runQuality){
      var btn=document.getElementById("qrun-btn");
      if(btn&&!btn.disabled) setTimeout(function(){btn.click();},60);
    }
    return page;
  }
  function backToMain(origin){
    return go("main",{restoreMain:true,origin:origin||null});
  }
  function isInternalLink(a){
    var href=a.getAttribute("href")||"";
    return href.charAt(0)==="#"&&href.length>1&&!a.hasAttribute("download");
  }
  Array.prototype.forEach.call(document.querySelectorAll("a[href^='#']"),function(a,i){
    if(isInternalLink(a)) a.setAttribute("data-route-origin",String(i));
  });
  document.addEventListener("click",function(e){
    var a=e.target.closest?e.target.closest("a[href^='#']"):null;
    if(!a||!isInternalLink(a)) return;
    if(a.classList.contains("skip-link")){
      e.preventDefault();
      if(current!=="main") go("main",{restoreMain:false,scrollY:0,focus:false});
      var main=document.getElementById("main-content");
      if(main) main.focus({preventScroll:true});
      instantScroll(0);
      return;
    }
    var parsed=parseHash(a.getAttribute("href"));
    e.preventDefault();
    if(a.hasAttribute("data-back-main")){
      backToMain(a.getAttribute("data-route-origin"));
      return;
    }
    if(parsed.page==="main"&&current!=="main"&&!parsed.section){
      backToMain(a.getAttribute("data-route-origin"));
      return;
    }
    if(parsed.page===current&&!parsed.section&&!a.hasAttribute("data-run-quality")){
      window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
      try{history.replaceState(stateFor(current,0,null),"",routeHash(current,null));}catch(err){}
      return;
    }
    go(parsed.page,{section:parsed.section,origin:a.getAttribute("data-route-origin"),
      runQuality:a.hasAttribute("data-run-quality")});
  });
  window.addEventListener("popstate",function(e){
    var parsed=parseHash(location.hash);
    var st=e.state||{};
    if(st.mainReturn&&typeof st.mainReturn.scrollY==="number"){
      mainReturn=st.mainReturn; saveMainReturn();
    }
    render(parsed.page,{section:st.section||parsed.section,
      scrollY:typeof st.scrollY==="number"?st.scrollY:undefined,
      focusOrigin:parsed.page==="main"&&typeof st.scrollY==="number"});
  });
  window.addEventListener("hashchange",function(){
    var parsed=parseHash(location.hash);
    if(parsed.page!==current) render(parsed.page,{section:parsed.section});
  });
  var scrollTimer=null;
  window.addEventListener("scroll",function(){
    if(restoring) return;
    pageScroll[current]=window.scrollY;
    if(scrollTimer) return;
    scrollTimer=setTimeout(function(){
      scrollTimer=null;
      try{
        var st=history.state||{};
        history.replaceState(stateFor(current,window.scrollY,st.section||null),"",routeHash(current,st.section||null));
      }catch(e){}
    },180);
  },{passive:true});

  var initial=parseHash(location.hash);
  try{
    history.replaceState(stateFor(initial.page,initial.section?0:0,initial.section),"",routeHash(initial.page,initial.section));
  }catch(e){}
  render(initial.page,{section:initial.section,focus:false});
  document.documentElement.setAttribute("data-router-ready","true");
  window.PortfolioRouter={
    go:go,backToMain:backToMain,parseHash:parseHash,routeHash:routeHash,
    current:function(){return current;},
    mainReturn:function(){return {scrollY:mainReturn.scrollY,origin:mainReturn.origin};},
    pages:Object.keys(PAGES)
  };
})();
