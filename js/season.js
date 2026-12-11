"use strict";
// Seasonal decor, adapted from the FASR site: a garland of native plants with lights and ornaments framing the page,
// falling snow, a snow pile along the bottom, and icicles that slowly drop and shatter.
// Garland, lights and ornaments: day after Thanksgiving (fourth Thursday of November) through January 7.
// Snow and icicles stay until the end of February.
// ?season=on (everything), ?season=winter (snow and icicles only) or ?season=off previews it.
// External file only (no inline script or style), so it also works under a strict Content-Security-Policy.
(function () {
  const today = new Date();
  const year = today.getFullYear();
  const thanksgiving = (y) => {
    const first = new Date(y, 10, 1).getDay(); // weekday of Nov 1
    return new Date(y, 10, 1 + ((4 - first + 7) % 7) + 21);
  };
  const day = new Date(year, today.getMonth(), today.getDate());
  const inSeason = day > thanksgiving(year) || day <= new Date(year, 0, 7);
  const inWinter = inSeason || day < new Date(year, 2, 1); // snow and icicles stay after the garland comes down
  const force = new URLSearchParams(location.search).get("season");
  if (force === "off" || (force !== "on" && !inWinter)) return;
  const garlandOn = force === "on" ? true : force === "winter" ? false : inSeason;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const NS = "http://www.w3.org/2000/svg";
  const node = (name, attrs, ...kids) => {
    const e = document.createElementNS(NS, name);
    for (const key in attrs) e.setAttribute(key, attrs[key]);
    e.append(...kids);
    return e;
  };
  const MODE = "wave"; // lights swell and fade in a ripple along the strand, like light on the lake

  // Ornaments, each about 24 px tall with its top (where it hangs) at 0,0. Heartland's own: the heart carved in the oak,
  // the heron, the Scouting fleur-de-lis, acorns and oak leaves, citrus from the district's orange country, the setting sun.
  // Pine cones go on every strand.
  const STAR = "M0 -9 L2.6 -3 L9 -2.6 L4 1.6 L5.6 8 L0 4.6 L-5.6 8 L-4 1.6 L-9 -2.6 L-2.6 -3 Z";
  const cap = () => node("rect", { x: -3, y: -1, width: 6, height: 3, fill: "#d9b14a" });
  const ORN = {
    heart: () => node("g", {}, cap(), node("path", { d: "M0 23 C-15 13 -12 2 -5.5 2 C-2.5 2 0 5 0 7 C0 5 2.5 2 5.5 2 C12 2 15 13 0 23 Z", fill: "#c8362b" }), node("ellipse", { cx: -5, cy: 8, rx: 2, ry: 3, fill: "#fff", opacity: 0.35 })),
    heron: () => node("g", {}, node("path", { d: "M-6 14 L-13 17 L-5 18 Z", fill: "#2f5f66" }), node("ellipse", { cx: 0, cy: 15, rx: 7.5, ry: 4.6, fill: "#3b7a86" }), node("path", { d: "M4 12 C10 8 2 5 4.5 2.5", stroke: "#3b7a86", "stroke-width": 2.6, fill: "none", "stroke-linecap": "round" }), node("circle", { cx: 5, cy: 2.4, r: 2.3, fill: "#2f5f66" }), node("path", { d: "M7 1.9 L14.5 3.2 L7 4 Z", fill: "#e0a030" }), node("path", { d: "M-1 19 V25 M3 19 V25", stroke: "#d6a85a", "stroke-width": 1.2 })),
    fleur: () => node("g", {}, node("path", { d: "M0 0 C-4.5 5 -4.5 11 0 14.5 C4.5 11 4.5 5 0 0 Z", fill: "#f2c14e", stroke: "#b88a1a", "stroke-width": 0.8 }), node("path", { d: "M-2 12 C-10 3 -15 9 -10 15 C-7 17.5 -3.5 15.5 -2 13.5 Z M2 12 C10 3 15 9 10 15 C7 17.5 3.5 15.5 2 13.5 Z", fill: "#f2c14e", stroke: "#b88a1a", "stroke-width": 0.8 }), node("rect", { x: -7, y: 15, width: 14, height: 2.6, rx: 1, fill: "#e0a030", stroke: "#b88a1a", "stroke-width": 0.6 }), node("path", { d: "M-4 17.6 L0 24 L4 17.6 Z", fill: "#f2c14e", stroke: "#b88a1a", "stroke-width": 0.8 })),
    orange: () => node("g", {}, node("rect", { x: -1, y: -1, width: 2, height: 3, fill: "#7a4b22" }), node("circle", { cx: 0, cy: 11, r: 8.5, fill: "#f28a1e" }), node("ellipse", { cx: -3, cy: 8, rx: 2, ry: 3, fill: "#fff", opacity: 0.3 }), node("path", { d: "M0 2.5 C3 -1 8 0 8 3.5 C4 4.5 1.5 4 0 2.5 Z", fill: "#3d8a3f" })),
    sun: () => node("g", {}, node("circle", { cx: 0, cy: 12, r: 6, fill: "#ffb43f" }), node("path", { d: "M0 2 V4.5 M0 19.5 V22 M-10 12 H-7.5 M7.5 12 H10 M-7 5 L-5.2 6.8 M5.2 17.2 L7 19 M7 5 L5.2 6.8 M-5.2 17.2 L-7 19", stroke: "#e0902a", "stroke-width": 1.5, "stroke-linecap": "round" })),
    cone: () => node("g", {}, node("path", { d: "M0 0 C8 4 9 14 0 22 C-9 14 -8 4 0 0 Z", fill: "#8a5a2b" }), node("path", { d: "M-5 7 Q0 10 5 7 M-6 12 Q0 15 6 12 M-4 17 Q0 19 4 17", stroke: "#5c3a1a", "stroke-width": 1.3, fill: "none" })),
    acorn: () => node("g", {}, node("path", { d: "M-5 8 C-5 19 5 19 5 8 Z", fill: "#c68b3e" }), node("path", { d: "M-7 9 C-7 1 7 1 7 9 Z", fill: "#7a4b22" }), node("path", { d: "M0 1 V-2", stroke: "#7a4b22", "stroke-width": 2 })),
    leaf: (color = "#f2b632") => node("g", {}, node("path", { d: "M0 0 C10 6 12 16 0 24 C-12 16 -10 6 0 0 Z", fill: color }), node("path", { d: "M0 3 V21", stroke: "#7a4b22", "stroke-width": 1, opacity: 0.6 })),
    star: () => node("g", { transform: "translate(0 10)" }, node("path", { d: STAR, fill: "#ffd23f", stroke: "#c99a14", "stroke-width": 0.8 })),
  };
  const MIX = [ORN.heart, ORN.heron, ORN.orange, ORN.cone, ORN.fleur, ORN.acorn, ORN.sun, ORN.cone, () => ORN.leaf("#d86a2a"), ORN.star];

  // The garland is made of plants native to Florida's ridge and oak country: live oak, longleaf pine, saw palmetto,
  // cabbage palm, southern magnolia, yaupon holly and beautyberry.
  const CORE = "#1a3a22";
  const line = (d, color, width = 1.3) => node("path", { d, stroke: color, "stroke-width": width, fill: "none", "stroke-linecap": "round" });
  const fan = (n, spread, len, color, width) => { let d = ""; for (let k = 0; k < n; k++) { const a = ((-spread + (2 * spread * k) / (n - 1)) * Math.PI) / 180; d += "M0 0 L" + (Math.sin(a) * len).toFixed(1) + " " + (-Math.cos(a) * len).toFixed(1) + " "; } return line(d, color, width); };
  const leaf = (len, wide, color, vein) => node("g", {}, node("path", { d: "M0 0 C" + wide + " " + -len * 0.3 + " " + wide + " " + -len * 0.7 + " 0 " + -len + " C" + -wide + " " + -len * 0.7 + " " + -wide + " " + -len * 0.3 + " 0 0 Z", fill: color }), line("M0 -1 V" + (-len + 3), vein, 0.7));
  const berries = (color, pts) => node("g", {}, ...pts.map(([x, y]) => node("circle", { cx: x, cy: y, r: 2, fill: color })));
  const SPRIGS = {
    pine: (c) => node("g", {}, line("M0 0 L-4 -23 M0 0 L-1.2 -27 M0 0 L1.5 -26 M0 0 L4.5 -22", c), node("circle", { r: 1.7, fill: "#7a5a32" })),
    palmetto: (c) => fan(7, 62, 18, c, 1.8),
    sabal: (c) => node("g", {}, line("M0 0 V-24", "#5f8a37", 1.4), line("M0 -4 L-8 -10 M0 -4 L8 -10 M0 -9 L-9 -15 M0 -9 L9 -15 M0 -14 L-8 -20 M0 -14 L8 -20 M0 -19 L-5 -25 M0 -19 L5 -25", c, 1.5)),
    oak: (c) => leaf(15, 6, c, "#a9c78a"),
    magnolia: (c) => node("g", {}, leaf(23, 7.5, c, "#b9d49a"), line("M2 -3 C7 -9 7 -16 1 -21", "#8a5a2b", 0.8)),
    beauty: () => node("g", {}, line("M0 0 C1 -6 -1 -10 0 -14", "#6b5a3a", 1), berries("#9a3fb5", [[0, -15], [2.4, -11], [-2.4, -10], [1, -6.5], [-1.4, -13.5]])),
    holly: () => node("g", {}, leaf(12, 4.5, "#2f6b3a", "#9cc08a"), berries("#d92b2b", [[2, -7], [-2, -5]])),
  };
  const GREENS = { pine: ["#2f7a43", "#4c9a52", "#6bb25a"], palmetto: ["#2f7d3f", "#4d9a4c"], sabal: ["#3f8a43", "#5da552"], oak: ["#2a6b36", "#3f8a3f", "#5d9a4a"], magnolia: ["#1f5a30", "#2f7040"] };
  const MIXPLANTS = ["oak", "pine", "oak", "magnolia", "palmetto", "oak", "holly", "sabal", "oak", "beauty", "pine", "magnolia"];
  const MAX_SPRIGS = 2600, MAX_BULBS = 330; // keeps long pages cheap
  function sprigDefs(pid) {
    const defs = node("defs", {});
    for (const kind of new Set(MIXPLANTS)) (GREENS[kind] || [null]).forEach((c, n) => defs.append(node("g", { id: pid + kind + n }, SPRIGS[kind](c))));
    return defs;
  }

  // One continuous strand: along the top (hung inside the header or hero, so banners above it are not covered), round the
  // corners, down both sides, along the bottom (sagging upward) and back up. Narrower than 1100 px: just the top and bottom.
  const BASE = 24, BOTTOM = 56, R = 32;
  const polyline = (pts, into) => pts.forEach((pt) => into.push(pt));
  function frame(w, H, full) {
    const scallop0 = w < 500 ? 120 : 170, drop = 14;
    const feats = [];
    const arc = (cx, cy, a0, a1) => { const out = []; const steps = Math.max(6, Math.ceil((Math.abs(a1 - a0) * R) / 3)); for (let k = 1; k < steps; k++) { const a = a0 + ((a1 - a0) * k) / steps; out.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } return out; };
    function swag(x0, x1, y, dir, label) {
      const len = Math.abs(x1 - x0), n = Math.max(1, Math.round(len / scallop0)), S = len / n, out = [], step = x1 > x0 ? 1 : -1;
      for (let u = 0; u <= len; u += 3) { const t = (u % S) / S; out.push([x0 + step * u, y + dir * 4 * (1 - t) * t * drop]); }
      for (let k = 0; k <= n; k++) feats.push({ kind: "berry", x: x0 + step * k * S, y });
      for (let k = 0; k < n; k++) feats.push({ kind: "orn", side: label, i: k, x: x0 + step * (k + 0.5) * S, y: y + dir * drop });
      return out;
    }
    const pts = [];
    const top = swag(full ? BASE + R : 0, full ? w - BASE - R : w, BASE, 1, "top");
    const bottom = swag(full ? w - BASE - R : w, full ? BASE + R : 0, H - BOTTOM, -1, "bottom");
    polyline(top, pts);
    if (full) {
      polyline(arc(w - BASE - R, BASE + R, -Math.PI / 2, 0), pts);
      for (let y = BASE + R; y <= H - BOTTOM - R; y += 3) pts.push([w - BASE, y]);
      for (let y = BASE + R + 90; y < H - BOTTOM - R - 40; y += 170) feats.push({ kind: "orn", side: "right", i: Math.round(y / 170), x: w - BASE - 20, y, from: [w - BASE, y] });
      polyline(arc(w - BASE - R, H - BOTTOM - R, 0, Math.PI / 2), pts);
    }
    const startBottom = pts.length;
    polyline(bottom, pts);
    if (full) {
      polyline(arc(BASE + R, H - BOTTOM - R, Math.PI / 2, Math.PI), pts);
      for (let y = H - BOTTOM - R; y >= BASE + R; y -= 3) pts.push([BASE, y]);
      for (let y = H - BOTTOM - R - 90; y > BASE + R + 40; y -= 170) feats.push({ kind: "orn", side: "left", i: Math.round(y / 170) + 3, x: BASE + 20, y, from: [BASE, y] });
      polyline(arc(BASE + R, BASE + R, Math.PI, 1.5 * Math.PI), pts);
    }
    const parts = full ? [pts] : [pts.slice(0, startBottom), pts.slice(startBottom)];
    const svg = node("svg", { width: w, height: H, viewBox: "0 0 " + w + " " + H, class: "xg" });
    const pid = "s0-";
    svg.append(sprigDefs(pid));
    let total = 0;
    for (const part of parts) for (let k = 1; k < part.length; k++) total += Math.hypot(part[k][0] - part[k - 1][0], part[k][1] - part[k - 1][1]);
    const sprigStep = Math.max(3.8, total / MAX_SPRIGS), bulbStep = Math.max(28, total / MAX_BULBS), coneStep = Math.max(46, total / 90);
    let walked = 0, bulbs = 0, sprigs = 0;
    const lit = [], cones = []; // pine cones tuck into the greenery; bulbs go on top once it is all laid down
    for (const part of parts) {
      let d = "M" + part[0].map((v) => v.toFixed(1)).join(" ");
      for (let k = 1; k < part.length; k++) d += " L" + part[k][0].toFixed(1) + " " + part[k][1].toFixed(1);
      if (full) d += " Z";
      svg.append(node("path", { d, fill: "none", stroke: CORE, "stroke-width": 15, "stroke-linecap": "round", "stroke-linejoin": "round" }));
      let nextSprig = 2, nextBulb = 14, nextCone = 30, pos = 0;
      for (let k = 1; k < part.length - 1; k++) {
        const a = part[k - 1], b = part[k + 1], c = part[k];
        pos += Math.hypot(c[0] - a[0], c[1] - a[1]) / 2;
        const theta = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
        const tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
        const nx = -ty / tl, ny = tx / tl; // toward the inside of the page
        while (pos >= nextSprig) {
          const sg = sprigs++, jit = ((sg * 7919) % 100) / 100, jit2 = ((sg * 104729) % 100) / 100;
          const kind = MIXPLANTS[sg % MIXPLANTS.length], shades = (GREENS[kind] || [null]).length, side = sg % 2 ? 1 : -1;
          svg.append(node("use", { href: "#" + pid + kind + (Math.floor(jit * 7) % shades), transform: "translate(" + c[0].toFixed(1) + " " + c[1].toFixed(1) + ") rotate(" + (theta + side * (52 + jit * 30) + 90).toFixed(0) + ") scale(" + (1.05 + jit2 * 0.55).toFixed(2) + ")" }));
          nextSprig += sprigStep;
        }
        if (pos >= nextCone) {
          const n = cones.length, off = n % 2 ? 4 : -4;
          cones.push(node("g", { transform: "translate(" + (c[0] + nx * off).toFixed(1) + " " + (c[1] + ny * off).toFixed(1) + ") rotate(" + (theta + 90 + (n % 3) * 25 - 25).toFixed(0) + ") scale(.55)" }, node("path", { d: "M0 -11 C7 -6 8 6 0 13 C-8 6 -7 -6 0 -11 Z", fill: "#8a5a2b" }), node("path", { d: "M-4.5 -3 Q0 0 4.5 -3 M-5.5 2 Q0 5 5.5 2 M-4 7 Q0 9 4 7", stroke: "#5c3a1a", "stroke-width": 1.3, fill: "none" })));
          nextCone += coneStep;
        }
        if (pos >= nextBulb) {
          const n = bulbs++, bulb = node("g", { class: "xl xl" + (n % 4) }), at = (walked + pos) / total;
          if (!calm) { bulb.style.animationDuration = "2.6s"; bulb.style.animationDelay = (-at * 12).toFixed(2) + "s"; }
          const bx = (c[0] + nx * 12).toFixed(1), by = (c[1] + ny * 12).toFixed(1);
          bulb.append(node("ellipse", { class: "xh", cx: bx, cy: by, rx: 10, ry: 12 }), node("ellipse", { cx: bx, cy: by, rx: 5, ry: 6.5 }), node("ellipse", { class: "xs", cx: (+bx - 1.5).toFixed(1), cy: (+by - 2).toFixed(1), rx: 1.6, ry: 2.4 }));
          lit.push(bulb);
          nextBulb += bulbStep;
        }
      }
      walked += pos;
    }
    svg.append(...cones, ...lit);
    for (const f of feats) if (f.kind === "berry") svg.append(node("circle", { cx: f.x - 4, cy: f.y + 2, r: 2.6, fill: "#d92b2b" }), node("circle", { cx: f.x + 3, cy: f.y + 3, r: 2.6, fill: "#d92b2b" }), node("circle", { cx: f.x, cy: f.y - 2, r: 2.2, fill: "#f2b632" }));
    // Spanish moss draped from the top swags, as in a live-oak hammock.
    for (const f of feats) {
      if (f.kind !== "orn" || f.side !== "top") continue;
      for (let m = -2; m <= 2; m++) {
        const k = m + f.i, wob = (k % 2 ? 1 : -1) * (3 + (k % 3)), len = 22 + ((m * 7 + f.i * 3 + 20) % 5) * 7, x = f.x + m * 9 + (f.i % 2 ? 40 : -40), y = f.y - drop * 0.5 + 2;
        svg.append(node("path", { d: "M" + x + " " + y + " c" + wob + " " + len * 0.3 + " " + -wob + " " + len * 0.6 + " " + wob * 0.5 + " " + len, stroke: k % 3 ? "#aab8a4" : "#c8d1c2", "stroke-width": 2.2 + (k % 2) * 0.8, fill: "none", opacity: 0.88, "stroke-linecap": "round" }));
      }
    }
    for (const f of feats) {
      if (f.kind !== "orn") continue;
      const art = MIX[f.i % MIX.length](), group = node("g", { transform: "translate(" + f.x.toFixed(1) + " " + f.y.toFixed(1) + ")", class: f.side === "top" ? "xo" : "" });
      if (f.side === "top") {
        group.append(node("path", { d: "M0 0 V22", stroke: "#c9b27a", "stroke-width": 1 }));
        art.setAttribute("transform", (art.getAttribute("transform") || "") + " translate(0 22)");
      } else if (f.side === "bottom") art.setAttribute("transform", (art.getAttribute("transform") || "") + " translate(0 -5) scale(.8)");
      else svg.append(node("path", { d: "M" + f.from.join(" ") + " L" + f.x + " " + f.y, stroke: "#c9b27a", "stroke-width": 1 }));
      group.append(art);
      svg.append(group);
    }
    return svg;
  }

  function drift(w) { // snow piled along the bottom of the page
    const h = 46, svg = node("svg", { width: w, height: h, viewBox: "0 0 " + w + " " + h, preserveAspectRatio: "none" });
    const edge = (shift, lift) => {
      let d = "M0 " + h;
      for (let x = 0; x <= w; x += 8) d += " L" + x + " " + (lift + 7 * Math.sin(x / 70 + shift) + 4 * Math.sin(x / 23 + shift * 2) + 2 * Math.sin(x / 9 + shift)).toFixed(1);
      return d + " L" + w + " " + h + " Z";
    };
    svg.append(node("path", { d: edge(2, 24), fill: "#c9d9e6" }), node("path", { d: edge(0, 30), fill: "#f6fbff" }));
    return svg;
  }

  // Icicles hang from the bottom edge of the header. The strip lives inside the header and CSS positions it, so it
  // always moves with the header's edge. `items` lets the drop-and-shatter show pick one.
  const ICE_FILL = "#b9dcf5", ICE_EDGE = "#5f9fcb";
  const iciclePath = (bw, len, tip) => "M0 2 L" + bw.toFixed(1) + " 2 L" + tip.toFixed(1) + " " + (3 + len).toFixed(1) + " Z";
  function icicles(w) {
    const h = 62, svg = node("svg", { width: w, height: h, viewBox: "0 0 " + w + " " + h, preserveAspectRatio: "none", class: "xg-ice" });
    svg.append(node("rect", { x: 0, y: 0, width: w, height: 6, fill: "#f4faff" }));
    const items = [];
    let x = 0, k = 0;
    while (x < w) {
      const seed = ((k * 7919) % 100) / 100, seed2 = ((k * 104729) % 100) / 100;
      const bw = 12 + seed * 12, len = 14 + Math.pow(seed2, 1.5) * 28, tip = bw / 2 + (seed - 0.5) * 3;
      const g = node("g", { transform: "translate(" + x.toFixed(1) + " 0)" });
      const body = node("g", { class: "xi" });
      body.append(node("path", { d: iciclePath(bw, len, tip), fill: ICE_FILL, stroke: ICE_EDGE, "stroke-width": 1.1, "stroke-linejoin": "round" }), node("path", { d: "M" + (bw * 0.28).toFixed(1) + " 3 L" + (bw * 0.45).toFixed(1) + " 3 L" + (tip - 0.5).toFixed(1) + " " + (len * 0.7).toFixed(1) + " Z", fill: "#fff", opacity: 0.9 }));
      g.append(body);
      svg.append(g);
      items.push({ body, x, bw, len, tip });
      x += bw * 0.85 + 2 + seed2 * 6;
      k++;
    }
    svg.items = items;
    return svg;
  }

  // The drop: now and then an icicle trembles, lets go, falls slowly and shatters; a new one grows back in its place.
  let dropTimer = 0, dropLayer = null, shown = null;
  function stopDrops() { clearTimeout(dropTimer); if (dropLayer) { dropLayer.remove(); dropLayer = null; } }
  function startDrops(anchor, strip) {
    stopDrops();
    shown = strip;
    if (calm || !strip.items.length || !anchor.animate) return;
    dropLayer = document.createElement("div");
    dropLayer.className = "xg-drop";
    dropLayer.setAttribute("aria-hidden", "true");
    anchor.append(dropLayer);
    const layer = dropLayer;
    const schedule = (ms) => { dropTimer = setTimeout(go, ms); };
    function go() {
      if (layer !== dropLayer) return;
      if (document.hidden) return schedule(3000);
      const lr = layer.getBoundingClientRect(), top0 = lr.top, left0 = lr.left;
      // any icicle whose tip is currently on screen, picked at random
      const vis = strip.items.filter((it) => left0 + it.x > 8 && left0 + it.x < innerWidth - 24 && top0 + it.len + 3 > 0 && top0 + it.len + 3 < innerHeight - 80);
      if (!vis.length) return schedule(4000);
      const it = vis[Math.floor(Math.random() * vis.length)];
      const fall = Math.max(60, innerHeight - 8 - (top0 + it.len + 3)), sway = (Math.random() - 0.5) * 30;
      const dur = Math.round(1100 + 1500 * Math.sqrt(fall / 600));
      const piece = node("svg", { width: it.bw, height: it.len + 4, viewBox: "0 0 " + it.bw + " " + (it.len + 4), class: "xg-piece" });
      piece.append(node("path", { d: iciclePath(it.bw, it.len, it.tip), fill: ICE_FILL, stroke: ICE_EDGE, "stroke-width": 1.1, "stroke-linejoin": "round" }), node("path", { d: "M" + (it.bw * 0.28).toFixed(1) + " 3 L" + (it.bw * 0.45).toFixed(1) + " 3 L" + (it.tip - 0.5).toFixed(1) + " " + (it.len * 0.7).toFixed(1) + " Z", fill: "#fff", opacity: 0.9 }));
      piece.style.left = it.x + "px";
      piece.style.top = "-1px";
      layer.append(piece);
      it.body.style.opacity = "0";
      const at = it.len + 3; // y of the tip while hanging
      const tremble = piece.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(-3deg)" }, { transform: "rotate(3deg)" }, { transform: "rotate(-2deg)" }, { transform: "rotate(0deg)" }], { duration: 900, easing: "ease-in-out" });
      tremble.finished.then(() => {
        if (layer !== dropLayer) return;
        return piece.animate(
          [{ transform: "translate(0,0) rotate(0deg)" }, { transform: "translate(" + sway * 0.4 + "px," + fall * 0.25 + "px) rotate(" + sway * 0.5 + "deg)", offset: 0.35 }, { transform: "translate(" + sway + "px," + fall + "px) rotate(" + sway * 1.6 + "deg)" }],
          { duration: dur, easing: "cubic-bezier(.45,.05,.9,.55)", fill: "forwards" }
        ).finished.then(() => {
          if (layer !== dropLayer) return;
          piece.remove();
          shatter(layer, it.x + it.bw / 2 + sway, fall + at, it.bw);
          regrow(it);
          schedule(8000 + Math.random() * 6000);
        });
      }).catch(() => {});
    }
    function shatter(box, cx, cy, bw) {
      for (let s = 0; s < 8; s++) {
        const size = 4 + Math.random() * 5, ang = -Math.PI / 2 + (s / 7 - 0.5) * 2.4 + (Math.random() - 0.5) * 0.4, v = 16 + Math.random() * 26;
        const shard = node("svg", { width: size, height: size, viewBox: "0 0 10 10", class: "xg-piece" }, node("path", { d: s % 2 ? "M0 10 L5 0 L10 8 Z" : "M1 1 L10 4 L3 10 Z", fill: s % 3 ? ICE_FILL : "#fff", stroke: ICE_EDGE, "stroke-width": 1 }));
        shard.style.left = cx - size / 2 + "px";
        shard.style.top = cy - size / 2 + "px";
        box.append(shard);
        const dx = Math.cos(ang) * v, dy = Math.sin(ang) * v;
        shard.animate(
          [{ transform: "translate(0,0) rotate(0deg)", opacity: 1 }, { transform: "translate(" + dx * 0.6 + "px," + (dy - 6) + "px) rotate(" + (s % 2 ? 90 : -90) + "deg)", opacity: 1, offset: 0.35 }, { transform: "translate(" + dx + "px," + (dy + 12) + "px) rotate(" + (s % 2 ? 220 : -220) + "deg)", opacity: 0 }],
          { duration: 1000 + Math.random() * 500, easing: "ease-out", fill: "forwards" }
        ).finished.then(() => shard.remove()).catch(() => shard.remove());
      }
      const puff = node("svg", { width: bw * 2.4, height: 10, viewBox: "0 0 24 10", class: "xg-piece" }, node("ellipse", { cx: 12, cy: 6, rx: 11, ry: 3, fill: "#fff" }));
      puff.style.left = cx - bw * 1.2 + "px";
      puff.style.top = cy - 4 + "px";
      box.append(puff);
      puff.animate([{ opacity: 0.8, transform: "scale(.4)" }, { opacity: 0, transform: "scale(1.5)" }], { duration: 700, easing: "ease-out", fill: "forwards" }).finished.then(() => puff.remove()).catch(() => puff.remove());
    }
    function regrow(it) { // a new icicle slowly grows where the old one was
      it.body.style.transformBox = "fill-box";
      it.body.style.transformOrigin = "50% 0";
      it.body.style.opacity = "";
      it.body.animate([{ transform: "scaleY(0)", opacity: 0 }, { transform: "scaleY(.15)", opacity: 1, offset: 0.1 }, { transform: "scaleY(1)", opacity: 1 }], { duration: 9000, easing: "ease-out", delay: 600, fill: "backwards" });
    }
    schedule(4000);
  }

  let frameBox = null, pile = null, builtFor = "";
  const parts = () => {
    const hero = document.querySelector(".hero"), banner = document.querySelector(".tentative"), bar = document.querySelector(".site-header");
    const title = document.querySelector(".page-title"); // inner COPE pages: hang from the line under the title
    const iceAt = hero || title || banner || bar;
    // Where the garland starts: inside the hero when there is one, otherwise just under the header and banner.
    const top = hero ? Math.max(0, Math.round(hero.getBoundingClientRect().top + scrollY)) : banner ? banner.offsetTop + banner.offsetHeight : bar ? bar.offsetHeight : 0;
    return { hero, iceAt, top };
  };
  function build() {
    const w = Math.max(document.documentElement.clientWidth, 320), full = w >= 1100;
    if (frameBox) frameBox.style.display = "none"; // measure the page without the overlay
    if (pile) pile.style.display = "none";
    const { iceAt, top } = parts();
    const H = Math.max(document.documentElement.scrollHeight - top, 400);
    const key = [w, H, top, iceAt === shownAt ? 1 : 0].join(",");
    if (frameBox) frameBox.style.display = "";
    if (pile) pile.style.display = "";
    if (key === builtFor) return;
    builtFor = key;
    if (frameBox) frameBox.remove();
    if (pile) pile.remove();
    frameBox = document.createElement("div");
    frameBox.className = "xmas-lights xmas-frame";
    frameBox.dataset.mode = MODE;
    frameBox.setAttribute("aria-hidden", "true");
    frameBox.style.top = top + "px";
    frameBox.style.height = H + "px";
    if (garlandOn) frameBox.append(frame(w, H, full));
    pile = document.createElement("div");
    pile.className = "xmas-drift" + (calm ? "" : " grow");
    pile.setAttribute("aria-hidden", "true");
    pile.append(drift(w));
    document.body.append(frameBox, pile);
    placeIcicles(w);
  }
  let shownAt = null;
  function placeIcicles(w) {
    const { iceAt } = parts();
    stopDrops();
    document.querySelectorAll(".xg-ice").forEach((e) => e.remove());
    if (!iceAt) return;
    shownAt = iceAt;
    const strip = icicles(Math.round(iceAt.getBoundingClientRect().width) || w || Math.max(document.documentElement.clientWidth, 320));
    iceAt.append(strip); // inside the header/banner/hero, positioned by CSS
    startDrops(iceAt, strip);
  }

  let later = 0, ro = null, canvas = null, rafId = 0, running = false;
  // The strand follows the header immediately (before the next paint) and moves the icicles when a banner appears;
  // the full layout is redone a moment later.
  function place() {
    const { iceAt, top } = parts();
    if (frameBox) frameBox.style.top = top + "px";
    if (iceAt && iceAt !== shownAt) placeIcicles();
  }
  const settle = () => { place(); clearTimeout(later); later = setTimeout(build, 350); };

  function startSnow() { // slow flakes on a canvas that never takes clicks
    canvas = document.createElement("canvas");
    canvas.className = "xmas-snow";
    canvas.setAttribute("aria-hidden", "true");
    document.body.append(canvas);
    const ctx = canvas.getContext("2d");
    let cw = 0, ch = 0, flakes = [], t = 0;
    const size = () => {
      cw = canvas.width = innerWidth;
      ch = canvas.height = innerHeight;
      const want = Math.round(Math.min(90, Math.max(30, cw / 14)));
      while (flakes.length < want) flakes.push({ x: Math.random() * cw, y: Math.random() * ch, r: 1 + Math.random() * 2.6, s: 0.4 + Math.random() * 0.9, p: Math.random() * 6.28 });
      flakes.length = want;
    };
    size();
    addEventListener("resize", size);
    canvas.sizer = size;
    (function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, cw, ch);
      ctx.fillStyle = "rgba(255,255,255,.85)";
      t += 0.01;
      for (const f of flakes) {
        f.y += f.s;
        f.x += Math.sin(t + f.p) * 0.4;
        if (f.y > ch + 4) { f.y = -4; f.x = Math.random() * cw; }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.28);
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    })();
  }

  function start() {
    if (running) return;
    running = true;
    document.documentElement.classList.add(garlandOn ? "xmas" : "winter");
    if (!document.querySelector(".hero")) document.documentElement.classList.add("no-hero");
    build();
    addEventListener("resize", settle);
    if (window.ResizeObserver) { ro = new ResizeObserver(settle); ro.observe(document.body); document.querySelectorAll(".hero,.tentative,.site-header").forEach((e) => ro.observe(e)); }
    if (!calm) startSnow();
  }
  function stop() { // takes every decoration away again
    running = false;
    clearTimeout(later);
    stopDrops();
    cancelAnimationFrame(rafId);
    removeEventListener("resize", settle);
    if (ro) ro.disconnect();
    if (canvas) { removeEventListener("resize", canvas.sizer); canvas.remove(); canvas = null; }
    document.querySelectorAll(".xg-ice").forEach((e) => e.remove());
    if (frameBox) frameBox.remove();
    if (pile) pile.remove();
    frameBox = pile = null;
    builtFor = "";
    shownAt = null;
    document.documentElement.classList.remove("xmas", "winter", "no-hero");
  }

  // A button at the bottom of the page turns the decorations off (and back on). The choice is remembered on this browser.
  // A ?season= preview always shows the decorations, whatever was chosen.
  const KEY = "heartlandDecor";
  const saved = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const save = (v) => { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) { /* storage blocked: lasts for this visit only */ } };
  let off = !force && saved() === "off";
  const label = () => (off ? "Turn on holiday decorations" : "Turn off holiday decorations");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "xmas-toggle";
  button.textContent = label();
  button.addEventListener("click", () => {
    off = !off;
    save(off ? "off" : "");
    button.textContent = label();
    if (off) stop(); else start();
  });
  const holder = document.createElement("div");
  holder.className = "xmas-opt";
  holder.append(button);
  const foot = document.querySelector("footer .wrap") || document.querySelector("footer");
  (foot || document.body).append(holder);
  if (!off) start();
})();
