// "Satu Amanah" — one function per shot. S = { t, lt, u, d, g (colour), e (emissive), A (plates) }
import { canvas, W, H, TAU, rgba, mix, vgrad, airbrush, rng, hash, poly, path, cel, line, LWK } from './cel.js';
import { skylinePlate } from './bg.js';
import { speedLines, flare, lamp } from './fx.js';
import { YUS, FIT, AIR, AYAH, IBU, yusuf, fitri, nadia, phone, handHold, figure, figure2 } from './chars.js';
import { rain } from './fx.js';
import { T, S0, q8, LINES, shotAt } from './story.js';

const f12 = t => Math.floor(t * 12 + 1e-6);
const f8 = t => Math.floor(t * 8 + 1e-6);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const lerp = (a, b, t) => a + (b - a) * t;
const GREEN = '#105C43', CREAM = '#F8F4E3', ORANGE = '#F04E30';
const FCOL = '#9aaaff', SCOL = '#ffd27a', KCOL = '#ff9ac4';   // Yusuf indigo, Fitri mustard, Aira pink

// lip flaps while this speaker's line plays (8 fps), else undefined (keeps the expression's mouth)
const speaking = (t, who) => LINES.some(v => v.who === who && t >= v.t && t < v.t + v.d);
const lips = (t, who) => speaking(t, who) ? ['talk', 'closed', 'oh', 'talk'][f8(t) % 4] : undefined;
const blinkAt = (t, t0) => Math.floor(q8(t) * 8) === Math.floor(t0 * 8);

const [LC, LG] = canvas(W, H), [MC, MG] = canvas(W, H);
function celLayer(S, fn, o = {}) {
  LG.setTransform(1, 0, 0, 1, 0, 0); LG.clearRect(0, 0, W, H); LG.globalAlpha = 1; LG.globalCompositeOperation = 'source-over';
  fn(LG);
  S.g.drawImage(LC, 0, 0);
  if (o.occlude !== false) { MG.setTransform(1, 0, 0, 1, 0, 0); MG.globalCompositeOperation = 'source-over'; MG.clearRect(0, 0, W, H); MG.drawImage(LC, 0, 0); MG.globalCompositeOperation = 'source-in'; MG.fillStyle = '#000'; MG.fillRect(0, 0, W, H); MG.globalCompositeOperation = 'source-over'; S.e.drawImage(MC, 0, 0); }
}
function bands(c, lt, cols, speed = 1400, a = .28, dir = -1) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
  cols.forEach((col, k) => {
    const x = dir < 0 ? W + 300 - ((lt * speed + k * 640) % 2200) : -300 + ((lt * speed + k * 640) % 2200);
    const gr = c.createLinearGradient(x - 150, 0, x + 150, 0); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(.5, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
    c.fillStyle = gr; c.beginPath(); c.moveTo(x - 150, 0); c.lineTo(x + 150, 0); c.lineTo(x + 30, H); c.lineTo(x - 270, H); c.fill();
  });
  c.restore();
}
function bokeh(g, e, seed, n, cols, y0 = 0, y1 = H, r = [20, 70], a = .35, drift = 0) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const x = (R() * (W + 200) - 100 + drift * (.5 + R())) % (W + 200), y = y0 + R() * (y1 - y0), rr = r[0] + R() * (r[1] - r[0]), col = cols[i % cols.length], aa = a * (.4 + R() * .6);
    airbrush(g, x, y, rr, rr, col, aa, .35); if (e) airbrush(e, x, y, rr, rr, col, aa * .7, .35); }
}
const label = (g, txt, x, y, col, size = 54, align = 'left') => { g.save(); g.font = `italic 800 ${size}px Kanit`; g.textAlign = align; g.lineJoin = 'round'; g.strokeStyle = '#0a0614'; g.lineWidth = 9; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y); g.restore(); };
// a peci on a head80 head (3/4 view, local coords)
const peci = c => { cel(c, [[6, 63], [40, 61], [44, 67], [26, 67], [20, 65], [8, 68]], { f: '#4a4652', l: '#222028', lw: 1.2 }); cel(c, poly([[-92, -34], [64, -38], [56, -92], [-84, -86]]), { f: '#1c1c26', s: '#0c0c12', so: [8, 6], h: '#50506a', ho: [-3, -3], l: '#06060a', lw: 2 }); };
const peciOnly = c => cel(c, poly([[-92, -34], [64, -38], [56, -92], [-84, -86]]), { f: '#1c1c26', s: '#0c0c12', so: [8, 6], h: '#50506a', ho: [-3, -3], l: '#06060a', lw: 2 });
// siapnikah.id phone header
function appHead(c, x, y, w, title, h = 0) {
  c.fillStyle = CREAM; c.fillRect(x, y, w, h); c.fillStyle = GREEN; c.fillRect(x, y, w, 64);
  c.fillStyle = ORANGE; c.beginPath(); c.arc(x + 34, y + 32, 11, 0, TAU); c.fill();
  c.fillStyle = '#ffffff'; c.font = '700 30px "Barlow SC"'; c.textAlign = 'left'; c.fillText('siapnikah.id', x + 56, y + 43);
  if (title) { c.fillStyle = GREEN; c.font = '700 38px "Barlow SC"'; c.textAlign = 'center'; c.fillText(title, x + w / 2, y + 130); }
}
const rp = n => 'Rp' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// ——— plates painted once ———
export function assets() {
  const A = {};
  A.sky = skylinePlate(3600, 620, 9, 'night');
  A.skyDusk = skylinePlate(3600, 700, 5, 'dawn');
  { const Hh = 3400, [c, g] = canvas(W, Hh), [ec, e] = canvas(W, Hh), R = rng(55);
    vgrad(g, 0, 0, W, Hh, [[0, '#0a0a34'], [.3, '#2a1a5a'], [.6, '#a04a7a'], [.8, '#ff9a6a'], [1, '#ffc88a']]); e.fillStyle = '#000'; e.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 160; i++) { const y = R() * 1000; g.fillStyle = rgba('#ffffff', .15 + R() * .6 * (1 - y / 1000)); g.fillRect(R() * W, y, 2, 2); }
    for (let x = 0; x < W;) { const w = 50 + R() * 120, h = 200 + R() * 400; g.fillStyle = '#4a2a5a'; g.fillRect(x, Hh - h, w, h); x += w; }
    const block = (x0, w, top) => { g.fillStyle = '#3a2e5a'; g.fillRect(x0, top, w, Hh - top);
      for (let y = top + 60; y < Hh - 40; y += 190) for (let xx = x0 + 30; xx < x0 + w - 60; xx += 110) { const lit = R() < .5; g.fillStyle = lit ? '#ffd890' : '#4a3e6e'; g.fillRect(xx, y + 10, 60, 64); if (lit) { e.fillStyle = rgba('#ffd890', .5); e.fillRect(xx, y + 10, 60, 64); } } };
    block(40, 440, 1500); block(600, 440, 1100);
    A.apt = { c, e: ec, h: Hh };
  }
  return A;
}
const tall = (S, P, oy) => { S.g.drawImage(P.c, 0, -oy); S.e.drawImage(P.e, 0, -oy); };

// ——— on-screen texts (for readcheck) ———
let TX = [];
const tx = (id, text, x0, y0, w, h, pass) => TX.push({ id, text, x0, y0, x1: x0 + w, y1: y0 + h, ...(pass ? { pass: true } : {}) });

