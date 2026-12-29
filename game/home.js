// Turnaround: profiles, the home page and the settings menus.
// Each airline is one profile, saved under its own name. Real-time airlines catch up with the clock whenever they are looked at,
// so they carry on while you play another one or close the game. Sim airlines only move while you play them.
const LIST = 'turnaround-profiles', OLD = 'turnaround-save', PRE = 'turnaround-p-', MAX = 30, mem = {};
const disk = { get(k) { try { const v = store.getItem(k); if (v !== null) return v } catch (e) { } return k in mem ? mem[k] : null }, set(k, v) { mem[k] = v; try { store.setItem(k, v); full = 0 } catch (e) { if (!full) { full = 1; toast('This device can\'t save your airlines right now. Delete one, or copy it from Settings.', 1) } } }, del(k) { delete mem[k]; try { store.removeItem(k) } catch (e) { } } };
let full = 0, turn = 0, slot = null, ask = null;
const ids = () => { try { const l = JSON.parse(disk.get(LIST)); return Array.isArray(l) ? l.filter(x => /^[a-z0-9]+$/.test(x)) : [] } catch (e) { return [] } };
const setIds = l => disk.set(LIST, JSON.stringify(l)), newId = () => 'p' + Date.now().toString(36) + ri(1296).toString(36);
const getP = id => { try { const s = JSON.parse(recode(disk.get(PRE + id))); return okSave(s) ? s : null } catch (e) { return null } }, putP = (id, s) => disk.set(PRE + id, JSON.stringify(s));
const isReal = s => s.mode !== 'sim';
function save() { if (!S || !slot) return; S.real = Date.now(); S.sp = speed; S.was = was; S.left = { t: S.t, cash: S.cash }; putP(slot, S) }
function adopt() { // bring in the airline from before there were profiles
  if (disk.get(LIST) !== null) return; let s = null; try { s = JSON.parse(recode(disk.get(OLD))) } catch (e) { } const l = [];
  if (okSave(s)) { const id = newId(); s.mode = 'real'; putP(id, s); l.push(id) } setIds(l)
}
function catchUp(s) { // plays a stored airline forward to now
  const now = Date.now(); let gone = isReal(s) && s.sp !== 0 ? clamp((now - (s.real || now)) / 6e4 * Math.min(1, s.sp || 1), 0, 10 * DAY) : 0;
  if (!s.ep) { gone = (minsToday() - s.t % DAY + DAY) % DAY; s.ep = midnight() - Math.floor((s.t + gone) / DAY) * 864e5 }
  s.real = now; if (gone <= 0) return s; const keep = S, kp = pend; S = s; pend = 0; advance(gone); goals(); news.length = 0; S = keep; pend = kp; return s
}

