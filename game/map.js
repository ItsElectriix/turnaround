// Turnaround: the world map. Drag to pan, pinch or scroll to zoom.
const cv = document.getElementById('map'), cx = cv.getContext('2d'), base = document.createElement('canvas'), bx = base.getContext('2d');
const my = la => .5 - Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) / (2 * Math.PI), mx = lo => (lo + 180) / 360, Y0 = my(80), Y1 = my(-57);
const coast = LAND.map(s => { const p = new Path2D(); s.split('|').forEach(r => { let x = 0, y = 0, n = r.match(/-?\d+/g); for (let i = 0; i < n.length; i += 2) { x += +n[i]; y += +n[i + 1]; const la = Math.max(-84, Math.min(84, y / 40)); i ? p.lineTo(mx(x / 40), my(la)) : p.moveTo(mx(x / 40), my(la)) } p.closePath() }); return p });
AIRPORTS.forEach(a => { const p = AP[a[0]]; p.x = mx(p.lo); p.y = my(p.la) });
const V = { x: .49, y: .34, z: 1400, w: 0, h: 0, d: 1, key: '' }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let pick = null, sel = null, follow = 0; // pick: choosing a destination from this airport
function size() { V.d = Math.min(2.5, devicePixelRatio || 1); V.w = innerWidth; V.h = innerHeight; for (const c of [cv, base]) { c.width = V.w * V.d; c.height = V.h * V.d } V.key = ''; fix() }
function fix() { V.z = clamp(V.z, Math.max(V.h / (Y1 - Y0), 560), 60000); const hh = V.h / 2 / V.z; V.y = V.h / V.z >= Y1 - Y0 ? (Y0 + Y1) / 2 : clamp(V.y, Y0 + hh, Y1 - hh); V.x = ((V.x % 1) + 1) % 1 }
const sx = (x, o = 0) => (x + o - V.x) * V.z + V.w / 2, sy = y => (y - V.y) * V.z + V.h / 2;
const near = x => { let d = x - V.x; d -= Math.round(d); return d * V.z + V.w / 2 }; // closest copy to the middle
function drawBase() {
  const k = V.x + ',' + V.y + ',' + V.z + ',' + V.w; if (k === V.key) return; V.key = k;
  bx.setTransform(V.d, 0, 0, V.d, 0, 0); let g = bx.createLinearGradient(0, sy(Y0), 0, sy(Y1)); g.addColorStop(0, '#7dbfd4'); g.addColorStop(.35, '#4a9fc2'); g.addColorStop(.6, '#358db4'); g.addColorStop(1, '#4596b5'); bx.fillStyle = g; bx.fillRect(0, 0, V.w, V.h);
  g = bx.createLinearGradient(0, my(80), 0, my(-57)); const st = (la, c) => g.addColorStop((my(la) - Y0) / (Y1 - Y0), c);
  st(80, '#f6f9f8'); st(68, '#e3ebe0'); st(58, '#c6d9b0'); st(45, '#c9dba6'); st(34, '#e6dcae'); st(22, '#efdcaa'); st(10, '#c3d798'); st(-5, '#a9cb8a'); st(-20, '#dcd7a0'); st(-32, '#d6d9a6'); st(-50, '#dfe8d6');
  for (const o of [-1, 0, 1]) { const x = sx(0, o); if (x > V.w || x + V.z < 0) continue; const m = V.z * V.d; bx.setTransform(m, 0, 0, m, x * V.d, sy(0) * V.d); bx.fillStyle = g; bx.strokeStyle = '#7d9a6a'; bx.lineWidth = .7 / V.z; bx.lineJoin = 'round'; for (const p of coast) { bx.fill(p); bx.stroke(p) } }
}
const arcs = {};
function arc(a, b) { // great circle as map points, left unwrapped
  const k = a + b; if (arcs[k]) return arcs[k]; const A = AP[a], B = AP[b], r = Math.PI / 180, v = p => [Math.cos(p.la * r) * Math.cos(p.lo * r), Math.cos(p.la * r) * Math.sin(p.lo * r), Math.sin(p.la * r)], p = v(A), q = v(B), w = Math.acos(clamp(p[0] * q[0] + p[1] * q[1] + p[2] * q[2], -1, 1)) || 1e-6, o = []; let lx = null;
  for (let i = 0; i <= 48; i++) { const t = i / 48, s1 = Math.sin((1 - t) * w) / Math.sin(w), s2 = Math.sin(t * w) / Math.sin(w), z = [0, 1, 2].map(j => p[j] * s1 + q[j] * s2); let x = mx(Math.atan2(z[1], z[0]) / r); if (lx !== null) x -= Math.round(x - lx); lx = x; o.push([x, my(clamp(Math.asin(clamp(z[2], -1, 1)) / r, -84, 84))]) }
  return arcs[k] = o
}
function along(a, b, t) { const o = arc(a, b), f = clamp(t, 0, .9999) * 48, i = Math.floor(f), u = f - i, p = o[i], q = o[i + 1]; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, Math.atan2(q[1] - p[1], q[0] - p[0])] }
function night() {
  const day = S ? S.t / DAY + (S.ep - START) / 864e5 : 0, dec = -23.4 * Math.cos((day + 10) / 365 * 2 * Math.PI) || .5, sun = 180 - (day % 1) * 360, d = Math.abs(dec) < 1 ? 1 : dec, r = Math.PI / 180;
  for (const [off, al] of [[0, .16], [9, .16]]) {
    cx.beginPath(); for (let i = 0; i <= 60; i++) { const X = V.x - V.w / 2 / V.z + V.w / V.z * i / 60, lo = X * 360 - 180, la = clamp(Math.atan(-(Math.cos((lo - sun) * r) + Math.sin(off * r)) / Math.tan(d * r)) / r, -84, 84), px = V.w * i / 60, py = sy(my(la)); i ? cx.lineTo(px, py) : cx.moveTo(px, py) }
    const e = d > 0 ? V.h + 9 : -9; cx.lineTo(V.w, e); cx.lineTo(0, e); cx.closePath(); cx.fillStyle = `rgba(9,32,58,${al})`; cx.fill()
  }
}
const shape = new Path2D('M10 0Q9.500-1.500 7-1.500L3-1.600L-2.500-9.500L-5-9.500L-2-1.600L-6.500-1.300L-8.500-4L-10-4L-9-0L-10 4L-8.500 4L-6.500 1.300L-2 1.600L-5 9.500L-2.500 9.500L3 1.600L7 1.500Q9.500 1.500 10 0Z');
const hot = { p: [] };
function draw() {
  if (field) return drawField();
  drawBase(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(base, 0, 0); cx.setTransform(V.d, 0, 0, V.d, 0, 0); if (!S) return;
  if (!calm) night();
  hot.p = []; const zoom = V.z / 1400;
  const line = (o, col, w, dash) => { cx.beginPath(); for (const off of [-1, 0, 1]) o.forEach((p, i) => { const x = sx(p[0], off), y = sy(p[1]); i ? cx.lineTo(x, y) : cx.moveTo(x, y) }); cx.setLineDash(dash || []); cx.lineWidth = w; cx.strokeStyle = col; cx.stroke(); cx.setLineDash([]) };
  for (const r of S.routes) { const on = sel && (sel.r === r.id || sel.c === r.a || sel.c === r.b), o = arc(r.a, r.b); line(o, 'rgba(16,36,47,.35)', on ? 5 : 3.2); line(o, S.planes.some(p => p.route === r.id) ? S.c1 : '#fff', on ? 3.4 : 1.8) }
  if (pick && pick.to) line(arc(pick.from, pick.to), '#10242f', 2.5, [7, 6]);
  // airports: bigger ones first, more as you zoom
  const min = zoom < 1.3 ? 38 : zoom < 2.2 ? 20 : zoom < 4 ? 8 : zoom < 8 ? 2.5 : 0; const mine = [], taken = [];
  const room = (x, y, w) => { if (taken.some(t => Math.abs(t[0] - x) < (t[2] + w) / 2 && Math.abs(t[1] - y) < 19)) return false; taken.push([x, y, w]); return true };
  for (const a of AIRPORTS) { const p = AP[a[0]], x = near(p.x), y = sy(p.y); if (x < -30 || x > V.w + 30 || y < -30 || y > V.h + 30) continue; if (S.st[p.c] || pick && (pick.from === p.c || pick.to === p.c) || sel && sel.c === p.c) mine.push([p, x, y]) }
  mine.forEach(m => { m.w = 38; m.lab = zoom > .9 && room(m[1], m[2] - 15, 40) });
  cx.lineJoin = 'round'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  for (const a of AIRPORTS) {
    const p = AP[a[0]]; if (S.st[p.c] || p.s < min / 3) continue; const x = near(p.x), y = sy(p.y); if (x < -20 || x > V.w + 20 || y < -20 || y > V.h + 20) continue;
    const rr = clamp(1.4 + Math.sqrt(p.s) * .28, 1.6, 4.2); cx.beginPath(); cx.arc(x, y, rr, 0, 7); cx.fillStyle = '#fff'; cx.fill(); cx.lineWidth = 1.1; cx.strokeStyle = '#10242f'; cx.stroke();
    if (p.s >= min && room(x, y - 11, 27)) { cx.font = '600 13px "Barlow Condensed",sans-serif'; cx.lineWidth = 3; cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.strokeText(p.c, x, y - 11); cx.fillStyle = '#10242f'; cx.fillText(p.c, x, y - 11) }
  }
  for (const m of mine) {
    const [p, x, y] = m, shut = (S.closed[p.c] || 0) > S.t; cx.beginPath(); cx.arc(x, y, sel && sel.c === p.c ? 7 : 5, 0, 7); cx.fillStyle = shut ? '#d8362a' : '#ffcf33'; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = '#10242f'; cx.stroke();
    if (m.lab || p.c === S.home) { cx.fillStyle = '#10242f'; cx.beginPath(); cx.roundRect(x - 19, y - 26, 38, 18, 4); cx.fill(); cx.fillStyle = shut ? '#ff9d94' : '#ffcf33'; cx.font = '700 15px "Barlow Condensed",sans-serif'; cx.fillText(p.c, x, y - 16.5) }
  }
  const sc = clamp(.62 + zoom * .12, .7, 1.35);
  for (const p of S.planes) {
    if (p.st !== 'fly') continue; const q = along(p.from, p.to, (S.t - p.t0) / (p.t1 - p.t0)), x = near(q[0]), y = sy(q[1]);
    if (follow === p.id) { V.x = q[0]; V.y = q[1]; fix() }
    if (x < -20 || x > V.w + 20 || y < -20 || y > V.h + 20) continue; hot.p.push([x, y, p.id]); const b = TYPES[p.ty].b, k = sc * (b === 'q' ? 1.35 : b === 'w' ? 1.2 : b === 'p' ? .82 : 1);
    cx.save(); cx.translate(x + 2, y + 3); cx.rotate(q[2]); cx.scale(k, k); cx.fillStyle = 'rgba(16,36,47,.3)'; cx.fill(shape); cx.restore();
    cx.save(); cx.translate(x, y); cx.rotate(q[2]); cx.scale(k, k); cx.lineWidth = (sel && sel.p === p.id ? 5 : 2.6) / k; cx.strokeStyle = '#10242f'; cx.stroke(shape); cx.fillStyle = '#fff'; cx.fill(shape); cx.fillStyle = S.c1; cx.fillRect(-10, -1.4, 7, 2.8); cx.restore()
  }
}
function goTo(c, z) { const p = AP[c]; follow = 0; V.x = p.x; if (z) V.z = z; V.y = p.y + (innerWidth < 900 && !document.getElementById('sheet').hidden ? V.h * .24 / V.z : 0); if (innerWidth >= 900) V.x -= 215 / V.z; fix() }
// touch and mouse
const pts = new Map(); let moved = 0, pinch = 0;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; pinch = 0 });
cv.addEventListener('pointermove', e => {
  const o = pts.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY];
  if (pts.size === 1) { const dx = n[0] - o[0], dy = n[1] - o[1]; moved += Math.abs(dx) + Math.abs(dy); if (moved > 7) { if (field) { F.x -= dx / F.z; F.y -= dy / F.z; F.man = 1; pts.set(e.pointerId, n); return } follow = 0; V.x -= dx / V.z; V.y -= dy / V.z; fix() } pts.set(e.pointerId, n) }
  else { moved = 99; F.man = 1; pts.set(e.pointerId, n); const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (pinch) { zoomAt(d / pinch.d, m[0], m[1]); if (field) { F.x -= (m[0] - pinch.m[0]) / F.z; F.y -= (m[1] - pinch.m[1]) / F.z } else { V.x -= (m[0] - pinch.m[0]) / V.z; V.y -= (m[1] - pinch.m[1]) / V.z; fix() } } pinch = { d, m } }
});
const up = e => { const had = pts.delete(e.pointerId); pinch = 0; if (had && e.type === 'pointerup' && moved < 8 && !pts.size) tap(e.clientX, e.clientY) };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { e.preventDefault(); follow = 0; zoomAt(Math.exp(-e.deltaY * .0016), e.clientX, e.clientY) }, { passive: false });
function zoomAt(f, x, y) { if (field) return fieldZoom(f, x, y); const wx = (x - V.w / 2) / V.z + V.x, wy = (y - V.h / 2) / V.z + V.y; V.z *= f; fix(); V.x = wx - (x - V.w / 2) / V.z; V.y = wy - (y - V.h / 2) / V.z; fix() }
function tap(x, y) {
  if (!S) return; if (field) return fieldTap(x, y); let best = null;
  if (!pick) for (const h of hot.p) { const d = Math.hypot(h[0] - x, h[1] - y); if (d < 20 && (!best || d < best.d)) best = { d, p: h[2] } }
  const zoom = V.z / 1400; for (const a of AIRPORTS) { const p = AP[a[0]], own = S.st[p.c]; if (!own && p.s < (zoom < 1.3 ? 12 : zoom < 2.2 ? 6 : zoom < 4 ? 2.5 : 0)) continue; const d = Math.hypot(near(p.x) - x, sy(p.y) - y) - (own ? 8 : 0) - Math.sqrt(p.s) * .4; if (d < 20 && (!best || d < best.d)) best = { d, c: p.c } }
  onTap(best)
}
addEventListener('resize', size);
