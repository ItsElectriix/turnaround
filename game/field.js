// Turnaround: the live airfield. Runways are real and to scale, in metres from the airport's centre point.
// Your terminal, taxiways and the other buildings are placed by the game, clear of the runways.
let field = null; const F = { x: 0, y: 0, z: .5, man: 0, cy: 0 }, plans = {}, slots = {}; let fieldHot = [];
const segD = (px, py, r) => { const dx = r[6] - r[4], dy = r[7] - r[5], t = clamp(((px - r[4]) * dx + (py - r[5]) * dy) / (dx * dx + dy * dy), 0, 1), x = r[4] + dx * t, y = r[5] + dy * t; return [Math.hypot(px - x, py - y), x, y] };
function plan(c) { // where the buildings go: close to the middle, never on a runway
  if (plans[c]) return plans[c]; const R0 = AP[c].rw, spots = [], xs = R0.flatMap(r => [r[4], r[6]]), ys = R0.flatMap(r => [r[5], r[7]]), cx0 = (Math.min(...xs) + Math.max(...xs)) / 2, cy0 = (Math.min(...ys) + Math.max(...ys)) / 2;
  for (let x = Math.min(...xs) - 700; x <= Math.max(...xs) + 700; x += 90) for (let y = Math.min(...ys) - 700; y <= Math.max(...ys) + 700; y += 90) {
    let n = 1e9, w = null; R0.forEach(r => { const d = segD(x, y, r); if (d[0] < n) { n = d[0]; w = r } }); if (n < 400 || n > 1500) continue;
    let ang = Math.atan2(w[7] - w[5], w[6] - w[4]); const near = segD(x, y, w), side = -(near[1] - x) * Math.sin(ang) + (near[2] - y) * Math.cos(ang); if (side > 0) ang += Math.PI;
    let edge = 1e9; for (const u of [-420, -210, 210, 420]) R0.forEach(r => edge = Math.min(edge, segD(x + u * Math.cos(ang), y + u * Math.sin(ang), r)[0])); if (edge < 300) continue;
    spots.push({ x, y, a: ang, s: Math.hypot(x - cx0, y - cy0) + Math.abs(n - 470) * .8 })
  }
  spots.sort((a, b) => a.s - b.s); const me = spots[0] || { x: cx0, y: cy0 + 600, a: 0 };
  let pub = spots.find(p => Math.hypot(p.x - me.x, p.y - me.y) > 1250); const far = r => segD(me.x, me.y, r)[0], use = [...R0].sort((a, b) => far(a) - a[2] * .5 - (far(b) - b[2] * .5)).slice(0, 2);
  return plans[c] = { me, pub, use }
}
const layout = x => { const g = x.g, per = Math.min(g, 10), rows = Math.ceil(g / 10), W = Math.max(190, per * 62 + 30); return { g, per, rows, W, lane: -88 - rows * 95 } };
const FL = { ha: 'Hangar', cs: 'Cargo', ff: 'Fuel', ci: 'Check-in', lo: 'Lounge', hub: 'Hub', g: 'Gate' };
function plots(x) { const L = layout(x), w = L.W / 2; return { ha: [-w - 95, 5, 120, 80], cs: [w + 95, 5, 120, 70], ff: [-w - 80, 108, 90, 50], ci: [-w / 2 + 10, 82, Math.min(120, w), 34], lo: [w / 2, 26, Math.min(110, w - 10), 26], hub: [0, 26, 70, 40], g: [L.per * 31 + (L.per < 10 ? 31 : 45), -52 - (L.rows - 1) * 95, 48, 58] } }
const stand = (i, L) => { const row = Math.floor(i / 10), n = row < L.rows - 1 ? 10 : L.g - row * 10; return [(i % 10 - (n - 1) / 2) * 62, -52 - row * 95] };
const TOP = {}; // aircraft from above, one unit long, nose along +x
function topPath(b) {
  if (TOP[b]) return TOP[b]; const p = { p: 'M.5 0Q.49-.045.4-.048L.16-.05L.13-.5L.03-.5L.02-.05L-.36-.032L-.4-.17L-.48-.17L-.47 0L-.48.17L-.4.17L-.36.032L.02.05L.03.5L.13.5L.16.05L.4.048Q.49.045.5 0Z', s: 'M.5 0L.36-.022L.2-.03L-.02-.12L-.24-.36L-.36-.4L-.38-.05L-.5 0L-.38.05L-.36.4L-.24.36L-.02.12L.2.03L.36.022Z' }[b] || 'M.5 0Q.48-.05.38-.052L.15-.053L-.12-.5L-.19-.5L-.07-.05L-.33-.036L-.45-.19L-.5-.19L-.45 0L-.5.19L-.45.19L-.33.036L-.07.05L-.19.5L-.12.5L.15.053L.38.052Q.48.05.5 0Z';
  return TOP[b] = new Path2D(p)
}
function jet(ty, x, y, a, o = {}) { // o: k size, up height, c1 c2 colours, back
  const T = TYPES[ty], min = (o.min || 9) / F.z, L = Math.max(T.L, min) * (o.k || 1), W = L * T.W / T.L; const sh = 3 + (o.up || 0) * 130;
  const body = (dx, dy, fn) => { cx.save(); cx.translate(x + dx, y + dy); cx.rotate(a); cx.scale(L, W); fn(); cx.restore() }, P0 = topPath(T.b);
  body(sh * .8, sh, () => { cx.fillStyle = 'rgba(10,28,38,.3)'; cx.fill(P0) });
  body(0, 0, () => { cx.fillStyle = '#f7fafb'; cx.fill(P0); cx.save(); cx.clip(P0); cx.fillStyle = '#c3ced3'; cx.fillRect(-.3, -.6, .5, .53); cx.fillRect(-.3, .07, .5, .53); cx.fillStyle = o.c1 || S.c1; cx.fillRect(-.5, -.25, .16, .5); cx.fillStyle = o.c2 || S.c2; cx.fillRect(-.34, -.06, .035, .12); cx.fillStyle = '#1d2b33'; cx.fillRect(.44, -.03, .025, .06); cx.restore(); cx.lineWidth = .7 / F.z / L; cx.strokeStyle = 'rgba(16,36,47,.65)'; cx.stroke(P0) });
  if (T.b !== 's' && L * F.z > 22) body(0, 0, () => { const e = T.b === 'q' ? [.18, .31] : T.b === 'p' ? [.2] : [.19]; cx.fillStyle = o.c1 || S.c1; for (const v of e) for (const s of [-1, 1]) cx.fillRect((T.b === 'p' ? .1 : .1 - v * .6), s * v - .028, .1, .056) })
}
const poly = (pts, d) => { let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l } const at = s => { s = clamp(s, 0, L); for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const t = seg[i] ? s / seg[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t] } s -= seg[i] } }; const p = at(d * L - 25), q = at(d * L + 25); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(q[1] - p[1], q[0] - p[0])] };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ease = t => t * t * (3 - 2 * t);
function openField(c) { field = c; F.man = 0; slots.x = {}; frameField(S.st[c] ? 0 : 1) }
function roadLen(q, rw, from, max) { const M = m4(q); for (let v = from; v < max; v += 40) if (rw.some(r => segD(...M(0, v), r)[0] < 190)) return Math.max(0, v - from); return max }
function frameField(all) {
  const p = plan(field), top = 74, bot = innerWidth < 900 && !$('sheet').hidden ? V.h - $('sheet').offsetHeight - 65 : V.h, left = innerWidth >= 900 ? 430 : 0, h = Math.max(150, bot - top - 10), w = V.w - left; F.cy = top + h / 2; F.cx = left + w / 2; F.all = all;
  if (all) { const xs = AP[field].rw.flatMap(r => [r[4], r[6]]).concat(p.me.x - 300, p.me.x + 300), ys = AP[field].rw.flatMap(r => [r[5], r[7]]).concat(p.me.y - 200, p.me.y + 200), a = Math.min(...xs), b = Math.max(...xs), d = Math.min(...ys), e = Math.max(...ys); F.x = (a + b) / 2; F.y = (d + e) / 2; F.z = Math.min((w - 60) / (b - a), (h - 50) / (e - d)) }
  else { const x = S.st[field], L = layout(x || { g: 4 }), W = L.W + 330, H = 170 - L.lane + 60, c = Math.abs(Math.cos(p.me.a)), s = Math.abs(Math.sin(p.me.a)), m = (170 + L.lane - 40) / 2; F.x = p.me.x - Math.sin(p.me.a) * m; F.y = p.me.y + Math.cos(p.me.a) * m; F.z = Math.min((w - 16) / (W * c + H * s), h / (W * s + H * c)) }
}
function fieldZoom(f, x, y) { const wx = (x - F.cx) / F.z + F.x, wy = (y - F.cy) / F.z + F.y; F.z = clamp(F.z * f, .02, 4); F.x = wx - (x - F.cx) / F.z; F.y = wy - (y - F.cy) / F.z; F.man = 1 }
const localHour = c => ((S.t / 60 + AP[c].lo / 15) % 24 + 24) % 24;
function drawField() {
  const c = field, a = AP[c], x = S.st[c], p = plan(c), hr = localHour(c), dark = hr < 5 ? 1 : hr < 7 ? (7 - hr) / 2 : hr < 18 ? 0 : hr < 20 ? (hr - 18) / 2 : 1, d = V.d;
  if (!F.man) frameField(F.all);
  const la = Math.abs(a.la), cold = la > 57, dry = la > 13 && la < 34 && !(a.k in { CN: 1, JP: 1, HK: 1, TW: 1, VN: 1, US: 1, CU: 1, BR: 1, TH: 1, PH: 1, MM: 1, LA: 1 }), G = cold ? ['#cfdccf', '#dde7dc', '#c3d3c5'] : dry ? ['#dcc58e', '#e6d3a3', '#d0b67c'] : ['#86b476', '#97c285', '#7aa96c'];
  cx.setTransform(d, 0, 0, d, 0, 0); cx.fillStyle = G[0]; cx.fillRect(0, 0, V.w, V.h);
  cx.setTransform(d * F.z, 0, 0, d * F.z, (F.cx - F.x * F.z) * d, (F.cy - F.y * F.z) * d);
  // fields around the airport
  const h0 = hash(c); for (let i = 0; i < 26; i++) { const r = 2600 + (h0 * (i + 3)) % 5200, t = i * .77 + h0, X = Math.cos(t) * r, Y = Math.sin(t) * r * .8, w = 700 + (h0 * (i + 11)) % 900; if (a.rw.some(q => segD(X, Y, q)[0] < w * .8 + 260)) continue; cx.save(); cx.translate(X, Y); cx.rotate(t * 3); cx.fillStyle = G[1 + i % 2]; cx.fillRect(-w / 2, -w / 3, w, w / 1.5); cx.restore() }
  cx.lineCap = 'butt'; for (const r of a.rw) { stroke([[r[4], r[5]], [r[6], r[7]]], G[1], 330, 'round') }
  // taxiways from your apron, then the runways over them
  const M = m4(p.me), L = layout(x || { g: 4 }), lane = L.lane, ends = {};
  p.use.forEach((r, i) => { for (const e of [0, 1]) ends[i + '' + e] = taxi(p, r, e, M, lane) });
  const tw = '#8d9aa0'; for (const k in ends) { stroke(ends[k], '#a9b5ba', 34, 'round'); } for (const k in ends) stroke(ends[k], '#e9c53c', Math.max(1.2, .6 / F.z));
  a.rw.forEach(r => runway(r, dark));
  if (p.pub) publicSide(p.pub, a, dark);
  station(c, x, p, M, L, dark);
  // aircraft
  const wind = hash(c + Math.floor(S.t / DAY)) % 2; ambient(a, wind);
  const mine = S.planes.filter(q => q.st !== 'fly' ? q.loc === c : (q.from === c && S.t - q.t0 < 16) || (q.to === c && q.t1 - S.t < 14)), sl = slots.x || (slots.x = {});
  for (const id in sl) if (!mine.some(q => q.id === +id)) delete sl[id];
  if (x) mine.forEach(q => { if (sl[q.id] === undefined && (q.st === 'turn' || q.st === 'fly')) { const used = Object.values(sl); for (let i = 0; i < x.g; i++) if (!used.includes(i)) { sl[q.id] = i; break } } if (q.st === 'idle' || q.st === 'svc' || q.st === 'wait') delete sl[q.id] });
  let park = 0, wq = 0; fieldHot = []; const long = p.use.map((r, i) => [r, i]);
  for (const q of mine) {
    const T = TYPES[q.ty], i = sl[q.id], s = i === undefined ? [L.W / 2 - 40, lane] : stand(i, L); let P3, o = q.st === 'fly' ? { min: 24 } : {};
    if (q.st === 'fly') {
      const dep = q.from === c && S.t - q.t0 < 16, e = dep ? S.t - q.t0 : q.t1 - S.t, ok = long.filter(z => z[0][2] >= T.rw * .95), ri2 = (ok.length ? ok : long)[dep ? 0 : (ok.length > 1 ? 1 : 0)] || long[0], r = ri2[0], end = wind, way = ends[ri2[1] + '' + end], A0 = end ? [r[6], r[7]] : [r[4], r[5]], B0 = end ? [r[4], r[5]] : [r[6], r[7]], ang = Math.atan2(B0[1] - A0[1], B0[0] - A0[0]), g = M(...s), gl = M(s[0], lane);
      if (dep) { if (e < 1.2) { const t = ease(e / 1.2), v = mix(s, [s[0], lane], t); P3 = [...M(...v), p.me.a + Math.PI / 2] } else if (e < 7) P3 = poly([gl, ...way], ease((e - 1.2) / 5.8)); else if (e < 8.6) { const t = (e - 7) / 1.6, v = mix(A0, B0, t * t * .62); P3 = [...v, ang] } else { const t = e - 8.6, v = r[2] * (.62 + t * .95); P3 = [A0[0] + Math.cos(ang) * v, A0[1] + Math.sin(ang) * v, ang]; o.up = t / 3; o.k = 1 + t * .12 } }
      else { const back = ends[ri2[1] + '' + (1 - end)]; if (e > 6.4) { const t = e - 6.4; P3 = [A0[0] - Math.cos(ang) * (t * r[2] * .9 - r[2] * .08), A0[1] - Math.sin(ang) * (t * r[2] * .9 - r[2] * .08), ang]; o.up = t / 3; o.k = 1 + t * .1 } else if (e > 5) { const t = (6.4 - e) / 1.4, v = mix(A0, B0, .08 + (.92 * (1 - (1 - t) ** 2))); P3 = [...v, ang] } else P3 = poly([[B0[0], B0[1]], ...[...back].reverse().slice(1), gl, g], ease((5 - e) / 5)) }
    } else if (q.st === 'turn') P3 = [...M(...s), p.me.a + Math.PI / 2];
    else if (q.st === 'svc' && x && x.ha) { const b = plots(x).ha; P3 = [...M(b[0] + (q.id % 2 ? 24 : -24), b[1] - 78), p.me.a + Math.PI / 2] }
    else if (q.st === 'wait') P3 = [...M(-L.W / 2 + 20 + wq++ * 70, lane + 4), p.me.a];
    else { const n = park++; P3 = [...M(L.W / 2 + 70 + (n % 3) * 62, -90 - Math.floor(n / 3) * 70), p.me.a + Math.PI / 2] }
    jet(q.ty, ...P3, o); fieldHot.push([P3[0], P3[1], 'p', q.id, T.L]); if (q.st === 'turn') trucks(P3, q, T)
  }
  // night, lamps and weather
  cx.setTransform(d, 0, 0, d, 0, 0);
  if (dark) { cx.fillStyle = `rgba(8,26,48,${.5 * dark})`; cx.fillRect(0, 0, V.w, V.h); lamps(a, p, x, M, L, dark) }
  if ((S.closed[c] || 0) > S.t) { cx.strokeStyle = 'rgba(255,255,255,.6)'; cx.lineWidth = 1.4; cx.beginPath(); const n = performance.now() * .5; for (let i = 0; i < 130; i++) { const X = (i * 97.3 + (calm ? 0 : -n * .25)) % (V.w + 40), Y = (i * 53.7 + (calm ? 0 : n)) % (V.h + 20), Q = X < 0 ? X + V.w + 40 : X; cx.moveTo(Q, Y); cx.lineTo(Q - 5, Y + 14) } cx.stroke() }
  labels(a, p, x, M, L)
}
const m4 = q => (u, v) => [q.x + u * Math.cos(q.a) - v * Math.sin(q.a), q.y + u * Math.sin(q.a) + v * Math.cos(q.a)];
function stroke(pts, col, w, join) { cx.beginPath(); pts.forEach((q, i) => i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.strokeStyle = col; cx.lineWidth = w; cx.lineJoin = 'round'; cx.lineCap = join || 'butt'; cx.stroke() }
function taxi(p, r, e, M, lane) { // apron lane, alongside the runway, then on to the threshold
  const A0 = e ? [r[6], r[7]] : [r[4], r[5]], B0 = e ? [r[4], r[5]] : [r[6], r[7]], a = Math.atan2(B0[1] - A0[1], B0[0] - A0[0]), s0 = M(0, lane), near = segD(s0[0], s0[1], r), nx = -Math.sin(a), ny = Math.cos(a), sd = ((s0[0] - A0[0]) * nx + (s0[1] - A0[1]) * ny) > 0 ? 1 : -1, off = Math.min(170, Math.max(110, near[0] * .55));
  const along = clamp((s0[0] - A0[0]) * Math.cos(a) + (s0[1] - A0[1]) * Math.sin(a), 0, r[2]), j = [A0[0] + Math.cos(a) * along + nx * off * sd, A0[1] + Math.sin(a) * along + ny * off * sd], k = [A0[0] + nx * off * sd, A0[1] + ny * off * sd]; return [s0, j, k, A0]
}
function runway(r, dark) {
  const a = Math.atan2(r[7] - r[5], r[6] - r[4]), len = Math.hypot(r[6] - r[4], r[7] - r[5]), w = Math.max(r[3], 3.2 / F.z); cx.save(); cx.translate(r[4], r[5]); cx.rotate(a);
  cx.fillStyle = '#5d6b72'; cx.fillRect(-60, -w / 2 - 7, len + 120, w + 14); cx.fillStyle = '#37454c'; cx.fillRect(0, -w / 2, len, w); cx.fillStyle = '#fff';
  if (F.z > .06) { cx.setLineDash([36, 24]); cx.strokeStyle = '#fff'; cx.lineWidth = Math.max(.9, .9 / F.z); cx.beginPath(); cx.moveTo(110, 0); cx.lineTo(len - 110, 0); cx.stroke(); cx.setLineDash([]) }
  if (F.z > .16) for (const s of [0, 1]) { cx.save(); if (s) { cx.translate(len, 0); cx.rotate(Math.PI) } for (let i = -4; i < 4; i++) cx.fillRect(8, (i + .2) * w / 8.6, 32, w / 14); cx.fillRect(300, -w * .3, 45, w * .13); cx.fillRect(300, w * .17, 45, w * .13); cx.translate(66, 0); cx.rotate(Math.PI / 2); cx.font = `700 ${w * .52}px "Barlow Condensed",sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(r[s], 0, 0); cx.restore() }
  cx.restore()
}
function box(u, v, w, h, col, tall = 8) { cx.fillStyle = 'rgba(10,28,38,.26)'; cx.fillRect(u - w / 2 + tall * .7, v - h / 2 + tall, w, h); cx.fillStyle = col; cx.fillRect(u - w / 2, v - h / 2, w, h); cx.fillStyle = 'rgba(16,36,47,.14)'; cx.fillRect(u - w / 2, v + h / 2 - h * .16, w, h * .16) }
function station(c, x, p, M, L, dark) {
  const q = p.me; cx.save(); cx.translate(q.x, q.y); cx.rotate(q.a); const w = L.W / 2;
  // land side: road, car park
  cx.fillStyle = '#8b989e'; cx.fillRect(-w - 170, 150, L.W + 340, 16); const rl = roadLen(q, AP[c].rw, 150, 1700); cx.fillRect(-9, 150, 18, rl); cx.fillStyle = '#fff'; for (let i = 0; i < rl / 40 - 1; i++) cx.fillRect(-1, 185 + i * 40, 2, 16);
  cx.fillStyle = '#a5b0b5'; cx.fillRect(30, 182, Math.min(w + 60, 260), 86); const cc = ['#d8362a', '#fff', '#33505f', '#1c6fc4', '#d9dfe2', '#10242f']; if (F.z > .22) for (let r = 0; r < 4; r++) for (let i = 0; i < Math.min(w + 40, 240) / 7; i++) if ((i * 7 + r * 5 + hash(c)) % 5) { cx.fillStyle = cc[(i * 3 + r) % 6]; cx.fillRect(38 + i * 7, 188 + r * 20, 3.6, 9) }
  cx.fillStyle = '#b7c1c5'; cx.beginPath(); cx.roundRect(-w - 175, L.lane - 34, L.W + 350, 184 - L.lane, 26); cx.fill();
  if (!x) { cx.setLineDash([14, 10]); cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.strokeRect(-w, 0, L.W, 52); cx.setLineDash([]); cx.restore(); return }
  cx.strokeStyle = '#e9c53c'; cx.lineWidth = Math.max(1, .7 / F.z); cx.beginPath(); cx.moveTo(-w - 120, L.lane); cx.lineTo(w + 120, L.lane); for (let i = 0; i < x.g; i++) { const s = stand(i, L); cx.moveTo(s[0], L.lane); cx.lineTo(s[0], s[1] + 26) } cx.stroke();
  for (let i = 0; i < x.g; i++) { const s = stand(i, L); cx.fillStyle = 'rgba(255,255,255,.3)'; cx.fillRect(s[0] - 28, s[1] - 38, 1.5, 76); cx.fillRect(s[0] + 27, s[1] - 38, 1.5, 76); if (i < 10) { cx.fillStyle = '#dfe7ea'; cx.fillRect(s[0] - 17, -14, 7, 18); cx.fillStyle = '#7e8d94'; cx.fillRect(s[0] - 19, -20, 11, 9) } }
  box(0, 26, L.W, 52, '#f4f7f8', 11); cx.fillStyle = dark > .4 ? '#ffe08a' : '#5a9ab6'; cx.fillRect(-w + 5, 3, L.W - 10, 8); cx.fillStyle = S.c1; cx.fillRect(-w, 44, L.W, 8);
  cx.fillStyle = '#d3dce0'; for (let i = 0; i < L.W / 42 - 1; i++) cx.fillRect(-w + 16 + i * 42, 18, 13, 9);
  const b = plots(x);
  if (x.hub) { cx.fillStyle = S.c1; cx.beginPath(); cx.ellipse(0, 26, 40, 31, 0, 0, 7); cx.fill(); cx.fillStyle = S.c2; cx.beginPath(); cx.ellipse(0, 26, 27, 20, 0, 0, 7); cx.fill(); cx.fillStyle = S.c1; cx.beginPath(); cx.ellipse(0, 26, 12, 9, 0, 0, 7); cx.fill() }
  if (x.lo) { const lw = b.lo[2] * (.45 + x.lo * .18); box(b.lo[0], 27, lw, 24, '#ffcf33', 5); cx.fillStyle = '#10242f'; cx.fillRect(b.lo[0] - lw / 2 + 5, 23, lw - 10, 6) }
  for (let i = 0; i < x.ci; i++) box(b.ci[0] - 40 + i * 40, 74, 34, 30, '#dce6ea', 7);
  for (let i = 0; i < x.ha; i++) { const u = b.ha[0] + 36 - i * 58, W = 54; box(u, b.ha[1] + 6, W, 76, '#dfe6e9', 14); cx.fillStyle = S.c1; cx.fillRect(u - W / 2, b.ha[1] - 32, W, 9); cx.strokeStyle = 'rgba(16,36,47,.22)'; cx.lineWidth = 1.2; cx.beginPath(); for (let j = 1; j < 6; j++) { cx.moveTo(u - W / 2 + j * W / 6, b.ha[1] - 22); cx.lineTo(u - W / 2 + j * W / 6, b.ha[1] + 44) } cx.stroke() }
  for (let i = 0; i < x.cs; i++) { const u = b.cs[0] - 34 + i * 54; box(u, b.cs[1] + 4, 48, 66, '#9db4c0', 12); cx.fillStyle = '#e8731a'; for (let j = 0; j < 3; j++) cx.fillRect(u - 20 + j * 15, b.cs[1] - 42, 9, 7) }
  for (let i = 0; i < x.ff * 2; i++) { const u = b.ff[0] - 36 + (i % 3) * 34, v = b.ff[1] - 12 + Math.floor(i / 3) * 32; cx.fillStyle = 'rgba(10,28,38,.26)'; cx.beginPath(); cx.arc(u + 6, v + 8, 13, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(u, v, 13, 0, 7); cx.fill(); cx.strokeStyle = S.c1; cx.lineWidth = 3; cx.stroke() }
  cx.save(); cx.translate(w + 20, 78); cx.rotate(.85); cx.fillStyle = 'rgba(10,28,38,.26)'; cx.fillRect(0, -5, 52, 10); cx.restore(); cx.fillStyle = '#2b4654'; cx.beginPath(); cx.arc(w + 20, 78, 10, 0, 7); cx.fill(); cx.fillStyle = '#eef3f4'; cx.beginPath(); cx.arc(w + 20, 78, 5, 0, 7); cx.fill();
  cx.restore()
}
function trucks(P3, q, T) { if (F.z < .5) return; const t = (S.t - q.t0) / Math.max(1, q.t1 - q.t0), n = [[.05, .6, .08, .62, '#e8731a'], [.1, .8, -.2, .56, '#ffcf33'], [.35, .92, -.36, -.42, '#fff']]; cx.save(); cx.translate(P3[0], P3[1]); cx.rotate(P3[2]); for (const [a, b, u, v, col] of n) if (t > a && t < b) { cx.fillStyle = 'rgba(10,28,38,.25)'; cx.fillRect(u * T.L - 4, v * T.W + 1.5, 10, 5); cx.fillStyle = col; cx.fillRect(u * T.L - 5, v * T.W, 10, 5); cx.fillStyle = '#10242f'; cx.fillRect(u * T.L + 2.5, v * T.W + .8, 1.8, 3.4) } cx.restore() }
const OTHER = [['#3d5a80', '#fff'], ['#6b8f71', '#fff'], ['#8a6fa8', '#fff'], ['#5f7680', '#ffcf33'], ['#a35b52', '#fff']], AMB = ['a20', 'b38', 'a21', 'b89', 'e95', 'a33', 'at7'];
function publicSide(q, a, dark) { // the rest of the airport, bigger where more people fly
  const n = clamp(Math.round(2 + Math.sqrt(a.s) * 1.6), 2, 15), w = n * 62 + 40; cx.save(); cx.translate(q.x, q.y); cx.rotate(q.a); cx.fillStyle = '#b7c1c5'; cx.beginPath(); cx.roundRect(-w / 2 - 50, -190, w + 100, 260, 24); cx.fill(); box(0, 24, w, 56, '#e3e9ec', 12); cx.fillStyle = dark > .4 ? '#ffe08a' : '#8fb2c1'; cx.fillRect(-w / 2 + 6, 0, w - 12, 8); cx.fillStyle = '#8b989e'; cx.fillRect(-9, 70, 18, roadLen(q, a.rw, 70, 1500));
  const slot = Math.floor(S.t / 90); for (let i = 0; i < n; i++) if ((hash(a.c + i) + slot * (i % 4 + 1)) % 5 > 1) { const o = OTHER[(i * 3 + hash(a.c)) % 5]; jet(AMB[(i * 5 + hash(a.c)) % (a.run > 2600 ? 7 : 3)], (i - (n - 1) / 2) * 62, -54, Math.PI / 2, { c1: o[0], c2: o[1] }) } cx.restore()
}
function ambient(a, wind) { // other airlines landing and leaving
  const gap = clamp(34 - Math.sqrt(a.s) * 3, 4, 34), k0 = Math.floor(S.t / gap); for (let k = k0 - 3; k <= k0; k++) { const e = S.t - k * gap - 0; if (e < 0 || e > 9) continue; const h = hash(a.c + k), r = a.rw[h % a.rw.length], up = h % 2, end = wind, A0 = end ? [r[6], r[7]] : [r[4], r[5]], B0 = end ? [r[4], r[5]] : [r[6], r[7]], ang = Math.atan2(B0[1] - A0[1], B0[0] - A0[0]), o = OTHER[h % 5], opt = { c1: o[0], c2: o[1], min: 17 }, len = r[2]; let v; if (up) { v = e < 1.6 ? (e / 1.6) ** 2 * .62 * len : len * (.62 + (e - 1.6) * .95); if (e > 1.6) { opt.up = (e - 1.6) / 3; opt.k = 1 + (e - 1.6) * .12 } } else { const t = 6 - e; if (t < -1.4) continue; if (t > 0) { v = -t * len * .9 + len * .08; opt.up = t / 3; opt.k = 1 + t * .1 } else v = len * (.08 + .8 * (1 - (1 + t / 1.4) ** 2)) } const can = AMB.filter(y => TYPES[y].rw <= len); jet(can[h % can.length] || 'at7', A0[0] + Math.cos(ang) * v, A0[1] + Math.sin(ang) * v, ang, opt) }
}
const toS = (x, y) => [(x - F.x) * F.z + F.cx, (y - F.y) * F.z + F.cy];
function lamps(a, p, x, M, L, dark) {
  const dot = (X, Y, col, r) => { const [u, v] = toS(X, Y); if (u < -5 || u > V.w + 5 || v < -5 || v > V.h + 5) return; cx.fillStyle = col; cx.beginPath(); cx.arc(u, v, r, 0, 7); cx.fill() }; cx.globalAlpha = dark;
  for (const r of a.rw) { const n = Math.min(60, Math.round(r[2] / Math.max(60, 9 / F.z))), g = Math.atan2(r[7] - r[5], r[6] - r[4]), w = r[3] / 2 + 3; for (let i = 0; i <= n; i++) { const X = r[4] + (r[6] - r[4]) * i / n, Y = r[5] + (r[7] - r[5]) * i / n, e = i === 0 ? '#7dffb0' : i === n ? '#ff7a6b' : '#fff3c4'; for (const s of [-1, 1]) dot(X - Math.sin(g) * w * s, Y + Math.cos(g) * w * s, e, 1.4) } }
  if (x) for (let i = 0; i < x.g; i++) { const s = stand(i, L), q = M(s[0] - 30, s[1] + 20), [u, v] = toS(...q); const g = cx.createRadialGradient(u, v, 0, u, v, 60 * F.z); g.addColorStop(0, 'rgba(255,236,170,.55)'); g.addColorStop(1, 'rgba(255,236,170,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(u, v, 60 * F.z, 0, 7); cx.fill() }
  cx.globalAlpha = 1
}
function labels(a, p, x, M, L) {
  const tag = (t, X, Y, bg, fg, dash) => { cx.font = '700 14px Barlow,sans-serif'; const w = cx.measureText(t).width + 16; cx.beginPath(); cx.roundRect(X - w / 2, Y - 13, w, 26, 8); cx.fillStyle = bg; cx.fill(); if (dash) { cx.strokeStyle = fg; cx.lineWidth = 1.5; cx.stroke() } cx.fillStyle = fg; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(t, X, Y + .5); return w };
  if (F.z < .16 || !x) a.rw.forEach(r => { const [X, Y] = toS(r[4] + (r[6] - r[4]) * .24, r[5] + (r[7] - r[5]) * .24); tag(`${r[0]}/${r[1]}  ${num(r[2])} m`, X, Y, '#10242f', '#fff') });
  if (!x) return; const b = plots(x), big = F.z > .3;
  if (!big) { const [X, Y] = toS(p.me.x, p.me.y); tag(S.name.slice(0, 18), X, Y + 4, S.c1, onC()); fieldHot.push([p.me.x, p.me.y, 'z', 0, 200]); return }
  for (const k in b) { const l = x[k], q = M(b[k][0], b[k][1]); fieldHot.push([q[0], q[1], 'f', k, 46]); if (k === 'g' ? l < FAC.g.max : !l) { const [X, Y] = toS(...q); cx.beginPath(); cx.arc(X, Y, 13, 0, 7); cx.fillStyle = '#fff'; cx.fill(); cx.strokeStyle = S.c1; cx.lineWidth = 2.5; cx.stroke(); cx.fillStyle = '#10242f'; cx.fillRect(X - 6, Y - 1.3, 12, 2.6); cx.fillRect(X - 1.3, Y - 6, 2.6, 12); if (cur() && cur().f === k) { cx.beginPath(); cx.arc(X, Y, 18, 0, 7); cx.stroke() } } }
}
function fieldTap(x, y) { let best = null; for (const h of fieldHot) { const [X, Y] = toS(h[0], h[1]), d = Math.hypot(X - x, Y - y) - (h[2] === 'p' ? 6 : 0); if (d < Math.max(24, h[4] * F.z * .6) && (!best || d < best.d)) best = { d, h } } if (!best) return; const [, , t, v] = best.h; if (t === 'z') { F.man = 0; F.all = 0 } else if (t === 'p') { open({ k: 'pl', id: v }) } else { const s = cur(); if (s && s.k === 'ap') { s.f = v; s.tab = 'Build'; render(1) } } }
