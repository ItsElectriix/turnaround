// Turnaround: drawings. Side view of each aircraft in your livery, and the airport scene.
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const lum = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255 };
let cid = 0;
function planeSVG(ty, L, cls = 'pl', title) {
  const T = TYPES[ty], b = T.b, id = 'k' + (++cid), W = 300, len = 288 * T.len, x0 = (W - len) / 2, x1 = x0 + len, r = b === 'q' ? 17 : b === 'w' ? 14.5 : b === 'n' ? 11.5 : b === 's' ? 8 : 10, cy = 62, t = cy - r, u = cy + r;
  const X = f => x0 + len * f, nose = b === 's' ? .16 : .075, Y = v => cy + v;
  // body, nose to the right
  let body = `M${X(.02)} ${Y(-r * .75)}Q${X(.1)} ${t} ${X(.2)} ${t}L${X(1 - nose)} ${t}Q${X(.985)} ${Y(-r * .55)} ${x1} ${Y(r * .25)}Q${X(.985)} ${Y(r * .85)} ${X(1 - nose)} ${u}L${X(.3)} ${u}Q${X(.12)} ${Y(r * .7)} ${X(.02)} ${Y(-r * .45)}Z`;
  if (T.deck) body = `M${X(.02)} ${Y(-r * .8)}Q${X(.1)} ${t - 9} ${X(.22)} ${t - 9}L${X(.87)} ${t - 9}Q${X(.965)} ${t - 5} ${x1} ${Y(r * .35)}Q${X(.98)} ${u} ${X(.92)} ${u}L${X(.3)} ${u}Q${X(.12)} ${Y(r * .7)} ${X(.02)} ${Y(-r * .4)}Z`;
  if (T.hump) body = `M${X(.02)} ${Y(-r * .75)}Q${X(.1)} ${t} ${X(.2)} ${t}L${X(.62)} ${t}Q${X(.68)} ${t - 9} ${X(.74)} ${t - 9}L${X(.87)} ${t - 9}Q${X(.955)} ${t - 5} ${x1} ${Y(r * .3)}Q${X(.98)} ${u} ${X(.92)} ${u}L${X(.3)} ${u}Q${X(.12)} ${Y(r * .7)} ${X(.02)} ${Y(-r * .45)}Z`;
  const th = b === 'p' ? 33 : b === 's' ? 30 : 30 + r * .75, tt = b === 'p';
  const fin = `M${X(.17)} ${t + 1}L${X(tt ? .09 : .07)} ${t - th}L${X(tt ? .025 : .005)} ${t - th}L${X(.03)} ${Y(-r * .4)}Z`;
  const dark = lum(L.c1) > .72 ? '#10242f' : L.c1, wy = Y(r * .45), eng = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2.3}" fill="${L.c1}"/><rect x="${x + w - 5}" y="${y}" width="5" height="${h}" rx="2" fill="#c9d3d7"/><rect x="${x}" y="${y + h * .6}" width="${w}" height="${h * .4}" rx="${h * .2}" fill="#10242f" opacity=".22"/>`;
  let wing = '', gear = '', win = '';
  const g = (x, n = 2) => { gear += `<path d="M${x} ${u - 1}v8" stroke="#7d8d95" stroke-width="2.4"/>`; for (let i = 0; i < n; i++) gear += `<circle cx="${x - (n - 1) * 4 + i * 8}" cy="${u + 9}" r="4.3" fill="#1d2b33"/><circle cx="${x - (n - 1) * 4 + i * 8}" cy="${u + 9}" r="1.5" fill="#b9c4c9"/>` };
  g(X(.87), 1); g(X(.47), b === 'q' ? 4 : b === 'w' ? 3 : b === 's' ? 2 : 1);
  if (b === 'p') { wing = `<path d="M${X(.42)} ${t - 1}h${len * .15}v5h-${len * .15}z" fill="#8c9ba2"/>` + eng(X(.4), t + 1, len * .23, 10) + `<ellipse cx="${X(.64)}" cy="${t + 6}" rx="2" ry="17" fill="#10242f" opacity=".5"/>` }
  else if (b === 's') wing = `<path d="M${X(.74)} ${wy}L${X(.2)} ${wy + 7}L${X(.16)} ${wy + 3}L${X(.3)} ${wy}Z" fill="#8c9ba2"/>` + eng(X(.24), wy + 5, 34, 7);
  else {
    const h = b === 'j' ? 11 : b === 'n' ? 13 : b === 'q' ? 14 : 18;
    wing = `<path d="M${X(.58)} ${wy}L${X(.34)} ${wy + 8}L${X(.29)} ${wy + 6}L${X(.43)} ${wy - 2}Z" fill="#8c9ba2"/><path d="M${X(.58)} ${wy}L${X(.34)} ${wy + 8}L${X(.32)} ${wy + 7}L${X(.55)} ${wy - 1}Z" fill="#b7c3c8"/>` + (b === 'q' ? eng(X(.42), wy + 5, 25, 11) : '') + eng(X(.52), wy + 3, h * 2, h)
  }
  if (!T.t) { const n = Math.floor(len * .62 / 5.2); for (let i = 0; i < n; i++) win += `<rect x="${X(.21) + i * 5.2}" y="${Y(-r * .38)}" width="2.4" height="3.6" rx="1.1"/>`; if (T.deck || T.hump) for (let i = 0; i < (T.deck ? n - 3 : 9); i++) win += `<rect x="${(T.deck ? X(.23) : X(.71)) + i * 5.2}" y="${t - 2.6}" width="2.4" height="3.4" rx="1.1"/>` }
  else win = `<rect x="${X(.68)}" y="${t + 3}" width="${len * .1}" height="${r * 1.05}" rx="2" fill="none" stroke="#7d8d95"/>`;
  const pat = [ // tail and body patterns
    `<path d="M${X(-.02)} ${t - th * .62}L${X(.2)} ${t - th * .3}V${t - th * .02}L${X(-.02)} ${t - th * .34}Z" fill="${L.c2}"/>`,
    `<circle cx="${X(.075)}" cy="${t - th * .5}" r="${th * .27}" fill="${L.c2}"/>`,
    `<path d="M${X(-.02)} ${t - th - 2}H${X(.2)}V${t - th * .55}H${X(-.02)}Z" fill="${L.c2}"/>`,
    `<path d="M${X(.03)} ${t - 2}L${X(.075)} ${t - th * .85}L${X(.13)} ${t - 2}L${X(.075)} ${t - th * .28}Z" fill="${L.c2}"/>`][L.pat % 4];
  const sweep = [`<path d="M${X(0)} ${t - 12}H${X(.17)}Q${X(.24)} ${cy} ${X(.36)} ${u + 2}H${X(0)}Z" fill="${L.c1}"/><path d="M${X(.17)} ${t - 12}Q${X(.24)} ${cy} ${X(.36)} ${u + 2}h7Q${X(.27)} ${cy} ${X(.2)} ${t - 12}z" fill="${L.c2}"/>`,
    `<path d="M${X(0)} ${Y(r * .3)}H${x1}V${u + 2}H${X(0)}Z" fill="${L.c1}"/>`, `<path d="M${X(0)} ${t - 14}H${X(.3)}L${X(.22)} ${u + 2}H${X(0)}Z" fill="${L.c1}"/>`,
    `<path d="M${X(0)} ${Y(r * .02)}Q${X(.5)} ${Y(r * .1)} ${x1} ${Y(r * .55)}V${Y(r * .8)}Q${X(.5)} ${Y(r * .5)} ${X(0)} ${Y(r * .5)}Z" fill="${L.c1}"/>`][L.pat % 4];
  const name = title ? `<text x="${X(.88)}" y="${Y(r * (.42)) - (T.deck || T.hump ? 0 : 0)}" text-anchor="end" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="${r * .8}" fill="${L.pat % 4 === 1 ? 'none' : dark}">${esc(title.slice(0, 22))}</text>` : '';
  return `<svg class="${cls}" viewBox="0 0 300 96" role="img" aria-label="${esc(T.n)}"><defs><clipPath id="${id}"><path d="${body}"/></clipPath><clipPath id="${id}f"><path d="${fin}"/></clipPath></defs>${gear}<path d="${fin}" fill="${L.c1}"/><g clip-path="url(#${id}f)">${pat}</g>${tt ? `<path d="M${X(.1)} ${t - th}h-${len * .13}v4h${len * .12}z" fill="#8c9ba2"/>` : `<path d="M${X(.13)} ${Y(-r * .3)}L${X(-.01)} ${Y(-r * .3) - 5}v3L${X(.06)} ${Y(-r * .1)}Z" fill="#8c9ba2"/>`}<path d="${body}" fill="#fff"/><g clip-path="url(#${id})">${sweep}<path d="M0 ${Y(r * .55)}H300V${u + 3}H0Z" fill="#10242f" opacity=".13"/><g fill="#2b4654">${win}</g><path d="M${X(.945)} ${Y(-r * .62)}h${len * .06}v${r * .42}h-${len * .055}z" fill="#1d2b33"/></g><path d="${body}" fill="none" stroke="#10242f" stroke-opacity=".28"/>${wing}${name}</svg>`
}
// Tail badge for your airline
const finSVG = L => { const id = 'n' + (++cid); return `<svg viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="${id}"><path d="M1 36Q14 31 23 4H34L37 36Z"/></clipPath></defs><path d="M1 36Q14 31 23 4H34L37 36Z" fill="${L.c1}"/><g clip-path="url(#${id})" fill="${L.c2}">${['<path d="M0 26L40 10v9L0 36z"/>', '<circle cx="21" cy="20" r="6.500"/>', '<path d="M0 0h40v17H0z"/>', '<path d="M12 36L21 9l8 27-8-11z"/>'][L.pat % 4]}</g><path d="M1 36Q14 31 23 4H34L37 36Z" fill="none" stroke="#10242f" stroke-opacity=".35"/></svg>` };
// The real runways of an airport, drawn to scale
function rwSVG(c, cls = 'rw') {
  const R0 = AP[c].rw; let a = 1e9, b = 1e9, d = -1e9, e = -1e9; R0.forEach(r => { a = Math.min(a, r[4], r[6]); d = Math.max(d, r[4], r[6]); b = Math.min(b, r[5], r[7]); e = Math.max(e, r[5], r[7]) });
  const z = Math.max(d - a, e - b, 2600), X = x => (24 + (x - (a + d) / 2) / z * 36).toFixed(1), Y = y => (24 + (y - (b + e) / 2) / z * 36).toFixed(1);
  return `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="10" fill="#7fae76"/>${R0.map(r => `<path d="M${X(r[4])} ${Y(r[5])}L${X(r[6])} ${Y(r[7])}" stroke="#263b46" stroke-width="3.600"/><path d="M${X(r[4])} ${Y(r[5])}L${X(r[6])} ${Y(r[7])}" stroke="#fff" stroke-width=".8" stroke-dasharray="2.500 2"/>`).join('')}</svg>`
}
