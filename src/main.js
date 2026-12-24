import "./styles.css";

// Stops are placed at approximate, city-level positions on purpose, not exact addresses.
const PLACES = {
  tabriz:   { n: "1", name: "Tabriz",   lon: 46.29,   lat: 38.07 },
  tehran:   { n: "2", name: "Tehran",   lon: 51.39,   lat: 35.70 },
  istanbul: { n: "3", name: "Istanbul", lon: 28.95,   lat: 41.02 },
  calgary:  { n: "4·5", name: "Calgary", lon: -114.09, lat: 51.05 }
};
// Which place each card belongs to. University and BigGeo share the Calgary marker.
const STOP_PLACE = { about: null, tabriz: "tabriz", tehran: "tehran", istanbul: "istanbul", ucalgary: "calgary", biggeo: "calgary", papers: "calgary" };
const ROUTE = [
  { key: "tabriz", n: "1", label: "Tabriz" },
  { key: "tehran", n: "2", label: "Tehran" },
  { key: "istanbul", n: "3", label: "Istanbul" },
  { key: "ucalgary", n: "4", label: "University" },
  { key: "biggeo", n: "5", label: "BigGeo" }
];
const ORDER = ROUTE.map((r) => r.key);
const LINE = ["tabriz", "tehran", "istanbul", "calgary"]; // places the route line passes through
const CARD_TITLE = { ucalgary: "Calgary · University", biggeo: "Calgary · BigGeo", papers: "Calgary · University" };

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
  const x0 = mx(PLACES.calgary.lon) - 25, x1 = mx(PLACES.tehran.lon) + 22, y0 = 25, y1 = 66;
  const availW = W - (isWide() ? 520 : 40);
  const availH = isWide() ? H - 160 : H * 0.45;
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, k: Math.min(availW / (x1 - x0), availH / (y1 - y0)) };
}
const placeView = (p) => ({ x: mx(p.lon), y: my(p.lat), k: (Math.min(W, 1400) / 5) * (isWide() ? 1 : 0.7) });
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
canvas.addEventListener("pointerup", () => { drag = null; canvas.classList.remove("dragging"); });
canvas.addEventListener("wheel", (e) => {
  e.preventDefault(); fly = null;
  const before = inv(e.clientX, e.clientY);
  cam.k = Math.max(2, Math.min(2500, cam.k * Math.exp(-e.deltaY * 0.0015)));
  const after = inv(e.clientX, e.clientY);
  cam.x += before.x - after.x; cam.y += before.y - after.y;
}, { passive: false });

// ---------- navigation ----------
const card = document.getElementById("card");
const route = document.getElementById("route");
const CONTENT = {};
document.querySelectorAll("#stops [data-stop]").forEach((s) => { CONTENT[s.dataset.stop] = s.innerHTML; });
route.innerHTML = ROUTE.map((r, i) => (i ? "<span></span>" : "") + `<a href="#${r.key}" data-go="${r.key}"><i>${r.n}</i>${r.label}</a>`).join("");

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
      nav = `<div class="nav"><a class="${prev ? "" : "off"}" href="#${prev || key}" data-go="${prev || ""}">← Previous</a><span>Stop ${i + 1} of ${ORDER.length}</span><a class="${next ? "" : "off"}" href="#${next || key}" data-go="${next || ""}">Next →</a></div>`;
    }
    card.innerHTML = CONTENT[key] + nav;
    card.scrollTop = 0;
    card.classList.remove("hide");
  }, animate && !reduceMotion ? 300 : 0);
  document.querySelectorAll(".tabs a[data-go]").forEach((a) => a.classList.toggle("on",
    a.dataset.go === key || (a.dataset.go === "biggeo" && ORDER.includes(key))));
  route.querySelectorAll("a").forEach((a) => a.classList.toggle("on", a.dataset.go === key));
  flyTo(targetFor(key), animate ? 1800 : 0);
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-go]");
  if (!t || !t.dataset.go) return;
  e.preventDefault();
  if (location.hash !== `#${t.dataset.go}`) history.pushState(null, "", `#${t.dataset.go}`);
  go(t.dataset.go);
});
addEventListener("popstate", () => go(location.hash.slice(1) || "about"));

// ---------- render ----------
const lensEl = document.getElementById("lens");
function frame(now) {
  stepFly(now);
  ctx.clearRect(0, 0, W, H);

  // dots, with a cursor "lens" that highlights and counts the points under it
  const lensR = isWide() ? 90 : 0, lr2 = lensR * lensR;
  const lensOn = mouse.in && !drag && lensR > 0;
  let lensCount = 0;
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
      lensCount += hits.length / 2;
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

  // numbered stops
  const pulse = reduceMotion ? 0.5 : (now / 1600) % 1;
  const zoomedOut = cam.k < 60;
  for (const [key, p] of Object.entries(PLACES)) {
    const px = sx(mx(p.lon)), py = sy(my(p.lat));
    if (px < -80 || px > W + 80 || py < -60 || py > H + 60) continue;
    const on = key === curPlace;
    ctx.font = "600 11.5px system-ui, sans-serif";
    const rw = Math.max(22, ctx.measureText(p.n).width + 12);
    if (on) {
      ctx.strokeStyle = `rgba(29,95,160,${1 - pulse})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(px, py, 12 + pulse * 22, 0, 7); ctx.stroke();
    }
    ctx.fillStyle = on ? "#1d5fa0" : "#16161a";
    ctx.beginPath(); ctx.roundRect(px - rw / 2, py - 11, rw, 22, 11); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(p.n, px, py + 0.5);
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";

    const name = on && CARD_TITLE[current] ? CARD_TITLE[current] : p.name;
    ctx.font = `${on ? 600 : 500} 12.5px system-ui, sans-serif`;
    const w = ctx.measureText(name).width + 12;
    // When zoomed out, Tabriz, Tehran and Istanbul sit close together, so spread their labels.
    const side = zoomedOut ? ({ istanbul: "left", tabriz: "above", tehran: "below" }[key] || "right") : "right";
    let lx = px + rw / 2 + 4, ly = py - 10;
    if (side === "left") lx = px - rw / 2 - 4 - w;
    if (side === "above") { lx = px - w / 2; ly = py - 36; }
    if (side === "below") { lx = px - w / 2 + 10; ly = py + 15; }
    ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillRect(lx, ly, w, 20);
    ctx.fillStyle = on ? "#1d5fa0" : "#16161a"; ctx.fillText(name, lx + 6, ly + 14);
  }

  // lens ring and readout
  if (lensOn) {
    ctx.strokeStyle = "rgba(29,95,160,.55)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(mouse.x, mouse.y, lensR, 0, 7); ctx.stroke();
    const c = inv(mouse.x, mouse.y), lat = c.y, lon = c.x / KX;
    const km = ((2 * lensR) / cam.k) * 111.32;
    const kmTxt = km >= 100 ? `${Math.round(km).toLocaleString()} km` : `${km.toFixed(1)} km`;
    const where = Math.abs(lat) <= 85 && Math.abs(lon) <= 180 ? ` · ${lat.toFixed(2)}°, ${lon.toFixed(2)}°` : "";
    lensEl.textContent = `${lensCount.toLocaleString()} points · ${kmTxt} across${where}`;
  } else {
    lensEl.textContent = "Hover the map to query it";
  }
  requestAnimationFrame(frame);
}

const start = worldView();
Object.assign(cam, start, { k: start.k * 0.6 });
go(location.hash.slice(1) || "about", true);
requestAnimationFrame(frame);
