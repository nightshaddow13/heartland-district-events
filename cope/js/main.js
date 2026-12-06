/* COPE Weekend – shared layout + small behaviours. No dependencies. */
(function () {
  "use strict";

  // ---- Edit these in one place ------------------------------------------------
  var SITE = {
    name: "COPE Weekend",
    year: "2027",
    registrationUrl: "https://scoutingevent.com/089-122082-276329",
    eventUrl: "https://scoutingevent.com/089-COPE",
    mapsUrl: "https://www.google.com/maps?q=27.9012177,-81.4420046",
    groupMeUrl: "", // <-- paste your GroupMe join link here, e.g. https://groupme.com/join_group/XXXXX/YYYY
    contactEmail: "",  // <-- optional
    tentativeUntil: "2027-01-20" // banner disappears on this date (the Wednesday before the event, Eastern time)
  };
  window.COPE_SITE = SITE;
  window.COPE = {};

  var PAGES = [
    ["index.html", "Home"],
    ["check-in.html", "Check-In"],
    ["schedule.html", "Schedule"],
    ["map.html", "Camp Map"],
    ["groupme.html", "GroupMe"],
    ["info.html", "Info"],
    ["check-out.html", "Check-Out"]
  ];

  function el(html) {
    var t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstChild;
  }

  // ---- Torn-paper edge filters (used by css/style.css) ------------------------
  document.body.insertBefore(el('<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<filter id="torn-edge" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.05" numOctaves="4" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G"/></filter>' +
    '<filter id="torn-edge2" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.045 0.06" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>' +
    '</defs></svg>'), document.body.firstChild);

  // ---- Header + footer --------------------------------------------------------
  var current = (document.body.getAttribute("data-page") || "").toLowerCase();
  var links = PAGES.map(function (p) {
    var cur = p[0].replace(".html", "") === current ? ' aria-current="page"' : "";
    return '<li><a href="' + p[0] + '"' + cur + ">" + p[1] + "</a></li>";
  }).join("");

  var header = el(
    '<header class="site-header"><div class="wrap">' +
      '<a class="brand" href="index.html">COPE <span>Weekend</span></a>' +
      '<button class="nav-toggle" aria-expanded="false" aria-controls="nav">Menu</button>' +
      '<nav id="nav" aria-label="Main"><ul>' + links + "</ul></nav>" +
    "</div></header>"
  );
  document.body.insertBefore(header, document.body.firstChild);

  // ---- "Tentative" banner: shown on every page until the day before the event ------
  (function () {
    var n = nyNow();
    if (n && n.date >= SITE.tentativeUntil) return;
    var b = el('<div class="tentative" role="note"><div class="tt"><strong>Tentative:</strong> all information on this site is subject to change.</div></div>');
    header.parentNode.insertBefore(b, header.nextSibling);
    // Grow the banner open so the page eases down instead of jumping (not for reduced motion).
    var tt = b.firstChild;
    if (tt.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var h = tt.offsetHeight;
      tt.style.overflow = "hidden";
      tt.animate(
        [{ height: "0px", opacity: 0, paddingTop: 0, paddingBottom: 0, borderBottomWidth: 0 }, { height: h + "px", opacity: 1 }],
        { duration: 600, easing: "ease-out" }
      ).finished.catch(function () {}).then(function () { tt.style.overflow = ""; });
    }
  })();

  var toggle = header.querySelector(".nav-toggle");
  var nav = header.querySelector("nav");
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  document.body.appendChild(el(
    "<footer><div class=\"wrap\">" +
      "<p><strong>COPE Weekend " + SITE.year + "</strong> &middot; Greater Tampa Bay Area Council &middot; Heartland District<br>" +
      "Flaming Arrow Scout Reservation, 1201 Boy Scout Camp Rd, Lake Wales, FL 33898</p>" +
      '<p><a href="' + SITE.eventUrl + '">Official event page</a> &middot; <a href="' + SITE.registrationUrl + '">Registration</a> &middot; <a href="' + SITE.mapsUrl + '">Directions</a> &middot; <a href="https://gtbac.goss.quest/flamingarrow/">Camp website</a> &middot; <a href="/">All Heartland District events</a></p>' +
    "</div></footer>"
  ));

  // ---- GroupMe links (any element with data-groupme) --------------------------
  document.querySelectorAll("[data-groupme]").forEach(function (a) {
    if (SITE.groupMeUrl) {
      a.href = SITE.groupMeUrl;
      a.target = "_blank";
      a.rel = "noopener";
    } else {
      a.href = "groupme.html";
    }
  });

  // ---- Persistent checklists ---------------------------------------------------
  document.querySelectorAll("[data-checklist]").forEach(function (list) {
    var key = "cope2027-" + list.getAttribute("data-checklist");
    var boxes = list.querySelectorAll("input[type=checkbox]");
    var bar = document.querySelector('[data-progress="' + list.getAttribute("data-checklist") + '"]');
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) {}
    function update() {
      var done = 0, state = {};
      boxes.forEach(function (b, i) { state[i] = b.checked; if (b.checked) done++; });
      try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) {}
      if (bar) bar.firstElementChild.style.width = Math.round((done / boxes.length) * 100) + "%";
    }
    boxes.forEach(function (b, i) { b.checked = !!saved[i]; b.addEventListener("change", update); });
    update();
  });


  // ---- Day/night graphic (changes with the selected day) -----------------------
  var SUN = {
    friday:   { label: "Friday, Jan 22", rise: 7 + 17/60, set: 17 + 57/60, riseT: "7:17 AM", setT: "5:57 PM",
                note: "Sunset 5:57 PM. Arrive, set up before dark, then check in at Jenkins Hall during the COPE Intro.",
                blocks: [[17, 19.5, "ARRIVALS", "#5f8f72"], [19.5, 21.5, "INTRO+GAMES", "#f2a33a"]] },
    saturday: { label: "Saturday, Jan 23", rise: 7 + 16/60, set: 17 + 58/60, riseT: "7:16 AM", setT: "5:58 PM",
                note: "Sunset 5:58 PM. High COPE wraps up before dark, and Night Zipline runs after dark.",
                blocks: [[9, 13, "LOW COPE", "#f2a33a"], [14, 17, "HIGH COPE", "#ff6b35"], [19, 21, "NIGHT ZIP", "#7b8cff"]] },
    sunday:   { label: "Sunday, Jan 24", rise: 7 + 16/60, set: 17 + 59/60, riseT: "7:16 AM", setT: "5:59 PM",
                note: "Sunrise 7:16 AM. Check-out opens at 9:00 and the event ends at 11:00.",
                blocks: [[9, 11, "CHECK-OUT", "#f2a33a"]] }
  };

  var EVENT_DATES = { friday: "2027-01-22", saturday: "2027-01-23", sunday: "2027-01-24" };
  var previewT = null, curDay = "saturday";
  function nyNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      return { date: o.year + "-" + o.month + "-" + o.day, t: parseInt(o.hour, 10) + parseInt(o.minute, 10) / 60 };
    } catch (e) { return null; }
  }
  function todayTab() {
    var n = nyNow(); if (!n) return null;
    for (var k in EVENT_DATES) if (EVENT_DATES[k] === n.date) return k;
    return null;
  }
  function markerTime(day) {
    if (previewT !== null) return previewT;
    var n = nyNow();
    return n && EVENT_DATES[day] === n.date ? n.t : null;
  }
  function fmtT(t) {
    var h = Math.floor(t), m = Math.round((t - h) * 60); if (m === 60) { h++; m = 0; }
    var ap = h >= 12 ? "PM" : "AM", hh = h % 12 || 12;
    return hh + ":" + (m < 10 ? "0" : "") + m + " " + ap;
  }

  // ---- Schedule parsing (the HTML slots are the single source of truth) ---------
  function to24(h, m, ap) {
    h = parseInt(h, 10); m = parseInt(m, 10);
    if (ap) { ap = ap.toUpperCase(); if (ap === "PM" && h < 12) h += 12; if (ap === "AM" && h === 12) h = 0; }
    return h + m / 60;
  }
  function parseRange(str) {
    var re = /(\d{1,2}):(\d{2})\s*(AM|PM)?/gi, a = re.exec(str), b = re.exec(str);
    if (!a) return null;
    var s, e = null;
    if (b) {
      e = to24(b[1], b[2], b[3]);
      s = to24(a[1], a[2], a[3] || b[3]);
      if (s > e && !a[3]) s -= 12;
    } else { s = to24(a[1], a[2], a[3]); }
    return { s: s, e: e };
  }
  function dayItems(day) {
    var el = document.getElementById(day), out = [];
    if (!el) return out;
    el.querySelectorAll(".slot").forEach(function (slot) {
      var tEl = slot.querySelector(".time"), h = slot.querySelector("h3");
      if (!tEl || !h) return;
      var r = parseRange(tEl.textContent); if (!r) return;
      var c = h.cloneNode(true); c.querySelectorAll(".pill").forEach(function (x) { x.remove(); });
      var title = c.textContent.replace(/\s+/g, " ").trim();
      var m = /^(breakfast|lunch|dinner)/i.exec(title);
      out.push({ el: slot, title: title, range: tEl.textContent.replace(/\s+/g, " ").trim(), s: r.s, e: r.e, meal: m ? m[1] : null });
    });
    out.forEach(function (it, i) { it.end = it.e !== null ? it.e : (out[i + 1] ? out[i + 1].s : 24); });
    return out;
  }
  function untilText(hours) {
    var mins = Math.max(1, Math.round(hours * 60)), h = Math.floor(mins / 60), m = mins % 60;
    return "in " + [h ? h + "h" : "", m ? m + "m" : ""].filter(Boolean).join(" ");
  }
  function renderNow() {
    var bar = document.getElementById("nowbar");
    if (!bar) return;
    var n = nyNow(), day = null, t = null;
    if (previewT !== null) { day = curDay; t = previewT; }
    else if (n) {
      day = todayTab(); t = n.t;
      if (!day) {
        var msg = n.date < "2027-01-22" ? "COPE Weekend starts Friday, January 22 at 5:00 PM." : (n.date > "2027-01-24" ? "Thanks for coming out to COPE Weekend!" : "");
        bar.textContent = msg; bar.className = "nowbar idle"; bar.hidden = !msg;
        document.querySelectorAll(".slot.now").forEach(function (x) { x.classList.remove("now"); });
        return;
      }
    } else { bar.hidden = true; return; }

    var items = dayItems(day), cur = null, next = null, i;
    for (i = 0; i < items.length; i++) { if (items[i].s <= t && t < items[i].end && items[i].end > items[i].s) { cur = items[i]; break; } }
    for (i = 0; i < items.length; i++) { if (items[i].s > t) { next = items[i]; break; } }
    document.querySelectorAll(".slot.now").forEach(function (x) { x.classList.remove("now"); });
    if (cur) cur.el.classList.add("now");

    function div(cls, txt) { var d = document.createElement("div"); d.className = cls; d.textContent = txt; return d; }
    bar.textContent = "";
    bar.className = "nowbar";
    bar.appendChild(div("nowlabel", "RIGHT NOW · " + fmtT(t) + (previewT !== null ? " (preview)" : "")));
    var main = cur ? (cur.meal ? "🍴 " : "📍 ") + cur.title : (next ? (items[0] && t < items[0].s ? "Not started yet" : "Free time") : "Done for the day");
    bar.appendChild(div("nowmain", main));
    if (cur) bar.appendChild(div("nowrange", cur.range));
    if (window.COPE_WX && SUN[day]) bar.appendChild(div("nowwx", COPE_WX.nowText(day, t, SUN[day])));
    if (next) bar.appendChild(div("nownext", "Next: " + next.title + " at " + fmtT(next.s) + " (" + untilText(next.s - t) + ")"));
    bar.hidden = false;
  }
  window.COPE.dayItems = dayItems;
  window.COPE.fmtT = fmtT;
  window.COPE.refresh = function () { renderSun(curDay); };
  function sx(t) { return 40 + (t - 6) * 42.5; }
  function renderSun(day) {
    curDay = day;
    var d = SUN[day], svg = document.querySelector(".sunfig svg"), cap = document.querySelector(".sunfig figcaption");
    if (!d || !svg) return;
    var r = sx(d.rise), st = sx(d.set), mid = (r + st) / 2, dusk = sx(18.5) - st, out = "";
    out += '<defs><linearGradient id="dayg" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#f2a33a"/><stop offset=".12" stop-color="#4a7a5c"/><stop offset=".88" stop-color="#4a7a5c"/><stop offset="1" stop-color="#ff6b35"/></linearGradient>';
    out += '<linearGradient id="duskg" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#ff6b35" stop-opacity=".85"/><stop offset="1" stop-color="#1b2340" stop-opacity="0"/></linearGradient></defs>';
    out += '<rect x="40" y="20" width="680" height="88" rx="10" fill="#141b36"/>';
    out += '<rect x="' + r + '" y="20" width="' + (st - r) + '" height="88" fill="url(#dayg)" opacity=".9"/>';
    out += '<rect x="' + st + '" y="20" width="' + dusk + '" height="88" fill="url(#duskg)"/>';
    out += '<g fill="#cfd5ff" opacity=".7"><circle cx="600" cy="38" r="1.5"/><circle cx="640" cy="62" r="1.2"/><circle cx="690" cy="34" r="1.6"/><circle cx="665" cy="86" r="1.2"/><circle cx="70" cy="42" r="1.3"/><circle cx="60" cy="80" r="1.2"/></g>';
    out += '<path d="M' + r + ' 108 Q' + mid + ' -32 ' + st + ' 108" fill="none" stroke="#ffe08a" stroke-width="2" stroke-dasharray="4 5" opacity=".8"/>';
    var sunop = window.COPE_WX ? COPE_WX.sunOpacity(day, d) : 1;
    out += '<g opacity="' + sunop.toFixed(2) + '"><circle cx="' + mid + '" cy="38" r="13" fill="#ffd25e"/><circle cx="' + mid + '" cy="38" r="20" fill="#ffd25e" opacity=".25"/></g>';
    if (window.COPE_WX) out += COPE_WX.layer(day, d);
    out += '<line x1="40" y1="108" x2="720" y2="108" stroke="#0b1510" stroke-width="3"/>';
    out += '<circle cx="' + r + '" cy="108" r="6" fill="#ffe08a"/><circle cx="' + st + '" cy="108" r="6" fill="#ff6b35"/>';
    out += '<text x="' + (r + 6) + '" y="96" fill="#fff" font-size="13" font-weight="700">🌄 ' + d.riseT + '</text>';
    out += '<text x="' + (st - 5) + '" y="96" fill="#fff" font-size="13" font-weight="700" text-anchor="end">' + d.setT + ' 🌇</text>';
    out += '<text x="640" y="104" fill="#aab4ff" font-size="12" font-weight="700" text-anchor="middle" letter-spacing="2">🌙 DARK ~6:30</text>';
    d.blocks.forEach(function (b) {
      var x1 = sx(b[0]), w = sx(b[1]) - x1, tl = Math.min(b[2].length * 8, w - 12);
      out += '<rect x="' + x1 + '" y="120" width="' + w + '" height="34" rx="8" fill="' + b[3] + '"/>';
      out += '<text x="' + (x1 + w / 2) + '" y="142" text-anchor="middle" fill="#0b1010" font-size="14" font-weight="700"' + (b[2].length > 2 ? ' textLength="' + tl + '" lengthAdjust="spacingAndGlyphs"' : '') + '>' + b[2] + '</text>';
    });
    dayItems(day).forEach(function (it) {
      if (!it.meal) return;
      var x1 = sx(it.s), w = sx(it.end) - x1, lab = w < 55 ? "\uD83C\uDF74" : "\uD83C\uDF74 " + it.meal.toUpperCase();
      out += '<rect x="' + x1 + '" y="158" width="' + w + '" height="18" rx="6" fill="#cdb98a"/>';
      out += '<text x="' + (x1 + w / 2) + '" y="171" text-anchor="middle" fill="#2a2208" font-size="11" font-weight="700"' + (lab.length > 2 ? ' textLength="' + Math.min(lab.length * 6.5, w - 8) + '" lengthAdjust="spacingAndGlyphs"' : '') + '>' + lab + '</text>';
    });
    out += '<g fill="#6a5f48" font-size="12" text-anchor="middle"><line x1="40" y1="184" x2="720" y2="184" stroke="#a89468"/>';
    ["6A","8A","10A","12P","2P","4P","6P","8P","10P"].forEach(function (l, i) { out += '<text x="' + (40 + i * 85) + '" y="204">' + l + '</text>'; });
    out += '</g>';
    if (window.COPE_WX) out += COPE_WX.row(day, d);
    var mt = markerTime(day);
    if (mt !== null && mt >= 6 && mt <= 22) {
      var mx = sx(mt), anc = mx > 640 ? "end" : (mx < 110 ? "start" : "middle");
      out += '<line x1="' + mx + '" y1="18" x2="' + mx + '" y2="184" stroke="#fff" stroke-width="2.5"/>';
      out += '<circle cx="' + mx + '" cy="18" r="5" fill="#fff" stroke="#0b1510" stroke-width="2"/>';
      out += '<text x="' + mx + '" y="11" text-anchor="' + anc + '" fill="#fff" stroke="#0b1510" stroke-width="4" paint-order="stroke" font-size="12" font-weight="700" letter-spacing="1">YOU ARE HERE · ' + fmtT(mt) + (previewT !== null ? " (preview)" : "") + '</text>';
    }
    svg.setAttribute("viewBox", "0 0 760 212");
    svg.innerHTML = out;
    if (window.COPE_WX) COPE_WX.ui(day);
    renderNow();
    svg.setAttribute("aria-label", d.label + " daylight chart. Sunrise " + d.riseT + ", sunset " + d.setT + ".");
    if (cap) cap.textContent = d.label + ". " + d.note;
  }

  // ---- Schedule day tabs -------------------------------------------------------
  var tabs = document.querySelectorAll(".tab");
  if (tabs.length) {
    var days = document.querySelectorAll(".day");
    function show(id) {
      tabs.forEach(function (t) { t.setAttribute("aria-selected", t.getAttribute("data-day") === id ? "true" : "false"); });
      document.querySelectorAll(".minitab").forEach(function (m) { m.classList.toggle("on", m.getAttribute("data-day") === id); });
      days.forEach(function (d) { d.classList.toggle("active", d.id === id); });
      renderSun(id);
      try { history.replaceState(null, "", "#" + id); } catch (e) {}
    }
    tabs.forEach(function (t) { t.addEventListener("click", function () { show(t.getAttribute("data-day")); }); });
    document.querySelectorAll(".minitab").forEach(function (m) { m.addEventListener("click", function () { show(m.getAttribute("data-day")); }); });
    var hash = (location.hash || "").slice(1);
    show(document.getElementById(hash) ? hash : (todayTab() || "saturday"));
    setInterval(function () { renderSun(curDay); }, 60000);
    var prev = document.getElementById("prevt"), prevo = document.getElementById("prevo"), prevc = document.getElementById("prevclear");
    if (prev) {
      var live = function () { var n = nyNow(); return n ? n.t : 12; };
      var resetPrev = function () {
        previewT = null;
        prev.value = Math.min(22, Math.max(6, Math.round(live() * 4) / 4));
        prevo.textContent = "live \u00B7 " + fmtT(live());
      };
      resetPrev();
      prev.addEventListener("input", function () { previewT = parseFloat(prev.value); prevo.textContent = fmtT(previewT); renderSun(curDay); });
      prevc.addEventListener("click", function () { resetPrev(); renderSun(curDay); });
    }
  }

  // ---- Map zoom ----------------------------------------------------------------
  var mapbox = document.querySelector(".mapbox");
  if (mapbox) {
    mapbox.addEventListener("click", function (e) {
      if (e.target.tagName === "IMG") mapbox.classList.toggle("zoomed");
    });
  }
})();