function nameCard(S, t0, t1, name, line2, line3, col, y = 300) {
  const { g, e, t } = S; if (t < t0 || t >= t1) return;
  const k = Math.floor((t - t0) * 12), slide = Math.min(1, k / 4), out = 1 - Math.min(1, Math.max(0, (t1 - t) * 12 / 3));
  const x = lerp(-W, 0, eio(slide)) - out * W;
  for (const [c, glow] of [[g, 0], [e, 1]]) {
    c.save(); c.translate(x, y);
    c.fillStyle = glow ? rgba(col, .35) : rgba('#0a0614', .82); c.beginPath(); c.moveTo(0, 0); c.lineTo(900, 0); c.lineTo(840, 230); c.lineTo(0, 230); c.fill();
    c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.lineTo(36, 0); c.lineTo(36, 230); c.lineTo(0, 230); c.fill();
    if (!glow) {
      c.textAlign = 'left'; c.lineJoin = 'round'; c.font = 'italic 900 104px Kanit';
      const gr = c.createLinearGradient(0, 10, 0, 110); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.48, mix(col, '#ffffff', .5)); gr.addColorStop(.52, col); gr.addColorStop(1, mix(col, '#000000', .3));
      c.strokeStyle = '#0a0614'; c.lineWidth = 12; c.strokeText(name, 70, 104); c.fillStyle = gr; c.fillText(name, 70, 104);
      c.font = '700 46px "Barlow SC"'; c.fillStyle = '#ffffff'; c.fillText(line2, 74, 162); c.font = '600 40px "Barlow SC"'; c.fillStyle = '#fff0a0'; c.fillText(line3, 74, 210);
    } else { c.font = 'italic 900 104px Kanit'; c.strokeStyle = rgba(col, .8); c.lineWidth = 10; c.strokeText(name, 70, 104); }
    c.restore();
  }
  if (slide >= 1 && out <= 0) tx('card' + name, name + ' ' + line2 + ' ' + line3, 0, y, 900, 230);
}
// two phones side by side, each with its own UI draw(c,x,y,w,h)
function twoPhones(S, uiF, uiS) {
  const { g, e } = S;
  vgrad(g, 0, 0, W, H, [[0, '#1a1236'], [1, '#3a1e46']]);
  bokeh(g, e, 44, 20, ['#ffd890', '#ff9ab0', '#8fdcff'], 0, H, [40, 120], .28);
  celLayer(S, c => {
    phone(c, null, 285, 980, 420, 800, -.05, CREAM, { draw: uiF }); handHold(c, YUS.night, 220, 1330, 2.4, -.3);
    phone(c, null, 795, 940, 420, 800, .05, CREAM, { draw: uiS }); handHold(c, FIT.night, 870, 1290, 2.4, .3);
  });
  e.fillStyle = rgba('#fff4d8', .07); e.fillRect(95, 600, 380, 760); e.fillRect(605, 560, 380, 760);
  label(g, 'YUSUF', 285, 520, FCOL, 58, 'center'); label(g, 'FITRI', 795, 480, SCOL, 58, 'center');
  tx('lbl', 'YUSUF FITRI', 100, 420, 880, 120);
}

// a warm family living room (arisan): framed photos, curtain, snack table
function livingRoom(g, e, lt) {
  vgrad(g, 0, 0, W, H, [[0, '#f4d2b0'], [.6, '#e4b48e'], [1, '#9a6a4e']]);
  for (const [x, y, w, h, col] of [[120, 220, 200, 150, '#b8d8c8'], [380, 180, 160, 210, '#f0c8a0'], [600, 240, 220, 140, '#c8c0e8']]) cel(g, poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), { f: col, s: mix(col, '#000000', .2), so: [-8, -8], l: '#5a3a22', lw: 6 });
  for (const x of [880]) cel(g, poly([[x, 100], [x + 120, 100], [x + 140, 900], [x - 10, 900]]), { f: '#c86a5a', s: '#9a4a3a', so: [10, 0], l: '#4a1a10', lw: 3 });
  lamp(g, e, 960, 120, 30, '#ffd890', .7);
  bokeh(g, e, 71, 10, ['#ffe0a0', '#ffb0a0'], 0, 900, [30, 80], .18, lt * 10);
}

