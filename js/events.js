// Renders the event cards on the home page from /data/events.json.
// Content is added with textContent, and links are limited to https URLs.
(function () {
  "use strict";
  var list = document.getElementById("events");
  if (!list) return;

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function parts(s) {
    var p = s.split("-");
    return { y: +p[0], m: +p[1] - 1, d: +p[2] };
  }

  function dateText(start, end) {
    var a = parts(start), b = parts(end || start);
    var sa = MONTHS[a.m] + " " + a.d;
    if (start === (end || start)) return sa + ", " + a.y;
    if (a.y === b.y && a.m === b.m) return sa + "–" + b.d + ", " + a.y;
    if (a.y === b.y) return sa + "–" + MONTHS[b.m] + " " + b.d + ", " + a.y;
    return sa + ", " + a.y + " – " + MONTHS[b.m] + " " + b.d + ", " + b.y;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function safeHref(u) {
    try {
      var x = new URL(u);
      return x.protocol === "https:" ? x.href : null;
    } catch (e) {
      return null;
    }
  }

  function card(ev) {
    var cls = "event" + (ev.status === "soon" ? " soon" : "") + (ev.status === "cancelled" ? " cancelled" : "");
    var a = el("article", cls);
    a.id = ev.id;
    a.appendChild(el("div", "date", dateText(ev.start, ev.end)));
    a.appendChild(el("h3", null, ev.title));
    if (ev.status === "cancelled") a.appendChild(el("div", "badge", "Cancelled"));

    var meta = el("div", "meta");
    var lines = [];
    lines.push(ev.location || (ev.venue === "tba" ? "Location to be announced" : null));
    if (ev.audience) lines.push("For " + ev.audience);
    if (ev.cost) lines.push(ev.cost);
    else if (ev.status === "soon") lines.push("Cost: to be announced");
    lines.filter(Boolean).forEach(function (t, i) {
      if (i) meta.appendChild(document.createElement("br"));
      meta.appendChild(document.createTextNode(t));
    });
    a.appendChild(meta);

    a.appendChild(el("p", null, ev.note || (ev.status === "cancelled" ? "This event has been cancelled." : "Details coming soon.")));

    var actions = el("div", "actions");
    var n = 0;
    (ev.links || []).forEach(function (l) {
      var href = safeHref(l.url);
      if (!href) return;
      var b = el("a", n++ ? "btn ghost" : "btn", l.label);
      b.href = href;
      actions.appendChild(b);
    });
    if (!n && ev.status === "soon") actions.appendChild(el("span", "pending", "Registration opens soon"));
    a.appendChild(actions);
    return a;
  }

  function show(msg) {
    list.textContent = "";
    list.appendChild(el("p", "pending", msg));
  }

  fetch("/data/events.json", { headers: { Accept: "application/json" } })
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (data) {
      var evs = (data.events || []).slice().sort(function (x, y) {
        return x.start < y.start ? -1 : x.start > y.start ? 1 : 0;
      });
      if (!evs.length) return show("No events are scheduled right now. Check back soon.");
      list.textContent = "";
      evs.forEach(function (ev) { list.appendChild(card(ev)); });
    })
    .catch(function () {
      show("Events could not be loaded. Please refresh, or see the council's Heartland District page.");
    });
})();
