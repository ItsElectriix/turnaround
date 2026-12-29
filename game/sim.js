// Turnaround: the airline simulation. No drawing here, so it can be tested on its own.
const AP = {}; AIRPORTS.forEach(a => AP[a[0]] = { c: a[0], n: a[1], city: a[2], k: a[3], la: a[4], lo: a[5], co: a[6], s: a[7], icao: a[8], el: a[9], rw: RUNWAYS[a[0]], run: Math.max(...RUNWAYS[a[0]].map(r => r[2])) });
const DAY = 1440, CLS = ['Economy', 'Business', 'First'];

// Aircraft: rw shortest runway m, L and W real length and wingspan m, seats (all economy) or tonnes, range km, speed km/h, fuel kg/km, price $m,
// body: p prop, j regional jet, n narrow, w wide, q four-engine giant, s supersonic. len drives the drawing.
const TYPES = {
  at4: { rw: 1100, L: 22.7, W: 24.6, n: 'ATR 42-600', m: 'ATR', b: 'p', seats: 48, range: 1300, sp: 520, burn: 1.25, price: 3.2, len: .52 },
  at7: { rw: 1300, L: 27.2, W: 27, n: 'ATR 72-600', m: 'ATR', b: 'p', seats: 72, range: 1500, sp: 510, burn: 1.5, price: 4.4, len: .6 },
  dh4: { rw: 1400, L: 32.8, W: 28.4, n: 'Dash 8-400', m: 'De Havilland', b: 'p', seats: 82, range: 2000, sp: 660, burn: 2, price: 5.2, len: .66 },
  e75: { rw: 1450, L: 31.7, W: 28.7, n: 'E175', m: 'Embraer', b: 'j', seats: 80, range: 3700, sp: 830, burn: 2.3, price: 6.4, len: .62 },
  e95: { rw: 1800, L: 41.5, W: 35.1, n: 'E195-E2', m: 'Embraer', b: 'j', seats: 136, range: 4800, sp: 830, burn: 2.4, price: 9.6, len: .7 },
  a22: { rw: 1850, L: 38.7, W: 35.1, n: 'A220-300', m: 'Airbus', b: 'n', seats: 145, range: 6300, sp: 830, burn: 2.45, price: 10.8, len: .69 },
  b38: { rw: 2000, L: 39.5, W: 35.8, n: '737-800', m: 'Boeing', b: 'n', seats: 180, range: 5400, sp: 840, burn: 3, price: 10.4, len: .72 },
  a20: { rw: 1900, L: 37.6, W: 35.8, n: 'A320neo', m: 'Airbus', b: 'n', seats: 180, range: 6300, sp: 830, burn: 2.5, price: 12.8, len: .7 },
  b8m: { rw: 2050, L: 39.5, W: 35.9, n: '737 MAX 8', m: 'Boeing', b: 'n', seats: 186, range: 6500, sp: 840, burn: 2.55, price: 13.2, len: .73 },
  a21: { rw: 2150, L: 44.5, W: 35.8, n: 'A321neo', m: 'Airbus', b: 'n', seats: 230, range: 7400, sp: 830, burn: 2.95, price: 16, len: .8 },
  xlr: { rw: 2300, L: 44.5, W: 35.8, n: 'A321XLR', m: 'Airbus', b: 'n', seats: 220, range: 8700, sp: 830, burn: 3.05, price: 18.4, len: .8 },
  a33: { rw: 2500, L: 63.7, W: 64, n: 'A330-900', m: 'Airbus', b: 'w', seats: 340, range: 13300, sp: 870, burn: 5.7, price: 32, len: .92 },
  b89: { rw: 2600, L: 62.8, W: 60.1, n: '787-9', m: 'Boeing', b: 'w', seats: 320, range: 14000, sp: 900, burn: 5.5, price: 33.6, len: .91 },
  a35: { rw: 2600, L: 66.8, W: 64.8, n: 'A350-900', m: 'Airbus', b: 'w', seats: 360, range: 15300, sp: 900, burn: 5.9, price: 37.6, len: .94 },
  b7w: { rw: 2900, L: 73.9, W: 64.8, n: '777-300ER', m: 'Boeing', b: 'w', seats: 430, range: 13600, sp: 900, burn: 7.8, price: 40, len: 1 },
  b48: { rw: 3000, L: 76.3, W: 68.4, n: '747-8', m: 'Boeing', b: 'q', seats: 510, range: 14300, sp: 910, burn: 9.8, price: 44, len: 1, hump: 1 },
  a38: { rw: 2900, L: 72.7, W: 79.8, n: 'A380-800', m: 'Airbus', b: 'q', seats: 640, range: 14800, sp: 900, burn: 12, price: 51.2, len: 1, deck: 1 },
  ssc: { rw: 3300, L: 61.7, W: 25.6, n: 'Concorde', m: 'Heritage', b: 's', seats: 100, range: 7200, sp: 2150, burn: 14, price: 72, len: .95, rep: 80 },
  atf: { rw: 1300, L: 27.2, W: 27, n: 'ATR 72-600F', m: 'ATR', b: 'p', t: 9, range: 1400, sp: 510, burn: 1.5, price: 4.4, len: .6 },
  b3f: { rw: 2000, L: 39.5, W: 35.8, n: '737-800BCF', m: 'Boeing', b: 'n', t: 23, range: 3750, sp: 840, burn: 3, price: 9.6, len: .72 },
  b6f: { rw: 2300, L: 54.9, W: 47.6, n: '767-300F', m: 'Boeing', b: 'w', t: 52, range: 6000, sp: 860, burn: 5.2, price: 21.6, len: .87 },
  b7f: { rw: 2700, L: 63.7, W: 64.8, n: '777F', m: 'Boeing', b: 'w', t: 102, range: 9200, sp: 900, burn: 7.6, price: 36.8, len: .95 },
  b4f: { rw: 3000, L: 76.3, W: 68.4, n: '747-8F', m: 'Boeing', b: 'q', t: 134, range: 8100, sp: 910, burn: 10, price: 43.2, len: 1, hump: 1 },
};
const BODY = { // turnaround min, pilots, cabin crew, engineers, landing fee £
  p: { turn: 30, p: 4, c: 3, e: 2, fee: 250, name: 'Turboprop' }, j: { turn: 38, p: 5, c: 5, e: 2, fee: 450, name: 'Regional jet' },
  n: { turn: 48, p: 6, c: 8, e: 3, fee: 800, name: 'Narrow body' }, w: { turn: 100, p: 10, c: 20, e: 5, fee: 2600, name: 'Wide body' },
  q: { turn: 130, p: 12, c: 26, e: 7, fee: 4200, name: 'Four-engine giant' }, s: { turn: 90, p: 9, c: 8, e: 9, fee: 3800, name: 'Supersonic' }
};
const FAC = { // cost in $m at a mid-size airport for level 1; each level costs more
  g: { n: 'Gates', max: 30, cost: .7, d: 'One plane can turn round at each gate. The rest wait.' },
  ci: { n: 'Check-in and bags', max: 3, cost: .9, d: 'Turnarounds here are 10% quicker per level.' },
  lo: { n: 'Lounge', max: 3, cost: 1.6, d: 'Business and First demand up 15% per level.' },
  ha: { n: 'Hangar', max: 3, cost: 2.2, d: 'Servicing here is 25% quicker and 15% cheaper per level.' },
  ff: { n: 'Fuel farm', max: 3, cost: 1.8, d: 'Fuel loaded here costs 6% less per level.' },
  cs: { n: 'Cargo shed', max: 3, cost: 1.4, d: 'More freight, and hold cargo on passenger planes.' },
  hub: { n: 'Hub terminal', max: 1, cost: 9, d: 'All your routes from here gain 12% demand.' },
};
const STAFF = { p: { n: 'Pilots', pay: 360 }, c: { n: 'Cabin crew', pay: 130 }, e: { n: 'Engineers', pay: 170 }, g: { n: 'Ground crew', pay: 100 } };
const SERVICE = {
  food: { n: 'Food and drink', o: [['Nothing', 0, -6], ['Snack', 3, 0], ['Hot meal', 9, 6], ['Chef menu', 18, 11]] },
  ent: { n: 'Entertainment', o: [['None', 0, -3], ['Wi-Fi', 2, 2], ['Seat-back screens', 5, 6]] },
  bag: { n: 'Bags', o: [['Paid cabin bag', -9, -8], ['Cabin bag free', 0, 0], ['Hold bag free', 6, 6]] },
};
const CAMPS = [{ n: 'Social posts', cost: .15, days: 7, up: .08 }, { n: 'TV and billboards', cost: .8, days: 14, up: .18 }, { n: 'Stadium sponsor', cost: 3, days: 40, up: .28 }];
const RIVALS = ['Boreal Wings', 'Kestrel Pacific', 'Saffron Airways', 'Cordillera Air', 'Blue Heron'];
const GOALS = [
  { n: 'Open your first route', r: .5, v: s => [s.routes.length, 1] }, { n: 'Land 6 flights', r: .5, v: s => [s.tot.fl, 6] },
  { n: 'Run 3 planes', r: 1, v: s => [s.planes.length, 3] }, { n: 'Carry 5,000 passengers', r: 1, v: s => [s.tot.pax, 5000] },
  { n: 'Work from 5 airports', r: 1.5, v: s => [Object.keys(s.st).length, 5] }, { n: 'Build a hangar', r: 1.5, v: s => [Object.values(s.st).filter(x => x.ha).length, 1] },
  { n: 'Earn £150k profit in a day', r: 2, v: s => [Math.max(0, s.best), 150000], m: 1 }, { n: 'Run 10 planes', r: 4, v: s => [s.planes.length, 10] },
  { n: 'Fly to 3 continents', r: 5, v: s => [new Set(Object.keys(s.st).map(c => AP[c].co)).size, 3] }, { n: 'Fly a wide body', r: 5, v: s => [s.planes.filter(p => 'wq'.includes(TYPES[p.ty].b)).length, 1] },
  { n: 'Reach 70 reputation', r: 6, v: s => [Math.floor(s.rep), 70] }, { n: 'Carry 250,000 passengers', r: 8, v: s => [s.tot.pax, 250000] },
  { n: 'Run 25 planes', r: 10, v: s => [s.planes.length, 25] }, { n: 'Fly to every inhabited continent', r: 15, v: s => [new Set(Object.keys(s.st).map(c => AP[c].co)).size, 6] },
  { n: 'Earn £3m profit in a day', r: 20, v: s => [Math.max(0, s.best), 3e6], m: 1 }, { n: 'Run 60 planes', r: 30, v: s => [s.planes.length, 60] },
  { n: 'Become the biggest airline', r: 50, v: s => [6 - rank(s), 5] },
];

