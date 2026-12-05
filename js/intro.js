"use strict";
// Opening animation, in the style of the FASR site: the logo starts centered over its own artwork,
// then glides to its place in the header. Heartland flair: the sun rises over the water, the
// logo gives a heartbeat, a heron glides across and oak leaves fall.
// Plays once per browser session. A tap, key press or scroll skips it. Off for reduced motion.
(function () {
  const HOLD = 2000, MOVE = 1800;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate) return;
  try {
    if (sessionStorage.getItem("introSeen-heartland")) return;
    sessionStorage.setItem("introSeen-heartland", "1");
  } catch (e) { /* storage blocked: just play it */ }

  const NS = "http://www.w3.org/2000/svg";
  const node = (name, attrs) => {
    const e = document.createElementNS(NS, name);
    for (const key in attrs) e.setAttribute(key, attrs[key]);
    return e;
  };

  const intro = document.createElement("div");
  intro.className = "intro";
  intro.setAttribute("aria-hidden", "true");
  const sky = document.createElement("div");
  sky.className = "intro-sky";
  const logo = document.createElement("img");
  logo.className = "intro-logo";
  logo.src = "/assets/heartland-logo.png";
  logo.alt = "";

  // Scenery: sun, its shimmer on the water, and three bands of water that rise and drift.
  const scene = node("svg", { class: "intro-scene", viewBox: "0 0 800 400", preserveAspectRatio: "xMidYMax slice" });
  const sun = node("circle", { cx: 400, cy: 262, r: 74, fill: "#ffb43f", opacity: 0.9 });
  scene.append(sun);
  sun.animate([{ transform: "translateY(130px)", opacity: 0 }, { transform: "none", opacity: 0.9 }], { duration: 2200, easing: "ease-out", fill: "both" });
  const halo = node("circle", { cx: 400, cy: 262, r: 150, fill: "url(#ih)" });
  scene.insertBefore(halo, sun);
  const defs = node("defs", {});
  const grad = node("radialGradient", { id: "ih" });
  grad.append(node("stop", { offset: "0", "stop-color": "#ffc866", "stop-opacity": ".55" }), node("stop", { offset: "1", "stop-color": "#ffc866", "stop-opacity": "0" }));
  defs.append(grad);
  scene.prepend(defs);
  halo.animate([{ opacity: 0.55, transform: "scale(.94)" }, { opacity: 1, transform: "scale(1.08)" }], { duration: 1400, direction: "alternate", iterations: Infinity, easing: "ease-in-out" });
  halo.style.transformBox = "fill-box";
  halo.style.transformOrigin = "50% 50%";

  const wave = (y, color, amp, delay, drift) => {
    let d = `M-200 ${y}`;
    for (let x = -200; x < 1000; x += 100) d += ` q50 ${-amp} 100 0`;
    d += ` V420 H-200 Z`;
    const p = node("path", { d, fill: color });
    p.style.transformBox = "fill-box";
    p.style.transformOrigin = "50% 100%";
    scene.append(p);
    p.animate([{ transform: "scaleY(0)" }, { transform: "none" }], { duration: 1100, delay, easing: "ease-out", fill: "backwards" });
    p.animate([{ translate: `${-drift}px 0` }, { translate: `${drift}px 0` }], { duration: 2600 + delay, direction: "alternate", iterations: Infinity, easing: "ease-in-out" });
  };
  wave(300, "#3b7077", 7, 0, 40);
  wave(328, "#2f5f66", 9, 150, 55);
  wave(358, "#1f4a47", 11, 300, 30);
  // Sun shimmer: short gold dashes that twinkle on the water.
  for (let i = 0; i < 9; i++) {
    const w = 90 - i * 7, y = 292 + i * 9;
    const dash = node("rect", { x: 400 - w / 2 + (i % 2 ? 12 : -12), y, width: w, height: 2.5, rx: 1.2, fill: "#ffd98a" });
    scene.append(dash);
    dash.animate([{ opacity: 0 }, { opacity: 0.85 }], { duration: 500 + i * 70, delay: 1500 + i * 90, direction: "alternate", iterations: Infinity, easing: "ease-in-out", fill: "backwards" });
  }

  intro.append(sky, scene, logo);
  document.body.prepend(intro);
  document.documentElement.classList.add("intro-on");

  // Heartbeat: two soft beats, ending before the logo glides away.
  logo.animate(
    [{ transform: "scale(1)" }, { transform: "scale(1.045)", offset: 0.14 }, { transform: "scale(1)", offset: 0.28 }, { transform: "scale(1.06)", offset: 0.42 }, { transform: "scale(1)", offset: 0.7 }, { transform: "scale(1)" }],
    { duration: 1100, delay: 800, easing: "ease-in-out" }
  );

  // A heron glides across, wings beating slowly; oak leaves fall and sway.
  const w = innerWidth, h = innerHeight;
  const heron = node("svg", { class: "intro-bit", viewBox: "0 0 120 60", width: Math.min(150, w * 0.32), height: Math.min(75, w * 0.16) });
  const bodyShape = [
    "M52 30 C58 26 70 28 76 32 L68 36 C60 38 54 36 52 30 Z",
    "M74 31 C84 25 90 23 98 25 L110 24 L98 29 C90 30 84 34 76 35 Z",
    "M52 33 L16 39 L17 41.5 L53 36 Z",
  ];
  const wingL = node("path", { d: "M60 31 C46 12 22 7 2 17 C24 17 40 26 52 35 Z", fill: "#9cc3c3" });
  const wingR = node("path", { d: "M62 31 C76 12 100 7 118 17 C96 17 80 26 68 35 Z", fill: "#9cc3c3" });
  bodyShape.forEach((d) => heron.append(node("path", { d, fill: "#9cc3c3" })));
  [wingL, wingR].forEach((p) => {
    heron.append(p);
    p.style.transformBox = "fill-box";
    p.style.transformOrigin = "50% 100%";
    p.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(.3)" }], { duration: 620, direction: "alternate", iterations: Infinity, easing: "ease-in-out" });
  });
  intro.append(heron);
  const hy = h * 0.2;
  heron.animate(
    [{ transform: `translate(${-200}px,${hy + 30}px)` }, { transform: `translate(${w * 0.5}px,${hy - 30}px)`, offset: 0.55 }, { transform: `translate(${w + 80}px,${hy + 10}px)` }],
    { duration: 4600, delay: 300, easing: "linear", fill: "both" }
  );

  const LEAF = "M2 15 C16 -3 40 -1 52 13 L60 15 L52 17 C40 31 16 33 2 15 Z";
  const COLORS = ["#7f8f3a", "#5b6a2a", "#ea922e", "#a8632d", "#9aa24a"];
  for (let i = 0; i < 14; i++) {
    const size = [38, 28, 46, 32][i % 4];
    const svg = node("svg", { class: "intro-bit", viewBox: "0 0 60 30", width: size, height: size / 2 });
    svg.append(node("path", { d: LEAF, fill: COLORS[i % COLORS.length], opacity: 0.92 }));
    intro.append(svg);
    const x = ((i * 67 + 11) % 100) / 100 * w, sway = i % 2 ? 1 : -1;
    svg.animate(
      [
        { transform: `translate(${x}px,-50px) rotate(0deg)` },
        { transform: `translate(${x + sway * 45}px,${h * 0.3}px) rotate(${sway * 140}deg)`, offset: 0.3 },
        { transform: `translate(${x - sway * 35}px,${h * 0.62}px) rotate(${sway * 260}deg)`, offset: 0.62 },
        { transform: `translate(${x + sway * 50}px,${h}px) rotate(${sway * 400}deg)` },
      ],
      { duration: 3800 + (i % 5) * 350, delay: (i % 7) * 160, easing: "ease-in-out", fill: "both" }
    );
  }

  let done = false;
  function finish() {
    if (done) return;
    done = true;
    document.documentElement.classList.remove("intro-on");
    intro.remove();
    removeEventListener("keydown", finish);
    removeEventListener("wheel", finish);
  }
  intro.addEventListener("pointerdown", finish);
  addEventListener("keydown", finish);
  addEventListener("wheel", finish, { passive: true });
  setTimeout(finish, 8000); // never leave the page covered

  function move() {
    const target = document.querySelector(".hero .logo");
    if (done || !target || scrollY > 0) return finish();
    const from = logo.getBoundingClientRect(), to = target.getBoundingClientRect();
    if (!from.width || !to.width) return finish();
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const timing = { duration: MOVE, easing: "cubic-bezier(.65,0,.25,1)", fill: "forwards" };
    intro.querySelectorAll(".intro-sky, .intro-scene, .intro-bit").forEach((e) => e.animate([{ opacity: 1 }, { opacity: 0 }], timing));
    logo.animate([{ transform: "none" }, { transform: `translate(${dx}px,${dy}px) scale(${to.width / from.width})` }], timing).onfinish = finish;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const target = document.querySelector(".hero .logo");
    if (done || !target) return finish();
    const ready = (img) => (img.decode ? img.decode() : Promise.resolve()).catch(() => {});
    Promise.all([ready(logo), ready(target)]).then(() => setTimeout(move, HOLD));
  });
})();