function nightSky(g, e, seed, h = H) {
  vgrad(g, 0, 0, W, h, [[0, '#060824'], [.5, '#141a4a'], [1, '#2a2a5a']]);
  const R = rng(seed); for (let i = 0; i < 120; i++) { g.fillStyle = rgba('#ffffff', .2 + R() * .6); g.fillRect(R() * W, R() * h * .6, 2, 2); }
  const C = new Path2D(); C.arc(860, 260, 50, 0, TAU); C.arc(882, 246, 44, 0, TAU, true); g.fillStyle = '#fff6d0'; g.fill(C, 'evenodd'); airbrush(e, 860, 260, 120, 120, '#fff0c0', .35, .7);
}
// ——— film 06 helpers ———
let Aref = {};
// a warm street warung: tiled wall, menu board, window onto the street
function warungBg(g, e, lt, y0, hh, menu = true) {
  vgrad(g, y0 ? 0 : 0, y0, W, hh, [[0, '#e8c890'], [.6, '#d8a868'], [1, '#8a5a32']]);
  const R = rng(9); for (let yy = y0 + 520; yy < y0 + hh; yy += 60) for (let xx = (yy / 60 % 2) * 30; xx < W; xx += 60) { g.fillStyle = rgba(R() < .5 ? '#ffffff' : '#a8d8c8', .18); g.fillRect(xx, yy, 56, 56); }
  cel(g, poly([[560, y0 + 80], [1010, y0 + 80], [1010, y0 + 480], [560, y0 + 480]]), { f: '#bfe4f4', l: '#4a2a14', lw: 8 });
  g.save(); g.beginPath(); g.rect(566, y0 + 86, 438, 388); g.clip(); vgrad(g, 566, y0 + 86, 438, 388, [[0, '#8ac8f0'], [1, '#f4e8c8']]);
  g.drawImage(Aref.skyDusk.c, -lt * 14 - 500, y0 + 474 - Aref.skyDusk.h * .45, Aref.skyDusk.c.width, Aref.skyDusk.h * .45); g.restore();
  e.fillStyle = rgba('#fff0c8', .25); e.fillRect(566, y0 + 86, 438, 388);
  g.fillStyle = '#4a2a14'; g.fillRect(782, y0 + 80, 8, 400);
  if (menu) { cel(g, poly([[70, y0 + 90], [470, y0 + 90], [470, y0 + 400], [70, y0 + 400]]), { f: '#2a3a30', l: '#6a4a2a', lw: 10 });
  g.fillStyle = '#f0ead0'; g.font = 'italic 800 44px Kanit'; g.textAlign = 'center'; g.fillText('MENU', 270, y0 + 160);
  g.font = '600 28px "Barlow SC"'; ['Nasi rames  15', 'Soto ayam  18', 'Es teh  5'].forEach((s, i) => g.fillText(s, 270, y0 + 220 + i * 52)); }
  // awning stripes at the top
  for (let x = 0; x < W; x += 120) { g.fillStyle = (x / 120) % 2 ? '#f04e30' : '#fff4e0'; g.fillRect(x, y0, 120, 46); }
  lamp(g, e, 300, y0 + 40, 24, '#ffe8b0', .5);
}
// glass food case + pots on the counter
function warungCounter(g, e, y, hh, pots = true, cx = 560) {
  cel(g, poly([[0, y], [W, y], [W, y + hh], [0, y + hh]]), { f: '#8a5a3a', s: '#5a3a22', so: [0, -14], h: '#c08a5a', ho: [0, 6], l: '#2a1408', lw: 4 });
  cel(g, poly([[cx, y - 200], [cx + 460, y - 200], [cx + 460, y], [cx, y]]), { f: '#d8f0f4', s: '#a8c8d0', so: [-8, 0], h: '#ffffff', ho: [6, 0], l: '#2a3a40', lw: 3 });
  for (const [x0, col] of [[80, '#f0a040'], [200, '#6ab04a'], [320, '#c0502a'], [410, '#f4e0a0']]) { const x = cx + x0, B = new Path2D(); B.ellipse(x, y - 60, 48, 22, 0, 0, TAU); cel(g, B, { f: col, s: mix(col, '#000000', .25), so: [-4, -4], l: '#3a2010', lw: 2 }); }
  if (pots) for (const x of [170, 360]) { cel(g, poly([[x - 80, y - 150], [x + 80, y - 150], [x + 70, y], [x - 70, y]]), { f: '#b8bcc8', s: '#80869a', so: [-10, 0], h: '#eef0f6', ho: [6, 0], l: '#2a2e3a', lw: 3 }); line(g, [[x - 90, y - 150], [x + 90, y - 150]], '#2a2e3a', 8); }
  if (pots) for (let k = 0; k < 2; k++) { const xx = 170 + k * 190; airbrush(g, xx, y - 210, 50, 60, '#ffffff', .2, .8); }
}
function kitchenBg(g, e, lt, y0, hh) {
  vgrad(g, 0, y0, W, hh, [[0, '#2a2246'], [.6, '#3a2a4a'], [1, '#1e1626']]);
  const R = rng(4); for (let yy = y0 + 420; yy < y0 + hh; yy += 70) for (let xx = (yy / 70 % 2) * 35; xx < W; xx += 70) { g.fillStyle = rgba('#ffffff', .04 + R() * .04); g.fillRect(xx, yy, 66, 66); }
  // shelf with jars
  g.fillStyle = '#5a3a2a'; g.fillRect(60, y0 + 300, 440, 16);
  [['#f4d8a0', 100], ['#e8a0a0', 200], ['#c8e0a0', 300], ['#f0f0f0', 400]].forEach(([c, x]) => cel(g, poly([[x, y0 + 300], [x + 70, y0 + 300], [x + 66, y0 + 200], [x + 4, y0 + 200]]), { f: c, s: mix(c, '#000', .2), so: [-6, 0], l: '#2a1a1a', lw: 2.4 }));
  // oven with a warm window
  cel(g, poly([[620, y0 + 220], [1000, y0 + 220], [1000, y0 + 620], [620, y0 + 620]]), { f: '#d8d8e0', s: '#9898a8', so: [-12, 0], l: '#1a1a24', lw: 4 });
  const ow = 0.75 + .25 * Math.sin(lt * 3); g.fillStyle = mix('#ff9a3a', '#ffd890', .5); g.fillRect(660, y0 + 320, 300, 220); airbrush(e, 810, y0 + 430, 200, 140, '#ffb050', .5 * ow, .7); airbrush(g, 810, y0 + 700, 300, 200, '#ffb050', .1, .9);
  lamp(g, e, 300, y0 + 60, 26, '#ffd890', .7);
}
// a round cake on a stand
function cake(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  cel(g, poly([[-90, 0], [90, 0], [70, 20], [-70, 20]]), { f: '#f4f0f8', l: '#3a2a3a', lw: 2 });
  cel(g, poly([[-80, -90], [80, -90], [80, 0], [-80, 0]]), { f: '#f8e0c0', s: '#d8b890', so: [-10, 0], h: '#fff4e4', ho: [6, 0], l: '#4a2a1a', lw: 2.4 });
  cel(g, [[-84, -100], [84, -100], [84, -78], [60, -66], [40, -80], [10, -64], [-20, -80], [-50, -66], [-84, -80]], { f: '#ff9ab4', s: '#d86a8a', so: [0, 4], l: '#4a1a2a', lw: 2 });
  for (const x2 of [-40, 0, 40]) { g.fillStyle = '#e02a40'; g.beginPath(); g.arc(x2, -108, 10, 0, TAU); g.fill(); }
  g.restore();
}
// Aira's crayon drawing. hope 0..1 fills the empty dashed space with a hijab figure
function drawing(g, x, y, w, h, rot, hope = 0, qa = 1) {
  g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot); g.translate(-w / 2, -h / 2);
  g.fillStyle = rgba('#000000', .35); g.fillRect(14, 18, w, h);
  g.fillStyle = '#fdfaf0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2a20'; g.lineWidth = 4; g.strokeRect(0, 0, w, h);
  const R = rng(21), wob = (pts, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([a, b], i) => { const xx = a + (R() - .5) * 4, yy = b + (R() - .5) * 4; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }); g.stroke(); };
  // sun, house, grass
  g.fillStyle = '#ffd040'; g.beginPath(); g.arc(w - 110, 110, 56, 0, TAU); g.fill(); for (let k = 0; k < 10; k++) { const a = k * TAU / 10; wob([[w - 110 + Math.cos(a) * 70, 110 + Math.sin(a) * 70], [w - 110 + Math.cos(a) * 96, 110 + Math.sin(a) * 96]], '#f0a020', 7); }
  g.fillStyle = '#7ad06a'; g.fillRect(0, h - 120, w, 120);
  wob([[60, 330], [190, 220], [320, 330], [60, 330]], '#e0402a', 8); wob([[80, 330], [80, 470], [300, 470], [300, 330]], '#a0602a', 8);
  // people (crayon stick figures)
  const person = (cx, base, s, col, hijab) => {
    const hy = base - 230 * s; g.fillStyle = '#f4c8a0'; g.beginPath(); g.arc(cx, hy, 34 * s, 0, TAU); g.fill(); wob([[cx - 34 * s, hy], [cx, hy - 34 * s], [cx + 34 * s, hy]], hijab ? col : '#2a2030', 9 * s);
    if (hijab) { g.strokeStyle = col; g.lineWidth = 10 * s; g.beginPath(); g.arc(cx, hy, 40 * s, Math.PI * .85, Math.PI * 2.15); g.stroke(); }
    g.fillStyle = col; g.beginPath(); g.moveTo(cx - 50 * s, base - 30 * s); g.lineTo(cx + 50 * s, base - 30 * s); g.lineTo(cx + 26 * s, hy + 40 * s); g.lineTo(cx - 26 * s, hy + 40 * s); g.closePath(); g.fill();
    wob([[cx - 20 * s, base - 30 * s], [cx - 24 * s, base]], '#2a2030', 7 * s); wob([[cx + 20 * s, base - 30 * s], [cx + 24 * s, base]], '#2a2030', 7 * s);
    g.fillStyle = '#2a2030'; g.beginPath(); g.arc(cx - 11 * s, hy - 4 * s, 4 * s, 0, TAU); g.arc(cx + 11 * s, hy - 4 * s, 4 * s, 0, TAU); g.fill(); wob([[cx - 12 * s, hy + 12 * s], [cx, hy + 18 * s], [cx + 12 * s, hy + 12 * s]], '#c0302a', 4 * s);
  };
  const base = h - 70;
  person(380, base, 1.25, '#4656a8'); person(560, base, .85, '#ff6aa0');
  g.font = '700 40px "Barlow SC"'; g.fillStyle = '#3a3aa0'; g.textAlign = 'center'; g.fillText('AYAH', 380, h - 18); g.fillStyle = '#d03a7a'; g.fillText('AIRA', 560, h - 18);
  // the empty place, dashed, with a question mark
  const ex = 760; g.save(); g.setLineDash([16, 14]); g.strokeStyle = rgba('#7a6a8a', qa); g.lineWidth = 6; g.beginPath(); g.arc(ex, base - 270, 40, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(ex - 60, base - 34); g.lineTo(ex + 60, base - 34); g.lineTo(ex + 30, base - 220); g.lineTo(ex - 30, base - 220); g.closePath(); g.stroke(); g.restore();
  if (qa > 0) { g.globalAlpha = qa; g.font = 'italic 900 110px Kanit'; g.fillStyle = '#9a6ad0'; g.fillText('?', ex, base - 110); g.globalAlpha = 1; }
  if (hope > 0) { g.globalAlpha = hope; person(ex, base, 1.15, '#f2b64a', true); g.globalAlpha = 1; g.font = '700 40px "Barlow SC"'; g.fillStyle = rgba('#c88a2a', hope); g.fillText('BUNDA?', ex, h - 18); }
  g.restore();
}
function bedroom(g, e, t) {
  vgrad(g, 0, 0, W, H, [[0, '#14143a'], [.6, '#24204a'], [1, '#141026']]);
  cel(g, poly([[600, 200], [980, 200], [980, 760], [600, 760]]), { f: '#0a0a2a', l: '#3a2a50', lw: 10 });
  g.save(); g.beginPath(); g.rect(610, 210, 360, 540); g.clip(); nightSky(g, e, 77, 760); g.restore();
  g.fillStyle = '#3a2a50'; g.fillRect(785, 200, 10, 560); g.fillRect(600, 470, 380, 10);
  // star sticker + hanging lamp glow
  for (const [x, y] of [[180, 300], [300, 200], [420, 340]]) { g.fillStyle = '#fff0a0'; g.font = '60px "Barlow SC"'; g.textAlign = 'center'; g.fillText('★', x, y); airbrush(e, x, y - 20, 40, 40, '#fff0a0', .4, .7); }
  airbrush(g, 300, 1100, 520, 380, '#ffd890', .12, .9);
}
function sleepingKid(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  cel(c, poly([[-260, 0], [260, 0], [260, 120], [-260, 120]]), { f: '#8a6a9a', s: '#5a4a6a', so: [0, -10], l: '#2a1a30', lw: 3 });   // bed
  cel(c, poly([[-250, -60], [-110, -70], [-100, 10], [-250, 10]]), { f: '#f4f0f8', s: '#c8c0d8', so: [0, -8], l: '#3a3040', lw: 2.4 });   // pillow
  const Hd = new Path2D(); Hd.ellipse(-170, -60, 46, 42, -.2, 0, TAU); cel(c, Hd, { f: AIR.night.skin.f, s: AIR.night.skin.s, so: [-6, -4], l: AIR.night.skin.l, lw: 2 });
  cel(c, [[-214, -70], [-200, -104], [-150, -108], [-124, -84], [-160, -90], [-196, -60]], { f: AIR.night.hair.f, l: AIR.night.hair.l, lw: 2 });
  line(c, [[-184, -58], [-170, -54]], '#3a1a10', 3); line(c, [[-156, -62], [-142, -58]], '#3a1a10', 3);   // closed eyes
  cel(c, [[-140, -40], [240, -60], [256, 20], [-150, 30]], { f: '#ff9ac4', s: '#d06a92', so: [0, -14], h: '#ffd0e4', ho: [0, 4], l: '#5a1a34', lw: 2.6 });   // blanket
  c.restore();
}