let S = null; const news = []; // news: messages for the screen to pick up
const rnd = (a, b) => a + Math.random() * (b - a), ri = n => Math.floor(Math.random() * n), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const say = (m, bad) => { news.push({ m, bad }); S.log.unshift([S.t, m, bad ? 1 : 0]); S.log.length = Math.min(S.log.length, 40) };
const distMemo = {};
function dist(a, b) {
  const k = a < b ? a + b : b + a; if (distMemo[k]) return distMemo[k];
  const A = AP[a], B = AP[b], r = Math.PI / 180, h = Math.sin((B.la - A.la) * r / 2) ** 2 + Math.cos(A.la * r) * Math.cos(B.la * r) * Math.sin((B.lo - A.lo) * r / 2) ** 2;
  return distMemo[k] = Math.max(20, Math.round(12742 * Math.asin(Math.sqrt(h))))
}
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h };
const stdFare = d => [45 + d * .085, 150 + d * .27, 420 + d * .55, 430 + d * .42]; // last: per tonne of freight
const baseComp = (a, b) => { const v = AP[a].s * AP[b].s; return clamp(Math.floor((v > 1500 ? 2 : v > 250 ? 1 : 0) + hash(a < b ? a + b : b + a) % 3 - .5), 0, 4) };
// People per day each way who would fly, before fares, rivals and reputation
function baseDemand(a, b) {
  const A = AP[a], B = AP[b], d = dist(a, b);
  const far = d < 250 ? .25 : d < 700 ? .25 + .75 * (d - 250) / 450 : d < 3500 ? 1 : Math.max(.3, 1 - (d - 3500) / 13000);
  const home = A.k === B.k ? 1.3 : A.co === B.co ? 1.1 : 1, spice = .75 + hash(a < b ? a + b : b + a) % 50 / 100;
  const e = 11 * Math.pow(A.s * B.s, .56) * far * home * spice, biz = clamp(.05 + Math.min(A.s, B.s) / 700 + d / 90000, .05, .2);
  return [e, e * biz, d > 2500 ? e * biz * .16 : 0, e * .13];
}
const fac = (c, k) => (S.st[c] && S.st[c][k]) || 0;
const campUp = () => S.camps.reduce((u, c) => u + CAMPS[c.i].up, 0);
const degree = c => S.routes.reduce((n, r) => n + (r.a === c || r.b === c), 0);
function demand(r) { // what this route attracts per day, each way, by class
  const b = baseDemand(r.a, r.b), rep = .45 + S.rep / 90, mk = 1 + campUp(), net = 1 + Math.min(.4, .02 * (degree(r.a) + degree(r.b) - 2)) + .12 * (fac(r.a, 'hub') + fac(r.b, 'hub'));
  const lounge = 1 + .15 * (fac(r.a, 'lo') + fac(r.b, 'lo')) / 1.4, cs = .5 + .25 * (fac(r.a, 'cs') + fac(r.b, 'cs'));
  return b.map((x, i) => {
    const f = r.f[i], pull = i === 0 ? Math.max(0, 2.25 - 1.25 * f) : i === 3 ? Math.max(0, 2.1 - 1.1 * f) : Math.max(0, 1.95 - .95 * f);
    return x * pull * mk * net * rep * (i === 3 ? cs / rep : i ? lounge : 1) / (1 + .28 * r.comp * Math.pow(f, 1.6))
  })
}
const spaceOf = c => c[0] + c[1] * 2.3 + c[2] * 4.5;
const defCfg = ty => { const T = TYPES[ty]; if (T.t) return [0, 0, 0]; const biz = T.b === 'p' ? 0 : Math.round(T.seats * (T.b === 'w' || T.b === 'q' ? .1 : .05)), fi = T.b === 'q' ? 8 : T.b === 's' ? 0 : 0; return [Math.floor(T.seats - biz * 2.3 - fi * 4.5), biz, fi] };
const flightMin = (ty, d) => Math.round(28 + d / TYPES[ty].sp * 60);
const planeValue = p => p.own ? TYPES[p.ty].price * 1e6 * .82 * Math.pow(.94, p.age) * (.55 + .45 * p.cond / 100) : 0;
const debt = () => S.loans.reduce((x, l) => x + l.left, 0);
const facCost = (c, k, lvl) => FAC[k].cost * 1e6 * (.35 + Math.pow(AP[c].s, .55) / 8) * (k === 'g' ? 1 + lvl * .12 : 1 + lvl * .9);
const stationCost = c => Math.round((.15 + Math.pow(AP[c].s, .7) * .055) * 1e6);
const stationRent = c => { const x = S.st[c], k = 250 + Math.pow(AP[c].s, .7) * 38; return k * (x.g + .5 * (x.ci + x.lo + x.ha + x.ff + x.cs) + 3 * x.hub) };
const value = () => S.cash - debt() + S.planes.reduce((x, p) => x + planeValue(p), 0) + Object.keys(S.st).reduce((x, c) => x + stationCost(c) * .5 + (S.st[c].g - 1) * facCost(c, 'g', 0) * .4, 0);
const rank = s => 1 + s.rivals.filter(r => r > value()).length;
const need = () => { const n = { p: 0, c: 0, e: 0, g: 0 }; S.planes.forEach(p => { const b = BODY[TYPES[p.ty].b]; n.p += b.p; n.c += TYPES[p.ty].t ? 0 : b.c; n.e += b.e }); Object.values(S.st).forEach(x => n.g += x.g * 3); return n };
const cover = k => { const n = need()[k]; return n ? clamp(S.staff[k] / n, 0, 1) : 1 };
const book = (k, v, what) => { S.cash += v; S.today[k] = (S.today[k] || 0) + v; if (what || ONCE[k]) note(what || ONCE[k], v) };
const ONCE = { Aircraft: 'Aircraft', Building: 'Building work', Marketing: 'Advertising', Maintenance: 'Servicing', Events: 'Decision' }; // shown one by one on the statement
const note = (what, v) => { if (Math.abs(v) < 1) return; S.tx = S.tx || []; S.tx.unshift([S.t, what, Math.round(v)]); S.tx.length = Math.min(S.tx.length, 30) };
const loanMax = () => Math.max(1e7, value() * .6) - debt();