// ---- home page
function lobby() {
  save(); S = null; slot = null; N = null; field = null; follow = 0; pick = null; stackV = []; paceMenu(0); document.body.classList.remove('open'); $('sheet').hidden = $('ev').hidden = $('fb').hidden = $('goal').hidden = true; $('toasts').innerHTML = '';
  const el = $('start'), L = ids().map(id => [id, getP(id)]).filter(x => x[1]); el.hidden = false; L.forEach(([id, s]) => putP(id, catchUp(s)));
  document.documentElement.style.setProperty('--c', '#d8362a'); document.documentElement.style.setProperty('--on', '#fff');
  const top = L.length ? [...L].sort((a, b) => (b[1].seen || 0) - (a[1].seen || 0))[0][1] : { c1: '#d8362a', c2: '#ffffff', pat: 0, name: 'Turnaround' };
  const group = (m, t, d) => { const G = L.filter(([, s]) => isReal(s) === (m === 'real')); return `<section><div class="gh"><h2>${t}${G.length ? `<span class="cnt">${G.length}</span>` : ''}</h2>${btn('New', 'create', m, 'sm', L.length >= MAX)}</div><p class="mut">${d}</p><div class="cards">${G.map(([id, s]) => prof(id, s)).join('') || `<button class="none" data-act="create" data-v="${m}">Start your first ${m === 'real' ? 'real time' : 'sim'} airline</button>`}</div></section>` };
  el.innerHTML = `<div><header><button id="hg" data-act="homeMenu" aria-label="Settings">${ic('gear')}</button><h1>Turnaround</h1><div id="pv">${planeSVG('a20', top, '', top.name)}</div></header>${group('real', 'Real time', 'These all keep flying in the background. Speed each one up or slow it down on its own.')}${group('sim', 'Sims', 'These run fast and stop when you leave.')}${L.length >= MAX ? `<p class="mut">You have ${MAX} airlines, which is the most this device keeps.</p>` : ''}</div>`;
  el.scrollTop = 0
}
const prof = (id, s) => `<div class="prof"><div class="row">${finSVG(s)}<div class="grow"><b class="nm">${esc(s.name)}</b><span class="mode ${isReal(s) && s.sp !== 0 ? 'live' : ''}">${isReal(s) ? s.sp === 0 ? 'Paused' : 'Running' : 'Stopped'}, ${esc(AP[s.home].city)}</span></div><button class="more" data-act="more" data-v="${id}" aria-label="Options for ${esc(s.name)}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.300"/><circle cx="12" cy="12" r="2.300"/><circle cx="19" cy="12" r="2.300"/></svg></button><button class="btn go" data-act="play" data-v="${id}" aria-label="Play ${esc(s.name)}" style="background:${s.c1};color:${lum(s.c1) > .5 ? '#10242f' : '#fff'}">Play</button></div><div class="figs"><div><b id="m${id}">${gbp(s.cash)}</b><span>Money</span></div><div><b id="a${id}">${air(s)}</b><span>In the air</span></div><div><b id="d${id}">${when(s)}</b><span>Game time</span></div></div></div>`;
// two saves never share a name, so they stay easy to tell apart
const freeName = (n, not) => { const used = ids().filter(i => i !== not).map(i => (getP(i) || {}).name); if (!used.includes(n)) return n; const b = n.replace(/ \d+$/, '').slice(0, 18); let k = 2; while (used.includes(b + ' ' + k)) k++; return b + ' ' + k };
function addP(s) { const id = newId(); putP(id, s); setIds([...ids(), id]); return id }
const air = s => s.planes.filter(p => p.st === 'fly').length + ' of ' + s.planes.length, when = s => new Date(s.ep + s.t * 6e4).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
function lobbyTick() { // keep the real-time airlines moving on the home page
  if (S || N || $('start').hidden) return; const all = ids().filter(id => $('m' + id)); for (let n = 0; n < Math.min(5, all.length); n++) { const id = all[turn++ % all.length], s = getP(id); if (!s || !isReal(s) || s.sp === 0) continue; putP(id, catchUp(s)); const m = $('m' + id); if (m) { m.textContent = gbp(s.cash); $('a' + id).textContent = air(s); $('d' + id).textContent = when(s) } }
}
function play(id, first) {
  const s = getP(id); if (!s) return; const left = s.left; catchUp(s); S = s; S.seen = Date.now(); slot = id; N = null; $('start').hidden = true; stackV = []; field = null; pend = 0; news.length = 0; evT = null; speed = S.sp === undefined ? 1 : S.sp; was = S.was || (isReal(S) ? 1 : 1200); last = Date.now();
  V.z = 2600; goTo(S.home); hud(); render(); evCard(1); if (!first && isReal(S) && left && S.t - left.t > 5) toast(`While you were away: ${hm(S.t - left.t)} of flying, ${gbp(S.cash - left.cash)}.`); save()
}
function found(o, id) { // o: name, colours, base and mode
  const real = o.mode !== 'sim', t = real ? minsToday() : 360; newGame({ name: freeName(o.name, id), c1: o.c1, c2: o.c2, pat: o.pat, home: o.home, mode: real ? 'real' : 'sim', ep: midnight(), t }); speed = was = real ? 1 : 1200; slot = id || newId(); if (!id) setIds([...ids(), slot]); save(); play(slot, 1); V.z = 3600; A.plan(S.home);
  toast('Your ATR 72 is waiting at ' + AP[S.home].city + '. ' + (real ? 'Tap 1x to change the speed.' : 'Tap 1,200x to change the speed.'))
}
function wipe(id) { disk.del(PRE + id); setIds(ids().filter(x => x !== id)) }

