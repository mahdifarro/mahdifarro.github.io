import "./styles.css";

// Stops are placed at approximate, city-level positions on purpose, not exact addresses.
const PLACES = {
  tabriz:   { name: "Tabriz",   lon: 46.29,   lat: 38.07 },
  tehran:   { name: "Tehran",   lon: 51.39,   lat: 35.70 },
  istanbul: { name: "Istanbul", lon: 28.95,   lat: 41.02 },
  ucalgary: { name: "University of Calgary", lon: -114.40, lat: 51.12, near: true },
  courtorderly: { name: "Court Orderly", lon: -113.98, lat: 51.30, near: true },
  biggeo:   { name: "BigGeo",   lon: -113.80, lat: 50.98, near: true }
};
// Which place each card belongs to. The three Calgary stops sit a little apart on purpose (not real addresses).
const STOP_PLACE = { about: null, tabriz: "tabriz", tehran: "tehran", istanbul: "istanbul", ucalgary: "ucalgary", courtorderly: "courtorderly", biggeo: "biggeo", papers: "ucalgary" };
// The route, in order.
const ORDER = ["tabriz", "tehran", "istanbul", "ucalgary", "courtorderly", "biggeo"];
const NAV_LABEL = { tabriz: "Tabriz", tehran: "Tehran", istanbul: "Istanbul", ucalgary: "UCalgary", courtorderly: "Court Orderly", biggeo: "BigGeo" };
const FIRST_STOP = { tabriz: "tabriz", tehran: "tehran", istanbul: "istanbul", ucalgary: "ucalgary", courtorderly: "courtorderly", biggeo: "biggeo" };
const LINE = ["tabriz", "tehran", "istanbul", "ucalgary", "courtorderly", "biggeo"]; // places the route line passes through

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isWide = () => innerWidth > 820;

// ---------- projection and camera ----------
// Flat projection with longitude compressed so mid-latitudes look about right.
const KX = 0.72;
const mx = (lon) => lon * KX;
const my = (lat) => lat;

const canvas = document.getElementById("map");
const ctx = canvas.getContext("2d");
let W = 0, H = 0;
const cam = { x: 0, y: 0, k: 1 }; // centre in map units, k = pixels per unit

function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener("resize", () => { resize(); if (current) flyTo(targetFor(current), 0); });
resize();

// The card covers the left side on desktop and the bottom on phones, so frame the map beside it.
const offsetX = () => (isWide() ? Math.min(250, W * 0.18) : 0);
const offsetY = () => (isWide() ? 0 : -H * 0.2);
const sx = (x) => (x - cam.x) * cam.k + W / 2 + offsetX();
const sy = (y) => -(y - cam.y) * cam.k + H / 2 + offsetY();
const inv = (px, py) => ({ x: (px - W / 2 - offsetX()) / cam.k + cam.x, y: -(py - H / 2 - offsetY()) / cam.k + cam.y });

function worldView() {
  const x0 = mx(PLACES.ucalgary.lon) - 25, x1 = mx(PLACES.tehran.lon) + 48, y0 = 25, y1 = 66;
  const availW = W - (isWide() ? 520 : 40);
  const availH = isWide() ? H - 160 : H * 0.45;
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, k: Math.min(availW / (x1 - x0), availH / (y1 - y0)) };
}
// Calgary stops sit close together, so zoom in further there to keep them apart on screen.
const placeView = (p) => ({ x: mx(p.lon), y: my(p.lat), k: (Math.min(W, 1400) / 5) * (isWide() ? 1 : 0.7) * (p.near ? (isWide() ? 1.8 : 2.8) : 1) });
const targetFor = (key) => (STOP_PLACE[key] ? placeView(PLACES[STOP_PLACE[key]]) : worldView());

let fly = null;
function flyTo(t, ms = 1800) {
  if (reduceMotion || ms === 0) { Object.assign(cam, t); fly = null; return; }
  const s = { ...cam };
  const du = Math.hypot(t.x - s.x, t.y - s.y);
  const mid = (Math.log(s.k) + Math.log(t.k)) / 2;
  // Pull back until both ends fit on screen, then zoom in again.
  const wantK = Math.min(s.k, t.k, du > 1e-6 ? (W * 0.45) / du : Infinity);
  const bump = Math.max(0, mid - Math.log(wantK));
  fly = { s, t, t0: performance.now(), ms: du > 20 ? 2600 : du * Math.min(s.k, t.k) < 4 ? 600 : ms, bump };
}
function stepFly(now) {
  if (!fly) return;
  const u = Math.min(1, (now - fly.t0) / fly.ms);
  const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const lk = Math.log(fly.s.k) * (1 - e) + Math.log(fly.t.k) * e - fly.bump * Math.sin(Math.PI * e);
  cam.k = Math.exp(lk);
  cam.x = fly.s.x + (fly.t.x - fly.s.x) * e;
  cam.y = fly.s.y + (fly.t.y - fly.s.y) * e;
  if (u >= 1) fly = null;
}