let regN = 0;
function newPlane(ty, own, age, cond, loc) {
  regN = S.nextId++;
  const L = 'ABCDEFGHJKLMNPRSTUVWXYZ', p = { id: regN, ty, reg: 'T-' + [0, 0, 0, 0].map(() => L[ri(23)]).join(''), cfg: defCfg(ty), own: own ? 1 : 0, age, cond, route: 0, loc, st: 'idle', t0: S.t, t1: S.t, from: loc, to: loc, load: 0, d: [0, 0, 0], y: 0, late: 0 };
  S.planes.push(p); return p
}
function newGame(o) {
  S = {
    v: 1, mode: o.mode, ep: o.ep, name: o.name, c1: o.c1, c2: o.c2, pat: o.pat, home: o.home, t: o.t, cash: 2.4e7, rep: 50, fuel: .82, tank: 0, cap: 2e5, st: {}, routes: [], planes: [], nextId: 1,
    staff: { p: 6, c: 6, e: 4, g: 8 }, pay: 100, morale: 75, autoHire: 1, autoSvc: 55, loans: [], camps: [], svc: { food: 1, ent: 0, bag: 1 }, used: [], today: {}, days: [],
    closed: {}, ev: null, evAt: o.t + DAY * 2, goal: 0, best: 0, tot: { fl: 0, pax: 0, cargo: 0, late: 0 }, log: [], rivals: [9e7, 1.8e8, 3.6e8, 8e8, 1.7e9], sat: 60
  };
  S.st[o.home] = { g: 2, ci: 0, lo: 0, ha: 0, ff: 0, cs: 0, hub: 1 };
  newPlane('at7', 1, 0, 100, o.home); restock(); return S
}
function restock() {
  S.used = []; const ks = Object.keys(TYPES).filter(k => !TYPES[k].rep);
  for (let i = 0; i < 6; i++) { const ty = i < 3 ? ks[ri(8)] : ks[ri(ks.length)], age = 3 + ri(18), cond = Math.round(rnd(38, 88)); S.used.push({ ty, age, cond, price: Math.round(TYPES[ty].price * 1e6 * Math.pow(.945, age) * (.5 + .45 * cond / 100) * rnd(.85, 1.1)) }) }
}
// ---- player actions: each returns an error string or nothing
const act = {
  openStation(c) { if (S.st[c]) return; const k = stationCost(c); if (S.cash < k) return 'Not enough cash to open there.'; book('Building', -k); S.st[c] = { g: 1, ci: 0, lo: 0, ha: 0, ff: 0, cs: 0, hub: 0 }; hire() },
  build(c, k) { const x = S.st[c], cost = facCost(c, k, k === 'g' ? x.g - 1 : x[k]); if (x[k] >= FAC[k].max) return 'Already at the top level.'; if (S.cash < cost) return 'Not enough cash for that.'; book('Building', -cost); x[k]++; hire() },
  closeStation(c) { if (c === S.home) return 'You can\'t close your home base.'; if (degree(c)) return 'Close the routes here first.'; if (S.planes.some(p => p.loc === c && p.st !== 'fly' || p.to === c && p.st === 'fly')) return 'A plane is still here.'; delete S.st[c] },
  openRoute(a, b) {
    if (a === b) return 'Pick two different airports.'; if (S.routes.some(r => r.a === a && r.b === b || r.a === b && r.b === a)) return 'You already fly that route.';
    const cost = [a, b].reduce((x, c) => x + (S.st[c] ? 0 : stationCost(c)), 0); if (S.cash < cost) return 'Not enough cash to open that station.';
    act.openStation(a); act.openStation(b);
    const r = { id: S.nextId++, a, b, f: [1, 1, 1, 1], comp: baseComp(a, b), ab: [0, 0, 0, 0], ba: [0, 0, 0, 0], d: [0, 0, 0, 0], h: [] }; const m = demand(r); r.ab = m.map(x => x * .4); r.ba = m.map(x => x * .4); S.routes.push(r); S.last = r.id
  },
  closeRoute(id) { S.planes.forEach(p => { if (p.route === id) act.assign(p.id, 0) }); S.routes = S.routes.filter(r => r.id !== id) },
  canFly(ty, r) { const T = TYPES[ty], d = dist(r.a, r.b); if (d > T.range) return 'Out of range'; for (const c of [r.a, r.b]) if (AP[c].run < T.rw) return c + ' runway too short' },
  assign(pid, rid) {
    const p = P(pid), r = R(rid); if (r) { const e = act.canFly(p.ty, r); if (e) return e + ' for the ' + TYPES[p.ty].n + '.' }
    p.route = rid; if (p.st === 'fly' || p.st === 'svc') return; if (!rid) { p.st = 'idle'; return } p.st = 'wait'; p.t1 = S.t
  },
  buy(ty, how) { // how: new or lease
    const T = TYPES[ty], pr = T.price * 1e6; if (T.rep && S.rep < T.rep) return 'Needs ' + T.rep + ' reputation.';
    const pay = how === 'lease' ? pr * .1 : pr; if (S.cash < pay) return 'Not enough cash.'; book('Aircraft', -pay); const p = newPlane(ty, how !== 'lease', 0, 100, S.home); hire(); S.lastPlane = p.id
  },
  buyUsed(i) { const u = S.used[i]; if (!u) return 'That one has gone.'; if (S.cash < u.price) return 'Not enough cash.'; book('Aircraft', -u.price); S.used.splice(i, 1); S.lastPlane = newPlane(u.ty, 1, u.age, u.cond, S.home).id; hire() },
  sell(pid) { const p = P(pid); if (p.st === 'fly') return 'Wait until it lands.'; if (p.own) book('Aircraft', planeValue(p)); S.planes = S.planes.filter(x => x !== p) },
  service(pid) { const p = P(pid); if (p.st === 'fly') { p.want = 1; return } startService(p, S.t) },
  cabin(pid, cfg) { const p = P(pid), k = 4000 * (Math.abs(cfg[0] - p.cfg[0]) * .15 + Math.abs(cfg[1] - p.cfg[1]) + Math.abs(cfg[2] - p.cfg[2]) * 2.5); if (S.cash < k) return 'Not enough cash.'; book('Aircraft', -k); p.cfg = cfg },
  borrow(m) { if (m > loanMax()) return 'The bank won\'t lend that much yet.'; S.loans.push({ left: m }); S.cash += m },
  repay(i) { const l = S.loans[i]; if (S.cash < l.left) return 'Not enough cash to clear it.'; S.cash -= l.left; S.loans.splice(i, 1) },
  campaign(i) { const c = CAMPS[i]; if (S.camps.some(x => x.i === i)) return 'Already running.'; if (S.cash < c.cost * 1e6) return 'Not enough cash.'; book('Marketing', -c.cost * 1e6); S.camps.push({ i, end: S.t + c.days * DAY }) },
  fuelBuy(kg) { kg = Math.min(kg, S.cap - S.tank); if (kg < 1) return 'Your tanks are full.'; if (S.cash < kg * S.fuel) return 'Not enough cash.'; book('Fuel', -kg * S.fuel); S.tank += kg },
  tankUp() { const k = tankCost(); if (S.cash < k) return 'Not enough cash.'; book('Building', -k); S.cap *= 2 },
  choose(i) { const e = S.ev; if (!e) return; S.ev = null; e.o[i].fx.forEach(([k, v, x]) => { if (k === 'cash') book('Events', v); else if (k === 'rep') S.rep = clamp(S.rep + v, 0, 100); else if (k === 'morale') S.morale = clamp(S.morale + v, 0, 100); else if (k === 'pay') S.pay += v; else if (k === 'cond') { const p = P(x); if (p) p.cond = clamp(p.cond + v, 1, 100) } }); say(e.o[i].say) },
};
const tankCost = () => S.cap * 2.2;
const P = id => S.planes.find(p => p.id === id), R = id => S.routes.find(r => r.id === id);
function hire() { if (!S.autoHire) return; const n = need(); for (const k in n) S.staff[k] = Math.max(S.staff[k], n[k]) }
const svcHours = p => 6 + (100 - p.cond) * .16, svcMax = p => 100 - Math.min(20, p.age * .8);
function svcCost(p) { return TYPES[p.ty].price * 1e6 * .00012 * Math.max(5, 100 - p.cond) * (1 + p.age * .03) * (1 - .15 * fac(p.loc, 'ha')) }
function startService(p, t) { book('Maintenance', -svcCost(p)); p.want = 0; p.st = 'svc'; p.t0 = t; p.t1 = t + svcHours(p) * 60 * (1 - .25 * fac(p.loc, 'ha')) / Math.max(.4, cover('e')) }