// ---- a small dialog, for anything that can't be undone
function dialog(title, text, yes, fn) { ask = fn; const el = $('dlg'); el.hidden = false; el.innerHTML = `<div role="alertdialog" aria-modal="true" aria-labelledby="dt"><h2 id="dt">${esc(title)}</h2><p>${esc(text)}</p><button class="btn go wide" data-act="yes">${esc(yes)}</button><button class="btn alt wide" id="no" data-act="no">Cancel</button></div>`; $('no').focus() }
const settings = () => `<div class="stack">${btn('Home page and other airlines', 'lobby', '', 'go wide')}
<div><h3>Time</h3><p class="mut" style="margin:4px 0 0">${isReal(S) ? 'This airline runs in real time. It carries on at up to real speed while you play another one or close the game, for up to 10 days. Pause it to stop that.' : 'This is a sim airline. It only moves while you are playing it.'}</p></div>
<div><label class="lab" for="an">Airline name</label><input type="text" id="an" data-chg="airline" maxlength="22" value="${esc(S.name)}"></div>${livery(S)}
<div><h3>Move to another device</h3><p class="mut" style="margin:4px 0 8px">Copy this airline here, then paste it in Settings on the other device's home page.</p>${btn('Copy this airline', 'copySave', '', 'alt wide')}<input type="text" id="sv" aria-label="Copied airline" readonly hidden></div>
<div class="danger"><h3>Reset</h3>${btn('Reset this airline', 'reset', '', 'alt wide')}${btn('Delete this airline', 'del', slot, 'alt wide')}</div>
<p class="mut">Airport sizes are rough yearly passenger numbers. Prices, demand and rivals are made up for the game.</p></div>`;
function homeSettings() {
  const L = ids().map(id => [id, getP(id)]).filter(x => x[1]), el = $('dlg'); el.hidden = false; ask = null;
  el.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="dt"><div class="row"><h2 id="dt" class="grow">Settings</h2><button class="xx" data-act="no" aria-label="Close">${ic('x')}</button></div><div><label class="lab" for="sv2">Add an airline from another device</label><input type="text" id="sv2" placeholder="Paste a copied airline" autocomplete="off"></div>${btn('Add it', 'pasteSave', '', 'alt wide')}${L.length ? `<div class="danger"><h3>Reset</h3>${btn('Reset the whole game', 'resetAll', '', 'alt wide')}</div>` : ''}</div>`
}
Object.assign(A, {
  lobby() { lobby() }, play(v) { play(v) }, homeMenu() { homeSettings() }, menu() { paceMenu(0); open({ k: 'co' }, 1); open({ k: 'sub', id: 'Settings' }) },
  create(v) { N = { name: '', c1: COL[[0, 5, 3, 1, 7, 4, 8, 2, 6, 9].find((c, i, a) => !ids().some(d => (getP(d) || {}).c1 === COL[c]) || i === a.length - 1)], c2: '#ffffff', pat: ids().length % 4, home: 'LHR', q: '', mode: v }; startScreen(); $('start').scrollTop = 0 }, mode(v) { N.mode = v; startScreen() },
  begin() { found({ ...N, name: (N.name || '').trim() || 'My Airline' }) },
  yes() { const f = ask; A.no(); if (f) f() }, no() { ask = null; $('dlg').hidden = true; $('dlg').innerHTML = '' },
  reset() { dialog('Reset ' + S.name + '?', `You go back to £24m and one ATR 72 at ${AP[S.home].city}. Your name and colours stay. This can't be undone.`, 'Reset airline', () => { const o = { name: S.name, c1: S.c1, c2: S.c2, pat: S.pat, home: S.home, mode: S.mode }; stackV = []; found(o, slot) }) },
  del(v) { const s = S || getP(v); if (!s) return; dialog('Delete ' + s.name + '?', 'The airline and everything in it is removed for good.', 'Delete airline', () => { if (slot === v) { S = null; slot = null } wipe(v); lobby() }) },
  more(v) { const s = getP(v); if (!s) return; $('dlg').hidden = false; ask = null; $('dlg').innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="dt"><div class="row"><h2 id="dt" class="grow">${esc(s.name)}</h2><button class="xx" data-act="no" aria-label="Close">${ic('x')}</button></div><div><label class="lab" for="rnm">Name</label><input type="text" id="rnm" maxlength="22" data-pid="${v}" value="${esc(s.name)}" autocomplete="off"></div>${btn('Save name', 'rename', v, 'alt wide')}${btn('Make a copy', 'dup', v + ',' + (isReal(s) ? 'real' : 'sim'), 'alt wide')}${btn(isReal(s) ? 'Copy into a sim' : 'Copy into real time', 'dup', v + ',' + (isReal(s) ? 'sim' : 'real'), 'alt wide')}<div class="danger">${btn('Delete', 'del', v, 'alt wide')}</div></div>` },
  rename(v) { const s = getP(v), n = $('rnm').value.trim(); if (s && n) { s.name = freeName(n, v); putP(v, s) } A.no(); lobby() },
  dup(v) { const [id, m] = v.split(','), s = getP(id); if (!s) return; if (ids().length >= MAX) return toast('You already have ' + MAX + ' airlines. Delete one first.', 1); s.name = freeName(s.name); s.mode = m; s.real = Date.now(); delete s.left; s.seen = 0; s.was = m === 'sim' ? 1200 : 1; s.sp = s.was; addP(s); A.no(); lobby(); toast(s.name + ' added to ' + (m === 'sim' ? 'Sims.' : 'Real time.')) },
  resetAll() { dialog('Reset the whole game?', 'Every airline is removed for good, both real time and sim.', 'Reset everything', () => { ids().forEach(wipe); lobby() }) },
  async copySave() { save(); const t = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); try { await navigator.clipboard.writeText(t); toast('Airline copied.') } catch (e) { const i = $('sv'); i.hidden = false; i.value = t; i.select(); toast('Select and copy the text in the box.') } },
  pasteSave() { const i = $('sv2'); if (ids().length >= MAX) return toast('You already have ' + MAX + ' airlines. Delete one first.', 1); try { const s = JSON.parse(recode(decodeURIComponent(escape(atob(i.value.trim()))))); if (!okSave(s)) throw 0; s.mode = s.mode === 'sim' ? 'sim' : 'real'; s.name = freeName(s.name); addP(s); A.no(); lobby(); toast(s.name + ' added.') } catch (e) { toast('That didn\'t work. Paste the whole thing.', 1) } }
});

// ---- main loop: at 1x one game second is one real second. Real-time airlines also count time spent hidden
let last = 0, tick = 0, saved = 0;
function frame(t) {
  const now = Date.now(), raw = clamp((now - last) / 1000, 0, 864e3), dt = Math.min(.25, raw); last = now;
  if (S) {
    if (speed) advance((dt * eff() + (isReal(S) ? (raw - dt) * Math.min(1, speed) : 0)) / 60);
    goals(); while (news.length) { const n = news.shift(); toast(n.m, n.bad) }
    if (t - tick > 250) { tick = t; hud(); evCard() } const f = document.activeElement, typing = f && f.matches('#body input[type=text],#body select');
    if (cur() && t - lastDraw > 1000 && t > hold && !typing && !draft && speed && !['shop', 'plan'].includes(cur().k) && !(cur().k === 'sub' && cur().id === 'Settings')) { lastDraw = t; render() }
    if (t - saved > 6000) { saved = t; save() }
    draw()
  } else if (t - tick > 1000) { tick = t; lobbyTick() }
  requestAnimationFrame(frame)
}
function boot(hot) {
  size(); adopt(); const h = hot && hot.slot && okSave(hot.S) ? hot : null;
  if (h) { if (!ids().includes(h.slot)) setIds([...ids(), h.slot]); putP(h.slot, h.S); play(h.slot, 1) } else lobby();
  last = Date.now(); requestAnimationFrame(frame)
}
addEventListener('pagehide', () => save()); document.addEventListener('visibilitychange', () => document.hidden && save());
{ const h = window.claude && window.claude.hot; if (h && h.snapshot) h.snapshot(() => { save(); return { S, slot } }); if (h && h.ready) h.ready(boot); else boot(h && h.data) }
