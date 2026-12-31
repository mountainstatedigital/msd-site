(function () {
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var vh = window.innerHeight;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function $(id) { return document.getElementById(id); }

  var host = location.hostname;
  if (/\.pages\.dev$/.test(host) || host === "localhost" || host === "127.0.0.1") {
    var note = $("draft-note");
    if (note) note.hidden = false;
    var robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
  }

  var heroes = document.querySelectorAll(".hero, .phero");
  function heroIn() { Array.prototype.forEach.call(heroes, function (h) { h.classList.add("is-in"); }); }
  if (reduce) heroIn();
  else if (document.fonts && document.fonts.ready) {
    var done = false;
    var go = function () { if (!done) { done = true; requestAnimationFrame(heroIn); } };
    document.fonts.ready.then(go);
    setTimeout(go, 700);
  } else setTimeout(heroIn, 60);

  var timeEl = $("rail-time");
  function tick() {
    if (!timeEl) return;
    try {
      timeEl.textContent = new Date().toLocaleTimeString("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" }) + " ET";
    } catch (e) { timeEl.textContent = "ET"; }
  }
  tick();
  setInterval(tick, 30000);

  var feetEl = $("rail-feet"), whereEl = $("rail-where"), dotEl = $("rail-dot");
  var LOW = 564, HIGH = 4863;

  var hdr = $("hdr"), lastY = window.scrollY, menuOpen = false;

  var menuBtn = $("menu-btn"), menu = $("menu");
  var menuLinks = menu ? menu.querySelectorAll(".menu-link") : [];
  Array.prototype.forEach.call(menuLinks, function (a) {
    var text = a.textContent;
    a.setAttribute("aria-label", text);
    a.textContent = "";
    for (var i = 0; i < text.length; i += 1) {
      var ch = document.createElement("span");
      ch.className = "ch";
      ch.setAttribute("aria-hidden", "true");
      var tr = document.createElement("span");
      tr.className = "ch-track";
      tr.style.transitionDelay = (i * 0.018) + "s";
      var c = text.charAt(i) === " " ? "\u00a0" : text.charAt(i);
      var s1 = document.createElement("span"); s1.textContent = c;
      var s2 = document.createElement("span"); s2.textContent = c;
      tr.appendChild(s1); tr.appendChild(s2); ch.appendChild(tr); a.appendChild(ch);
    }
  });
  function setMenu(open) {
    menuOpen = open;
    var r = menuBtn.getBoundingClientRect();
    var mr = menu.getBoundingClientRect();
    var x = r.left + r.width / 2 - mr.left, y = r.top + r.height / 2 - mr.top;
    var rad = Math.hypot(Math.max(x, mr.width - x), Math.max(y, mr.height - y));
    menu.style.clipPath = "circle(" + (open ? rad : 0) + "px at " + x + "px " + y + "px)";
    doc.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.lastChild.textContent = open ? "Close" : "Menu";
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    if (open) { menu.removeAttribute("inert"); document.body.style.overflow = "hidden"; hdr.classList.remove("is-hidden"); setTimeout(function () { if (menuLinks[0]) menuLinks[0].focus(); }, 80); }
    else { menu.setAttribute("inert", ""); document.body.style.overflow = ""; }
  }
  if (menuBtn && menu) {
    menu.setAttribute("inert", "");
    menuBtn.addEventListener("click", function () { setMenu(!menuOpen); });
    Array.prototype.forEach.call(menuLinks, function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menuOpen) { setMenu(false); menuBtn.focus(); } });
  }

  var fills = Array.prototype.slice.call(document.querySelectorAll(".fill-text")).map(function (el) { return { el: el, words: [] }; });
  fills.forEach(function (f) {
    var fill = f.el, words = f.words;
    var walk = function (node, inEm) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var s = document.createElement("span");
            s.className = inEm ? "wd em" : "wd";
            s.textContent = p;
            frag.appendChild(s); words.push(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n, inEm || n.tagName === "EM");
      });
    };
    walk(fill, false);
    if (reduce) words.forEach(function (w) { w.classList.add("on"); });
  });

  var pile = $("pile"), cards = [], words3 = null;
  var LAND = [-7, 5, -3, 8], DX = [-46, 34, -14, 24], DY = [-14, 8, -4, 18], SIDE = [1, -1, 1, -1];
  if (pile && !reduce && vh >= 560) {
    doc.classList.add("js-pin");
    cards = Array.prototype.slice.call(pile.querySelectorAll(".card"));
    words3 = pile.querySelector(".pile-words");
  }

  var field = $("build-field");

  var mbar = $("mbar"), contact = $("contact"), formFocus = false;
  var form = $("preview-form");
  if (form) {
    form.addEventListener("focusin", function () { formFocus = true; });
    form.addEventListener("focusout", function () { formFocus = false; });
  }

  var sun = document.querySelector(".hero-sun");

  var ticking = false, velocity = 0;
  function frame() {
    ticking = false;
    var y = window.scrollY;
    var max = Math.max(1, doc.scrollHeight - vh);
    var p = clamp(y / max, 0, 1);

    if (feetEl) {
      var ft = Math.round(LOW + (HIGH - LOW) * p);
      feetEl.textContent = ft.toLocaleString("en-US");
      whereEl.textContent = p < 0.04 ? "Huntington, WV" : p > 0.97 ? "Spruce Knob, WV" : "Climbing";
      dotEl.style.transform = "translateY(" + (6 - p * 150) + "px)";
    }

    if (hdr && !menuOpen) {
      if (y > 240 && y > lastY + 4) hdr.classList.add("is-hidden");
      else if (y < lastY - 4 || y < 240) hdr.classList.remove("is-hidden");
    }
    velocity = y - lastY;
    lastY = y;

    if (!reduce && sun && y < vh * 1.2) sun.style.transform = "translateY(" + (y * 0.3) + "px)";

    if (!reduce) fills.forEach(function (f) {
      var fr = f.el.getBoundingClientRect();
      if (fr.top > vh || fr.bottom < 0) return;
      var start = vh * 0.82, end = vh * 0.42;
      var fp = clamp((start - fr.top) / ((start - end) + fr.height), 0, 1);
      var n = Math.round(fp * f.words.length);
      for (var i = 0; i < f.words.length; i += 1) f.words[i].classList.toggle("on", i < n);
    });

    if (cards.length) {
      var pr = pile.getBoundingClientRect();
      var pp = clamp(-pr.top / Math.max(1, pr.height - vh), 0, 1);
      if (pr.top < vh && pr.bottom > 0) {
        for (var c = 0; c < cards.length; c += 1) {
          var t = easeOut(clamp((pp - 0.06 - c * 0.19) / 0.24, 0, 1));
          var ty = (1 - t) * vh * 1.1 + DY[c];
          var rot = LAND[c] + (1 - t) * SIDE[c] * 46;
          var dim = clamp((pp - 0.3 - c * 0.19) / 0.3, 0, 1) * (c < cards.length - 1 ? 0.14 : 0);
          cards[c].style.transform = "translate(calc(-50% + " + DX[c] + "px), " + ty + "px) rotate(" + rot + "deg)";
          cards[c].style.filter = dim > 0 ? "brightness(" + (1 - dim) + ")" : "";
        }
        var shrink = clamp((pp - 0.2) / 0.6, 0, 1);
        words3.style.transform = "scale(" + (1 - shrink * 0.16) + ")";
        words3.style.opacity = String(1 - shrink * 0.35);
      }
    }

    if (field && !reduce) {
      var br = field.getBoundingClientRect();
      if (br.top < vh && br.bottom > 0) {
        var q = clamp((vh - br.top) / (vh * 0.85), 0, 1);
        if (q >= 1) field.style.clipPath = "";
        else field.style.clipPath = "inset(0 " + ((1 - q) * 22) + "% round " + Math.round((1 - q) * vh * 0.5) + "px)";
      }
    }

    if (mbar && contact) {
      var cr = contact.getBoundingClientRect();
      mbar.classList.toggle("is-hidden", formFocus || (cr.top < vh * 0.6 && cr.bottom > vh * 0.4));
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { vh = window.innerHeight; onScroll(); });
  document.addEventListener("focusin", function () { setTimeout(onScroll, 0); });
  frame();

  var revealTargets = Array.prototype.slice.call(document.querySelectorAll(".mline, .foot-giant, .build-head, .reveal"));
  var rows = Array.prototype.slice.call(document.querySelectorAll(".build .row"));
  rows.forEach(function (r) { r.classList.add("rise"); });
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.2, rootMargin: "0px 0px -6% 0px" });
    revealTargets.forEach(function (el) { io.observe(el); });
    var rowIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var list = e.target.parentNode.children, idx = Array.prototype.indexOf.call(list, e.target);
          e.target.style.transitionDelay = (idx * 0.06) + "s";
          e.target.classList.add("is-in");
          rowIo.unobserve(e.target);
        }
      });
    }, { threshold: 0.1 });
    rows.forEach(function (r) { rowIo.observe(r); });
  } else {
    revealTargets.concat(rows).forEach(function (el) { el.classList.add("is-in"); });
  }

  Array.prototype.forEach.call(document.querySelectorAll(".stagger"), function (list) {
    Array.prototype.forEach.call(list.children, function (c, i) { c.style.transitionDelay = (i * 0.08) + "s"; });
  });

  var jobIn = $("job-value"), jobOut = $("jobs-out");
  if (jobIn && jobOut) {
    var calc = function () {
      var v = parseFloat(String(jobIn.value).replace(/[^0-9.]/g, ""));
      if (!v || v <= 0) { jobOut.textContent = "Enter what one job is worth to you."; return; }
      var n = 197 / v;
      var r = Math.round(n * 10) / 10;
      var txt = n < 1 ? "Less than one extra job a month covers the $197." : r === 1 ? "About one extra job a month covers the $197." : "About " + r + " extra jobs a month cover the $197.";
      jobOut.textContent = txt;
    };
    jobIn.addEventListener("input", calc);
    calc();
  }

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var line = $("tab-line");
  function placeLine(tab) {
    if (!line || !tab) return;
    line.style.width = tab.offsetWidth + "px";
    line.style.transform = "translate(" + tab.offsetLeft + "px, " + (tab.offsetTop + tab.offsetHeight - line.parentNode.offsetHeight) + "px)";
  }
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      var panel = $(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on) {
        Array.prototype.forEach.call(panel.querySelectorAll(".row"), function (r, i) {
          if (reduce) { r.classList.add("is-in"); return; }
          r.classList.remove("is-in");
          r.style.transitionDelay = (i * 0.05) + "s";
          void r.offsetWidth;
          r.classList.add("is-in");
        });
      }
    });
    if (focus) tab.focus();
    placeLine(tab);
  }
  if (tabs.length) {
    tabs.forEach(function (t, i) {
      if (i > 0) $(t.getAttribute("aria-controls")).hidden = true;
      t.addEventListener("click", function () { selectTab(t, false); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, j = tabs.indexOf(t);
        if (k === "ArrowRight") { e.preventDefault(); selectTab(tabs[(j + 1) % tabs.length], true); }
        else if (k === "ArrowLeft") { e.preventDefault(); selectTab(tabs[(j + tabs.length - 1) % tabs.length], true); }
        else if (k === "Home") { e.preventDefault(); selectTab(tabs[0], true); }
        else if (k === "End") { e.preventDefault(); selectTab(tabs[tabs.length - 1], true); }
      });
    });
    var placeSel = function () { placeLine(tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0]); };
    placeSel();
    window.addEventListener("resize", placeSel);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeSel);
  }

  var track = $("marquee");
  if (track && !reduce && "IntersectionObserver" in window) {
    var mx = 0, dir = 1, running = false, raf = 0;
    var loop = function () {
      var third = track.scrollWidth / 3;
      if (velocity > 1) dir = 1; else if (velocity < -1) dir = -1;
      var boost = Math.min(14, Math.abs(velocity) * 0.4);
      velocity *= 0.9;
      mx -= dir * (0.6 + boost);
      if (mx <= -third) mx += third;
      if (mx > 0) mx -= third;
      track.style.transform = "translate3d(" + mx + "px, 0, 0)";
      if (running) raf = requestAnimationFrame(loop);
    };
    new IntersectionObserver(function (entries) {
      var vis = entries[0].isIntersecting;
      if (vis && !running) { running = true; raf = requestAnimationFrame(loop); }
      else if (!vis) { running = false; cancelAnimationFrame(raf); }
    }).observe(track);
  }
})();