// ---- the clock
let pend = 0; // tiny real-time ticks add up here, so routes are worked out about every 6 seconds
function advance(min) {
  if (S.dn === undefined) S.dn = Math.floor((S.t + 1e-6) / DAY); const end = S.t + min;
  while (S.t < end - 1e-9) { const mid = (S.dn + 1) * DAY, n = Math.min(10, end - S.t, mid - S.t); S.t += n; if (mid - S.t < 1e-6) S.t = mid; pend += n; if (pend >= .1 || S.t === mid) { step(pend); pend = 0 } if (S.t === mid) { S.dn++; daily() } }
}
function step(dt) {
  for (const r of S.routes) { const m = demand(r); for (let i = 0; i < 4; i++) { const g = m[i] * dt / DAY, cap = m[i]; r.ab[i] = Math.min(Math.max(cap, 0), r.ab[i] + g); r.ba[i] = Math.min(Math.max(cap, 0), r.ba[i] + g) } }
  const busy = {}; for (const p of S.planes) if (p.st === 'turn') busy[p.loc] = (busy[p.loc] || 0) + 1;
  for (const p of S.planes) {
    if (p.t1 > S.t) continue;
    if (p.st === 'fly') { land(p) }
    if (p.st === 'svc') { p.cond = svcMax(p); p.st = p.route ? 'wait' : 'idle' }
    if (p.st === 'wait') {
      const r = R(p.route); if (!r) { p.st = 'idle'; continue }
      if (p.want || (S.autoSvc && p.cond < S.autoSvc) || p.cond < 12) { startService(p, Math.max(p.t1, S.t - dt)); continue }
      if (p.loc !== r.a && p.loc !== r.b) { ferry(p, r); continue }
      if ((busy[p.loc] || 0) >= fac(p.loc, 'g')) { p.t1 = S.t; continue }
      busy[p.loc] = (busy[p.loc] || 0) + 1; p.st = 'turn'; p.t0 = Math.max(p.t1, S.t - dt); p.t1 = p.t0 + BODY[TYPES[p.ty].b].turn * (1 - .1 * fac(p.loc, 'ci')) * (1 + 2.5 * (1 - Math.min(cover('p'), cover('c'), cover('g')))); continue
    }
    if (p.st === 'turn') { if (depart(p)) busy[p.loc]-- }
  }
}
function ferry(p, r) { const to = dist(p.loc, r.a) < dist(p.loc, r.b) ? r.a : r.b, d = dist(p.loc, to); burnFuel(TYPES[p.ty].burn * d * .85, p.loc); p.from = p.loc; p.to = to; p.st = 'fly'; p.ferry = 1; p.load = 0; p.pax = 0; p.t0 = S.t; p.t1 = S.t + flightMin(p.ty, d) }
function burnFuel(kg, c) { const own = Math.min(S.tank, kg); S.tank -= own; const cost = (kg - own) * S.fuel * (1 - .06 * fac(c, 'ff')); book('Fuel', -cost); return cost + own * S.fuel }
function depart(p) {
  const r = R(p.route); if (!r || (p.loc !== r.a && p.loc !== r.b)) { p.st = r ? 'wait' : 'idle'; return true }
  const to = p.loc === r.a ? r.b : r.a, shut = Math.max(S.closed[p.loc] || 0, S.closed[to] || 0);
  if (shut > S.t) { p.t1 = shut; p.late = 1; return }
  if (S.cash < -3e6) { p.t1 = S.t + 120; p.broke = 1; return } p.broke = 0;
  const T = TYPES[p.ty]; if (!p.late && Math.random() < Math.max(.008, (70 - p.cond) / 350)) { p.late = 1; p.t1 = S.t + rnd(60, 240); return }
  const d = dist(r.a, r.b), F = stdFare(d), pool = p.loc === r.a ? r.ab : r.ba; let rev = 0, pax = 0, tons = 0, seats = 0;
  if (T.t) { tons = Math.min(T.t, pool[3]); pool[3] -= tons; rev = tons * F[3] * r.f[3]; p.load = tons / T.t; seats = T.t }
  else {
    for (let i = 0; i < 3; i++) { const n = Math.min(p.cfg[i], Math.floor(pool[i])); pool[i] -= n; pax += n; rev += n * F[i] * r.f[i] * (T.b === 's' ? 2.4 : 1); seats += p.cfg[i] }
    p.load = pax / Math.max(1, seats); const sheds = fac(p.loc, 'cs'); if (sheds) { const h = Math.min(pool[3], T.seats * .035 * sheds / 2); pool[3] -= h; tons = h; rev += h * F[3] * r.f[3] }
  }
  const fuel = burnFuel(T.burn * d * (.8 + .2 * p.load), p.loc), sv = Object.keys(SERVICE).reduce((x, k) => x + SERVICE[k].o[S.svc[k]][1], 0) * pax * (.6 + d / 5000);
  const fee = BODY[T.b].fee * (.7 + Math.pow(AP[to].s, .5) / 10) + pax * (5 + Math.pow(AP[to].s, .5) * .7);
  book(T.t ? 'Cargo' : 'Tickets', rev); book('Airport fees', -fee); book('On-board service', -sv);
  p.d[0] += rev - fuel - fee - sv; p.d[1] += T.t ? tons : pax; p.d[2] += seats; r.d[0] += rev - fuel - fee - sv; r.d[1] += pax; r.d[2] += T.t ? 0 : seats; r.d[3] += tons;
  note(p.loc + ' to ' + to + ', ' + p.reg, rev - fuel - fee - sv); p.pax = pax; p.tons = tons; p.from = p.loc; p.to = to; p.st = 'fly'; p.ferry = 0; p.t0 = S.t; p.t1 = S.t + flightMin(p.ty, d);
  p.cond = Math.max(1, p.cond - (.22 + d / 7000) * (1 + p.age * .04) * (1 + (1 - cover('e')))); if (p.late) S.tot.late++; S.lateEma = (S.lateEma || 0) * .97 + (p.late ? .03 : 0); p.late = 0; return true
}
function land(p) { p.loc = p.to; p.st = p.route ? 'wait' : 'idle'; if (!p.ferry) { S.tot.fl++; S.tot.pax += p.pax || 0; S.tot.cargo += p.tons || 0; S.hits = S.hits || []; S.hits.push([p.loc, p.id]); if (S.hits.length > 30) S.hits.shift() } }
function daily() {
  for (const k in STAFF) book('Staff', -S.staff[k] * STAFF[k].pay * S.pay / 100);
  for (const c in S.st) book('Rent', -stationRent(c));
  S.planes.forEach(p => { if (!p.own) book('Leases', -TYPES[p.ty].price * 1e6 / 230); p.age += 1 / 120; p.y = p.d[0]; p.ld = p.d[2] ? p.d[1] / p.d[2] : 0; p.d = [0, 0, 0] });
  for (let i = S.loans.length - 1; i >= 0; i--) { const l = S.loans[i]; book('Interest', -l.left * .0006); const pay = Math.min(l.left, 25000 + l.left * .004); if (S.cash > pay) { l.left -= pay; S.cash -= pay } if (l.left < 1) S.loans.splice(i, 1) }
  S.routes.forEach(r => { r.h.push([Math.round(r.d[0]), Math.round(r.d[1]), r.d[2], +r.d[3].toFixed(1)]); if (r.h.length > 14) r.h.shift(); r.d = [0, 0, 0, 0]; if (Math.random() < .012) { const c = clamp(r.comp + (Math.random() < .55 ? 1 : -1), 0, 4); if (c > r.comp) say(RIVALS[ri(5)] + ' now flies ' + r.a + ' to ' + r.b + ' too.', 1); r.comp = c } });
  const capex = (S.today.Aircraft || 0) + (S.today.Building || 0), tot = Object.values(S.today).reduce((x, y) => x + y, 0), prof = tot - capex;
  S.best = Math.max(S.best, prof); S.days.push({ c: S.today, p: Math.round(prof), cash: Math.round(S.cash) }); if (S.days.length > 30) S.days.shift(); S.today = {};
  S.fuel = clamp(S.fuel + (.85 - S.fuel) * .05 + rnd(-.045, .045), .5, 1.6); S.camps = S.camps.filter(c => c.end > S.t);
  for (const c in S.closed) if (S.closed[c] < S.t) delete S.closed[c];
  S.morale = clamp(S.morale + ((75 + (S.pay - 100) * 1.4) - S.morale) * .12, 5, 100);
  // reputation drifts to how happy passengers are
  const n = S.planes.length || 1, cond = S.planes.reduce((x, p) => x + p.cond, 0) / n, fare = S.routes.length ? S.routes.reduce((x, r) => x + r.f[0], 0) / S.routes.length : 1;
  S.parts = [['Aircraft condition', (cond - 72) * .3], ['On-board service', Object.keys(SERVICE).reduce((x, k) => x + SERVICE[k].o[S.svc[k]][2], 0)], ['Fares', (1 - fare) * 28], ['Punctuality', 6 - (S.lateEma || 0) * 90], ['Staff morale', (S.morale - 70) * .25], ['Lounges and hubs', Math.min(12, Object.values(S.st).reduce((x, s) => x + s.lo * 1.5 + s.hub, 0))], ['Marketing', campUp() * 25]];
  S.sat = clamp(50 + S.parts.reduce((x, y) => x + y[1], 0), 3, 100); if (S.tot.fl) S.rep = clamp(S.rep + (S.sat - S.rep) * .06, 0, 100);
  const day = Math.round(S.t / DAY); if (day % 3 === 0) restock(); S.rivals = S.rivals.map((v, i) => v * (1 + rnd(-.004, .0125)) + 2e4 * i); hire();
  if (S.cash < 0) say('You are overdrawn. Flights stop at £3m in the red.', 1);
  if (S.t >= S.evAt) { event(); S.evAt = S.t + DAY * (3 + ri(5)) } else if (S.ev && S.t > S.ev.end) S.ev = null
}
function event() {
  const cs = Object.keys(S.st), c = cs[ri(cs.length)], k = Math.max(4e4, Math.abs(S.days.slice(-5).reduce((x, d) => x + d.p, 0) / 5)), p = S.planes[ri(S.planes.length)], z = ri(8), city = AP[c].city; if (!p) return;
  const E = (t, o) => { S.ev = { t, o, end: S.t + DAY * 3 } }, $ = v => fmt(Math.round(v / 1000) * 1000);
  if (z < 2) { const h = 5 + ri(14); S.closed[c] = S.t + h * 60; say([city + ' is shut by storms', city + ' is shut by fog', city + ' is shut by snow'][Math.abs(AP[c].la) > 38 ? ri(3) : 0] + ' for ' + h + ' hours.', 1) }
  else if (z === 2) { S.fuel = clamp(S.fuel * 1.3, .5, 1.6); say('Fuel has jumped to £' + S.fuel.toFixed(2) + ' a kilo.', 1) }
  else if (z === 3) E('Crew at ' + city + ' want better pay.', [{ l: 'Raise pay 5%', fx: [['pay', 5], ['morale', 12]], say: 'Pay is up 5% and crews are happier.' }, { l: 'Refuse', fx: [['morale', -18]], say: 'Morale has dropped after you refused.' }]);
  else if (z === 4) E('A film crew will pay to shoot at your ' + city + ' gate.', [{ l: 'Let them in, +' + $(k * .6), fx: [['cash', k * .6], ['rep', -1]], say: 'The film crew paid up, with a few grumpy passengers.' }, { l: 'No thanks', fx: [], say: 'You turned the film crew away.' }]);
  else if (z === 5) E('A bird strike has damaged ' + p.reg + '.', [{ l: 'Repair fully, ' + $(k * .5), fx: [['cash', -k * .5]], say: p.reg + ' is good as new.' }, { l: 'Patch it up', fx: [['cond', -22, p.id]], say: p.reg + ' flies on in worse shape.' }]);
  else if (z === 6) E('A delayed flight left families stuck at ' + city + '.', [{ l: 'Pay for hotels, ' + $(k * .35), fx: [['cash', -k * .35], ['rep', 4]], say: 'Passengers are praising you online.' }, { l: 'Offer vouchers', fx: [['rep', -4]], say: 'The vouchers went down badly.' }]);
  else E('A charity asks you to fly aid from ' + city + '.', [{ l: 'Fly it free, ' + $(k * .4), fx: [['cash', -k * .4], ['rep', 5]], say: 'The aid flight made the news.' }, { l: 'Decline', fx: [], say: 'You declined the aid flight.' }])
}
function goals() { const g = GOALS[S.goal]; if (!g) return; const [a, b] = g.v(S); if (a >= b) { S.goal++; book('Events', g.r * 1e6, 'Goal: ' + g.n); say('Goal met: ' + g.n + '. ' + fmt(g.r * 1e6) + ' bonus.'); return true } }
const gbp = v => (Math.round(v) < 0 ? '-£' : '£') + Math.abs(Math.round(v)).toLocaleString('en-GB'); // to the pound
const fmt = v => { const s = v < 0 ? '-' : '', a = Math.abs(v); return s + '£' + (a >= 1e9 ? (a / 1e9).toFixed(2) + 'bn' : a >= 1e7 ? (a / 1e6).toFixed(1) + 'm' : a >= 1e6 ? (a / 1e6).toFixed(2) + 'm' : a >= 1e4 ? Math.round(a / 1e3) + 'k' : Math.round(a).toLocaleString('en-GB')) };