// ---------- points (loaded after first paint) ----------
// Int16 triples: lon*100, lat*100, layer. Layer 0 is a 1° world grid, layer 1 a 0.2° grid near the stops.
let PX = new Float32Array(0), PY = new Float32Array(0), PL = new Uint8Array(0), N = 0;
fetch(`${import.meta.env.BASE_URL}points.bin`)
  .then((r) => r.arrayBuffer())
  .then((buf) => {
    const a = new Int16Array(buf);
    N = a.length / 3;
    PX = new Float32Array(N); PY = new Float32Array(N); PL = new Uint8Array(N);
    for (let i = 0; i < N; i++) { PX[i] = mx(a[i * 3] / 100); PY[i] = my(a[i * 3 + 1] / 100); PL[i] = a[i * 3 + 2]; }
  })
  .catch(() => {});
const SPACING = [1.0, 0.2];
function layerAlpha(l) {
  const px = SPACING[l] * cam.k;
  if (l === 0) return px > 70 ? 0 : px > 25 ? (70 - px) / 45 : 1;
  return px < 3 ? 0 : px < 6 ? (px - 3) / 3 : px > 140 ? 0 : px > 90 ? (140 - px) / 50 : 1;
}

// ---------- interaction ----------
const mouse = { x: 0, y: 0, in: false };
let drag = null;
const hint = document.getElementById("hint");
canvas.addEventListener("pointermove", (e) => {
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.in = e.pointerType === "mouse";
  if (drag) { cam.x = drag.cx - (e.clientX - drag.x) / cam.k; cam.y = drag.cy + (e.clientY - drag.y) / cam.k; }
  hint.style.opacity = 0;
});
canvas.addEventListener("pointerleave", () => { mouse.in = false; });
canvas.addEventListener("pointerdown", (e) => {
  fly = null; drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y };
  canvas.classList.add("dragging"); canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointerup", (e) => {
  const moved = drag ? Math.hypot(e.clientX - drag.x, e.clientY - drag.y) : 99;
  drag = null; canvas.classList.remove("dragging");
  if (moved > 5) return;
  // a click (not a drag) on a city goes to that city's first card
  for (const [key, p] of Object.entries(PLACES)) {
    if (Math.hypot(e.clientX - sx(mx(p.lon)), e.clientY - sy(my(p.lat))) < 18) { navigate(FIRST_STOP[key]); return; }
  }
});
canvas.addEventListener("wheel", (e) => {
  e.preventDefault(); fly = null;
  const before = inv(e.clientX, e.clientY);
  cam.k = Math.max(2, Math.min(2500, cam.k * Math.exp(-e.deltaY * 0.0015)));
  const after = inv(e.clientX, e.clientY);
  cam.x += before.x - after.x; cam.y += before.y - after.y;
}, { passive: false });

// ---------- navigation ----------
const card = document.getElementById("card");
const CONTENT = {};
document.querySelectorAll("#stops [data-stop]").forEach((s) => { CONTENT[s.dataset.stop] = s.innerHTML; });

let current = null;
function go(key, animate = true) {
  if (!CONTENT[key]) key = "about";
  if (key === current) return;
  current = key;
  card.classList.add("hide");
  setTimeout(() => {
    let nav = "";
    const i = ORDER.indexOf(key);
    if (i >= 0) {
      const prev = ORDER[i - 1], next = ORDER[i + 1];
      nav = `<div class="nav"><a class="${prev ? "" : "off"}" href="#${prev || key}" data-go="${prev || ""}">← ${prev ? NAV_LABEL[prev] : "Start"}</a><a class="${next ? "" : "off"}" href="#${next || key}" data-go="${next || ""}">${next ? NAV_LABEL[next] : "Now"} →</a></div>`;
    }
    card.innerHTML = CONTENT[key] + nav;
    card.scrollTop = 0;
    card.classList.remove("hide");
  }, animate && !reduceMotion ? 300 : 0);
  document.querySelectorAll(".tabs a[data-go]").forEach((a) => a.classList.toggle("on",
    a.dataset.go === key || (a.dataset.go === "biggeo" && ORDER.includes(key))));
  flyTo(targetFor(key), animate ? 1800 : 0);
}
function navigate(key) {
  if (location.hash !== `#${key}`) history.pushState(null, "", `#${key}`);
  go(key);
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-go]");
  if (!t || !t.dataset.go) return;
  e.preventDefault();
  navigate(t.dataset.go);
});
addEventListener("popstate", () => go(location.hash.slice(1) || "about"));