export const SHOT = {

  intro(S) {
    const { g, e, t, lt } = S; Aref = S.A;
    g.save(); g.beginPath(); g.rect(0, 0, W, 950); g.clip(); e.save(); e.beginPath(); e.rect(0, 0, W, 950); e.clip();
    warungBg(g, e, lt, 0, 950, false); g.restore(); e.restore();
    g.save(); g.beginPath(); g.rect(0, 970, W, 950); g.clip(); e.save(); e.beginPath(); e.rect(0, 970, W, 950); e.clip();
    kitchenBg(g, e, lt, 970, 950); g.restore(); e.restore();
    celLayer(S, c => {
      c.save(); c.beginPath(); c.rect(0, 0, W, 950); c.clip(); c.translate(360, 640); c.scale(1.75, 1.75); yusuf(c, YUS.day, { view: 'q', expr: 'neutral', E: { brow: [-3, 2, 1.5] }, look: [.3, .2], wind: .05 }); c.restore();
      c.save(); c.beginPath(); c.rect(0, 970, W, 950); c.clip(); c.translate(380, 1440); c.scale(1.75, 1.75); fitri(c, FIT.night, { view: 'q', expr: blinkAt(t, 3.4) ? 'closed' : 'neutral', E: { brow: [-3, 2, 1.5] }, look: [.3, .3] }); c.restore();
    });
    g.save(); g.beginPath(); g.rect(0, 0, W, 950); g.clip(); warungCounter(g, e, 890, 80, false, 620); g.restore();
    g.save(); g.beginPath(); g.rect(0, 970, W, 950); g.clip(); cel(g, poly([[0, 1840], [W, 1840], [W, 1920], [0, 1920]]), { f: '#c8a080', l: '#3a2418', lw: 3 }); cake(g, 820, 1840, 1.1); g.restore();
    g.fillStyle = '#0a0614'; g.fillRect(0, 950, W, 20);
    nameCard(S, T.cardF[0], T.cardF[1], 'YUSUF, 33', 'Pemilik warung · duda, 1 anak', 'Merasa tak ada yang mau', FCOL, 40);
    nameCard(S, T.cardS[0], T.cardS[1], 'FITRI, 29', 'Pembuat kue · belum pernah jadi ibu', 'Takut tak sanggup', SCOL, 1000);
  },

  warung(S) {
    const { g, e, t, lt, u } = S, z = 1 + .06 * eio(u); Aref = S.A;
    for (const c of [g, e]) { c.translate(540, 900); c.scale(z, z); c.translate(-540, -900); }
    warungBg(g, e, lt, 0, H);
    celLayer(S, c => { c.save(); c.translate(400, 1180); c.scale(2.6, 2.6); yusuf(c, YUS.day, { view: 'q', expr: blinkAt(t, S0('warung') + 2.2) ? 'closed' : (lt < 2 ? 'smile' : 'neutral'), E: lt < 2 ? {} : { lid: .35, brow: [-3, 3, 1] }, look: [.5, .5], wind: 0 }); c.restore(); });
    warungCounter(g, e, 1460, 460, false, 640);
    label(g, 'WARUNG YUSUF', 540, 1820, '#ffe0a0', 50, 'center'); tx('wy', 'WARUNG YUSUF', 300, 1760, 480, 80);
    return { lift: .02, tint: [1.03, 1, .96] };
  },

  kamar(S) {
    const { g, e, t, lt, u } = S, z = 1 + .05 * eio(u);
    for (const c of [g, e]) { c.translate(540, 1200); c.scale(z, z); c.translate(-540, -1200); }
    bedroom(g, e, t);
    celLayer(S, c => {
      sleepingKid(c, 420, 1450, 1.5);
      c.save(); c.translate(820, 1120); c.scale(-2.0, 2.0); yusuf(c, YUS.night, { view: 'q', expr: 'smile', E: { lid: .45, brow: [-3, 3, 1] }, look: [.7, .8], wind: 0, rim: { c: '#b0c0ff', d: [1.6, -1] } }); c.restore();
    });
    g.fillStyle = '#1a1226'; g.fillRect(0, 1630, W, 290);
    label(g, 'AIRA, 6', 60, 1080, KCOL, 56); tx('air', 'AIRA, 6', 40, 1020, 300, 80);
    return { lift: .03 };
  },

  bench(S) {
    const { g, e, t } = S, P = YUS.night;
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [.55, '#1a1238'], [1, '#2a1a3a']]);
    g.fillStyle = '#c8c0d8'; g.fillRect(0, 0, W, 1450); g.fillStyle = rgba('#0a0820', .6); g.fillRect(0, 0, W, 1450);
    cel(g, poly([[600, 300], [980, 300], [980, 900], [600, 900]]), { f: '#0a0a2a', l: '#3a2a50', lw: 10 });
    g.save(); g.beginPath(); g.rect(610, 310, 360, 580); g.clip(); nightSky(g, e, 12, 900); g.restore();
    g.fillStyle = '#3a2a50'; g.fillRect(785, 300, 10, 600);
    g.fillStyle = '#2a2232'; g.fillRect(0, 1450, W, 470); g.fillStyle = '#4a3a4a'; g.fillRect(0, 1440, W, 14);
    celLayer(S, c => { c.translate(420, 1000); c.scale(2.9, 2.9);
      yusuf(c, P, { view: 'side', expr: blinkAt(t, S0('bench') + 1.2) ? 'closed' : 'neutral', mouth: lips(t, 'R'), E: { lid: .42, brow: [-4, 3, 1.5] }, wind: 0, rim: { c: '#b0c0ff', d: [1.6, -1] } }); });
  },

  dapur(S) {
    const { g, e, t, lt } = S; Aref = S.A;
    kitchenBg(g, e, lt, 0, H);
    cel(g, poly([[0, 1500], [W, 1500], [W, H], [0, H]]), { f: '#c8a080', s: '#9a7458', so: [0, -16], l: '#3a2418', lw: 3 });
    cake(g, 840, 1500, 1.4);
    celLayer(S, c => { c.save(); c.translate(340, 1290); c.scale(2.3, 2.3); fitri(c, FIT.night, { view: 'q', expr: blinkAt(t, S0('dapur') + 1.8) ? 'closed' : (lt > 4.6 ? 'neutral' : 'surprised'), E: lt > 4.6 ? { lid: .3, brow: [-4, 3, 1] } : {}, look: [.6, -.4] }); c.restore(); });
    // chat bubbles on her phone (floating)
    const b1 = seg(lt, .5, .8), b2 = seg(t, LINES[5].t - .1, LINES[5].t + .2);
    const bubble = (x, y, w, lines, col, a, side) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y + (1 - a) * 30); g.fillStyle = col; g.beginPath(); g.roundRect(0, 0, w, 50 + lines.length * 50, 22); g.fill(); g.strokeStyle = '#1a1226'; g.lineWidth = 4; g.stroke();
      g.beginPath(); side ? (g.moveTo(w - 60, 50 + lines.length * 50), g.lineTo(w - 20, 90 + lines.length * 50), g.lineTo(w - 100, 50 + lines.length * 50)) : (g.moveTo(40, 50 + lines.length * 50), g.lineTo(20, 90 + lines.length * 50), g.lineTo(100, 50 + lines.length * 50)); g.fill();
      g.fillStyle = '#1a1a2a'; g.font = '600 38px "Barlow SC"'; g.textAlign = 'left'; lines.forEach((s, i) => g.fillText(s, 30, 62 + i * 50)); g.restore(); };
    bubble(60, 200, 640, ['Ada kenalan baik.', 'Duda, satu anak. Mau?'], '#ffffff', b1, 0);
    bubble(420, 470, 560, ['Maaf, belum dulu.'], '#ffe0a0', b2, 1);
    if (b1 >= 1) tx('b1', 'Ada kenalan baik. Duda, satu anak. Mau?', 60, 200, 640, 150);
    if (b2 >= 1) tx('b2', 'Maaf, belum dulu.', 420, 470, 560, 100);
    label(g, 'FITRI', 1020, 1840, SCOL, 58, 'right'); tx('fl', 'FITRI', 780, 1780, 260, 80);
    return { lift: .02 };
  },

  fitri(S) {
    const { g, e, t, lt } = S, P = FIT.night;
    vgrad(g, 0, 0, W, H, [[0, '#14142e'], [.6, '#2a2a4e'], [1, '#141224']]);
    cel(g, poly([[560, 160], [1040, 160], [1040, 900], [560, 900]]), { f: '#0a0a2a', l: '#3a2a40', lw: 10 });
    g.save(); g.beginPath(); g.rect(570, 170, 460, 720); g.clip(); g.drawImage(S.A.sky.c, -lt * 10 - 600, 890 - S.A.sky.h); e.save(); e.beginPath(); e.rect(570, 170, 460, 720); e.clip(); e.drawImage(S.A.sky.e, -lt * 10 - 600, 890 - S.A.sky.h); e.restore(); g.restore();
    g.fillStyle = '#3a2a40'; g.fillRect(795, 160, 10, 740); g.fillRect(560, 520, 480, 10);
    lamp(g, e, 140, 980, 30, '#ffc880', .6);
    celLayer(S, c => { c.translate(470, 1200); c.scale(2.6, 2.6);
      fitri(c, P, { view: 'side', expr: blinkAt(t, S0('fitri') + 1.4) ? 'closed' : 'neutral', mouth: lips(t, 'N'), E: { lid: .34, brow: [-4, 3, 1] }, rim: { c: '#b0c8ff', d: [1.6, -1] } }); });
  },

  gambar(S) {
    const { g, e, t, lt } = S;
    bedroom(g, e, t);
    const k = eio(seg(lt, .2, 1.2));
    drawing(g, 70, lerp(-900, 200, k), 940, 700, -.03, 0, 1);
    celLayer(S, c => {
      c.save(); c.translate(270, 1400); c.scale(1.45, 1.45); nadia(c, AIR.night, { view: 'q', scarf: false, expr: speaking(t, 'A') ? 'smileopen' : 'smile', mouth: lips(t, 'A'), look: [.6, -.2], wind: .05 }); c.restore();
      c.save(); c.translate(770, 1330); c.scale(-2.1, 2.1); yusuf(c, YUS.night, { view: 'q', expr: lt > 4.0 ? 'surprised' : 'smile', E: lt > 4.0 ? { brow: [3, -2, 1] } : { lid: .2 }, look: [.4, -.9], wind: 0, rim: { c: '#b0c0ff', d: [1.6, -1] } }); c.restore();
    });
    label(g, 'AIRA', 250, 1190, KCOL, 56, 'center'); tx('al', 'AIRA', 130, 1130, 240, 80);
    if (k >= 1) tx('drw', 'AYAH AIRA ?', 70, 200, 940, 700, true);
    return { lift: .03 };
  },

  cvy(S) {
    const { g, e, t, lt } = S;
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [1, '#1a1030']]);
    bokeh(g, e, 23, 22, ['#ffd890', '#9aaaff', '#8fdcff'], 0, H, [40, 140], .3, lt * 30);
    const rows = [['Nama', 'Yusuf, 33'], ['Pekerjaan', 'Pemilik warung'], ['Status pernikahan', 'Cerai mati'], ['Anak', '1 (Aira, 6 tahun)']];
    celLayer(S, c => {
      phone(c, null, 540, 900, 640, 1140, -.03, '#f4efe0', { draw: (cc, x, y, w, h) => {
        appHead(cc, x, y, w, 'CV Taaruf', h);
        rows.forEach(([a, b], i) => { const yy = y + 180 + i * 150, on = lt > .6 + i * .55; if (!on) return; const hi = i >= 2;
          cc.fillStyle = hi ? '#ffe8dc' : '#ffffff'; cc.fillRect(x + 22, yy, w - 44, 126); cc.strokeStyle = hi ? ORANGE : GREEN; cc.lineWidth = hi ? 4 : 2; cc.strokeRect(x + 22, yy, w - 44, 126);
          cc.fillStyle = GREEN; cc.font = '700 28px "Barlow SC"'; cc.textAlign = 'left'; cc.fillText(a, x + 44, yy + 44);
          cc.fillStyle = '#20202e'; cc.font = '600 38px "Barlow SC"'; cc.fillText(b, x + 44, yy + 98); });
        if (lt > 3.4) { cc.fillStyle = GREEN; cc.font = '700 34px "Barlow SC"'; cc.textAlign = 'center'; cc.fillText('✓ Tersimpan', x + w / 2, y + 820); }
      } });
      handHold(c, YUS.night, 340, 1380, 3.2, -.2);
    });
    e.fillStyle = rgba('#c0d8ff', .08); e.fillRect(250, 360, 580, 1080);
    label(g, 'YUSUF', 540, 250, FCOL, 58, 'center'); tx('lbY', 'YUSUF', 400, 190, 280, 80);
    tx('cvy', 'CV Taaruf Nama Yusuf Status pernikahan Cerai mati Anak 1 Aira 6 tahun Tersimpan', 220, 330, 640, 1140, true);
  },

  kelas(S) {
    const { g, e, t, lt } = S;
    vgrad(g, 0, 0, W, H, [[0, '#1a1236'], [1, '#3a1e46']]);
    bokeh(g, e, 44, 20, ['#ffd890', '#ff9ab0', '#8fdcff'], 0, H, [40, 120], .28, lt * 20);
    const tt = LINES[12].t - S0('kelas'), tip = lt > tt - .3;
    celLayer(S, c => {
      phone(c, null, 540, 900, 640, 1140, .03, '#f4efe0', { draw: (cc, x, y, w, h) => {
        appHead(cc, x, y, w, '', h); cc.fillStyle = GREEN; cc.font = '700 44px "Barlow SC"'; cc.textAlign = 'center'; cc.fillText('Belajar & Tumbuh', x + w / 2, y + 128);
        cc.fillStyle = ORANGE; cc.font = '700 34px "Barlow SC"'; cc.fillText('Kelas Pranikah', x + w / 2, y + 186);
        [['Komunikasi', .7], ['Keuangan', .5], ['Parenting', 1]].forEach(([s, p], i) => { const yy = y + 230 + i * 112, k = eio(seg(lt, .8 + i * .5, 1.6 + i * .5)), hi = i === 2 && lt > 2.2;
          cc.fillStyle = hi ? '#ffe8dc' : '#ffffff'; cc.fillRect(x + 22, yy, w - 44, 92); cc.strokeStyle = hi ? ORANGE : GREEN; cc.lineWidth = hi ? 4 : 2; cc.strokeRect(x + 22, yy, w - 44, 92);
          cc.fillStyle = '#20302a'; cc.font = '600 34px "Barlow SC"'; cc.textAlign = 'left'; cc.fillText(s, x + 44, yy + 44);
          cc.fillStyle = '#e8e2cc'; cc.fillRect(x + 44, yy + 62, w - 88, 14); cc.fillStyle = hi ? ORANGE : GREEN; cc.fillRect(x + 44, yy + 62, (w - 88) * k * p, 14); });
        if (tip) { const a = seg(lt, tt - .3, tt + .05), bx = x + 18, by = y + 600, bw = w - 36;
          cc.globalAlpha = a; cc.fillStyle = '#ffe8dc'; cc.beginPath(); cc.roundRect(bx, by, bw, 300, 20); cc.fill(); cc.strokeStyle = ORANGE; cc.lineWidth = 4; cc.stroke();
          cc.fillStyle = ORANGE; cc.font = '700 30px "Barlow SC"'; cc.textAlign = 'left'; cc.fillText('Pendamping Pranikah', bx + 24, by + 50);
          cc.fillStyle = '#2a2a3a'; cc.font = '600 38px "Barlow SC"'; ['Menjadi ibu itu', 'dipelajari, pelan-pelan.', 'Tidak harus bisa dulu.'].forEach((s, i) => cc.fillText(s, bx + 24, by + 112 + i * 56)); cc.globalAlpha = 1; }
      } });
      handHold(c, FIT.night, 800, 1500, 3.0, .2);
    });
    e.fillStyle = rgba('#fff4d8', .07); e.fillRect(250, 360, 580, 1080);
    label(g, 'FITRI', 540, 250, SCOL, 58, 'center'); tx('lbF', 'FITRI', 400, 190, 280, 80);
    tx('kls', 'Belajar & Tumbuh Kelas Pranikah Parenting Pendamping Pranikah', 220, 330, 640, 1140, true);
  },

  total(S) {
    const { g, e, t, lt } = S, fr = Math.floor(lt * 24);
    if (fr < 2) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); speedLines(g, fr, { type: 'radial', cx: 540, cy: 900, n: 120, col: '#000000', a: .9 });
      celLayer(S, c => { c.translate(540, 1000); c.scale(3, 3); fitri(c, FIT.sil, { view: 'q', expr: 'surprised' }); }, { occlude: false });
      return { power: 1 };
    }
    vgrad(g, 0, 0, W, H, [[0, '#1e8a66'], [.55, '#7fd0a8'], [1, '#ffe6a8']]);
    speedLines(g, f12(t), { type: 'radial', cx: 540, cy: 520, n: 110, col: '#ffffff', a: .55 }); speedLines(e, f12(t), { type: 'radial', cx: 540, cy: 520, n: 40, col: '#fff0c0', a: .3 });
    const bounce = Math.abs(Math.sin(lt * 7)) * 30 * Math.exp(-lt * 1.5);
    celLayer(S, c => { c.translate(560, 1200 - bounce); c.scale(2.7, 2.7); fitri(c, FIT.day, { view: 'q', expr: lt > 2.4 ? 'smile' : 'smileopen', wind: .3, ph: (f12(t) % 4) / 4 }); });
    g.save(); g.textAlign = 'center'; g.font = 'italic 800 84px Kanit'; g.lineJoin = 'round'; g.strokeStyle = '#120830'; g.lineWidth = 12; g.strokeText('BEBAN?', 540, 200); g.fillStyle = '#ffd2d2'; g.fillText('BEBAN?', 540, 200);
    const k = seg(lt, .5, .9); g.strokeStyle = ORANGE; g.lineWidth = 14; g.beginPath(); g.moveTo(370, 172); g.lineTo(370 + 340 * k, 172); g.stroke(); g.restore();
    const sc = Math.min(1, .5 + lt * 3), yy = 420;
    g.save(); g.translate(540, yy); g.scale(sc, sc); g.textAlign = 'center'; g.font = 'italic 900 150px Kanit'; g.lineJoin = 'round';
    const gr = g.createLinearGradient(0, -135, 0, 10); gr.addColorStop(0, '#e8f6ff'); gr.addColorStop(.46, '#7fe0c8'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.54, '#105C43'); gr.addColorStop(.8, '#ff8a6a'); gr.addColorStop(1, '#ffd08a');
    g.strokeStyle = '#08120e'; g.lineWidth = 22; g.strokeText('AMANAH', 0, 0); g.strokeStyle = ORANGE; g.lineWidth = 8; g.strokeText('AMANAH', 0, 0); g.fillStyle = gr; g.fillText('AMANAH', 0, 0); g.restore();
    e.save(); e.translate(540, yy); e.scale(sc, sc); e.textAlign = 'center'; e.font = 'italic 900 150px Kanit'; e.strokeStyle = rgba(ORANGE, .8); e.lineWidth = 14; e.strokeText('AMANAH', 0, 0); e.restore();
    if (lt > .5) { const a = seg(lt, .5, .75); g.save(); g.globalAlpha = a; g.fillStyle = rgba('#0a0614', .8); g.beginPath(); g.roundRect(170, 520, 740, 90, 12); g.fill(); g.strokeStyle = '#fff0a0'; g.lineWidth = 3; g.stroke();
      g.font = '700 46px "Barlow SC"'; g.fillStyle = '#fff0a0'; g.textAlign = 'center'; g.fillText('Anak itu amanah, bukan beban', 540, 582); g.restore(); if (a >= 1) tx('sisa', 'Anak itu amanah, bukan beban', 170, 520, 740, 90); }
    if (lt < .4) flare(e, 860, 300, 1 - lt * 2, '#fff0c0', { ghosts: false, streak: 900 });
    if (lt > .3) tx('tot', 'BEBAN? AMANAH', 40, 100, 1000, 380);
  },

  ibu(S) {
    const { g, e, t, lt } = S;
    livingRoom(g, e, lt);
    const smile = lt > 6.4;
    celLayer(S, c => {
      c.save(); c.translate(820, 1080); c.scale(-2.2, 2.2); fitri(c, IBU.day, { view: 'q', expr: speaking(t, 'I') ? 'smile' : 'smile', mouth: lips(t, 'I'), E: { lid: .25 }, look: [.5, 0] }); c.restore();
      c.save(); c.translate(300, 1150); c.scale(2.2, 2.2); fitri(c, FIT.day, { view: 'q', expr: lt > 4.0 ? 'smile' : 'neutral', E: lt > 4.0 ? {} : { brow: [-3, 2, 1] }, look: [.5, .1] }); c.restore();
    });
    label(g, 'IBU FITRI', 1040, 1500, '#d8a0c8', 50, 'right'); tx('ibf', 'IBU FITRI', 720, 1440, 330, 80);
    return { lift: .03, tint: [1.03, 1, .96] };
  },

  cv(S) {
    const { lt } = S;
    const ui = (who, head, l1, l2) => (c, x, y, w, h) => {
      appHead(c, x, y, w, 'CV Taaruf', h);
      c.fillStyle = '#2a2a3a'; c.font = '600 28px "Barlow SC"'; c.textAlign = 'center'; c.fillText(who, x + w / 2, y + 176);
      for (let i = 0; i < 3; i++) { c.fillStyle = '#d8d2bc'; c.fillRect(x + 30, y + 210 + i * 40, w - 60 - (i % 2) * 50, 16); }
      const on = lt > 1.0; c.fillStyle = on ? '#e4efe8' : '#ffffff'; c.fillRect(x + 18, y + 350, w - 36, 210); c.strokeStyle = on ? ORANGE : GREEN; c.lineWidth = on ? 4 : 2; c.strokeRect(x + 18, y + 350, w - 36, 210);
      c.fillStyle = GREEN; c.font = '700 28px "Barlow SC"'; c.fillText(head, x + w / 2, y + 398);
      c.fillStyle = '#2a2a3a'; c.font = '600 27px "Barlow SC"'; c.fillText(l1, x + w / 2, y + 452); c.fillText(l2, x + w / 2, y + 494);
    };
    twoPhones(S, ui('Yusuf, 33', 'Status pernikahan', 'Cerai mati,', '1 anak (Aira, 6).'), ui('Fitri, 29', 'Tentang aku', 'Sedang belajar', 'parenting.'));
    TX.push({ id: 'cvui', text: 'CV Taaruf Status pernikahan Cerai mati 1 anak Aira Tentang aku Sedang belajar parenting', x0: 0, y0: 0, x1: W, y1: H, pass: true });
  },

  notify(S) {
    const { t } = S;
    const pings = T.notify.map(x => seg(t, x, x + .35));
    const ui = k => (c, x, y, w, h) => {
      appHead(c, x, y, w, 'Tertarik padamu', h);
      c.fillStyle = '#d8d2bc'; for (let i = 0; i < 5; i++) c.fillRect(x + 30, y + 190 + i * 50, w - 60 - (i % 2) * 60, 16);
      const p = pings[k]; if (p > 0) { const yy = y - 120 + 260 * Math.min(1, p * 1.3); c.fillStyle = '#ffffff'; c.fillRect(x + 10, yy, w - 20, 130); c.strokeStyle = ORANGE; c.lineWidth = 4; c.strokeRect(x + 10, yy, w - 20, 130);
        c.fillStyle = ORANGE; c.beginPath(); c.arc(x + 42, yy + 64, 14, 0, TAU); c.fill(); c.fillStyle = '#2a2a3a'; c.textAlign = 'left'; c.font = '700 29px "Barlow SC"'; c.fillText(k ? 'Yusuf tertarik' : 'Fitri tertarik', x + 66, yy + 54); c.font = '600 24px "Barlow SC"'; c.fillText('dengan CV taarufmu', x + 66, yy + 94); c.textAlign = 'center'; }
    };
    twoPhones(S, ui(0), ui(1));
    if (t > T.notify[0] + .05) tx('nt', 'Fitri tertarik. Yusuf tertarik.', 80, 420, 920, 980);
  },

  taaruf(S) {
    const { g, e, t, lt, u } = S, z = 1 + .05 * eio(u);
    for (const c of [g, e]) { c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000); }
    vgrad(g, 0, 0, W, H, [[0, '#f6dcb8'], [.6, '#e8c09a'], [1, '#a8785a']]);
    cel(g, poly([[300, 140], [780, 140], [780, 640], [300, 640]]), { f: '#cfe8f4', l: '#6a4a32', lw: 10 }); airbrush(g, 540, 380, 220, 160, '#ffffff', .6, .8); g.fillStyle = '#6a4a32'; g.fillRect(535, 140, 10, 500);
    for (const x of [230, 790]) cel(g, poly([[x, 120], [x + 60, 120], [x + 70, 700], [x - 10, 700]]), { f: '#f2c46a', s: '#c8983a', so: [6, 0], l: '#5a3a14', lw: 3 });
    cel(g, poly([[300, 1100], [780, 1100], [800, 1300], [280, 1300]]), { f: '#7a8a6a', s: '#5a6a4a', so: [0, -14], l: '#2a3020', lw: 3 });
    celLayer(S, c => { figure2(c, AYAH.day, 520, 1380, 1.9, 0, { sit: true, peci: true, armA: -.4 }); });
    cel(g, poly([[60, 1300], [1020, 1300], [1060, 1420], [20, 1420]]), { f: '#8a5a3a', s: '#5a3a22', so: [0, -18], h: '#b88a5a', ho: [0, 4], l: '#3a2210', lw: 3 });
    g.fillStyle = '#5a3a22'; g.fillRect(20, 1420, 1040, 500);
    celLayer(S, c => {
      for (const [x, col] of [[360, SCOL], [720, FCOL]]) { cel(c, poly([[x - 40, 1230], [x + 40, 1230], [x + 32, 1310], [x - 32, 1310]]), { f: '#f4f2ec', s: '#c8c0b0', so: [-6, 0], l: '#4a4238', lw: 2.4 }); c.fillStyle = col; c.fillRect(x - 40, 1250, 80, 10); }
      cake(c, 540, 1300, .55);
      c.save(); c.translate(190, 960); c.scale(1.65, 1.65); fitri(c, FIT.day, { view: 'q', expr: speaking(t, 'N') || lt > 8.0 ? 'smile' : 'neutral', mouth: lips(t, 'N'), look: [.6, .1] }); c.restore();
      c.save(); c.translate(890, 975); c.scale(-1.65, 1.65); yusuf(c, YUS.day, { view: 'q', expr: lt > 8.0 ? 'smile' : 'neutral', mouth: lips(t, 'R'), wind: .05, look: [.6, 0] }); c.restore();
    });
    label(g, 'AYAH FITRI', 540, 800, '#2e7a4a', 46, 'center'); tx('ay', 'AYAH FITRI', 330, 750, 420, 70);
    return { lift: .03, tint: [1.03, 1, .96] };
  },

  harapan(S) {
    const { g, e, t, lt, u } = S, z = 1 + .05 * eio(u);
    vgrad(g, 0, 0, W, H, [[0, '#ffd8a8'], [.6, '#f4b88a'], [1, '#c8806a']]);
    bokeh(g, e, 61, 16, ['#fff0c0', '#ffd0e0'], 0, H, [40, 120], .25, lt * 20);
    for (const c of [g, e]) { c.translate(540, 900); c.scale(z, z); c.translate(-540, -900); }
    drawing(g, 70, 420, 940, 700, .02, eio(seg(lt, 1.0, 2.6)), 1 - seg(lt, .6, 1.2));
    label(g, 'GAMBAR AIRA', 540, 300, KCOL, 58, 'center'); tx('ga', 'GAMBAR AIRA', 300, 240, 480, 80);
    if (lt > 2.6) tx('drw2', 'AYAH AIRA BUNDA?', 70, 420, 940, 700, true);
    return { lift: .05, tint: [1.04, 1, .96] };
  },

  endcard(S) {
    const { g, e, t, lt } = S;
    tall(S, S.A.apt, 0);
    g.fillStyle = rgba('#05041a', .45); g.fillRect(0, 0, W, H);
    const flick = (() => { const k = Math.floor(lt * 12); return k < 2 ? 0 : k === 3 ? .3 : k === 5 ? .6 : 1; })(), cy = 860;
    g.save(); g.globalAlpha = flick ? 1 : 0; g.textAlign = 'center'; g.font = 'italic 900 150px Kanit'; g.lineJoin = 'round';
    const gr = g.createLinearGradient(0, cy - 130, 0, cy + 10); gr.addColorStop(0, '#e8f6ff'); gr.addColorStop(.46, '#7fe0c8'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.54, '#105C43'); gr.addColorStop(.8, '#ff8a6a'); gr.addColorStop(1, '#ffd08a');
    g.strokeStyle = '#08120e'; g.lineWidth = 22; g.strokeText('siapnikah.id', W / 2, cy); g.strokeStyle = ORANGE; g.lineWidth = 8; g.strokeText('siapnikah.id', W / 2, cy); g.fillStyle = gr; g.fillText('siapnikah.id', W / 2, cy);
    g.font = '600 50px "Barlow SC"'; g.fillStyle = '#fff0a0'; g.strokeStyle = '#120a1e'; g.lineWidth = 9;
    g.globalAlpha = seg(lt, .8, 1.3); g.strokeText('Bukan cari jodoh.', W / 2, cy + 130); g.fillText('Bukan cari jodoh.', W / 2, cy + 130); g.strokeText('Tapi siap untuk yang tepat.', W / 2, cy + 196); g.fillText('Tapi siap untuk yang tepat.', W / 2, cy + 196);
    g.globalAlpha = seg(lt, 1.6, 2.0); g.font = '700 44px "Barlow SC"'; g.fillStyle = '#8ff4ff'; g.strokeText('Cek kesiapanmu, gratis', W / 2, cy + 330); g.fillText('Cek kesiapanmu, gratis', W / 2, cy + 330);
    g.restore();
    e.save(); e.textAlign = 'center'; e.font = 'italic 900 150px Kanit'; e.lineJoin = 'round'; e.strokeStyle = rgba(ORANGE, .85 * flick); e.lineWidth = 14; e.strokeText('siapnikah.id', W / 2, cy); e.fillStyle = rgba('#9fffe0', .3 * flick); e.fillText('siapnikah.id', W / 2, cy); e.restore();
    const sx = -300 + seg(lt, .4, 1.4) * 1700; e.save(); e.globalCompositeOperation = 'lighter'; const sg = e.createLinearGradient(sx - 100, 0, sx + 100, 0); sg.addColorStop(0, rgba('#ffffff', 0)); sg.addColorStop(.5, rgba('#ffffff', .7)); sg.addColorStop(1, rgba('#ffffff', 0)); e.fillStyle = sg; e.fillRect(sx - 100, cy - 150, 200, 180); e.restore();
    const ga = Math.sin(seg(lt, 1.3, 1.8) * Math.PI); if (ga > 0) flare(e, W / 2 - 390, cy - 110, .5 * ga, '#bfe6ff', { ghosts: false, streak: 500 });
    if (lt > .5) tx('title', 'siapnikah.id', 60, cy - 150, 960, 180);
    if (lt > 1.3) tx('tag', 'Bukan cari jodoh. Tapi siap untuk yang tepat.', 120, cy + 90, 840, 140);
    if (lt > 2.0) tx('cta', 'Cek kesiapanmu, gratis', 160, cy + 290, 760, 60);
  },
};