// ---------- render ----------
function frame(now) {
  stepFly(now);
  ctx.clearRect(0, 0, W, H);

  // dots, with a cursor "lens" that highlights and counts the points under it
  const lensR = isWide() ? 90 : 0, lr2 = lensR * lensR;
  const lensOn = mouse.in && !drag && lensR > 0;
  const xMin = inv(0, 0).x, xMax = inv(W, 0).x, yMax = inv(0, 0).y, yMin = inv(0, H).y;
  for (let l = 0; l < 2; l++) {
    const al = layerAlpha(l);
    if (al <= 0.01) continue;
    const size = l === 0 ? Math.max(1.2, Math.min(4, SPACING[0] * cam.k * 0.32)) : Math.max(1.2, Math.min(3, SPACING[1] * cam.k * 0.32));
    ctx.globalAlpha = al;
    ctx.fillStyle = "#c6c1b4";
    ctx.beginPath();
    const hits = [];
    for (let i = 0; i < N; i++) {
      if (PL[i] !== l) continue;
      const x = PX[i], y = PY[i];
      if (x < xMin || x > xMax || y < yMin || y > yMax) continue;
      const px = sx(x), py = sy(y);
      if (lensOn) {
        const dx = px - mouse.x, dy = py - mouse.y;
        if (dx * dx + dy * dy < lr2) { hits.push(px, py); continue; }
      }
      ctx.rect(px - size / 2, py - size / 2, size, size);
    }
    ctx.fill();
    if (hits.length) {
      const s2 = size * 1.5;
      ctx.fillStyle = "#1d5fa0";
      ctx.beginPath();
      for (let j = 0; j < hits.length; j += 2) ctx.rect(hits[j] - s2 / 2, hits[j + 1] - s2 / 2, s2, s2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // route line: travelled legs solid, the rest dashed
  const curPlace = STOP_PLACE[current];
  const curLeg = curPlace ? LINE.indexOf(curPlace) : -1;
  for (let i = 0; i < LINE.length - 1; i++) {
    const A = PLACES[LINE[i]], B = PLACES[LINE[i + 1]];
    const ax = sx(mx(A.lon)), ay = sy(my(A.lat)), bx = sx(mx(B.lon)), by = sy(my(B.lat));
    const done = curLeg > i;
    ctx.lineWidth = done ? 2 : 1.5;
    ctx.strokeStyle = done || curLeg < 0 ? "#1d5fa0" : "#a9a397";
    ctx.setLineDash(done ? [] : [5, 6]);
    ctx.lineDashOffset = reduceMotion ? 0 : -now / 60;
    const len = Math.hypot(bx - ax, by - ay);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 - len * 0.22, bx, by);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // city markers: a dot and a name; Tabriz says "Start here" before the route starts
  const pulse = reduceMotion ? 0.5 : (now / 1600) % 1;
  const zoomedOut = cam.k < 60;
  for (const [key, p] of Object.entries(PLACES)) {
    const px = sx(mx(p.lon)), py = sy(my(p.lat));
    if (px < -120 || px > W + 60 || py < -60 || py > H + 60) continue;
    const on = key === curPlace;
    if (on) {
      ctx.strokeStyle = `rgba(29,95,160,${1 - pulse})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(px, py, 7 + pulse * 20, 0, 7); ctx.stroke();
    }
    ctx.fillStyle = on ? "#1d5fa0" : "#16161a";
    ctx.beginPath(); ctx.arc(px, py, on ? 6.5 : 5, 0, 7); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();

    const start = key === "tabriz" && current === "about";
    // Zoomed out, the three Calgary dots overlap, so they share one label.
    if (zoomedOut && (key === "courtorderly" || key === "biggeo")) continue;
    const name = start ? "Tabriz · Start here" : zoomedOut && key === "ucalgary" ? "UCalgary · Court Orderly · BigGeo" : p.name;
    ctx.font = `${on || start ? 500 : 400} 12px "IBM Plex Mono", ui-monospace, monospace`;
    const w = ctx.measureText(name).width + 14;
    // When zoomed out, Tabriz, Tehran and Istanbul sit close together, so spread their labels.
    const side = zoomedOut ? ({ istanbul: "left", tabriz: "aboveRight", tehran: "below" }[key] || "right") : "right";
    let lx = px + 11, ly = py - 11;
    if (side === "left") lx = px - 11 - w;
    if (side === "aboveRight") { lx = px + 4; ly = py - 38; }
    if (side === "below") { lx = px - w / 2 + 10; ly = py + 14; }
    ctx.fillStyle = start ? "#16161a" : "rgba(255,255,255,.92)";
    ctx.beginPath(); ctx.roundRect(lx, ly, w, 22, 4); ctx.fill();
    ctx.fillStyle = start ? "#fff" : on ? "#1d5fa0" : "#16161a";
    ctx.fillText(name, lx + 7, ly + 15);
  }

  // lens ring
  if (lensOn) {
    ctx.strokeStyle = "rgba(29,95,160,.45)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(mouse.x, mouse.y, lensR, 0, 7); ctx.stroke();
  }
  requestAnimationFrame(frame);
}

const start = worldView();
Object.assign(cam, start, { k: start.k * 0.6 });
go(location.hash.slice(1) || "about", true);
requestAnimationFrame(frame);