// on-screen texts at t (readcheck)
export function texts(t) { TX = []; const [t0, t1, name] = shotAt(t); const [c1, g1] = canvas(W, H), [c2, g2] = canvas(W, H); try { SHOT[name]({ t, lt: t - t0, u: (t - t0) / (t1 - t0), d: t1 - t0, g: g1, e: g2, A: window.__A || {} }); } catch (x) { } return TX; }

// sound events for the mixer
export const SFX = (() => {
  const s = {}, add = (k, t, o = {}) => (s[k] = s[k] || []).push({ t, ...o });
  add('whoosh', T.cardF[0]); add('whoosh', T.cardS[0]);
  add('crowd', 0, { d: S0('kamar') }); add('tick', S0('warung') + 1.2); add('coin', S0('warung') + 2.6);
  add('wind', S0('kamar'), { d: S0('dapur') - S0('kamar') });
  add('aircon', S0('dapur'), { d: S0('gambar') - S0('dapur') }); add('ping', S0('dapur') + .5); add('ping', LINES[5].t - .1);
  add('whoosh', S0('gambar') + .2); add('thunk', S0('gambar') + 1.2);
  for (let i = 0; i < 4; i++) add('tap', S0('cvy') + .6 + i * .55); add('ping', S0('cvy') + 3.4);
  add('tap', S0('kelas') + .8); add('tap', S0('kelas') + 1.3); add('tap', S0('kelas') + 1.8); add('ping', LINES[12].t - .3);
  add('silence', T.silence, { d: .4 });
  add('impact', T.hit); add('whoosh', T.hit - .25);
  add('birds', S0('ibu'), { d: S0('cv') - S0('ibu') });
  add('tap', S0('cv') + 1.0);
  T.notify.forEach(x => add('notify', x));
  add('birds', S0('taaruf'), { d: S0('endcard') - S0('taaruf') });
  add('brass', T.title);
  return s;
})();
